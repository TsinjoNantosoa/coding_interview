import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs'
import path from 'path'
import { exec } from 'child_process'

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Serve frontend static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('../frontend/dist'));
}

// In-memory storage for sessions
const sessions = new Map();

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/sessions', (req, res) => {
  const sessionId = uuidv4();
  const defaultCode = {
    javascript: '// Start coding here...\nconsole.log("Hello World!");',
    python: '# Start coding here...\nprint("Hello World!")',
    sql: '-- Start coding here...\nSELECT * FROM users;',
    java: '// Start coding here...\npublic class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello World!");\n  }\n}'
  };
  
  sessions.set(sessionId, {
    id: sessionId,
    code: defaultCode.javascript,
    language: 'javascript',
    users: [],
    createdAt: new Date()
  });
  res.json({ sessionId, url: `/session/${sessionId}` });
});

app.get('/api/sessions/:sessionId', (req, res) => {
  const session = sessions.get(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  res.json(session);
});

// Execute Java code inside an isolated Docker container
app.post('/api/execute/java', async (req, res) => {
  const { code } = req.body || {}
  if (!code) return res.status(400).json({ error: 'No code provided' })

  // Require the main class to be Main for simplicity
  if (!/class\s+Main\s*/.test(code)) {
    return res.status(400).json({ error: 'Java code must define a public class Main with main method' })
  }

  const id = uuidv4()
  const workDir = path.join('/tmp', `java-run-${id}`)
  try {
    fs.mkdirSync(workDir, { recursive: true })
    const filePath = path.join(workDir, 'Main.java')
    fs.writeFileSync(filePath, code)

    // Run inside Docker using openjdk image. Requires Docker installed on host.
    // Resource limits and no network for safety.
    // Use a reliable JDK image. `openjdk:17` may not be available on all registries,
    // fallback to `eclipse-temurin:17-jdk` which is commonly available.
    const image = process.env.JAVA_RUNNER_IMAGE || 'eclipse-temurin:17-jdk'
    const cmd = `docker run --rm --network none --memory 256m --cpus=0.5 -v ${workDir}:/workspace -w /workspace ${image} bash -c "javac Main.java 2> compile.err || true; if [ -s compile.err ]; then cat compile.err; exit 2; fi; timeout 5s java Main"`

    exec(cmd, { timeout: 20000, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      // Clean up directory
      try { fs.rmSync(workDir, { recursive: true, force: true }) } catch (e) {}

      if (error) {
        // Distinguish compile error (exit code 2) from runtime timeout
        if (error.killed) {
          return res.json({ success: false, error: 'Execution timed out' })
        }
        // If exit code 2, treat stdout as compile errors
        if (error.code === 2) {
          return res.json({ success: false, compile: (stdout || stderr).toString() })
        }
        return res.json({ success: false, error: (stderr || stdout || error.message).toString() })
      }

      return res.json({ success: true, output: stdout })
    })
  } catch (err) {
    try { fs.rmSync(workDir, { recursive: true, force: true }) } catch (e) {}
    return res.status(500).json({ error: err.message })
  }
})

// WebSocket handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-session', (sessionId) => {
    const session = sessions.get(sessionId);
    if (!session) {
      socket.emit('error', 'Session not found');
      return;
    }

    socket.join(sessionId);
    socket.sessionId = sessionId;
    
    session.users.push(socket.id);
    
    // Send current session state to joining user
    socket.emit('session-state', {
      code: session.code,
      language: session.language,
      users: session.users
    });

    // Notify others
    socket.to(sessionId).emit('user-joined', {
      userId: socket.id,
      userCount: session.users.length
    });

    console.log(`User ${socket.id} joined session ${sessionId}`);
  });

  socket.on('code-change', (data) => {
    const { sessionId, code } = data;
    const session = sessions.get(sessionId);
    
    if (session) {
      session.code = code;
      // Broadcast to all users in the session except sender
      socket.to(sessionId).emit('code-update', { code });
    }
  });

  socket.on('language-change', (data) => {
    const { sessionId, language } = data;
    const session = sessions.get(sessionId);
    
    if (session) {
      session.language = language;
      socket.to(sessionId).emit('language-update', { language });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (socket.sessionId) {
      const session = sessions.get(socket.sessionId);
      if (session) {
        session.users = session.users.filter(id => id !== socket.id);
        socket.to(socket.sessionId).emit('user-left', {
          userId: socket.id,
          userCount: session.users.length
        });
      }
    }
  });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { app, httpServer, io };

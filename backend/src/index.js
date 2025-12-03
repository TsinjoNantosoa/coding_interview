import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs'
import path from 'path'
import { exec } from 'child_process'
import pool from './db.js'
import authRoutes from './routes/auth.js'
import problemsRoutes from './routes/problems.js'
import { authenticateToken, optionalAuth } from './middleware/auth.js'

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// Serve frontend static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('../frontend/dist'));
}

// In-memory cache for active sessions (WebSocket state)
const activeSessions = new Map();

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount auth routes
app.use('/api/auth', authRoutes);

// Mount problems routes
app.use('/api/problems', problemsRoutes);
app.use('/api/submissions', problemsRoutes);
app.use('/api/user', problemsRoutes);
app.use('/api/leaderboard', problemsRoutes);

// Create new session (optionally authenticated - allows guest mode)
app.post('/api/sessions', optionalAuth, async (req, res) => {
  const sessionId = uuidv4();
  const { title, language } = req.body;
  const ownerId = req.user ? req.user.id : null; // null = guest session
  
  const defaultCode = {
    javascript: '// Start coding here...\nconsole.log("Hello World!");',
    python: '# Start coding here...\nprint("Hello World!")',
    sql: '-- Start coding here...\nSELECT * FROM users WHERE age > 18;',
    java: '// Start coding here...\npublic class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello World!");\n  }\n}'
  };

  const selectedLanguage = language || 'javascript';
  const code = defaultCode[selectedLanguage] || defaultCode.javascript;

  try {
    // Save to database
    await pool.query(
      `INSERT INTO sessions (id, owner_id, code, language, title, status)
       VALUES ($1, $2, $3, $4, $5, 'active')`,
      [sessionId, ownerId, code, selectedLanguage, title || 'Untitled Session']
    );

    // Also store in memory for WebSocket tracking
    activeSessions.set(sessionId, {
      id: sessionId,
      code,
      language: selectedLanguage,
      users: []
    });

    res.json({ 
      sessionId, 
      url: `/session/${sessionId}`,
      language: selectedLanguage
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get session details
app.get('/api/sessions/:sessionId', async (req, res) => {
  const { sessionId } = req.params;

  try {
    const result = await pool.query(
      `SELECT s.*, u.username as owner_username, u.full_name as owner_name
       FROM sessions s
       LEFT JOIN users u ON s.owner_id = u.id
       WHERE s.id = $1`,
      [sessionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update last_accessed_at
    await pool.query(
      'UPDATE sessions SET last_accessed_at = CURRENT_TIMESTAMP WHERE id = $1',
      [sessionId]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// Get user's sessions (protected route)
app.get('/api/users/sessions', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, language, status, created_at, updated_at, last_accessed_at
       FROM sessions
       WHERE owner_id = $1
       ORDER BY last_accessed_at DESC
       LIMIT 50`,
      [req.user.id]
    );

    res.json({ sessions: result.rows });
  } catch (error) {
    console.error('Error fetching user sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Update session (save code changes to DB)
app.patch('/api/sessions/:sessionId', optionalAuth, async (req, res) => {
  const { sessionId } = req.params;
  const { code, language, title, status } = req.body;

  try {
    // Build dynamic UPDATE query
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (code !== undefined) {
      updates.push(`code = $${paramCount++}`);
      values.push(code);
    }
    if (language !== undefined) {
      updates.push(`language = $${paramCount++}`);
      values.push(language);
    }
    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(sessionId);
    
    await pool.query(
      `UPDATE sessions 
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}`,
      values
    );

    res.json({ message: 'Session updated successfully' });
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({ error: 'Failed to update session' });
  }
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

  socket.on('join-session', async (sessionId) => {
    // Check if session exists in DB
    try {
      const result = await pool.query('SELECT id, code, language FROM sessions WHERE id = $1', [sessionId]);
      
      if (result.rows.length === 0) {
        socket.emit('error', 'Session not found');
        return;
      }

      const dbSession = result.rows[0];

      // Get or create active session in memory
      let session = activeSessions.get(sessionId);
      if (!session) {
        session = {
          id: sessionId,
          code: dbSession.code,
          language: dbSession.language,
          users: []
        };
        activeSessions.set(sessionId, session);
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
    } catch (error) {
      console.error('Error joining session:', error);
      socket.emit('error', 'Failed to join session');
    }
  });

  socket.on('code-change', async (data) => {
    const { sessionId, code } = data;
    const session = activeSessions.get(sessionId);
    
    if (session) {
      session.code = code;
      // Broadcast to all users in the session except sender
      socket.to(sessionId).emit('code-update', { code });
      
      // Periodically save to DB (debounced - every 5 seconds)
      if (!session.saveTimeout) {
        session.saveTimeout = setTimeout(async () => {
          try {
            await pool.query(
              'UPDATE sessions SET code = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
              [session.code, sessionId]
            );
            console.log(`Auto-saved session ${sessionId}`);
          } catch (error) {
            console.error('Error auto-saving session:', error);
          }
          session.saveTimeout = null;
        }, 5000);
      }
    }
  });

  socket.on('language-change', async (data) => {
    const { sessionId, language } = data;
    const session = activeSessions.get(sessionId);
    
    if (session) {
      session.language = language;
      socket.to(sessionId).emit('language-update', { language });
      
      // Save language change immediately to DB
      try {
        await pool.query(
          'UPDATE sessions SET language = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
          [language, sessionId]
        );
      } catch (error) {
        console.error('Error saving language change:', error);
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (socket.sessionId) {
      const session = activeSessions.get(socket.sessionId);
      if (session) {
        session.users = session.users.filter(id => id !== socket.id);
        socket.to(socket.sessionId).emit('user-left', {
          userId: socket.id,
          userCount: session.users.length
        });
        
        // Clean up empty sessions from memory after 5 minutes
        if (session.users.length === 0) {
          setTimeout(() => {
            const s = activeSessions.get(socket.sessionId);
            if (s && s.users.length === 0) {
              activeSessions.delete(socket.sessionId);
              console.log(`Cleaned up inactive session ${socket.sessionId}`);
            }
          }, 5 * 60 * 1000);
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { app, httpServer, io };

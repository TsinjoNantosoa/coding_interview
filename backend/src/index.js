import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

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

# Homework Answers - AI Dev Tools Zoomcamp Week 2

## Project: Real-Time Collaborative Coding Interview Platform

### Question 1: Initial Implementation Prompt

**My prompt to AI:**
```
Create a real-time collaborative coding interview platform with the following requirements:

Backend (Express.js):
- REST API to create and retrieve coding sessions
- WebSocket support using Socket.io for real-time collaboration
- In-memory session storage with unique session IDs
- Support for multiple users per session
- Broadcast code changes to all connected users

Frontend (React + Vite):
- Home page to create new sessions and get shareable links
- Session page with code editor
- Real-time synchronization of code changes via WebSocket
- Display connected user count
- Support for JavaScript and Python syntax highlighting
- Code execution in the browser using WebAssembly

Technical requirements:
- Use Monaco Editor for the code editor component
- Use Pyodide for Python code execution via WASM
- Ensure code execution happens only in the browser (security)
- Support real-time updates when multiple users edit simultaneously
```

### Question 2: Integration Tests

**Test command:**
```bash
npm test
```

**Alternative (backend only):**
```bash
cd backend && npm test
```

**Test results:**
- ✅ 5 integration tests passing
- REST API endpoints tested (health, session creation, session retrieval)
- WebSocket connection and session joining tested
- Tests use Jest, Supertest, and Socket.io-client

### Question 3: Running Both Client and Server

**Command in root package.json for `npm dev`:**
```json
"dev": "concurrently \"npm run server\" \"npm run client\""
```

**Full command breakdown:**
- `npm run server` → `cd backend && npm run dev` (Express server on port 3000)
- `npm run client` → `cd frontend && npm run dev` (Vite dev server on port 5173)
- Uses `concurrently` package to run both simultaneously

### Question 4: Syntax Highlighting

**Library used:**
- **@monaco-editor/react** (version ^4.6.0)

**Why this library:**
- Monaco Editor is the same editor that powers Visual Studio Code
- Built-in syntax highlighting for JavaScript, Python, and 100+ languages
- Excellent TypeScript support
- Rich API for customization
- IntelliSense and auto-completion support

**Implementation:**
```javascript
import Editor from '@monaco-editor/react'

<Editor
  height="100%"
  language={language}  // 'javascript' or 'python'
  value={code}
  theme="vs-dark"
  onChange={handleCodeChange}
  options={{
    minimap: { enabled: false },
    fontSize: 14,
    lineNumbers: 'on',
  }}
/>
```

### Question 5: Code Execution

**Library used for Python WASM:**
- **Pyodide** (version ^0.25.0)

**Why Pyodide:**
- Official Python runtime compiled to WebAssembly
- Includes NumPy, Pandas, Matplotlib, and many scientific libraries
- Runs Python code entirely in the browser (no server execution)
- Secure - code execution is sandboxed in the browser
- ~6MB download size (cached after first load)

**Implementation:**
```javascript
const { loadPyodide } = await import('pyodide')
pyodideInstance = await loadPyodide({
  indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/'
})

// Execute Python code
await pyodideInstance.runPythonAsync(code)
```

**For JavaScript:**
- Uses native `eval()` with captured `console.log` output
- Runs directly in browser without additional libraries

### Question 6: Containerization

**Base image used:**
```dockerfile
FROM node:20-alpine
```

**Dockerfile structure:**
- Multi-stage build
- Stage 1 (`frontend-build`): Build React frontend with Vite
- Stage 2 (production): Copy backend + built frontend, run Express server
- Final image size optimized with Alpine Linux
- Single container serves both frontend and backend

**Build and run:**
```bash
docker build -t coding-interview-platform .
docker run -p 3000:3000 coding-interview-platform
```

### Question 7: Deployment

**Service used:** *(To be determined - options below)*

**Recommended options:**

1. **Render** (Easiest)
   - Free tier available
   - Auto-detects Dockerfile
   - Simple GitHub integration

2. **Railway** 
   - Modern deployment platform
   - Dockerfile support
   - Free $5 monthly credit

3. **Fly.io**
   - Edge deployment
   - Excellent for WebSocket apps
   - Free tier available

4. **Heroku**
   - Classic PaaS
   - Easy deployment
   - Free tier limited

**Deployment steps (example for Render):**
1. Push code to GitHub
2. Create new Web Service on Render
3. Connect repository
4. Render auto-detects Dockerfile
5. Deploy and get public URL

### Project Structure

```
02-coding-interview/
├── backend/
│   ├── src/
│   │   └── index.js          # Express + Socket.io server
│   ├── tests/
│   │   └── integration.test.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx      # Landing page
│   │   │   └── Session.jsx   # Coding session
│   │   ├── components/
│   │   │   └── CodeExecutor.jsx  # Python/JS execution
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── Dockerfile                # Multi-stage Docker build
├── package.json             # Root with concurrently
├── README.md                # Full documentation
├── AGENTS.md                # AI assistant instructions
└── .gitignore
```

### Technologies Summary

**Backend:**
- Express.js (web server)
- Socket.io (WebSocket)
- Node.js 20+
- Jest + Supertest (testing)

**Frontend:**
- React 18
- Vite (build tool)
- Monaco Editor (code editor)
- Pyodide (Python WASM)
- Socket.io-client (WebSocket)

**DevOps:**
- Docker (containerization)
- Concurrently (run client/server)
- Node.js Alpine (base image)

### Key Features Implemented

✅ Create shareable session links
✅ Real-time code collaboration
✅ Syntax highlighting (JavaScript & Python)
✅ Safe code execution in browser (WASM)
✅ Live user count display
✅ WebSocket-based synchronization
✅ Integration tests
✅ Docker containerization
✅ Comprehensive documentation

### Running the Application

```bash
# Install dependencies
npm install
cd backend && npm install
cd ../frontend && npm install

# Run in development
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Docker
docker build -t app .
docker run -p 3000:3000 app
```

### Repository URL

[To be added after pushing to GitHub]

Repository: `https://github.com/<username>/ai-dev-tools-zoomcamp`
Homework folder: `/02-coding-interview`

---

## Reflection

This project demonstrates building a full-stack real-time application using modern web technologies. Key learnings:

1. **WebSocket Integration**: Socket.io makes real-time collaboration simple
2. **WASM for Security**: Running code in browser eliminates server-side execution risks
3. **Monaco Editor**: Professional-grade code editing experience
4. **Docker Multi-stage**: Efficient containerization for full-stack apps
5. **Testing**: Integration tests ensure WebSocket and API work together

The application is production-ready and can be deployed to any Node.js hosting platform.

# Coding Interview Platform

🎯 A real-time collaborative coding interview platform built with Express.js and React.

## Features

- ✅ **Create & Share Links**: Generate unique session links for candidates
- ✅ **Real-Time Collaboration**: Multiple users can edit code simultaneously
- ✅ **Syntax Highlighting**: Support for JavaScript, Python, SQL, and Java with Monaco Editor
- ✅ **Code Execution**: Run JavaScript and Python (with numpy, pandas, matplotlib) in the browser using WebAssembly (Pyodide)
- ✅ **Data Science Libraries**: Python comes with numpy, pandas, and matplotlib pre-loaded
- ✅ **Live Updates**: See changes from all participants in real-time via WebSocket

## Tech Stack

### Backend
- **Express.js** - Web server
- **Socket.io** - Real-time WebSocket communication
- **Node.js** - Runtime environment

### Frontend
- **React** - UI framework
- **Vite** - Build tool and dev server
- **Monaco Editor** (@monaco-editor/react) - Code editor with syntax highlighting
- **Pyodide** - Python runtime in WebAssembly for browser code execution
- **Socket.io-client** - WebSocket client

### Testing
- **Jest** - Backend testing framework
- **Supertest** - API integration testing
- **Vitest** - Frontend testing

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Clone and Install

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Running the Application

### Development Mode (Both Client & Server)

From the root directory:

```bash
npm run dev
```

This uses `concurrently` to run both backend (port 3000) and frontend (port 5173) simultaneously.

### Run Separately

Backend only:
```bash
npm run server
# or
cd backend && npm run dev
```

Frontend only:
```bash
npm run client
# or
cd frontend && npm run dev
```

### Production Build

```bash
# Build frontend
npm run build

# Start production server
npm start
```

## Testing

Run integration tests:

```bash
npm test
```

Or test backend specifically:
```bash
cd backend
npm test
```

## Docker

Build and run with Docker:

```bash
# Build image
docker build -t coding-interview-platform .

# Run container
docker run -p 3000:3000 coding-interview-platform
```

Access at `http://localhost:3000`

### Java execution (optional)

The project supports executing Java code via a backend runner that uses Docker to compile and run submitted Java code in an isolated container (`openjdk:17`).

- Requirements: Docker must be installed and the backend process must have permission to run Docker.
- For safety the runner disables network access inside the container, sets memory and CPU limits, and limits execution time.
- To enable Java execution, simply call the `POST /api/execute/java` endpoint with a JSON body `{ "code": "<your Java code>" }`.

Example (curl):
```bash
curl -X POST http://localhost:3000/api/execute/java \\
  -H "Content-Type: application/json" \\
  -d '{"code": "public class Main { public static void main(String[] args) { System.out.println(\"Hello\"); } }"}'
```

Security note: Running arbitrary code on the server has risks. The Docker-based approach mitigates many risks but please only run in a trusted environment or add further sandboxing controls (user namespaces, seccomp, additional resource caps) before exposing publicly.

## Usage

1. Open the application in your browser
2. Click "Create New Session" 
3. Share the generated URL with candidates
4. All participants can:
   - Edit code in real-time
   - Switch between JavaScript and Python
   - Run code directly in the browser
   - See live updates from other users

## Project Structure

```
02-coding-interview/
├── backend/
│   ├── src/
│   │   └── index.js          # Express server + Socket.io
│   ├── tests/
│   │   └── integration.test.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx      # Landing page
│   │   │   └── Session.jsx   # Coding session
│   │   ├── components/
│   │   │   └── CodeExecutor.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── Dockerfile
├── package.json              # Root with concurrently script
└── README.md
```

## API Endpoints

### REST API

- `GET /api/health` - Health check
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:sessionId` - Get session details

### WebSocket Events

**Client → Server:**
- `join-session` - Join a coding session
- `code-change` - Broadcast code changes
- `language-change` - Change programming language

**Server → Client:**
- `session-state` - Initial session state
- `code-update` - Code changed by another user
- `language-update` - Language changed
- `user-joined` - New user joined
- `user-left` - User disconnected

## Environment Variables

Backend (`.env`):
```
PORT=3000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## Homework Answers

### Question 1: Initial Prompt
```
Create a real-time collaborative coding interview platform with:
- Backend: Express.js with Socket.io for WebSocket
- Frontend: React with Vite
- Features: Create shareable session links, real-time code editing, 
  syntax highlighting for JS/Python, safe code execution in browser
- Use Monaco Editor for the code editor
- Use Pyodide for Python execution via WASM
```

### Question 2: Test Command
```bash
npm test
```

### Question 3: Concurrent Dev Command
```json
"dev": "concurrently \"npm run server\" \"npm run client\""
```

### Question 4: Syntax Highlighting Library
**@monaco-editor/react** (Monaco Editor - the editor powering VS Code)

### Question 5: Python WASM Library
**Pyodide** - Python runtime compiled to WebAssembly

### Question 6: Base Docker Image
**node:20-alpine** (multi-stage build with frontend-build and production stages)

### Question 7: Deployment Service
*(To be filled after deployment - options: Render, Railway, Fly.io, Heroku, etc.)*

## License

MIT

## Contributing

Feel free to submit issues and pull requests!

# AGENTS.md - AI Assistant Instructions

This file contains instructions for AI assistants to help with common development tasks.

## Git Workflow

### Regular Commits

Commit your work frequently to track progress:

```bash
# Check status
git status

# Add all changes
git add .

# Commit with descriptive message
git commit -m "feat: add real-time collaboration with Socket.io"

# Push to remote
git push origin main
```

### Commit Message Convention

Use conventional commits format:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `test:` - Test additions or changes
- `refactor:` - Code refactoring
- `style:` - Code style changes (formatting)
- `chore:` - Maintenance tasks

### Examples

```bash
git commit -m "feat: implement Monaco Editor integration"
git commit -m "feat: add Pyodide for Python execution"
git commit -m "test: add WebSocket integration tests"
git commit -m "docs: update README with deployment instructions"
git commit -m "fix: resolve code synchronization issue"
```

## Development Commands

### Setup
```bash
npm install                    # Install root dependencies
cd backend && npm install      # Install backend deps
cd frontend && npm install     # Install frontend deps
```

### Running
```bash
npm run dev                    # Run both client & server
npm run server                 # Run backend only
npm run client                 # Run frontend only
```

### Testing
```bash
npm test                       # Run all tests
cd backend && npm test         # Backend tests only
```

### Building
```bash
npm run build                  # Build frontend for production
docker build -t app .          # Build Docker image
```

## Deployment

### Option 1: Render
1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `npm install && cd frontend && npm install && npm run build`
4. Set start command: `cd backend && npm start`
5. Add environment variable: `NODE_ENV=production`

### Option 2: Railway
1. New Project → Deploy from GitHub
2. Add environment variables
3. Railway auto-detects Dockerfile

### Option 3: Fly.io
```bash
flyctl launch
flyctl deploy
```

## Troubleshooting

### Port Already in Use
```bash
# Find process on port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### WebSocket Connection Issues
- Check CORS settings in backend
- Verify `CLIENT_URL` in `.env`
- Ensure Socket.io versions match

### Pyodide Loading Slowly
- Pyodide is ~6MB, first load takes time
- Consider showing loading indicator
- Cache is used for subsequent loads

## Code Style

- Use ES6+ features
- Follow React hooks best practices
- Keep components small and focused
- Add comments for complex logic
- Write tests for new features

## AI Assistant Usage Tips

When asking AI for help:

1. **Be specific**: "Add error handling to WebSocket connection in Session.jsx"
2. **Provide context**: Include relevant file names and error messages
3. **Break down tasks**: Ask for one feature at a time
4. **Review output**: Always understand the code before committing
5. **Iterate**: If first solution doesn't work, provide error details

## Next Steps

- [ ] Add user authentication
- [ ] Implement code history/undo
- [ ] Add support for more languages (Java, C++, Go)
- [ ] Implement video/audio chat
- [ ] Add session recording/playback
- [ ] Improve mobile responsiveness
- [ ] Add admin dashboard for session management
- [ ] Implement rate limiting
- [ ] Add analytics and monitoring

## Resources

- [Express.js Docs](https://expressjs.com/)
- [Socket.io Docs](https://socket.io/docs/v4/)
- [React Docs](https://react.dev/)
- [Monaco Editor API](https://microsoft.github.io/monaco-editor/api/)
- [Pyodide Docs](https://pyodide.org/)

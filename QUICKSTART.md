# 🚀 Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn

## Installation (5 minutes)

```bash
# 1. Install all dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 2. Create environment files (optional)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Run the application
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Test the Application

```bash
# Run integration tests
npm test
```

## Using the Platform

1. Open http://localhost:5173
2. Click "Create New Session"
3. Copy the session URL
4. Open the URL in another browser tab/window
5. Start coding - see real-time updates in both windows!

## Code Execution

### JavaScript
```javascript
console.log("Hello World!");
const sum = (a, b) => a + b;
console.log(sum(5, 3));
```

### Python
```python
print("Hello from Python!")
for i in range(5):
    print(f"Count: {i}")
```

## Docker (Alternative)

```bash
# Build
docker build -t coding-interview .

# Run
docker run -p 3000:3000 coding-interview

# Access at http://localhost:3000
```

## Troubleshooting

### Port already in use?
```bash
# Kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

### Tests failing?
```bash
# Make sure NODE_OPTIONS is set
NODE_OPTIONS=--experimental-vm-modules npm test
```

### Pyodide not loading?
- Wait ~10 seconds on first load (6MB download)
- Check browser console for errors
- Ensure internet connection (CDN required)

## Next Steps

- Read `README.md` for full documentation
- Check `AGENTS.md` for development workflow
- See `HOMEWORK_ANSWERS.md` for homework solutions
- Deploy to Render, Railway, or Fly.io

## Support

For issues or questions:
1. Check the README.md
2. Review error messages in browser console
3. Ensure all dependencies are installed
4. Try restarting both servers

Enjoy coding! 🎯

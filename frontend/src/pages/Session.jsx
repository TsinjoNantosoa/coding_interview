import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import Editor from '@monaco-editor/react'
import CodeExecutor from '../components/CodeExecutor'
import './Session.css'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'

function Session() {
  const { sessionId } = useParams()
  const [code, setCode] = useState('// Loading...')
  const [language, setLanguage] = useState('javascript')
  const [output, setOutput] = useState('')
  const [userCount, setUserCount] = useState(1)
  const [connected, setConnected] = useState(false)
  const socketRef = useRef(null)
  const editorRef = useRef(null)

  useEffect(() => {
    // Fetch initial session state
    fetch(`/api/sessions/${sessionId}`)
      .then(res => res.json())
      .then(data => {
        setCode(data.code)
        setLanguage(data.language)
      })
      .catch(err => console.error('Failed to fetch session:', err))

    // Connect to WebSocket
    const socket = io(SOCKET_URL)
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-session', sessionId)
    })

    socket.on('session-state', (data) => {
      setCode(data.code)
      setLanguage(data.language)
      setUserCount(data.users.length)
    })

    socket.on('code-update', (data) => {
      setCode(data.code)
    })

    socket.on('language-update', (data) => {
      setLanguage(data.language)
    })

    socket.on('user-joined', (data) => {
      setUserCount(data.userCount)
    })

    socket.on('user-left', (data) => {
      setUserCount(data.userCount)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    return () => {
      socket.disconnect()
    }
  }, [sessionId])

  const handleCodeChange = (value) => {
    setCode(value)
    if (socketRef.current && connected) {
      socketRef.current.emit('code-change', { sessionId, code: value })
    }
  }

  const handleLanguageChange = (e) => {
    const newLang = e.target.value
    setLanguage(newLang)
    if (socketRef.current && connected) {
      socketRef.current.emit('language-change', { sessionId, language: newLang })
    }
  }

  const copySessionLink = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    alert('Session link copied to clipboard!')
  }

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor
  }

  return (
    <div className="session">
      <div className="session-header">
        <div className="session-info">
          <h2>Coding Session</h2>
          <span className={`status ${connected ? 'connected' : 'disconnected'}`}>
            {connected ? '● Connected' : '○ Disconnected'}
          </span>
          <span className="users">👥 {userCount} user{userCount !== 1 ? 's' : ''}</span>
        </div>
        
        <div className="controls">
          <select value={language} onChange={handleLanguageChange}>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="sql">SQL</option>
            <option value="java">Java</option>
          </select>
          <button onClick={copySessionLink}>📋 Copy Link</button>
        </div>
      </div>

      <div className="session-content">
        <div className="editor-container">
          <Editor
            height="100%"
            language={language}
            value={code}
            theme="vs-dark"
            onChange={handleCodeChange}
            onMount={handleEditorDidMount}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        <div className="output-container">
          <CodeExecutor 
            code={code} 
            language={language}
            onOutput={setOutput}
          />
          <div className="output">
            <h3>Output</h3>
            {output && output.includes('<table') ? (
              <div dangerouslySetInnerHTML={{ __html: output }} />
            ) : (
              <pre>{output || 'Run code to see output...'}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Session

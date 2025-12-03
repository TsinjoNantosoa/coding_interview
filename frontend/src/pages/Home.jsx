import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Home.css'

function Home() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()

  const createSession = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json' }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers
      })
      const data = await response.json()
      navigate(`/session/${data.sessionId}`)
    } catch (error) {
      console.error('Failed to create session:', error)
      alert('Failed to create session. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="home">
      <div className="home-container">
        <div style={{ textAlign: 'right', marginBottom: '20px' }}>
          {isAuthenticated ? (
            <div>
              <span style={{ color: '#4ec9b0', marginRight: '15px' }}>
                👤 {user?.username}
              </span>
              <button 
                onClick={() => navigate('/dashboard')}
                style={{
                  padding: '8px 16px',
                  background: '#4ec9b0',
                  color: '#1e1e1e',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                My Dashboard
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => navigate('/login')}
                style={{
                  padding: '8px 16px',
                  background: 'transparent',
                  color: '#4ec9b0',
                  border: '1px solid #4ec9b0',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Login
              </button>
              <button 
                onClick={() => navigate('/signup')}
                style={{
                  padding: '8px 16px',
                  background: '#4ec9b0',
                  color: '#1e1e1e',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        <h1>🎯 Coding Interview Platform</h1>
        <p className="subtitle">Practice coding problems and prepare for technical interviews</p>
        
        <div className="home-actions">
          <button
            className="btn-primary-large"
            onClick={() => navigate('/problems')}
          >
            📚 Browse Problems
          </button>
          <button
            className="btn-secondary-large"
            onClick={createSession}
            disabled={loading}
          >
            {loading ? 'Creating...' : '💻 Start Collaborative Session'}
          </button>
        </div>
        
        <div className="features">
          <div className="feature">
            <span className="icon">📝</span>
            <span>10+ LeetCode-style problems</span>
          </div>
          <div className="feature">
            <span className="icon">🔗</span>
            <span>Real-time collaboration</span>
          </div>
          <div className="feature">
            <span className="icon">⚡</span>
            <span>Instant code execution</span>
          </div>
          <div className="feature">
            <span className="icon">📊</span>
            <span>Track your progress</span>
          </div>
          <div className="feature">
            <span className="icon">🏆</span>
            <span>Global leaderboard</span>
          </div>
        </div>

        <div className="language-support">
          <h3>Supported Languages</h3>
          <div className="languages">
            <span className="lang-badge">JavaScript</span>
            <span className="lang-badge">Python</span>
            <span className="lang-badge">Java</span>
            <span className="lang-badge">SQL</span>
          </div>
        </div>

        <div className="info">
          <p>Practice with LeetCode-style problems or start a collaborative coding session</p>
          {isAuthenticated ? (
            <p style={{ color: '#4ec9b0', marginTop: '15px' }}>
              Welcome back, <strong>{user?.username}</strong>! Ready to solve some problems? 🚀
            </p>
          ) : (
            <p style={{ color: '#4ec9b0', marginTop: '15px' }}>
              💡 <strong>Tip:</strong> Create an account to track your progress and save your solutions
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home

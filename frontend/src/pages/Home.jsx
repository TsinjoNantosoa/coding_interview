import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const createSession = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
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
        <h1>🎯 Coding Interview Platform</h1>
        <p className="subtitle">Real-time collaborative coding sessions</p>
        
        <div className="features">
          <div className="feature">
            <span className="icon">🔗</span>
            <span>Share session links</span>
          </div>
          <div className="feature">
            <span className="icon">⚡</span>
            <span>Real-time collaboration</span>
          </div>
          <div className="feature">
            <span className="icon">🎨</span>
            <span>Syntax highlighting</span>
          </div>
          <div className="feature">
            <span className="icon">🚀</span>
            <span>Run code in browser</span>
          </div>
        </div>

        <button 
          onClick={createSession} 
          disabled={loading}
          className="create-btn"
        >
          {loading ? 'Creating...' : 'Create New Session'}
        </button>

        <div className="info">
          <p>Create a session and share the link with candidates</p>
          <p>Everyone can edit code and see updates in real-time</p>
        </div>
      </div>
    </div>
  )
}

export default Home

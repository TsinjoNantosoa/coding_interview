import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Dashboard.css'

function Dashboard() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, logout, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchSessions()
  }, [token])

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/users/sessions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch sessions')
      }

      const data = await response.json()
      setSessions(data.sessions)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const createNewSession = async () => {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: 'New Session' })
      })

      const data = await response.json()
      navigate(`/session/${data.sessionId}`)
    } catch (err) {
      alert('Failed to create session: ' + err.message)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const getLanguageColor = (lang) => {
    const colors = {
      javascript: '#f7df1e',
      python: '#3776ab',
      java: '#007396',
      sql: '#e38c00'
    }
    return colors[lang] || '#888'
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading your sessions...</p>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-left">
          <h1>📊 My Sessions</h1>
          <p className="dashboard-subtitle">
            Welcome back, <strong>{user?.full_name || user?.username}</strong>!
          </p>
        </div>
        <div className="dashboard-header-right">
          <button className="btn-new-session" onClick={createNewSession}>
            ➕ New Session
          </button>
          <button className="btn-logout" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </header>

      {error && (
        <div className="dashboard-error">
          ❌ {error}
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="dashboard-empty">
          <div className="empty-icon">📝</div>
          <h2>No sessions yet</h2>
          <p>Create your first coding session to get started!</p>
          <button className="btn-primary" onClick={createNewSession}>
            Create First Session
          </button>
        </div>
      ) : (
        <div className="sessions-grid">
          {sessions.map((session) => (
            <Link
              key={session.id}
              to={`/session/${session.id}`}
              className="session-card"
            >
              <div className="session-card-header">
                <h3>{session.title || 'Untitled Session'}</h3>
                <span 
                  className="session-language"
                  style={{ backgroundColor: getLanguageColor(session.language) }}
                >
                  {session.language}
                </span>
              </div>
              
              <div className="session-card-meta">
                <span className="session-date">
                  📅 {formatDate(session.last_accessed_at || session.created_at)}
                </span>
                <span className={`session-status status-${session.status}`}>
                  {session.status === 'active' && '🟢'}
                  {session.status === 'completed' && '✅'}
                  {session.status === 'archived' && '📦'}
                  {' '}{session.status}
                </span>
              </div>

              <div className="session-card-footer">
                <span className="session-id">ID: {session.id.slice(0, 8)}...</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="dashboard-footer">
        <Link to="/">← Back to Home</Link>
      </div>
    </div>
  )
}

export default Dashboard

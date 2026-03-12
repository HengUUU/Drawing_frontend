import { useState, useEffect } from 'react'
import './Dashboard.css'

function Dashboard({ onNavigate, onInitialize }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [initializing, setInitializing] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [resetting, setResetting] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        setError('Failed to fetch statistics')
      }
    } catch (err) {
      setError('Connection error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInitialize = async () => {
    setInitializing(true)
    try {
      const response = await fetch('/api/init-tasks', {
        method: 'POST'
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Tasks initialized:', data)
        fetchStats()
        onInitialize?.()
      } else if (response.status === 409) {
        console.log('Tasks already initialized')
        fetchStats()
      } else {
        setError('Failed to initialize tasks')
      }
    } catch (err) {
      setError('Initialization error: ' + err.message)
    } finally {
      setInitializing(false)
    }
  }

  const handleReset = async () => {
    setResetting(true)
    try {
      // First get confirmation about what will be deleted
      const confirmResponse = await fetch('/api/reset-database?confirm=false', {
        method: 'POST'
      })
      
      if (confirmResponse.ok) {
        const confirmData = await confirmResponse.json()
        console.log('Will delete:', confirmData)
      }
      
      // Now actually reset
      const response = await fetch('/api/reset-database?confirm=true', {
        method: 'POST'
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Database reset:', data)
        setShowResetConfirm(false)
        setError(null)
        fetchStats()
      } else {
        setError('Failed to reset database')
      }
    } catch (err) {
      setError('Reset error: ' + err.message)
    } finally {
      setResetting(false)
    }
  }

  const conditionMap = {
    0: 'Clean',
    1: 'Slight Overlap',
    2: 'Strong Overlap'
  }

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 Stroke Dataset Manager</h1>
        <p>Professional Data Collection Tool</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {!stats?.is_initialized ? (
        <div className="init-section">
          <div className="init-card">
            <h2>🚀 Initialize Dataset</h2>
            <p>
              Ready to start collecting? Initialize 3000 drawing tasks 
              (1000 random numbers × 3 conditions)
            </p>
            <button
              onClick={handleInitialize}
              disabled={initializing}
              className="btn-init"
            >
              {initializing ? 'Initializing...' : 'Initialize Tasks'}
            </button>
          </div>
        </div>
      ) : (
        <div className="dashboard-content">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">{stats.total_tasks}</div>
              <div className="stat-desc">3000 total drawings</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Completed</div>
              <div className="stat-value">{stats.completed_tasks}</div>
              <div className="stat-desc">{stats.progress_percentage}% done</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Remaining</div>
              <div className="stat-value">{stats.remaining_tasks}</div>
              <div className="stat-desc">Tasks to draw</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Collected</div>
              <div className="stat-value">{stats.collected_drawings}</div>
              <div className="stat-desc">Drawings saved</div>
            </div>
          </div>

          <div className="progress-section">
            <h3>Progress</h3>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${stats.progress_percentage}%`
                }}
              />
            </div>
            <p className="progress-text">
              {stats.progress_percentage}% Complete
            </p>
          </div>

          <div className="conditions-info">
            <h3>📝 Writing Conditions</h3>
            <div className="conditions-grid">
              {Object.entries(conditionMap).map(([key, name]) => (
                <div key={key} className="condition-item">
                  <div className="condition-icon">{parseInt(key) + 1}</div>
                  <div className="condition-name">{name}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="action-buttons">
            <button
              onClick={() => onNavigate('draw')}
              className="btn btn-primary"
            >
              ✏️ Start Drawing
            </button>
            <button
              onClick={() => onNavigate('view')}
              className="btn btn-secondary"
            >
              📊 View Collected Data
            </button>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn btn-reset"
              title="Reset database and all data"
            >
              🔄 Reset Database
            </button>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="modal-content confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h2>⚠️ Reset Database?</h2>
            <p style={{ color: '#d32f2f', fontWeight: 'bold', marginBottom: '15px' }}>
              This will DELETE all drawings and tasks! This cannot be undone.
            </p>
            <p>You will need to reinitialize tasks after reset.</p>
            <div className="confirm-buttons">
              <button 
                onClick={() => setShowResetConfirm(false)} 
                className="btn-cancel"
                disabled={resetting}
              >
                Keep Data
              </button>
              <button 
                onClick={handleReset} 
                className="btn-confirm-delete"
                disabled={resetting}
              >
                {resetting ? 'Resetting...' : 'Reset Database'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

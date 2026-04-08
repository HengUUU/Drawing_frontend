import { useState, useEffect } from 'react'
import DrawingCanvas from './components/DrawingCanvas'
import TaskDisplay from './components/TaskDisplay'
import Dashboard from './components/Dashboard'
import DataViewer from './components/DataViewer'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [currentTask, setCurrentTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (currentView === 'draw') {
      fetchNextTask()
    }
  }, [currentView])

  const fetchNextTask = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/drawing-task')
      if (response.ok) {
        const task = await response.json()
        setCurrentTask(task)
      } else if (response.status === 404) {
        setError('All tasks completed! 🎉')
      } else {
        setError('Failed to fetch task')
      }
    } catch (err) {
      setError('Connection error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitDrawing = async (strokeData) => {
    try {
      const formData = new FormData();
      formData.append('label', currentTask.label);
      formData.append('status', currentTask.status);
      formData.append('coordinates_str', JSON.stringify(strokeData.coordinates));
      formData.append('draw_time', strokeData.draw_time);
      formData.append('stroke_count', strokeData.stroke_count);
      formData.append('image', strokeData.imageBlob, 'drawing.png');

      const response = await fetch('/api/stroke-data', {
        method: 'POST',
        // Do NOT set Content-Type header manually here; let browser set it and the boundary map
        body: formData
      })

      if (response.ok) {
        console.log('✓ Drawing submitted successfully')
        fetchNextTask()
      } else {
        const data = await response.json()
        setError(data.detail || 'Failed to submit drawing')
      }
    } catch (err) {
      setError('Submission error: ' + err.message)
    }
  }

  const handleNavigate = (view) => {
    setCurrentView(view)
  }

  if (currentView === 'dashboard') {
    return (
      <div className="app">
        <Dashboard onNavigate={handleNavigate} />
      </div>
    )
  }

  if (currentView === 'view') {
    return (
      <div className="app">
        <DataViewer onNavigate={handleNavigate} />
      </div>
    )
  }

  if (currentView === 'draw') {
    if (loading && !currentTask) {
      return <div className="loading">Loading...</div>
    }

    return (
      <div className="app">
        <div className="container">
          <header className="header">
            <button onClick={() => setCurrentView('dashboard')} className="btn-back-home">
              ← Dashboard
            </button>
            <h1>✏️ Stroke Dataset Drawing</h1>
          </header>

          {error && <div className="error-banner">{error}</div>}

          {currentTask && (
            <>
              <TaskDisplay task={currentTask} />
              <DrawingCanvas
                task={currentTask}
                onSubmit={handleSubmitDrawing}
              />
            </>
          )}
        </div>
      </div>
    )
  }
}

export default App

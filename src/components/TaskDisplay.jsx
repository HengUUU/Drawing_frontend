import './TaskDisplay.css'

function TaskDisplay({ task }) {
  const conditionMap = {
    0: 'Clean (digits separated)',
    1: 'Slight Overlap (digits touch slightly)',
    2: 'Strong Overlap (digits overlap significantly)'
  }

  return (
    <div className="task-display">
      <div className="task-card">
        <div className="task-label">
          <h2>{task.label}</h2>
        </div>
        <div className="task-condition">
          <p className="label">Condition:</p>
          <p className="value">{conditionMap[task.status]}</p>
        </div>
      </div>
    </div>
  )
}

export default TaskDisplay

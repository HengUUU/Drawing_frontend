import './TaskDisplay.css'

const convertToKhmerNumerals = (text) => {
  const arabicToKhmer = {
    '0':'០','1':'១','2':'២','3':'៣','4':'៤',
    '5':'៥','6':'៦','7':'៧','8':'៨','9':'៩'
  }

  return String(text).replace(/[0-9]/g, d => arabicToKhmer[d])
}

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
          <h2>{convertToKhmerNumerals(task.label)}</h2>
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
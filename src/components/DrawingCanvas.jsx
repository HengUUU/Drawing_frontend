import { useRef, useState, useEffect } from 'react'
import './DrawingCanvas.css'

function DrawingCanvas({ task, onSubmit }) {
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [startTime] = useState(Date.now())
  const [strokes, setStrokes] = useState([])
  const [currentStroke, setCurrentStroke] = useState([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [task])

  const startDrawing = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setIsDrawing(true)
    setCurrentStroke([[x, y]])

    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e) => {
    if (!isDrawing) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setCurrentStroke(prev => [...prev, [x, y]])

    const ctx = canvas.getContext('2d')
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    if (!isDrawing || currentStroke.length === 0) return

    setIsDrawing(false)
    setStrokes(prev => [...prev, currentStroke])
    setCurrentStroke([])

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.closePath()
  }

  const handleSubmit = () => {
    if (strokes.length === 0) {
      alert('Please draw something first!')
      return
    }

    const drawTime = (Date.now() - startTime) / 1000
    const canvas = canvasRef.current
    canvas.toBlob((blob) => {
      onSubmit({
        coordinates: strokes.flat(),
        draw_time: drawTime,
        stroke_count: strokes.length,
        imageBlob: blob
      })
    }, 'image/png')
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setStrokes([])
    setCurrentStroke([])
  }

  return (
    <div className="drawing-section">
    <canvas
      ref={canvasRef}
      width={600}
      height={400}
      onPointerDown={startDrawing}
      onPointerMove={draw}
      onPointerUp={stopDrawing}
      onPointerLeave={stopDrawing}
      style={{ touchAction: 'none' }} // VERY IMPORTANT
      className="canvas"
    />
      <div className="canvas-info">
        <p>Strokes: {strokes.length}</p>
      </div>
      <div className="button-group">
        <button onClick={handleSubmit} className="btn btn-submit">
          Submit Drawing
        </button>
        <button onClick={clearCanvas} className="btn btn-clear">
          Clear
        </button>
      </div>
    </div>
  )
}

export default DrawingCanvas

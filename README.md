# Stroke Dataset Drawing Tool - Frontend

A React + Vite web application for collecting hand-drawn stroke data with different handwriting conditions.

## Features

✅ **Canvas Drawing**: Draw numbers (2-3 digits) on a clean canvas  
✅ **Task Management**: Get random numbers to draw with different conditions  
✅ **Real-time Submission**: Submit drawings and automatically get the next task  
✅ **Progress Tracking**: See how many drawings you've completed  
✅ **Beautiful UI**: Modern, responsive design with gradient backgrounds  

## Project Structure

```
Stroke_Frontend/
├── src/
│   ├── components/
│   │   ├── DrawingCanvas.jsx      # Canvas drawing interface
│   │   ├── DrawingCanvas.css
│   │   ├── TaskDisplay.jsx        # Shows current number to draw
│   │   └── TaskDisplay.css
│   ├── App.jsx                    # Main app component
│   ├── App.css
│   ├── main.jsx                   # React entry point
│   └── index.css                  # Global styles
├── index.html                     # HTML template
├── vite.config.js                 # Vite configuration
├── package.json
└── README.md
```

## Installation & Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Start development server:**
```bash
npm run dev
```

3. **Open in browser:**
```
http://localhost:3000
```

4. **Build for production:**
```bash
npm run build
```

## How to Use

1. **Load a Task**: Click "Next Task" or let it auto-load
2. **Read the Number**: See which number you need to draw
3. **Check Condition**: Read the writing condition (clean, slight overlap, or strong overlap)
4. **Draw**: Use your mouse to draw the number on the canvas
5. **Submit**: Click "Submit Drawing" to save and get the next task
6. **Clear**: Click "Clear" if you made a mistake

## API Integration

The frontend connects to the backend API running on `http://localhost:8000`:

- **GET /drawing-task** - Get the next task
- **POST /stroke-data** - Submit a completed drawing
- **POST /init-tasks** - Initialize all tasks (runs once on startup)

## Requirements

- Backend API running on `http://localhost:8000`
- Node.js 16+ and npm

## Troubleshooting

### Connection Error?
- Make sure the backend is running: `docker-compose up` in Stroke_Backend folder
- Check that port 8000 is accessible

### Drawing Not Saving?
- Check browser console for errors (F12)
- Verify backend is receiving requests

### Tasks Not Loading?
- Wait a moment for initialization
- Refresh the page

## Tech Stack

- **React 18** - UI framework
- **Vite** - Fast build tool
- **Canvas API** - Drawing functionality
- **Fetch API** - Backend communication

## Notes

- All drawings are stored in the PostgreSQL database
- Each drawing captures: coordinates, time taken, and number of strokes
- The backend automatically marks tasks as completed
- Trying to submit twice for the same task returns a 409 Conflict error

---

**Made with ❤️ for stroke dataset collection**

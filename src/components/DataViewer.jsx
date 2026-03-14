import { useState, useEffect } from 'react'
import './DataViewer.css'

function DataViewer({ onNavigate }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [selectedDrawing, setSelectedDrawing] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(false)

  const convertToKhmerNumerals = (text) => {
    const arabicToKhmer = {
      '0': '០',
      '1': '១',
      '2': '២',
      '3': '៣',
      '4': '៤',
      '5': '៥',
      '6': '៦',
      '7': '៧',
      '8': '៨',
      '9': '៩'
    }

    return String(text).replace(/[0-9]/g, (digit) => arabicToKhmer[digit])
  }

  const itemsPerPage = 10

  useEffect(() => {
    fetchData((currentPage - 1) * itemsPerPage)
  }, [currentPage])

  const fetchData = async (skip) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `/api/collected-data?skip=${skip}&limit=${itemsPerPage}`
      )
      if (response.ok) {
        const result = await response.json()
        setData(result.data)
        setTotalItems(result.total)
      } else {
        setError('Failed to fetch data')
      }
    } catch (err) {
      setError('Connection error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchDrawingDetail = async (drawingId) => {
    try {
      const response = await fetch(`/api/collected-data/${drawingId}`)
      if (response.ok) {
        const detail = await response.json()
        setSelectedDrawing(detail)
        setShowDetail(true)
      }
    } catch (err) {
      setError('Failed to fetch drawing details')
    }
  }

  const handleDelete = async (drawingId, label) => {
    setDeleting(true)
    try {
      const response = await fetch(`/api/delete-drawing/${drawingId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setDeleteConfirm(null)
        // Refresh the data
        fetchData((currentPage - 1) * itemsPerPage)
      } else {
        setError('Failed to delete drawing')
      }
    } catch (err) {
      setError('Connection error: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleExport = async (format) => {
    setExporting(true)
    try {
      const response = await fetch(`/api/export-data?format=${format}`)
      if (response.ok) {
        // Create blob and download
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        
        // Get filename from Content-Disposition header
        const disposition = response.headers.get('Content-Disposition')
        const filename = disposition
          ? disposition.split("filename=")[1].replace(/"/g, '')
          : `stroke_data.${format}`
        
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        setError('Failed to export data')
      }
    } catch (err) {
      setError('Export error: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const conditionColors = {
    0: '#4CAF50',
    1: '#2196F3',
    2: '#FF9800'
  }

  const statusNames = ['Clean', 'Slight Overlap', 'Strong Overlap']

  if (loading && data.length === 0) {
    return <div className="viewer-loading">Loading data...</div>
  }

  return (
    <div className="data-viewer">
      <div className="viewer-header">
        <button onClick={() => onNavigate('dashboard')} className="btn-back">
          ← Back to Dashboard
        </button>
        <h1>📊 Collected Data Viewer</h1>
        <p>Total drawings: {totalItems}</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {data.length === 0 ? (
        <div className="no-data">
          <p>No data collected yet. Start drawing to collect data!</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Number</th>
                  <th>Condition</th>
                  <th>Points</th>
                  <th>Time (s)</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className="id-cell">#{item.id}</td>
                    <td className="label-cell">
                      <span className="label-badge">{convertToKhmerNumerals(item.label)}</span>
                    </td>
                    <td>
                      <span
                        className="condition-badge"
                        style={{ backgroundColor: conditionColors[item.status] }}
                      >
                        {item.status_name}
                      </span>
                    </td>
                    <td className="number-cell">{item.coordinates_count}</td>
                    <td className="number-cell">
                      {item.draw_time ? item.draw_time.toFixed(2) : '-'}
                    </td>
                    <td className="date-cell">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : '-'}
                    </td>
                    <td>
                      <button
                        onClick={() => fetchDrawingDetail(item.id)}
                        className="btn-view"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(item.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              Next →
            </button>
          </div>
        </>
      )}

      {showDetail && selectedDrawing && (
        <DrawingDetail drawing={selectedDrawing} onClose={() => setShowDetail(false)} />
      )}

      {deleteConfirm !== null && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h2>⚠️ Delete Drawing?</h2>
            <p>This action cannot be undone. Are you sure you want to delete this drawing?</p>
            <div className="confirm-buttons">
              <button 
                onClick={() => setDeleteConfirm(null)} 
                className="btn-cancel"
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirm)} 
                className="btn-confirm-delete"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="action-footer">
        <button onClick={() => onNavigate('draw')} className="btn btn-primary">
          ✏️ Continue Drawing
        </button>
        <div className="export-section">
          <h3>📥 Export Data</h3>
          <button 
            onClick={() => handleExport('csv')} 
            className="btn btn-export-csv"
            disabled={exporting}
          >
            📊 CSV (Excel)
          </button>
          <button 
            onClick={() => handleExport('json')} 
            className="btn btn-export-json"
            disabled={exporting}
          >
            📋 JSON (Full Data)
          </button>
        </div>
      </div>
    </div>
  )
}

function DrawingDetail({ drawing, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="modal-close">×</button>
        
        <h2>Drawing Details - #{drawing.id}</h2>
        
        <div className="detail-grid">
          <div className="detail-item">
            <label>Number Drawn</label>
            <div className="detail-value large">{convertToKhmerNumerals(drawing.label)}</div>
          </div>
          
          <div className="detail-item">
            <label>Condition</label>
            <div className="detail-value">{drawing.status_name}</div>
          </div>
          
          <div className="detail-item">
            <label>Coordinate Points</label>
            <div className="detail-value">{drawing.coordinates_count}</div>
          </div>
          
          <div className="detail-item">
            <label>Draw Time</label>
            <div className="detail-value">
              {drawing.draw_time ? drawing.draw_time.toFixed(2) : '-'} seconds
            </div>
          </div>
          
          <div className="detail-item">
            <label>Stroke Count</label>
            <div className="detail-value">{drawing.stroke_count}</div>
          </div>
          
          <div className="detail-item">
            <label>Submitted</label>
            <div className="detail-value">
              {new Date(drawing.created_at).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="coordinates-section">
          <h3>Coordinate Data</h3>
          <div className="coordinates-list">
            {drawing.coordinates && drawing.coordinates.slice(0, 20).map((coord, idx) => (
              <span key={idx} className="coordinate-item">
                [{coord[0]}, {coord[1]}]
              </span>
            ))}
            {drawing.coordinates && drawing.coordinates.length > 20 && (
              <span className="coordinate-item more">
                ... and {drawing.coordinates.length - 20} more points
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DataViewer

import { useEffect, useState } from 'react'
import { fetchUtilizationReport, fetchMaintenanceFrequency, fetchAllocationSummary, fetchBookingHeatmap } from '../api'

function ReportsPage({ token }) {
  const [utilization, setUtilization] = useState(null)
  const [maintenance, setMaintenance] = useState(null)
  const [allocation, setAllocation] = useState(null)
  const [heatmap, setHeatmap] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    setError('')

    fetchUtilizationReport(token).then(setUtilization).catch(() => setError('Unable to load utilization report.'))
    fetchMaintenanceFrequency(token).then(setMaintenance).catch(() => setError('Unable to load maintenance frequency.'))
    fetchAllocationSummary(token).then(setAllocation).catch(() => setError('Unable to load allocation summary.'))
    fetchBookingHeatmap(token).then(setHeatmap).catch(() => setError('Unable to load booking heatmap.'))
  }, [token])

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Reports</p>
          <h2>Operational analytics</h2>
        </div>
      </div>

      <div className="metrics-grid reports-grid">
        <div className="metric-card">
          <p>Asset utilization</p>
          <strong>{utilization?.overall_utilization ?? '—'}</strong>
          <span>{utilization?.period || 'Last period'}</span>
        </div>
        <div className="metric-card">
          <p>Maintenance frequency</p>
          <strong>{maintenance?.average_per_month ?? '—'}</strong>
          <span>{maintenance?.period || 'Last month'}</span>
        </div>
        <div className="metric-card">
          <p>Allocation summary</p>
          <strong>{allocation?.active_allocations ?? '—'}</strong>
          <span>{allocation?.note || 'Current'}</span>
        </div>
        <div className="metric-card">
          <p>Booking heatmap</p>
          <strong>{heatmap?.peak_weekday ?? '—'}</strong>
          <span>{heatmap?.peak_month || 'Today'}</span>
        </div>
      </div>

      <div className="dashboard-cards-row reports-body">
        <div className="dashboard-card report-card">
          <div className="card-header">
            <h3>Top utilization areas</h3>
          </div>
          <div className="card-body">
            {utilization?.top_categories?.length ? (
              <ul className="small-list">
                {utilization.top_categories.map((item, index) => (
                  <li key={index}>{item.name || item.category}: {item.rate || item.utilization}%</li>
                ))}
              </ul>
            ) : (
              <p className="muted-copy">No utilization details available.</p>
            )}
          </div>
        </div>

        <div className="dashboard-card report-card">
          <div className="card-header">
            <h3>Booking trends</h3>
          </div>
          <div className="card-body">
            {heatmap?.summary ? (
              <p>{heatmap.summary}</p>
            ) : (
              <p className="muted-copy">No booking trend data available.</p>
            )}
          </div>
        </div>
      </div>

      {error && <div className="page-error">{error}</div>}
    </div>
  )
}

export default ReportsPage

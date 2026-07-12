import { useEffect, useState } from 'react'
import { fetchDashboardKPIs, fetchNotifications } from '../api'

function MetricCard({ title, value, note }) {
  return (
    <div className="metric-card">
      <p>{title}</p>
      <strong>{value}</strong>
      {note && <span>{note}</span>}
    </div>
  )
}

function DashboardPage({ token }) {
  const [kpis, setKpis] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    setError('')
    fetchDashboardKPIs(token)
      .then(setKpis)
      .catch(() => setError('Unable to load dashboard metrics.'))

    fetchNotifications(token)
      .then(setNotifications)
      .catch(() => {
        if (!kpis) setError('Unable to load notifications.')
      })
  }, [token])

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>Overview</h2>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard
          title="Available assets"
          value={kpis?.available ?? '—'}
          note="Current inventory"
        />
        <MetricCard
          title="Allocated"
          value={kpis?.allocated ?? '—'}
          note="Active assignments"
        />
        <MetricCard
          title="Maintenance due"
          value={kpis?.maintenance_today ?? '—'}
          note="Today"
        />
        <MetricCard
          title="Active bookings"
          value={kpis?.active_bookings ?? '—'}
          note="Calendar view"
        />
      </div>

      <div className="dashboard-cards-row">
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Upcoming return schedule</h3>
          </div>
          <div className="card-body">
            {kpis?.upcoming_returns?.length ? (
              <ul className="small-list">
                {kpis.upcoming_returns.map((item) => (
                  <li key={item.asset_id || item.id}>
                    {item.asset_name || 'Asset'} — due {item.return_date}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-copy">No upcoming returns in the next 72 hours.</p>
            )}
          </div>
        </div>

        <div className="dashboard-card accent-card">
          <div className="card-header">
            <h3>Pending tasks</h3>
          </div>
          <div className="card-body">
            <div className="task-pill">{kpis?.pending_transfers ?? 0} transfer requests</div>
            <div className="task-pill">{kpis?.overdue_returns?.length ?? 0} overdue returns</div>
            <div className="task-pill">{notifications.length} unread notifications</div>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h3>Recent notifications</h3>
        </div>
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <p className="muted-copy">No recent alerts.</p>
          ) : (
            notifications.slice(0, 5).map((item) => (
              <div key={item.id} className="notification-row">
                <strong>{item.title || item.detail || 'Notification'}</strong>
                <p>{item.message || item.detail || 'Review the latest update.'}</p>
              </div>
            ))
          )}
        </div>
      </div>
      {error && <div className="page-error">{error}</div>}
    </div>
  )
}

export default DashboardPage

import { useEffect, useState } from 'react'
import { fetchActivityLog } from '../api'

function ActivityLogPage({ token }) {
  const [logs, setLogs] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetchActivityLog(token)
      .then(setLogs)
      .catch(() => setError('Unable to load activity log.'))
  }, [token])

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Audit history</h2>
        </div>
      </div>

      <div className="list-card full-width">
        <div className="card-header">
          <h3>Activity log</h3>
        </div>
        <div className="card-body table-card-body">
          {logs.length === 0 ? (
            <p className="muted-copy">No activity found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.created_at ? new Date(entry.created_at).toLocaleString() : '—'}</td>
                    <td>{entry.actor_name || 'System'}</td>
                    <td>{entry.action}</td>
                    <td>{entry.entity_type ? `${entry.entity_type} #${entry.entity_id}` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {error && <div className="page-error">{error}</div>}
    </div>
  )
}

export default ActivityLogPage

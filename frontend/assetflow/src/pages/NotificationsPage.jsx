import { useEffect, useState } from 'react'
import { fetchNotifications, markNotificationRead } from '../api'

function NotificationsPage({ token }) {
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetchNotifications(token)
      .then(setNotifications)
      .catch(() => setError('Unable to load notifications.'))
  }, [token])

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(token, id)
      setNotifications((prev) => prev.filter((notification) => notification.id !== id))
    } catch {
      setError('Unable to mark notification read.')
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Notifications</p>
          <h2>Recent alerts and updates</h2>
        </div>
      </div>

      <div className="list-card full-width">
        <div className="card-header">
          <h3>Unread notifications</h3>
        </div>
        <div className="card-body">
          {notifications.length === 0 ? (
            <p className="muted-copy">No new alerts.</p>
          ) : (
            <ul className="notifications-list">
              {notifications.map((notification) => (
                <li key={notification.id} className="notification-row">
                  <div>
                    <strong>{notification.type ? notification.type.replace(/_/g, ' ') : 'Notification'}</strong>
                    <p>{notification.message || 'Review the alert.'}</p>
                  </div>
                  <button type="button" className="link-button small" onClick={() => handleMarkRead(notification.id)}>
                    Mark read
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {error && <div className="page-error">{error}</div>}
    </div>
  )
}

export default NotificationsPage

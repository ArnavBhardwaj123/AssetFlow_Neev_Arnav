import { useEffect, useState } from 'react'
import { fetchMaintenanceRequests, createMaintenanceRequest, transitionMaintenanceRequest, fetchAssets, getErrorMessage } from '../api'

const initialForm = { asset_id: '', issue: '', priority: 'medium' }

// Mirrors the backend's ALLOWED_TRANSITIONS/ACTION_TO_STATUS maps — only the
// action(s) valid for a request's current status should ever be shown.
const NEXT_ACTIONS = {
  pending: [
    { action: 'approve', label: 'Approve', className: 'secondary-button' },
    { action: 'reject', label: 'Reject', className: 'link-button small' },
  ],
  approved: [{ action: 'assign_technician', label: 'Assign technician', className: 'secondary-button' }],
  technician_assigned: [{ action: 'start_progress', label: 'Start progress', className: 'secondary-button' }],
  in_progress: [{ action: 'resolve', label: 'Resolve', className: 'secondary-button' }],
  rejected: [],
  resolved: [],
}

function MaintenancePage({ token }) {
  const [assets, setAssets] = useState([])
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
    fetchMaintenanceRequests(token)
      .then(setRequests)
      .catch(() => setError('Unable to load maintenance requests.'))
  }, [token])

  const submitRequest = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      const created = await createMaintenanceRequest(token, form)
      setRequests((prev) => [created, ...prev])
      setForm(initialForm)
      setStatus('Maintenance request created.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create maintenance request.'))
    }
  }

  const handleTransition = async (id, action) => {
    setError('')
    setStatus('')
    try {
      const updated = await transitionMaintenanceRequest(token, id, { action })
      setStatus(`Maintenance request updated to "${updated.status}".`)
      setRequests((prev) => prev.map((request) => (request.id === id ? updated : request)))
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update maintenance request.'))
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Maintenance</p>
          <h2>Manage service and repair requests</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Request list</h3>
          </div>
          <div className="card-body table-card-body">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Issue</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.asset_name || `Asset #${request.asset}`}</td>
                    <td>{request.issue_description}</td>
                    <td>{request.priority}</td>
                    <td>{request.status || 'Open'}</td>
                    <td>
                      <div className="action-buttons">
                        {(NEXT_ACTIONS[request.status] || []).map(({ action, label, className }) => (
                          <button key={action} type="button" className={className} onClick={() => handleTransition(request.id, action)}>
                            {label}
                          </button>
                        ))}
                        {!(NEXT_ACTIONS[request.status] || []).length && <span className="muted-copy">No actions</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>New maintenance request</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitRequest}>
            <label>
              Asset
              <select value={form.asset_id} onChange={(e) => setForm((prev) => ({ ...prev, asset_id: e.target.value }))} required>
                <option value="">Select asset</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Issue summary
              <textarea value={form.issue} onChange={(e) => setForm((prev) => ({ ...prev, issue: e.target.value }))} rows={4} required />
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create request</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default MaintenancePage

import { useEffect, useState } from 'react'
import { fetchMaintenanceRequests, createMaintenanceRequest, transitionMaintenanceRequest } from '../api'

const initialForm = { asset_id: '', issue: '', priority: 'medium' }

function MaintenancePage({ token }) {
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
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
      setError(err.detail || 'Unable to create maintenance request.')
    }
  }

  const handleTransition = async (id, action) => {
    setError('')
    setStatus('')
    try {
      await transitionMaintenanceRequest(token, id, { action })
      setStatus(`Maintenance request ${action}ed successfully.`)
      setRequests((prev) => prev.map((request) => (request.id === id ? { ...request, status: action } : request)))
    } catch (err) {
      setError(err.detail || 'Unable to update maintenance request.')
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
                    <td>{request.asset_name || request.asset}</td>
                    <td>{request.issue}</td>
                    <td>{request.priority}</td>
                    <td>{request.status || 'Open'}</td>
                    <td>
                      <div className="action-buttons">
                        <button type="button" className="secondary-button" onClick={() => handleTransition(request.id, 'approve')}>
                          Approve
                        </button>
                        <button type="button" className="link-button small" onClick={() => handleTransition(request.id, 'resolve')}>
                          Resolve
                        </button>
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
              Asset ID
              <input value={form.asset_id} onChange={(e) => setForm((prev) => ({ ...prev, asset_id: e.target.value }))} required />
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

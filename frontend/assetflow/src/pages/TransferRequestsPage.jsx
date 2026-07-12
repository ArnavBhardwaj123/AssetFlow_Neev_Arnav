import { useEffect, useState } from 'react'
import {
  fetchTransferRequests,
  createTransferRequest,
  approveTransferRequest,
  rejectTransferRequest,
  fetchAssets,
  fetchEmployees,
  fetchDepartments,
  getErrorMessage,
} from '../api'

const initialForm = {
  asset_id: '',
  to_holder_type: 'employee',
  to_holder_id: '',
  reason: '',
}

function TransferRequestsPage({ token }) {
  const [assets, setAssets] = useState([])
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
    fetchEmployees(token)
      .then(setEmployees)
      .catch(() => setError('Unable to load employees.'))
    fetchDepartments(token)
      .then(setDepartments)
      .catch(() => setError('Unable to load departments.'))
    fetchTransferRequests(token)
      .then(setRequests)
      .catch(() => setError('Unable to load transfer requests.'))
  }, [token])

  const refreshRequests = () => {
    fetchTransferRequests(token)
      .then(setRequests)
      .catch(() => setError('Unable to refresh transfer requests.'))
  }

  const submitRequest = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      await createTransferRequest(token, form)
      setStatus('Transfer request submitted successfully.')
      setForm(initialForm)
      refreshRequests()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create request.'))
    }
  }

  const updateField = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value, ...(field === 'to_holder_type' ? { to_holder_id: '' } : {}) }))
  }

  const handleApprove = async (id) => {
    setError('')
    try {
      await approveTransferRequest(token, id)
      refreshRequests()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to approve request.'))
    }
  }

  const handleReject = async (id) => {
    setError('')
    try {
      await rejectTransferRequest(token, id)
      refreshRequests()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to reject request.'))
    }
  }

  const holderOptions = form.to_holder_type === 'employee' ? employees : departments

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Requests</p>
          <h2>Transfer requests</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Incoming requests</h3>
          </div>
          <div className="card-body table-card-body">
            {requests.length === 0 ? (
              <p className="muted-copy">No transfer requests found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>To</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td>{request.asset_name || `Asset #${request.asset}`}</td>
                      <td>{request.to_holder_name || `#${request.to_holder_id}`}</td>
                      <td>{request.status}</td>
                      <td>{request.reason}</td>
                      <td>
                        {request.status === 'pending' && (
                          <div className="action-buttons">
                            <button type="button" className="secondary-button" onClick={() => handleApprove(request.id)}>
                              Approve
                            </button>
                            <button type="button" className="link-button" onClick={() => handleReject(request.id)}>
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>New transfer request</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitRequest}>
            <label>
              Asset
              <select value={form.asset_id} onChange={updateField('asset_id')} required>
                <option value="">Select asset</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To holder type
              <select value={form.to_holder_type} onChange={updateField('to_holder_type')}>
                <option value="employee">Employee</option>
                <option value="department">Department</option>
              </select>
            </label>
            <label>
              To holder
              <select value={form.to_holder_id} onChange={updateField('to_holder_id')} required>
                <option value="">Select {form.to_holder_type === 'employee' ? 'an employee' : 'a department'}</option>
                {holderOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Reason <span className="optional-tag">(optional)</span>
              <textarea value={form.reason} onChange={updateField('reason')} rows={4} />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Submit request</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default TransferRequestsPage

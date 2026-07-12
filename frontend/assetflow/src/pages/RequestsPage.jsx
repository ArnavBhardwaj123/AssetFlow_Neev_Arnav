import { useEffect, useState } from 'react'
import { fetchEmployees, fetchAssets, createTransferRequest } from '../api'

const initialForm = {
  asset_id: '',
  to_holder_type: 'employee',
  to_holder_id: '',
  reason: '',
}

function RequestsPage({ token }) {
  const [assets, setAssets] = useState([])
  const [employees, setEmployees] = useState([])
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
  }, [token])

  const submitRequest = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      await createTransferRequest(token, form)
      setStatus('Transfer request submitted successfully.')
      setForm(initialForm)
    } catch (err) {
      setError(err.detail || 'Unable to create request.')
    }
  }

  const updateField = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Requests</p>
          <h2>Transfer requests</h2>
        </div>
      </div>

      <div className="form-card full-width">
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
            To holder ID
            <input value={form.to_holder_id} onChange={updateField('to_holder_id')} required />
          </label>
          <label>
            Reason
            <textarea value={form.reason} onChange={updateField('reason')} rows={4} required />
          </label>
          {status && <div className="page-success">{status}</div>}
          {error && <div className="page-error">{error}</div>}
          <button type="submit" className="primary-button">Submit request</button>
        </form>
      </div>
    </div>
  )
}

export default RequestsPage

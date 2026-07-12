import { useEffect, useState } from 'react'
import { fetchAllocations, createAllocation, returnAllocation, fetchAssets, fetchEmployees, fetchDepartments, getErrorMessage } from '../api'

const initialForm = {
  asset_id: '',
  holder_type: 'employee',
  holder_id: '',
  end_date: '',
}

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '—')

function AllocationsPage({ token }) {
  const [allocations, setAllocations] = useState([])
  const [assets, setAssets] = useState([])
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(initialForm)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAllocations(token)
      .then(setAllocations)
      .catch(() => setError('Unable to load allocations.'))
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
    fetchEmployees(token)
      .then(setEmployees)
      .catch(() => setError('Unable to load employees.'))
    fetchDepartments(token)
      .then(setDepartments)
      .catch(() => setError('Unable to load departments.'))
  }, [token])

  const refreshAllocations = () => {
    fetchAllocations(token)
      .then(setAllocations)
      .catch(() => setError('Unable to refresh allocations.'))
  }

  const submitAllocation = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    const payload = { ...form }
    if (!payload.end_date) delete payload.end_date
    try {
      await createAllocation(token, payload)
      setStatus('Allocation created successfully.')
      setForm(initialForm)
      refreshAllocations()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create allocation.'))
    }
  }

  const handleReturn = async (allocation) => {
    setError('')
    setStatus('')
    try {
      await returnAllocation(token, allocation.id, note)
      setNote('')
      setStatus('Allocation returned successfully.')
      refreshAllocations()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to return allocation.'))
    }
  }

  const updateField = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value, ...(field === 'holder_type' ? { holder_id: '' } : {}) }))
  }

  const holderOptions = form.holder_type === 'employee' ? employees : departments

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Allocations</p>
          <h2>Asset assignments</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Active allocations</h3>
          </div>
          <div className="card-body table-card-body">
            {allocations.length === 0 ? (
              <p className="muted-copy">No active allocations.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Holder</th>
                    <th>From</th>
                    <th>Status</th>
                    <th>Return</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((allocation) => (
                    <tr key={allocation.id}>
                      <td>{allocation.asset_name || `Asset #${allocation.asset_id}`}</td>
                      <td>{allocation.holder_name || `#${allocation.holder_id}`}</td>
                      <td>{formatDate(allocation.created_at)}</td>
                      <td>{allocation.status || 'Active'}</td>
                      <td>
                        <button type="button" className="link-button small" onClick={() => handleReturn(allocation)}>
                          Return
                        </button>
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
            <h3>New allocation</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitAllocation}>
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
              Holder type
              <select value={form.holder_type} onChange={updateField('holder_type')}>
                <option value="employee">Employee</option>
                <option value="department">Department</option>
              </select>
            </label>
            <label>
              Holder
              <select value={form.holder_id} onChange={updateField('holder_id')} required>
                <option value="">Select {form.holder_type === 'employee' ? 'an employee' : 'a department'}</option>
                {holderOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Expected return date <span className="optional-tag">(optional)</span>
              <input type="date" value={form.end_date} onChange={updateField('end_date')} />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create allocation</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AllocationsPage

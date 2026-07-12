import { useEffect, useState } from 'react'
import { fetchAuditCycles, createAuditCycle, closeAuditCycle, getErrorMessage } from '../api'

const initialForm = { name: '', start_date: '', end_date: '' }

function AuditPage({ token }) {
  const [cycles, setCycles] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAuditCycles(token)
      .then(setCycles)
      .catch(() => setError('Unable to load audit cycles.'))
  }, [token])

  const submitCycle = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      const cycle = await createAuditCycle(token, form)
      setCycles((prev) => [cycle, ...prev])
      setForm(initialForm)
      setStatus('Audit cycle scheduled.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create audit cycle.'))
    }
  }

  const handleClose = async (id) => {
    setError('')
    setStatus('')
    try {
      const updated = await closeAuditCycle(token, id)
      setStatus('Audit cycle closed.')
      setCycles((prev) => prev.map((cycle) => (cycle.id === id ? updated : cycle)))
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to close cycle.'))
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Audits</p>
          <h2>Track audit cycles</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Audit cycles</h3>
          </div>
          <div className="card-body table-card-body">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cycles.map((cycle) => (
                  <tr key={cycle.id}>
                    <td>{cycle.name}</td>
                    <td>{cycle.date_from} → {cycle.date_to}</td>
                    <td>{cycle.status || 'Scheduled'}</td>
                    <td>
                      {cycle.status !== 'closed' && (
                        <button type="button" className="secondary-button" onClick={() => handleClose(cycle.id)}>
                          Close cycle
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>New audit cycle</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitCycle}>
            <label>
              Cycle name
              <input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
            </label>
            <label>
              Start date
              <input type="date" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} required />
            </label>
            <label>
              End date
              <input type="date" value={form.end_date} onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))} required />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Schedule audit</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AuditPage

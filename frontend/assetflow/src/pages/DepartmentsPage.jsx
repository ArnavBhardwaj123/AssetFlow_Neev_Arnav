import { useEffect, useState } from 'react'
import { fetchDepartments, createDepartment } from '../api'

const initialForm = { name: '', manager: '' }

function DepartmentsPage({ token }) {
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchDepartments(token)
      .then(setDepartments)
      .catch(() => setError('Unable to load departments.'))
  }, [token])

  const submitDepartment = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      const newDepartment = await createDepartment(token, form)
      setDepartments((prev) => [newDepartment, ...prev])
      setForm(initialForm)
      setStatus('Department created.')
    } catch (err) {
      setError(err.detail || 'Unable to create department.')
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Departments</p>
          <h2>Manage department structure</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Department list</h3>
          </div>
          <div className="card-body table-card-body">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Manager</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td>{department.name}</td>
                    <td>{department.manager || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>Add department</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitDepartment}>
            <label>
              Department name
              <input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
            </label>
            <label>
              Manager
              <input value={form.manager} onChange={(e) => setForm((prev) => ({ ...prev, manager: e.target.value }))} />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create department</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default DepartmentsPage

import { useEffect, useState } from 'react'
import { fetchDepartments, createDepartment, fetchEmployees, getErrorMessage } from '../api'

const initialForm = { name: '', head_id: '' }

function DepartmentsPage({ token }) {
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchDepartments(token)
      .then(setDepartments)
      .catch(() => setError('Unable to load departments.'))
    fetchEmployees(token)
      .then(setEmployees)
      .catch(() => setError('Unable to load employees.'))
  }, [token])

  const submitDepartment = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    const payload = { ...form }
    if (!payload.head_id) delete payload.head_id
    try {
      const newDepartment = await createDepartment(token, payload)
      setDepartments((prev) => [newDepartment, ...prev])
      setForm(initialForm)
      setStatus('Department created.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create department.'))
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
                  <th>Head</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td>{department.name}</td>
                    <td>{department.head_name || 'Unassigned'}</td>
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
              Department head <span className="optional-tag">(optional)</span>
              <select value={form.head_id} onChange={(e) => setForm((prev) => ({ ...prev, head_id: e.target.value }))}>
                <option value="">Unassigned</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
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

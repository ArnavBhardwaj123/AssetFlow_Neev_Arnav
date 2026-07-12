import { useEffect, useState } from 'react'
import { fetchEmployees, promoteEmployee, getErrorMessage } from '../api'

function EmployeesPage({ token }) {
  const [employees, setEmployees] = useState([])
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [selectedRole, setSelectedRole] = useState('user')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchEmployees(token)
      .then(setEmployees)
      .catch(() => setError('Unable to load employees.'))
  }, [token])

  const handlePromote = async (event) => {
    event.preventDefault()
    if (!selectedEmployee) return
    setError('')
    setStatus('')
    try {
      await promoteEmployee(token, selectedEmployee, selectedRole)
      setStatus('Employee role updated.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update employee role.'))
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Employees</p>
          <h2>Team and assignment owners</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Employee roster</h3>
          </div>
          <div className="card-body table-card-body">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.role || 'User'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>Adjust access</h3>
          </div>
          <form className="card-body form-grid" onSubmit={handlePromote}>
            <label>
              Employee
              <select value={selectedEmployee || ''} onChange={(e) => setSelectedEmployee(e.target.value)} required>
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              New role
              <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                <option value="user">User</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Update role</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EmployeesPage

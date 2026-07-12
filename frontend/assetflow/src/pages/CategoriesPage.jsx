import { useEffect, useState } from 'react'
import { fetchCategories, createCategory, getErrorMessage } from '../api'

const initialForm = { name: '', description: '' }

function CategoriesPage({ token }) {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchCategories(token)
      .then(setCategories)
      .catch(() => setError('Unable to load categories.'))
  }, [token])

  const submitCategory = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    try {
      const created = await createCategory(token, form)
      setCategories((prev) => [created, ...prev])
      setForm(initialForm)
      setStatus('Category created.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create category.'))
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Categories</p>
          <h2>Catalog classifications</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Asset categories</h3>
          </div>
          <div className="card-body table-card-body">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.name}</td>
                    <td>{category.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>Add category</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitCategory}>
            <label>
              Category name
              <input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} rows={4} />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create category</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CategoriesPage

import { useEffect, useState } from 'react'
import { fetchAssets, createAsset } from '../api'

const emptyAsset = {
  name: '',
  category_id: '',
  serial_number: '',
  acquisition_date: '',
  acquisition_cost: '',
  condition: '',
  location: '',
  is_bookable: false,
}

function AssetsPage({ token }) {
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyAsset)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
      .finally(() => setLoading(false))
  }, [token])

  const submitAsset = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await createAsset(token, form)
      setForm(emptyAsset)
    } catch (err) {
      setError(err.detail || 'Unable to create asset.')
    }
  }

  const updateField = (field) => (event) => {
    const value = field === 'is_bookable' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Assets</p>
          <h2>Asset inventory</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card">
          <div className="card-header">
            <h3>Assets</h3>
          </div>
          <div className="card-body table-card-body">
            {loading ? (
              <p className="muted-copy">Loading assets…</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset.id}>
                      <td>{asset.name}</td>
                      <td>{asset.category}</td>
                      <td>{asset.status}</td>
                      <td>{asset.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="form-card">
          <div className="card-header">
            <h3>New asset</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitAsset}>
            <label>
              Name
              <input value={form.name} onChange={updateField('name')} required />
            </label>
            <label>
              Category ID
              <input value={form.category_id} onChange={updateField('category_id')} required />
            </label>
            <label>
              Serial number
              <input value={form.serial_number} onChange={updateField('serial_number')} required />
            </label>
            <label>
              Acquisition date
              <input type="date" value={form.acquisition_date} onChange={updateField('acquisition_date')} required />
            </label>
            <label>
              Acquisition cost
              <input type="number" value={form.acquisition_cost} onChange={updateField('acquisition_cost')} required />
            </label>
            <label>
              Condition
              <input value={form.condition} onChange={updateField('condition')} required />
            </label>
            <label>
              Location
              <input value={form.location} onChange={updateField('location')} required />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={form.is_bookable} onChange={updateField('is_bookable')} />
              Bookable
            </label>
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create asset</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AssetsPage

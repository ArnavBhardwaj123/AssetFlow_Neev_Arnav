import { useEffect, useState } from 'react'
import { fetchAssets, fetchCategories, createCategory, createAsset, getErrorMessage } from '../api'

const emptyAsset = {
  name: '',
  category_id: '',
  serial_number: '',
  acquisition_date: '',
  acquisition_cost: '',
  condition: '',
  location: '',
}

const ADD_CATEGORY_VALUE = '__add_category__'

// Only these are required by the business rules; everything else is optional
// and should be omitted from the request entirely (not sent as '') so the
// backend's own defaults/nullable columns apply.
const OPTIONAL_FIELDS = ['serial_number', 'acquisition_cost', 'condition', 'location']

function AssetsPage({ token }) {
  const [assets, setAssets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyAsset)
  const [error, setError] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)

  useEffect(() => {
    if (!token) return
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
      .finally(() => setLoading(false))

    fetchCategories(token)
      .then(setCategories)
      .catch(() => setError('Unable to load categories.'))
  }, [token])

  const submitAsset = async (event) => {
    event.preventDefault()
    setError('')

    const payload = { ...form }
    OPTIONAL_FIELDS.forEach((field) => {
      if (payload[field] === '') delete payload[field]
    })

    try {
      await createAsset(token, payload)
      setForm(emptyAsset)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create asset.'))
    }
  }

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleCategoryChange = (event) => {
    const { value } = event.target
    if (value === ADD_CATEGORY_VALUE) {
      setAddingCategory(true)
      setCategoryError('')
      return
    }
    setForm((prev) => ({ ...prev, category_id: value }))
  }

  const saveNewCategory = async () => {
    if (!newCategoryName.trim()) return
    setSavingCategory(true)
    setCategoryError('')
    try {
      const category = await createCategory(token, { name: newCategoryName.trim() })
      setCategories((prev) => [...prev, category])
      setForm((prev) => ({ ...prev, category_id: category.id }))
      setNewCategoryName('')
      setAddingCategory(false)
    } catch (err) {
      setCategoryError(getErrorMessage(err, 'Unable to create category.'))
    } finally {
      setSavingCategory(false)
    }
  }

  const cancelNewCategory = () => {
    setAddingCategory(false)
    setNewCategoryName('')
    setCategoryError('')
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
              Category
              <select value={form.category_id} onChange={handleCategoryChange} required>
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
                <option value={ADD_CATEGORY_VALUE}>+ Add new category</option>
              </select>
            </label>

            {addingCategory && (
              <div className="inline-add-row">
                <input
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  placeholder="New category name"
                  autoFocus
                />
                <button type="button" className="secondary-button" onClick={saveNewCategory} disabled={savingCategory}>
                  {savingCategory ? 'Saving…' : 'Save'}
                </button>
                <button type="button" className="link-button" onClick={cancelNewCategory}>
                  Cancel
                </button>
              </div>
            )}
            {categoryError && <div className="page-error">{categoryError}</div>}
            <label>
              Acquisition date
              <input type="date" value={form.acquisition_date} onChange={updateField('acquisition_date')} required />
            </label>
            <label>
              Serial number <span className="optional-tag">(optional)</span>
              <input value={form.serial_number} onChange={updateField('serial_number')} />
            </label>
            <label>
              Acquisition cost <span className="optional-tag">(optional)</span>
              <input type="number" value={form.acquisition_cost} onChange={updateField('acquisition_cost')} />
            </label>
            <label>
              Condition <span className="optional-tag">(optional)</span>
              <input value={form.condition} onChange={updateField('condition')} />
            </label>
            <label>
              Location <span className="optional-tag">(optional)</span>
              <input value={form.location} onChange={updateField('location')} />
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

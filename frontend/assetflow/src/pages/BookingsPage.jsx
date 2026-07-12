import { useEffect, useState } from 'react'
import { fetchAssets, fetchAssetBookings, createBooking, cancelBooking, getErrorMessage } from '../api'

const initialForm = { asset_id: '', start_date: '', end_date: '', purpose: '' }

const formatDateTime = (value) => (value ? new Date(value).toLocaleString() : '—')

function BookingsPage({ token }) {
  const [assets, setAssets] = useState([])
  const [selectedAsset, setSelectedAsset] = useState('')
  const [bookings, setBookings] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!token) return
    fetchAssets(token)
      .then(setAssets)
      .catch(() => setError('Unable to load assets.'))
  }, [token])

  useEffect(() => {
    if (!token || !selectedAsset) return
    fetchAssetBookings(token, selectedAsset)
      .then(setBookings)
      .catch(() => setError('Unable to load bookings.'))
  }, [token, selectedAsset])

  const submitBooking = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    const payload = { ...form }
    if (!payload.purpose) delete payload.purpose
    try {
      const created = await createBooking(token, payload)
      setBookings((prev) => [created, ...prev])
      setForm(initialForm)
      setStatus('Booking created.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create booking.'))
    }
  }

  const handleCancel = async (id) => {
    try {
      await cancelBooking(token, id)
      setBookings((prev) => prev.filter((booking) => booking.id !== id))
      setStatus('Booking canceled.')
    } catch {
      setError('Unable to cancel booking.')
    }
  }

  return (
    <div className="page-panel">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Bookings</p>
          <h2>Reserve assets</h2>
        </div>
      </div>

      <div className="page-grid">
        <div className="list-card full-width">
          <div className="card-header">
            <h3>Current bookings</h3>
          </div>
          <div className="card-body table-card-body">
            <label>
              Filter by asset
              <select value={selectedAsset} onChange={(e) => setSelectedAsset(e.target.value)}>
                <option value="">All assets</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </label>
            {selectedAsset === '' ? (
              <p className="muted-copy">Select an asset above to see its bookings.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Reserve dates</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.asset_name || `Asset #${booking.resource}`}</td>
                      <td>{formatDateTime(booking.start_time)} → {formatDateTime(booking.end_time)}</td>
                      <td>{booking.status || 'Confirmed'}</td>
                      <td>
                        <button type="button" className="link-button small" onClick={() => handleCancel(booking.id)}>
                          Cancel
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
            <h3>Reserve an asset</h3>
          </div>
          <form className="card-body form-grid" onSubmit={submitBooking}>
            <label>
              Asset <span className="optional-tag">(optional)</span>
              <select value={form.asset_id} onChange={(e) => setForm((prev) => ({ ...prev, asset_id: e.target.value }))}>
                <option value="">Select asset</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Start date
              <input type="date" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} required />
            </label>
            <label>
              End date
              <input type="date" value={form.end_date} onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))} required />
            </label>
            <label>
              Purpose <span className="optional-tag">(optional)</span>
              <textarea value={form.purpose} onChange={(e) => setForm((prev) => ({ ...prev, purpose: e.target.value }))} rows={4} />
            </label>
            {status && <div className="page-success">{status}</div>}
            {error && <div className="page-error">{error}</div>}
            <button type="submit" className="primary-button">Create booking</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default BookingsPage

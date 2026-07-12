const BASE_URL = 'http://localhost:8000/api'

const jsonHeaders = {
  'Content-Type': 'application/json',
}

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...jsonHeaders,
      ...(options.headers || {}),
    },
  })

  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw body || { detail: 'Request failed' }
  }

  return body
}

const authHeaders = (token) =>
  token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {}

// DRF returns errors in several shapes depending on where validation failed:
// {detail: "..."} for explicit errors, {non_field_errors: [...]} for
// serializer-level validate() failures, or {field_name: ["message"]} for
// per-field validation. This normalizes all of them into one readable string.
export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!err) return fallback
  if (typeof err === 'string') return err
  if (err.detail) return err.detail
  if (err.non_field_errors) {
    return Array.isArray(err.non_field_errors) ? err.non_field_errors.join(' ') : err.non_field_errors
  }
  const fieldErrors = Object.entries(err)
    .filter(([key, value]) => Array.isArray(value) && typeof value[0] === 'string')
    .map(([key, value]) => `${key}: ${value.join(' ')}`)
  if (fieldErrors.length) return fieldErrors.join(' | ')
  return fallback
}

export const signup = (name, email, password) =>
  request('/auth/signup/', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })

export const login = (email, password) =>
  request('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const refreshToken = (refresh) =>
  request('/auth/refresh/', {
    method: 'POST',
    body: JSON.stringify({ refresh }),
  })

export const fetchMe = (token) =>
  request('/auth/me/', {
    headers: authHeaders(token),
  })

export const fetchDepartments = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/departments/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const createDepartment = (token, data) =>
  request('/departments/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const fetchCategories = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/categories/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const createCategory = (token, data) =>
  request('/categories/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const fetchEmployees = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/employees/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const promoteEmployee = (token, id, role) =>
  request(`/employees/${id}/promote/`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ role }),
  })

export const fetchAssets = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/assets/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const fetchAsset = (token, id) =>
  request(`/assets/${id}/`, {
    headers: authHeaders(token),
  })

export const createAsset = (token, data) =>
  request('/assets/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const createAllocation = (token, data) =>
  request('/allocations/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const returnAllocation = (token, id, condition_notes) =>
  request(`/allocations/${id}/return/`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ condition_notes }),
  })

export const createTransferRequest = (token, data) =>
  request('/transfer-requests/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const fetchTransferRequests = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/transfer-requests/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const approveTransferRequest = (token, id) =>
  request(`/transfer-requests/${id}/approve/`, {
    method: 'POST',
    headers: authHeaders(token),
  })

export const rejectTransferRequest = (token, id) =>
  request(`/transfer-requests/${id}/reject/`, {
    method: 'POST',
    headers: authHeaders(token),
  })

export const fetchAssetBookings = async (token, assetId) => {
  const { results } = await request(`/assets/${assetId}/bookings/`, {
    headers: authHeaders(token),
  })
  return results
}

export const fetchAllocations = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/allocations/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const fetchAssetAllocations = async (token, assetId) => {
  const { results } = await request(`/assets/${assetId}/allocations/`, {
    headers: authHeaders(token),
  })
  return results
}

export const createBooking = (token, data) =>
  request('/bookings/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const cancelBooking = (token, id) =>
  request(`/bookings/${id}/cancel/`, {
    method: 'POST',
    headers: authHeaders(token),
  })

export const fetchMaintenanceRequests = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/maintenance-requests/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const createMaintenanceRequest = (token, data) =>
  request('/maintenance-requests/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const transitionMaintenanceRequest = (token, id, data) =>
  request(`/maintenance-requests/${id}/transition/`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const fetchAuditCycles = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/audit-cycles/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const createAuditCycle = (token, data) =>
  request('/audit-cycles/', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const verifyAuditItem = (token, cycleId, itemId, data) =>
  request(`/audit-cycles/${cycleId}/items/${itemId}/verify/`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })

export const closeAuditCycle = (token, id) =>
  request(`/audit-cycles/${id}/close/`, {
    method: 'POST',
    headers: authHeaders(token),
  })

export const fetchNotifications = async (token, unread = true) => {
  const { results } = await request(`/notifications/?unread=${unread ? 'true' : 'false'}`, {
    headers: authHeaders(token),
  })
  return results
}

export const markNotificationRead = (token, id) =>
  request(`/notifications/${id}/read/`, {
    method: 'POST',
    headers: authHeaders(token),
  })

export const fetchActivityLog = async (token, query = {}) => {
  const params = new URLSearchParams(query).toString()
  const { results } = await request(`/activity-log/?${params}`, {
    headers: authHeaders(token),
  })
  return results
}

export const fetchDashboardKPIs = (token) =>
  request('/dashboard/kpis/', {
    headers: authHeaders(token),
  })

export const fetchUtilizationReport = (token) =>
  request('/reports/utilization/', {
    headers: authHeaders(token),
  })

export const fetchMaintenanceFrequency = (token) =>
  request('/reports/maintenance-frequency/', {
    headers: authHeaders(token),
  })

export const fetchAllocationSummary = (token) =>
  request('/reports/allocation-summary/', {
    headers: authHeaders(token),
  })

export const fetchBookingHeatmap = (token) =>
  request('/reports/booking-heatmap/', {
    headers: authHeaders(token),
  })

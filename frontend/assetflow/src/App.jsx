import { useEffect, useState } from 'react'
import AuthPanel from './components/AuthPanel'
import Dashboard from './components/Dashboard'
import { login, signup, fetchMe, getErrorMessage } from './api'
import { useLocalStorage } from './hooks'
import './App.css'

function App() {
  const [authMode, setAuthMode] = useState('login')
  const [authToken, setAuthToken] = useLocalStorage('assetflow_access_token', null)
  const [refreshToken, setRefreshToken] = useLocalStorage('assetflow_refresh_token', null)
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authToken) return
    setLoading(true)
    fetchMe(authToken)
      .then((profile) => {
        setUser(profile)
        setError('')
      })
      .catch(() => {
        setError('Session expired. Please sign in again.')
        setAuthToken(null)
        setRefreshToken(null)
      })
      .finally(() => setLoading(false))
  }, [authToken, setAuthToken, setRefreshToken])

  const handleSubmit = async (formData) => {
    setLoading(true)
    setError('')

    try {
      const result = authMode === 'login'
        ? await login(formData.email, formData.password)
        : await signup(formData.name, formData.email, formData.password)

      setAuthToken(result.tokens.access)
      setRefreshToken(result.tokens.refresh)
      setUser(result.user)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to authenticate. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setAuthToken(null)
    setRefreshToken(null)
    setUser(null)
  }

  if (!authToken || !user) {
    return (
      <div className="page-shell">
        <AuthPanel
          mode={authMode}
          onSubmit={handleSubmit}
          onSwitch={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
          error={error}
          loading={loading}
        />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <Dashboard user={user} token={authToken} onLogout={handleLogout} />
    </div>
  )
}

export default App

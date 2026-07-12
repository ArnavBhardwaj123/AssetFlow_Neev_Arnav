import { useState } from 'react'
import logo from '../assets/logo.svg'

function AuthPanel({ mode, onSubmit, onSwitch, error, loading }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const data = mode === 'login' ? { email: form.email, password: form.password } : form
    onSubmit(data)
  }

  return (
    <div className="auth-page-shell">
      <div className="auth-panel">
        <div className="auth-logo-section">
          <img src={logo} alt="AssetFlow Logo" className="auth-logo-image" />
        </div>

        <div className="auth-header">
          <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="auth-copy">
            {mode === 'login'
              ? 'Sign in to your enterprise asset management dashboard.'
              : 'Join your team and start managing assets efficiently.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label>
              <span className="form-label-text">Full Name</span>
              <input
                type="text"
                name="name"
                placeholder="John Doe"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
          )}

          <label>
            <span className="form-label-text">Email Address</span>
            <input
              type="email"
              name="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            <span className="form-label-text">Password</span>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="primary-button auth-submit-button" disabled={loading}>
            {loading ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-footer">
            <p>
              {mode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <button type="button" className="link-button" onClick={onSwitch}>
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </p>
          </div>
        </form>

        <div className="auth-footer-note">
          <p>Enterprise Asset Management System</p>
        </div>
      </div>
    </div>
  )
}

export default AuthPanel

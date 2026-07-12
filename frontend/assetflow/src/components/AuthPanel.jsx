import { useState } from 'react'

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
    <div className="auth-panel">
      <div className="auth-header">
        <div>
          <p className="eyebrow">AssetFlow</p>
          <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="auth-copy">
            {mode === 'login'
              ? 'Use your corporate credentials to sign in.'
              : 'Create an employee account with access to asset workflows.'}
          </p>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <label>
            Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>
        )}

        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <div className="auth-footer">
            <span>
              {mode === 'login'
                ? 'New here?'
                : 'Already have an account?'}
            </span>
            <button type="button" className="link-button" onClick={onSwitch}>
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
  )
}

export default AuthPanel

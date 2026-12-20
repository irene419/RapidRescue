import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import Button from '../components/Button'
import Field from '../components/Field'
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from '../components/icons'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export default function Welcome() {
  const { user, login, register } = useAuth()
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />

  const isSignIn = mode === 'signin'

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function switchMode() {
    setMode(isSignIn ? 'register' : 'signin')
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isSignIn) await login(form.email, form.password)
      else await register(form.name, form.email, form.password)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-blush to-blush-deep flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Logo size="lg" stacked />
          <h1 className="mt-6 text-2xl font-bold leading-tight">
            {isSignIn ? (
              <>
                Help is closer
                <br />
                than you think
              </>
            ) : (
              <>
                Create your
                <br />
                account
              </>
            )}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Report emergencies and get assistance quickly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {!isSignIn && (
            <Field
              label="Full name"
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={update}
              icon={<UserIcon />}
              required
            />
          )}
          <Field
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update}
            icon={<MailIcon />}
            required
          />
          <Field
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isSignIn ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={update}
            icon={<LockIcon />}
            required
            right={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-muted"
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            }
          />

          {!isSignIn && (
            <p className="px-1 text-xs text-muted">
              At least 8 characters, with a letter and a number.
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-blush-deep px-4 py-3 text-sm text-brand-dark">
              {error}
            </p>
          )}

          <Button type="submit" loading={loading} className="mt-2">
            {isSignIn ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <Button variant="outline" onClick={switchMode}>
          {isSignIn ? 'Create an account' : 'I already have an account'}
        </Button>

        <p className="mt-8 text-center text-xs text-muted">
          RapidRescue is a prototype and does not contact emergency services. In immediate
          danger, call 999 or 112.
        </p>
      </div>
    </main>
  )
}
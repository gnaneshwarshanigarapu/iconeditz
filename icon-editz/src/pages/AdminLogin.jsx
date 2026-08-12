import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Eye, EyeOff, Lock, Mail, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react'

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@iconeditz.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' })

  // Forgot password modal state
  const [isResetOpen, setIsResetOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetStatus, setResetStatus] = useState({ loading: false, error: '', success: '' })

  const { isAdmin, isConfigured, configError, login, requestPasswordReset } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin/dashboard', { replace: true })
    }
  }, [isAdmin, navigate])

  const validate = () => {
    const errors = { email: '', password: '' }
    let isValid = true

    if (!email || !email.trim()) {
      errors.email = 'Email address is required.'
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
      errors.email = 'Enter a valid email address.'
      isValid = false
    }

    if (!password) {
      errors.password = 'Password is required.'
      isValid = false
    }

    setFieldErrors(errors)
    return isValid
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!validate()) {
      return
    }

    setLoading(true)

    try {
      await login(email, password, true)
      setSuccess('Login successful. Redirecting to dashboard...')
      window.setTimeout(() => navigate('/admin/dashboard', { replace: true }), 450)
    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const handleSendReset = async (e) => {
    e.preventDefault()
    setResetStatus({ loading: true, error: '', success: '' })

    if (!resetEmail || !/\S+@\S+\.\S+/.test(resetEmail.trim())) {
      setResetStatus({ loading: false, error: 'Please enter a valid email address.', success: '' })
      return
    }

    try {
      await requestPasswordReset(resetEmail.trim())
      setResetStatus({
        loading: false,
        error: '',
        success: `Password reset link sent to ${resetEmail}. Check your inbox.`,
      })
    } catch (err) {
      setResetStatus({
        loading: false,
        error: err.message || 'Failed to send password reset email.',
        success: '',
      })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-text">
      <div className="w-full max-w-[620px] rounded-[2.5rem] border border-primary/20 bg-surface/95 p-8 sm:p-12 shadow-2xl backdrop-blur-2xl transition-all">
        {/* Header */}
        <div className="mb-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.25em] text-primary">
            <Lock className="h-3.5 w-3.5" /> Admin Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Sign in to Icon Editz Admin
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-md mx-auto">
            Use your administrator account to manage products, orders, customers, and AI systems.
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-6 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-xs font-semibold text-red-200 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <span>{configError}</span>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-6" onSubmit={handleSubmit} noValidate>
          {/* Email Field */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-text-muted">
              Email address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
                }}
                className={`w-full rounded-2xl border bg-background/80 px-4 py-3.5 pl-11 text-sm text-white outline-none transition ${
                  fieldErrors.email
                    ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                    : 'border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20'
                }`}
                placeholder="admin@iconeditz.com"
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            </div>
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-rose-400 font-semibold">{fieldErrors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-text-muted">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email)
                  setIsResetOpen(true)
                }}
                className="text-xs font-bold text-primary hover:text-primary-hover transition"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
                }}
                className={`w-full rounded-2xl border bg-background/80 px-4 py-3.5 pr-12 text-sm text-white outline-none transition ${
                  fieldErrors.password
                    ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                    : 'border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20'
                }`}
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-text-muted hover:text-white focus:outline-none transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-rose-400 font-semibold">{fieldErrors.password}</p>
            )}
          </div>

          {/* Global Alert Banners */}
          {error && (
            <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-semibold text-red-200 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-200 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full rounded-2xl bg-gradient-purple px-6 py-4 text-sm font-bold text-white shadow-glow-purple hover:scale-[1.01] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {isResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl border border-primary/20 bg-surface p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" /> Reset Admin Password
              </h3>
              <button
                type="button"
                onClick={() => setIsResetOpen(false)}
                className="text-text-muted hover:text-white transition"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Enter your registered administrator email address. We will send a secure Supabase password reset link.
            </p>

            {resetStatus.error && (
              <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-300">
                {resetStatus.error}
              </div>
            )}

            {resetStatus.success && (
              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-semibold text-emerald-300">
                {resetStatus.success}
              </div>
            )}

            <form onSubmit={handleSendReset} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@iconeditz.com"
                  className="w-full rounded-xl border border-primary/20 bg-background px-4 py-3 text-xs text-white outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-text-muted hover:text-white hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetStatus.loading}
                  className="px-5 py-2 rounded-xl bg-primary text-xs font-bold text-white shadow-lg hover:bg-primary-hover transition disabled:opacity-50"
                >
                  {resetStatus.loading ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


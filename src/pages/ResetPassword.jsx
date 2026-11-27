import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'

export default function ResetPassword() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true
    // Supabase JS detects the recovery session from the URL when the email link opens.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setReady(Boolean(data?.session) && !error)
      setChecking(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY' && session) setReady(true)
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) return showToast('Password must be at least 6 characters.', 'error')
    if (password !== confirmPassword) return showToast('Passwords do not match.', 'error')
    setBusy(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      await supabase.auth.signOut()
      showToast('Password updated. Please log in with your new password.', 'success')
      navigate('/login', { replace: true })
    } catch (error) {
      showToast(error?.message || 'Could not update password. Please request a new reset link.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="screen">
        <nav className="navbar">
          <a href="/" className="nav-logo" onClick={(e) => { e.preventDefault(); navigate('/') }}>
            <div className="nav-logo-icon">LS</div><div className="nav-logo-text"><span>Life</span>Saver</div>
          </a>
        </nav>
        <div className="auth-page">
          <div className="auth-card">
            <div className="auth-logo">
              <div className="auth-logo-icon">LS</div>
              <div className="auth-title">Set New Password</div>
              <div className="auth-sub">Choose a new password for your account.</div>
            </div>
            {checking ? <p style={{ color: 'var(--gray-600)', fontSize: 14 }}>Verifying your reset link...</p> :
              !ready ? (
                <div>
                  <p style={{ color: 'var(--gray-600)', fontSize: 14, marginBottom: 18 }}>This reset link is invalid, expired, or already used. Please request a new one.</p>
                  <button className="btn btn-primary btn-full" onClick={() => navigate('/forgot-password')}>Request New Reset Link</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="new-password">New Password <span className="required">*</span></label>
                    <input id="new-password" type="password" className="form-input" autoComplete="new-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="confirm-password">Confirm New Password <span className="required">*</span></label>
                    <input id="confirm-password" type="password" className="form-input" autoComplete="new-password" minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                  </div>
                  <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={busy}>{busy ? 'Updating...' : 'Update Password'}</button>
                </form>
              )
            }
            <div className="auth-footer"><a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login') }}>Back to Login</a></div>
          </div>
        </div>
      </div>
    </div>
  )
}

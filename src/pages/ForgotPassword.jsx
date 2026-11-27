import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanEmail = email.trim()
    if (!cleanEmail) return showToast('Please enter your registered email address.', 'error')
    setBusy(true)
    try {
      const redirectTo = `${window.location.origin}/reset-password`
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo })
      if (error) throw error
      setSent(true)
      showToast('Password reset email sent. Please check your inbox.', 'success')
    } catch (error) {
      showToast(error?.message || 'Unable to send password reset email.', 'error')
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
            <button className="auth-back" onClick={() => navigate('/login')}>←</button>
            <div className="auth-logo">
              <div className="auth-logo-icon">LS</div>
              <div className="auth-title">Forgot Password?</div>
              <div className="auth-sub">Enter the email address linked to your Life Saver account.</div>
            </div>
            {sent ? (
              <div role="status" style={{ padding: '16px', borderRadius: 8, background: 'var(--green-bg)', color: 'var(--green)', fontSize: 14, marginBottom: 18 }}>
                If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-email">Email Address <span className="required">*</span></label>
                  <input id="reset-email" type="email" className="form-input" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send Reset Link'}</button>
              </form>
            )}
            <div className="auth-footer"><a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login') }}>Back to Login</a></div>
          </div>
        </div>
      </div>
    </div>
  )
}

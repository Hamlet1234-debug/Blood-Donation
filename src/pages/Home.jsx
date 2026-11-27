import { useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ROUTES } from '../routes'

export default function Home() {
  const navigate = useNavigate()
  const { user, profile, loading } = useAuth()
  const isLoggedIn = !!user
  const GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  const [stats, setStats] = useState({ donors: null, groups: null, lives: null, groupCounts: {} })
  const [statsError, setStatsError] = useState(false)
  const loadStats = useCallback(async () => {
    const [donorResult, groupResult, donationResult] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('blood_group').not('blood_group', 'is', null),
      supabase.from('donations').select('id', { count: 'exact', head: true }),
    ])
    if (donorResult.error || groupResult.error || donationResult.error) {
      setStatsError(true)
      return
    }
    const counts = {}
    for (const group of GROUPS) counts[group] = 0
    for (const row of groupResult.data || []) {
      const group = (row.blood_group || '').replace('−', '-').trim()
      if (Object.prototype.hasOwnProperty.call(counts, group)) counts[group] += 1
    }
    setStats({ donors: donorResult.count ?? 0, groups: Object.values(counts).filter((n) => n > 0).length, lives: donationResult.count ?? 0, groupCounts: counts })
    setStatsError(false)
  }, [])

  useEffect(() => {
    loadStats()
    // Realtime refresh when donors, donation records, or blood stock change.
    const channel = supabase.channel('home-live-statistics')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, loadStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'donations' }, loadStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'blood_stock' }, loadStats)
      .subscribe()
    // Fallback refresh also keeps the dashboard current if Realtime is not enabled.
    const interval = window.setInterval(loadStats, 30000)
    return () => { window.clearInterval(interval); supabase.removeChannel(channel) }
  }, [loadStats])
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'My Account'
  const go = (page) => { navigate(ROUTES[page]); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="page">
      <div className="screen">
          <nav className="navbar">
              <a href="#" className="nav-logo"><div className="nav-logo-icon">LS</div><div className="nav-logo-text"><span>Life</span>Saver</div></a>
              <div className="nav-links">
                  <a href="#" className="active">Home</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('search') }}>Search Donor</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('donor-stock') }}>Blood Groups</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('about') }}>About</a>
              </div>
              <div className="nav-btns">
                  {isLoggedIn ? (
                    <button className="btn btn-outline btn-sm" onClick={() => go('my-profile')} aria-label="Open my profile" title="My Profile" style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{displayName}</span>
                      <span aria-hidden="true" style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#FEF2F2', color: '#DC2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>♙</span>
                    </button>
                  ) : !loading && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => go('login')}>Login</button>
                      <button className="btn btn-primary btn-sm" onClick={() => go('register')}>Register as Donor</button>
                    </>
                  )}
              </div>
          </nav>
          <div className="hero">
              <div className="hero-badge">Emergency Blood Donation Platform</div>
              <h1>Save a Life,<br /><span>Donate Blood</span> Today</h1>
              <p>Find compatible blood donors instantly in your area during emergencies. Connect with registered donors across Bangladesh.</p>
              <div className="hero-btns">
                  <button className="btn btn-white btn-lg" onClick={() => go('search')}>Find Blood Donor</button>
                  <button className="btn btn-ghost btn-lg" onClick={() => go('register')}>Become a Donor</button>
              </div>
          </div>
          <div className="stats-bar">
              <div className="stat-item"><div className="stat-num">{stats.donors === null ? '—' : stats.donors.toLocaleString()}</div><div className="stat-label">Registered Donors</div></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><div className="stat-num">{stats.groups === null ? '—' : stats.groups}</div><div className="stat-label">Blood Groups Available</div></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><div className="stat-num">{stats.lives === null ? '—' : stats.lives.toLocaleString()}</div><div className="stat-label">Lives Saved</div></div>
              <div className="stat-divider"></div>
              <div className="stat-item"><div className="stat-num">24/7</div><div className="stat-label">Emergency Support</div></div>
          </div>
          <div className="section">
              <div className="section-title">How <span>Life Saver</span> Works</div>
              <div className="section-sub">Three simple steps to find blood during any emergency</div>
              <div className="features-grid">
                  <div className="feature-card"><div className="feature-icon">1</div><div className="feature-title">Register as Donor</div><div className="feature-desc">Create your profile with blood group, contact info, and location. Be discoverable by thousands of patients who need your help.</div></div>
                  <div className="feature-card"><div className="feature-icon">2</div><div className="feature-title">Search by Blood Group</div><div className="feature-desc">Filter donors by blood group and city. Get instant results with contact information — no waiting, no middlemen.</div></div>
                  <div className="feature-card"><div className="feature-icon">3</div><div className="feature-title">Connect &amp; Save a Life</div><div className="feature-desc">Contact the donor directly using their phone number. Simple, fast, and direct — because every second counts in an emergency.</div></div>
              </div>
          </div>
          <div className="blood-groups-section">
              <div className="section-title">All Blood Groups Available</div>
              <div className="section-sub">Live donor counts by blood group · Automatically refreshes when records change</div>
              <div className="blood-groups-grid">
                  {GROUPS.map((group) => <div className="blood-group-card" key={group} onClick={() => go('search')}><div className="bg-type">{group.replace('-', '−')}</div><div className="bg-label">{stats.groupCounts[group] === undefined ? '—' : `${stats.groupCounts[group]} donors`}</div></div>)}
              </div>
          </div>
          <div className="emergency-banner">
              <div><h3>Need Blood Urgently Right Now?</h3><p>Submit an emergency blood request — we'll show you matching donors in your area immediately.</p></div>
              <button className="btn btn-white btn-lg" onClick={() => go('emergency')}>Submit Emergency Request</button>
          </div>
          <div className="footer">
              <div><div className="footer-brand"><span>Life</span>Saver</div><div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>Emergency Blood Donation Platform — Bangladesh</div></div>
              <div className="footer-links">
                  <a href="#" onClick={(e) => { e.preventDefault(); go('home') }}>Home</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('search') }}>Search Donor</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('register') }}>Register</a>
                  <a href="#" onClick={(e) => { e.preventDefault(); go('about') }}>About</a>
              </div>
              <div className="footer-copy">© 2026 Life Saver · CSE-3108 Group-3</div>
          </div>
      </div>
    </div>
  )
}

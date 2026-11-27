import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import DonorLayout from '../components/DonorLayout'
import AdminLayout from '../components/AdminLayout'
import { showBlood, initials, fmtDate, nextEligible } from '../lib/utils'
import Avatar from '../components/Avatar'

const toForm = (p) => ({
  full_name: p.full_name ?? '',
  father_name: p.father_name ?? '',
  mother_name: p.mother_name ?? '',
  blood_group: p.blood_group ?? '',
  antigen: p.antigen ?? '',
  antibody: p.antibody ?? '',
  phone: p.phone ?? '',
  city: p.city ?? '',
  address: p.address ?? '',
  last_donated: p.last_donated ?? '',
})

export default function MyProfile() {
  const { showToast } = useApp()
  const { user, profile, refreshProfile, isAdmin } = useAuth()
  const Layout = isAdmin ? AdminLayout : DonorLayout

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [donations, setDonations] = useState([])
  const [busy, setBusy] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm(toForm(profile))
    supabase.from('donations').select('*').eq('profile_id', profile.id)
      .order('donated_on', { ascending: false })
      .then(({ data }) => setDonations(data ?? []))
  }, [profile])

  if (!profile || !form) {
    return <Layout active="my-profile"><div className="card">Profile paoa jay nai. Abar login koro.</div></Layout>
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return showToast('Please choose an image file', 'error')
    if (file.size > 3 * 1024 * 1024) return showToast('Image must be 3 MB or smaller', 'error')
    setPhotoBusy(true)
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${user.id}/${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file, { upsert: true, contentType: file.type })
    if (uploadError) { setPhotoBusy(false); return showToast(uploadError.message, 'error') }
    const { data } = supabase.storage.from('profile-photos').getPublicUrl(path)
    const avatarUrl = `${data.publicUrl}?v=${Date.now()}`
    const { error } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('user_id', user.id)
    setPhotoBusy(false)
    if (error) return showToast(error.message, 'error')
    await refreshProfile()
    showToast('Profile picture updated')
    event.target.value = ''
  }

  const elig = nextEligible(profile.last_donated)

  const cancel = () => { setForm(toForm(profile)); setEditing(false) }

  const save = async () => {
    if (!form.full_name.trim() || !form.phone.trim() || !form.city.trim())
      return showToast('Name, phone ar city dewa lagbe', 'error')
    if (!/^01\d{9}$/.test(form.phone.trim()))
      return showToast('Phone number 01XXXXXXXXX format e dao', 'error')

    setBusy(true)
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name.trim(),
      father_name: form.father_name.trim(),
      mother_name: form.mother_name.trim(),
      blood_group: form.blood_group,
      antigen: form.antigen.trim(),
      antibody: form.antibody.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      last_donated: form.last_donated || null,
    }).eq('user_id', user.id)
    setBusy(false)
    if (error) return showToast(error.message, 'error')
    await refreshProfile()
    setEditing(false)
    showToast('Profile updated!')
  }

  // text na input, editing mode onujayi
  const field = (label, key, opts = {}) => (
    <div className="info-block" style={opts.full ? { gridColumn: '1/-1' } : undefined}>
        <div className="info-block-label">{label}</div>
        <div className="info-block-value">
            {editing
              ? <input className="form-input" type={opts.type ?? 'text'} value={form[key]} onChange={set(key)} />
              : (opts.type === 'date' ? fmtDate(profile[key]) : (profile[key] || '-'))}
        </div>
    </div>
  )

  return (
    <Layout active="my-profile">
      <div className="profile-hero">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><Avatar profile={profile} size={88} className="profile-avatar-large" /><label className="btn btn-white btn-sm" style={{ cursor: photoBusy ? 'wait' : 'pointer' }}>{photoBusy ? 'Uploading...' : '📷 Change Photo'}<input type="file" accept="image/*" onChange={uploadPhoto} disabled={photoBusy} style={{ display: 'none' }} /></label></div>
          <div className="profile-hero-info">
              <h2>{profile.full_name}</h2>
              <p>Registered Blood Donor · Member since {fmtDate(profile.created_at)}</p>
              <div className="profile-hero-meta">
                  <span className="badge badge-red">{showBlood(profile.blood_group)} Blood Group</span>
                  <span className={'badge ' + (profile.is_available ? 'badge-green' : 'badge-gray')}>{profile.is_available ? '✓ Active Donor' : 'Paused'}</span>
                  <span className="badge badge-blue">{donations.length} Donations</span>
              </div>
          </div>
          {!editing
            ? <button className="btn btn-white btn-lg" onClick={() => setEditing(true)}>✏️ Edit Profile</button>
            : <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-white btn-lg" onClick={save} disabled={busy}>{busy ? 'Saving...' : '💾 Save'}</button>
                  <button className="btn btn-gray btn-lg" onClick={cancel} disabled={busy}>Cancel</button>
              </div>}
      </div>

      <div className="card">
          <div className="card-title">Personal Information</div>
          <div className="info-grid">
              {field('Full Name', 'full_name')}
              {field("Father's Name", 'father_name')}
              {field("Mother's Name", 'mother_name')}
          </div>
      </div>

      <div className="card">
          <div className="card-title">Blood &amp; Medical Information</div>
          <div className="info-grid">
              <div className="info-block">
                  <div className="info-block-label">Blood Group</div>
                  <div className="info-block-value">
                      {editing ? (
                        <select className="form-select" value={form.blood_group} onChange={set('blood_group')}>
                            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => <option key={g} value={g}>{showBlood(g)}</option>)}
                        </select>
                      ) : <span className="badge badge-red">{showBlood(profile.blood_group)}</span>}
                  </div>
              </div>
              {field('Antigen', 'antigen')}
              {field('Antibody', 'antibody')}
              {field('Last Donation Date', 'last_donated', { type: 'date' })}
              <div className="info-block">
                  <div className="info-block-label">Next Eligible Date</div>
                  <div className="info-block-value" style={{ color: 'var(--green)' }}>{elig.date ? fmtDate(elig.date) : 'Eligible now'}</div>
              </div>
          </div>
      </div>

      <div className="card">
          <div className="card-title">Contact Information</div>
          <div className="info-grid">
              <div className="info-block"><div className="info-block-label">Email Address</div><div className="info-block-value">{profile.email || user?.email}</div></div>
              {field('Phone Number', 'phone')}
              {field('City / District', 'city')}
              {field('Full Address', 'address', { full: true })}
          </div>
      </div>

      <div className="card">
          <div className="card-title">Complete Donation History</div>
          <div className="donation-list">
              {donations.length === 0 && <p style={{ fontSize: '14px' }}>Ekhono kono donation record nai.</p>}
              {donations.map((d) => (
                <div className="donation-item" key={d.id}>
                    <div className="donation-icon">❤</div>
                    <div className="donation-details">
                        <div className="donation-title">{d.place || 'Blood donation'}</div>
                        <div className="donation-meta">{fmtDate(d.donated_on)}{d.note ? ` · ${d.note}` : ''}</div>
                    </div>
                    <span className="donation-badge">Completed</span>
                </div>
              ))}
          </div>
      </div>
    </Layout>
  )
}

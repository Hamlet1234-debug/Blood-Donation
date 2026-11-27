import { initials } from '../lib/utils'

export default function Avatar({ profile, name, size = 44, className = '' }) {
  const label = name || profile?.full_name || 'User'
  const url = profile?.avatar_url
  return (
    <div className={className} style={{ width: size, height: size, minWidth: size, borderRadius: '50%', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#FEF2F2', color: '#DC2626', fontWeight: 700, fontSize: Math.max(13, size * 0.34), flexShrink: 0 }}>
      {url ? <img src={url} alt={`${label} profile`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials(label)}
    </div>
  )
}

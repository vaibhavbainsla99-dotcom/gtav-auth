'use client'
import { useState, useEffect, useCallback, useRef } from 'react'

// ── Styles ─────────────────────────────────────────────────────────────────
const S = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #080810 0%, #0d0d1f 50%, #0a0a18 100%)',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    color: '#e2e8f0',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '24px 16px',
  },
  card: {
    width: '100%', maxWidth: 480,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 24, padding: 32,
  },
  input: {
    width: '100%', boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, padding: '12px 16px',
    color: '#e2e8f0', fontSize: 14, outline: 'none',
    fontFamily: 'monospace', marginBottom: 10,
  },
  btn: (color = '#7c3aed') => ({
    width: '100%', padding: '13px 0',
    background: `linear-gradient(135deg, ${color}, ${color}cc)`,
    border: 'none', borderRadius: 12,
    color: '#fff', fontSize: 14, fontWeight: 700,
    cursor: 'pointer', letterSpacing: 0.5, marginTop: 4,
  }),
  smallBtn: (bg, color) => ({
    background: bg, border: `1px solid ${color}40`,
    color, padding: '5px 12px', borderRadius: 7,
    cursor: 'pointer', fontSize: 11, fontWeight: 600,
  }),
  label: {
    color: '#6b6b8a', fontSize: 11,
    letterSpacing: 2, textTransform: 'uppercase',
    marginBottom: 10, display: 'block', fontFamily: 'monospace',
  },
  section: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: 20, marginBottom: 16,
  },
  error: { color: '#ff4d6d', fontSize: 13, marginBottom: 10, fontFamily: 'monospace' },
  success: { color: '#4ade80', fontSize: 13, marginBottom: 10, fontFamily: 'monospace' },
}

// ── Code Display ───────────────────────────────────────────────────────────
function CodeDisplay({ code, timeLeft }) {
  const urgent = timeLeft <= 8
  const pct = (timeLeft / 30) * 100
  const digits = (code || '------').split('')

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f0f1a, #1a1a2e)',
      border: `1.5px solid ${urgent ? '#ff4d6d' : '#7c3aed'}`,
      borderRadius: 20, padding: '28px 32px', textAlign: 'center',
      boxShadow: urgent ? '0 0 40px rgba(255,77,109,0.15)' : '0 0 40px rgba(124,58,237,0.15)',
      transition: 'all 0.3s', marginBottom: 12,
    }}>
      <span style={S.label}>2FA Login Code</span>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 20 }}>
        {digits.map((d, i) => (
          <div key={i} style={{
            width: 46, height: 60,
            background: 'rgba(255,255,255,0.04)',
            border: `1px solid ${urgent ? 'rgba(255,77,109,0.4)' : 'rgba(124,58,237,0.3)'}`,
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 30, fontWeight: 800, fontFamily: 'monospace',
            color: urgent ? '#ff4d6d' : '#a78bfa',
            ...(i === 2 ? { marginRight: 8 } : {}),
          }}>{d}</div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <svg width="28" height="28" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="14" cy="14" r="10" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
          <circle cx="14" cy="14" r="10" fill="none"
            stroke={urgent ? '#ff4d6d' : '#7c3aed'} strokeWidth="2.5"
            strokeDasharray={`${2 * Math.PI * 10}`}
            strokeDashoffset={`${2 * Math.PI * 10 * (1 - pct / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>
        <span style={{ color: '#6b6b8a', fontSize: 12, fontFamily: 'monospace' }}>
          {urgent ? '⚡ Refreshing soon...' : `${timeLeft}s remaining`}
        </span>
      </div>
    </div>
  )
}

function CopyBtn({ code }) {
  const [copied, setCopied] = useState(false)
  return (
    <button onClick={() => {
      navigator.clipboard.writeText(code)
      setCopied(true); setTimeout(() => setCopied(false), 2000)
    }} style={{
      ...S.btn(copied ? '#16a34a' : '#7c3aed'),
      background: copied ? 'rgba(34,197,94,0.2)' : 'rgba(124,58,237,0.2)',
      border: `1px solid ${copied ? 'rgba(34,197,94,0.4)' : 'rgba(124,58,237,0.4)'}`,
      color: copied ? '#4ade80' : '#a78bfa',
    }}>
      {copied ? '✓ Copied to clipboard!' : 'Copy Code'}
    </button>
  )
}

// ── Login Screen ───────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!pin) return
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()
      if (data.ok) onLogin(data.role, data.user, pin)
      else setError(data.error || 'Invalid PIN')
    } catch { setError('Connection error. Try again.') }
    setLoading(false)
  }

  return (
    <div style={S.page}>
      <div style={{ width: '100%', maxWidth: 380, textAlign: 'center' }}>
        <div style={{
          width: 80, height: 80, borderRadius: 22, margin: '0 auto 24px',
          background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36, boxShadow: '0 0 50px rgba(124,58,237,0.4)',
        }}>🎮</div>

        <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 6px', letterSpacing: -0.5 }}>
          GTA V Auth
        </h1>
        <p style={{ color: '#6b6b8a', fontSize: 13, margin: '0 0 36px', fontFamily: 'monospace' }}>
          Enter your PIN to get the 2FA code
        </p>

        <input
          type="password" placeholder="Enter your PIN"
          value={pin} onChange={e => setPin(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          style={{ ...S.input, fontSize: 22, letterSpacing: 8, textAlign: 'center', padding: '16px 18px' }}
        />

        {error && <p style={S.error}>{error}</p>}

        <button onClick={handleLogin} disabled={loading} style={S.btn()}>
          {loading ? 'Checking...' : 'Get Access Code →'}
        </button>

        <p style={{ color: '#1e1e30', fontSize: 11, marginTop: 32, fontFamily: 'monospace' }}>
          PCGamesForcheap.in · Secure Code Share
        </p>
      </div>
    </div>
  )
}

// ── User View ──────────────────────────────────────────────────────────────
function UserView({ user, pin, onLogout }) {
  const [code, setCode] = useState('------')
  const [timeLeft, setTimeLeft] = useState(30)
  const [error, setError] = useState('')

  const fetchCode = useCallback(async () => {
    try {
      const res = await fetch('/api/code', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()
      if (data.ok) { setCode(data.code); setTimeLeft(data.timeLeft) }
      else setError(data.error)
    } catch { setError('Connection error') }
  }, [pin])

  useEffect(() => {
    fetchCode()
    // Refresh every second for countdown, re-fetch every 5s for code accuracy
    const tick = setInterval(() => setTimeLeft(t => t <= 1 ? 30 : t - 1), 1000)
    const refresh = setInterval(fetchCode, 5000)
    return () => { clearInterval(tick); clearInterval(refresh) }
  }, [fetchCode])

  return (
    <div style={S.page}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Hey, {user.name} 👋</h2>
            <p style={{ margin: '4px 0 0', color: '#6b6b8a', fontSize: 12, fontFamily: 'monospace' }}>Your temporary access</p>
          </div>
          <button onClick={onLogout} style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
            color: '#6b6b8a', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
          }}>Logout</button>
        </div>

        {error ? (
          <p style={S.error}>⚠ {error}</p>
        ) : (
          <>
            <CodeDisplay code={code} timeLeft={timeLeft} />
            <CopyBtn code={code} />
          </>
        )}

        <div style={{ ...S.section, marginTop: 16, textAlign: 'center' }}>
          <p style={{ color: '#4b4b6a', fontSize: 12, margin: 0, lineHeight: 1.8, fontFamily: 'monospace' }}>
            🔒 Enter the account password separately<br />
            ⏱ Code refreshes every 30 seconds<br />
            ❌ You cannot change the account password
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Admin View ─────────────────────────────────────────────────────────────
function AdminView({ pin, onLogout }) {
  const [secret, setSecret] = useState('')
  const [code, setCode] = useState('------')
  const [timeLeft, setTimeLeft] = useState(30)
  const [users, setUsers] = useState([])
  const [newName, setNewName] = useState('')
  const [newPin, setNewPin] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [tab, setTab] = useState('code') // code | users | secret
  const [dbReady, setDbReady] = useState(false)

  const headers = { 'Content-Type': 'application/json', 'x-admin-pin': pin }

  const flash = (text, type = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg({ text: '', type: '' }), 3000)
  }

  // Init DB on first load
  useEffect(() => {
    fetch('/api/setup').then(() => setDbReady(true))
  }, [])

  // Load secret + code
  const loadSecret = useCallback(async () => {
    const res = await fetch('/api/admin/secret', { headers })
    const data = await res.json()
    if (data.ok) {
      setSecret(data.secret || '')
      if (data.code) setCode(data.code)
      if (data.timeLeft) setTimeLeft(data.timeLeft)
    }
  }, [pin])

  // Load users
  const loadUsers = useCallback(async () => {
    const res = await fetch('/api/admin/users', { headers })
    const data = await res.json()
    if (data.ok) setUsers(data.users)
  }, [pin])

  useEffect(() => {
    if (!dbReady) return
    loadSecret(); loadUsers()
    const tick = setInterval(() => setTimeLeft(t => t <= 1 ? 30 : t - 1), 1000)
    const refresh = setInterval(() => { loadSecret() }, 5000)
    return () => { clearInterval(tick); clearInterval(refresh) }
  }, [dbReady, loadSecret, loadUsers])

  const saveSecret = async () => {
    const res = await fetch('/api/admin/secret', {
      method: 'POST', headers,
      body: JSON.stringify({ secret }),
    })
    const data = await res.json()
    if (data.ok) { setCode(data.code); flash('✓ Secret saved!') }
    else flash(data.error, 'error')
  }

  const addUser = async () => {
    if (!newName || !newPin) return flash('Fill in name and PIN', 'error')
    const res = await fetch('/api/admin/users', {
      method: 'POST', headers,
      body: JSON.stringify({ name: newName, pin: newPin }),
    })
    const data = await res.json()
    if (data.ok) { setNewName(''); setNewPin(''); loadUsers(); flash('✓ User added!') }
    else flash(data.error, 'error')
  }

  const toggleUser = async (id, active) => {
    await fetch('/api/admin/users', {
      method: 'PATCH', headers,
      body: JSON.stringify({ id, active: !active }),
    })
    loadUsers()
  }

  const deleteUser = async (id) => {
    if (!confirm('Remove this user?')) return
    await fetch('/api/admin/users', {
      method: 'DELETE', headers,
      body: JSON.stringify({ id }),
    })
    loadUsers()
    flash('User removed')
  }

  const tabBtn = (t, label) => (
    <button onClick={() => setTab(t)} style={{
      background: tab === t ? 'rgba(124,58,237,0.3)' : 'transparent',
      border: `1px solid ${tab === t ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.08)'}`,
      color: tab === t ? '#a78bfa' : '#6b6b8a',
      padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
    }}>{label}</button>
  )

  return (
    <div style={S.page}>
      <div style={{ width: '100%', maxWidth: 520 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>🔐 Admin Panel</h2>
            <p style={{ margin: '4px 0 0', color: '#6b6b8a', fontSize: 12, fontFamily: 'monospace' }}>Full control — only you see this</p>
          </div>
          <button onClick={onLogout} style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
            color: '#6b6b8a', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
          }}>Logout</button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {tabBtn('code', '🎯 Live Code')}
          {tabBtn('users', '👥 Users')}
          {tabBtn('secret', '🔑 Secret Key')}
        </div>

        {msg.text && <p style={msg.type === 'error' ? S.error : S.success}>{msg.text}</p>}

        {/* Tab: Live Code */}
        {tab === 'code' && (
          <>
            {secret ? (
              <>
                <CodeDisplay code={code} timeLeft={timeLeft} />
                <CopyBtn code={code} />
              </>
            ) : (
              <div style={{ ...S.section, textAlign: 'center', padding: 32 }}>
                <p style={{ color: '#4b4b6a', fontFamily: 'monospace', fontSize: 13 }}>
                  ⚠ No secret key set yet.<br />Go to the "Secret Key" tab to add it.
                </p>
                <button onClick={() => setTab('secret')} style={{ ...S.btn(), marginTop: 12, width: 'auto', padding: '10px 24px' }}>
                  Set Secret Key →
                </button>
              </div>
            )}
          </>
        )}

        {/* Tab: Users */}
        {tab === 'users' && (
          <div style={S.section}>
            <span style={S.label}>Add New User</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input placeholder="Name (e.g. Rahul)" value={newName}
                onChange={e => setNewName(e.target.value)}
                style={{ ...S.input, flex: 2, marginBottom: 0 }} />
              <input placeholder="PIN" value={newPin}
                onChange={e => setNewPin(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addUser()}
                style={{ ...S.input, flex: 1, marginBottom: 0 }} />
              <button onClick={addUser} style={{
                background: 'rgba(124,58,237,0.3)', border: '1px solid rgba(124,58,237,0.5)',
                color: '#a78bfa', width: 44, borderRadius: 10, cursor: 'pointer', fontSize: 20, flexShrink: 0,
              }}>+</button>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', margin: '16px 0' }} />
            <span style={S.label}>Active Users ({users.length})</span>

            {users.length === 0 ? (
              <p style={{ color: '#4b4b6a', fontSize: 13, textAlign: 'center', padding: '16px 0', fontFamily: 'monospace' }}>
                No users yet — add one above
              </p>
            ) : users.map(u => (
              <div key={u.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: u.active ? 'rgba(124,58,237,0.07)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${u.active ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.05)'}`,
                borderRadius: 10, padding: '10px 14px', marginBottom: 8,
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                  background: u.active ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, fontWeight: 700,
                }}>{u.name[0]?.toUpperCase()}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: u.active ? '#e2e8f0' : '#4b4b6a' }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: '#4b4b6a', fontFamily: 'monospace' }}>
                    PIN: {u.pin} · {u.active ? '✅ Active' : '🚫 Revoked'}
                  </div>
                </div>
                <button onClick={() => toggleUser(u.id, u.active)}
                  style={S.smallBtn(
                    u.active ? 'rgba(255,77,109,0.1)' : 'rgba(34,197,94,0.1)',
                    u.active ? '#ff4d6d' : '#4ade80'
                  )}>
                  {u.active ? 'Revoke' : 'Restore'}
                </button>
                <button onClick={() => deleteUser(u.id)}
                  style={{ background: 'none', border: 'none', color: '#4b4b6a', cursor: 'pointer', fontSize: 18, padding: '0 4px' }}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Secret Key */}
        {tab === 'secret' && (
          <div style={S.section}>
            <span style={S.label}>TOTP Secret Key</span>
            <input
              type="password"
              placeholder="Paste your secret key (e.g. JBSWY3DPEHPK3PXP)"
              value={secret} onChange={e => setSecret(e.target.value)}
              style={S.input}
            />
            <p style={{ color: '#3a3a5c', fontSize: 11, margin: '-4px 0 12px', fontFamily: 'monospace', lineHeight: 1.7 }}>
              This is the text key shown when you set up 2FA — NOT your password.<br />
              Find it in Aegis / Google Authenticator export, or when adding 2FA on a website.
            </p>
            <button onClick={saveSecret} style={S.btn()}>Save Secret Key</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Root ───────────────────────────────────────────────────────────────────
export default function Page() {
  const [auth, setAuth] = useState(null) // null | { role, user, pin }

  if (!auth) return (
    <Login onLogin={(role, user, pin) => setAuth({ role, user, pin })} />
  )
  if (auth.role === 'admin') return (
    <AdminView pin={auth.pin} onLogout={() => setAuth(null)} />
  )
  return (
    <UserView user={auth.user} pin={auth.pin} onLogout={() => setAuth(null)} />
  )
}

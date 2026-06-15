import pool from '../../../../lib/db'
import { generateTOTP, getTimeLeft } from '../../../../lib/totp'

function isAdmin(req) {
  const pin = req.headers.get('x-admin-pin')
  return pin === process.env.ADMIN_PIN
}

export async function GET(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const cfg = await pool.query("SELECT value FROM config WHERE key = 'secret'")
  const secret = cfg.rows[0]?.value || ''
  const code = secret ? generateTOTP(secret) : null
  const timeLeft = getTimeLeft()
  return Response.json({ ok: true, secret, code, timeLeft })
}

export async function POST(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const { secret } = await req.json()
  if (!secret) return Response.json({ ok: false, error: 'Secret required' }, { status: 400 })

  // Test the secret first
  const testCode = generateTOTP(secret)
  if (!testCode) return Response.json({ ok: false, error: 'Invalid secret key format' }, { status: 400 })

  await pool.query(
    "INSERT INTO config (key, value) VALUES ('secret', $1) ON CONFLICT (key) DO UPDATE SET value = $1",
    [secret]
  )
  return Response.json({ ok: true, code: testCode })
}

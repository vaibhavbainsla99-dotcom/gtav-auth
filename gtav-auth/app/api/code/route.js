import pool from '../../../lib/db'
import { generateTOTP, getTimeLeft } from '../../../lib/totp'

export async function POST(req) {
  try {
    const { pin } = await req.json()

    // Verify PIN is valid (admin or active user)
    const isAdmin = pin === process.env.ADMIN_PIN
    if (!isAdmin) {
      const result = await pool.query(
        'SELECT active FROM users WHERE pin = $1',
        [pin]
      )
      if (result.rows.length === 0 || !result.rows[0].active) {
        return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
      }
    }

    // Get secret from DB
    const cfg = await pool.query("SELECT value FROM config WHERE key = 'secret'")
    if (cfg.rows.length === 0) {
      return Response.json({ ok: false, error: 'No secret configured yet' }, { status: 404 })
    }

    const secret = cfg.rows[0].value
    const code = generateTOTP(secret)
    const timeLeft = getTimeLeft()

    if (!code) {
      return Response.json({ ok: false, error: 'Invalid secret key' }, { status: 500 })
    }

    return Response.json({ ok: true, code, timeLeft })

  } catch (e) {
    return Response.json({ ok: false, error: 'Server error' }, { status: 500 })
  }
}

import pool from '../../../../lib/db'

export async function POST(req) {
  try {
    const { pin } = await req.json()

    if (!pin) return Response.json({ ok: false, error: 'PIN required' }, { status: 400 })

    // Check admin PIN
    if (pin === process.env.ADMIN_PIN) {
      return Response.json({ ok: true, role: 'admin' })
    }

    // Check user PIN
    const result = await pool.query(
      'SELECT id, name, active FROM users WHERE pin = $1',
      [pin]
    )

    if (result.rows.length === 0) {
      return Response.json({ ok: false, error: 'Invalid PIN. Contact the account owner.' }, { status: 401 })
    }

    const user = result.rows[0]
    if (!user.active) {
      return Response.json({ ok: false, error: 'Your access has been revoked.' }, { status: 403 })
    }

    return Response.json({ ok: true, role: 'user', user: { id: user.id, name: user.name } })

  } catch (e) {
    return Response.json({ ok: false, error: 'Server error' }, { status: 500 })
  }
}

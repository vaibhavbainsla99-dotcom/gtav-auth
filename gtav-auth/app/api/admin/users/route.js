import pool from '../../../../lib/db'

function isAdmin(req) {
  const pin = req.headers.get('x-admin-pin')
  return pin === process.env.ADMIN_PIN
}

// GET all users
export async function GET(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const result = await pool.query('SELECT id, name, pin, active, created_at FROM users ORDER BY created_at DESC')
  return Response.json({ ok: true, users: result.rows })
}

// POST add user
export async function POST(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const { name, pin } = await req.json()
  if (!name || !pin) return Response.json({ ok: false, error: 'Name and PIN required' }, { status: 400 })
  if (pin === process.env.ADMIN_PIN) return Response.json({ ok: false, error: 'PIN conflicts with admin PIN' }, { status: 400 })

  try {
    const result = await pool.query(
      'INSERT INTO users (name, pin) VALUES ($1, $2) RETURNING id, name, pin, active',
      [name.trim(), pin.trim()]
    )
    return Response.json({ ok: true, user: result.rows[0] })
  } catch (e) {
    if (e.code === '23505') return Response.json({ ok: false, error: 'PIN already in use' }, { status: 409 })
    return Response.json({ ok: false, error: 'Server error' }, { status: 500 })
  }
}

// PATCH toggle active / DELETE remove user
export async function PATCH(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const { id, active } = await req.json()
  await pool.query('UPDATE users SET active = $1 WHERE id = $2', [active, id])
  return Response.json({ ok: true })
}

export async function DELETE(req) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 })
  const { id } = await req.json()
  await pool.query('DELETE FROM users WHERE id = $1', [id])
  return Response.json({ ok: true })
}

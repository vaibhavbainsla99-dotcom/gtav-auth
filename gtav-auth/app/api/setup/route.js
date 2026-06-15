import pool from '../../../lib/db'

export async function GET(req) {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        pin TEXT NOT NULL UNIQUE,
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `)
    return Response.json({ ok: true, message: 'Database ready' })
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 })
  }
}

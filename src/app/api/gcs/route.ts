import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    await requireAuth(['supervisor', 'leader'])
    const db = await getDb()
    const gcs = db.prepare(`
      SELECT g.id, g.name, g.leader_id, u.name as leader_name,
        (SELECT COUNT(*) FROM users WHERE gc_id = g.id) as member_count
      FROM gcs g
      LEFT JOIN users u ON g.leader_id = u.id
      ORDER BY g.name
    `).all()
    return NextResponse.json({ gcs })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(['supervisor'])
    const { name, leaderId } = await req.json()

    if (!name) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
    }

    const db = await getDb()
    const result = db.prepare('INSERT INTO gcs (name, leader_id) VALUES (?, ?)').run(name, leaderId || null)

    if (leaderId) {
      db.prepare('UPDATE users SET gc_id = ? WHERE id = ?').run(result.lastInsertRowid, leaderId)
    }

    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

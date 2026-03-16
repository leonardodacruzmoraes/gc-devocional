import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor', 'leader'])
    const db = await getDb()
    const { id } = await params
    const gc = db.prepare(`
      SELECT g.id, g.name, g.leader_id, u.name as leader_name
      FROM gcs g LEFT JOIN users u ON g.leader_id = u.id WHERE g.id = ?
    `).get(id) as any

    if (!gc) return NextResponse.json({ error: 'GC não encontrado' }, { status: 404 })

    const members = db.prepare(
      'SELECT id, name, email, role FROM users WHERE gc_id = ?'
    ).all(id)

    return NextResponse.json({ gc, members })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor'])
    const { name, leaderId } = await req.json()
    const db = await getDb()
    const { id } = await params
    db.prepare('UPDATE gcs SET name = COALESCE(?, name), leader_id = COALESCE(?, leader_id) WHERE id = ?')
      .run(name || null, leaderId || null, id)

    if (leaderId) {
      db.prepare('UPDATE users SET gc_id = ? WHERE id = ?').run(id, leaderId)
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor'])
    const db = await getDb()
    const { id } = await params
    db.prepare('UPDATE users SET gc_id = NULL WHERE gc_id = ?').run(id)
    db.prepare('DELETE FROM gcs WHERE id = ?').run(id)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor'])
    const { name, email, password, role, gcId } = await req.json()
    const db = await getDb()
    const { id } = await params

    if (password) {
      const hash = bcrypt.hashSync(password, 10)
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, id)
    }
    if (name) db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, id)
    if (email) db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, id)
    if (role) db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id)
    if (gcId !== undefined) db.prepare('UPDATE users SET gc_id = ? WHERE id = ?').run(gcId || null, id)

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth(['supervisor', 'leader'])
    const db = await getDb()
    const { id } = await params

    const target = db.prepare('SELECT role, gc_id FROM users WHERE id = ?').get(id) as any
    if (!target) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })

    // Leader can only remove members of their own GC
    if (user.role === 'leader') {
      if (target.role !== 'member' || target.gc_id !== user.gc_id) {
        return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
      }
    }

    db.prepare('DELETE FROM completions WHERE user_id = ?').run(id)
    db.prepare('UPDATE gcs SET leader_id = NULL WHERE leader_id = ?').run(id)
    db.prepare('DELETE FROM users WHERE id = ?').run(id)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(['supervisor', 'leader'])
    const db = await getDb()
    const gcId = req.nextUrl.searchParams.get('gc_id')

    let query = `
      SELECT u.id, u.name, u.email, u.role, u.gc_id, g.name as gc_name
      FROM users u LEFT JOIN gcs g ON u.gc_id = g.id
    `
    const params: any[] = []

    if (user.role === 'leader') {
      query += ' WHERE u.gc_id = ?'
      params.push(user.gc_id)
    } else if (gcId) {
      query += ' WHERE u.gc_id = ?'
      params.push(gcId)
    }

    query += ' ORDER BY u.name'
    const users = db.prepare(query).all(...params)
    return NextResponse.json({ users })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await requireAuth(['supervisor', 'leader'])
    const { name, email, password, role, gcId } = await req.json()

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 })
    }

    // Leaders can only create members for their GC
    if (currentUser.role === 'leader') {
      if (role !== 'member') {
        return NextResponse.json({ error: 'Líderes só podem criar membros' }, { status: 403 })
      }
    }

    const db = await getDb()
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 409 })
    }

    const hash = bcrypt.hashSync(password, 10)
    const assignGc = currentUser.role === 'leader' ? currentUser.gc_id : gcId
    const result = db.prepare(
      'INSERT INTO users (name, email, password_hash, role, gc_id) VALUES (?, ?, ?, ?, ?)'
    ).run(name, email, hash, role, assignGc || null)

    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

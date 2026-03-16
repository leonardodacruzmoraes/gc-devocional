import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const db = await getDb()
  const user = db.prepare(
    'SELECT u.id, u.name, u.email, u.role, u.gc_id, g.name as gc_name FROM users u LEFT JOIN gcs g ON u.gc_id = g.id WHERE u.id = ?'
  ).get(session.userId) as any

  if (!user) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
  }

  return NextResponse.json({ user })
}

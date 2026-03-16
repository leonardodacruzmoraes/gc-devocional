import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/db'
import { signToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 })
    }

    const db = await getDb()
    const user = db.prepare(
      'SELECT id, name, email, password_hash, role, gc_id FROM users WHERE email = ?'
    ).get(email) as any

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: 'Email ou senha incorretos' }, { status: 401 })
    }

    const token = signToken({ userId: user.id, role: user.role, gcId: user.gc_id })

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, gc_id: user.gc_id },
    })

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })

    return response
  } catch (error: any) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error?.message || 'Unknown error' },
      { status: 500 }
    )
  }
}

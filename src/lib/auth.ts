import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { getDb } from './db'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-dev'

export interface JwtPayload {
  userId: number
  role: 'supervisor' | 'leader' | 'member'
  gcId: number | null
}

export interface User {
  id: number
  name: string
  email: string
  role: 'supervisor' | 'leader' | 'member'
  gc_id: number | null
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function requireAuth(allowedRoles?: string[]): Promise<User> {
  const session = await getSession()
  if (!session) throw new Error('Unauthorized')
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    throw new Error('Forbidden')
  }
  const db = await getDb()
  const user = db.prepare('SELECT id, name, email, role, gc_id FROM users WHERE id = ?').get(session.userId) as User | undefined
  if (!user) throw new Error('User not found')
  return user
}

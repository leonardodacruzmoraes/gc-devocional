'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from './Navbar'

interface User {
  id: number
  name: string
  email: string
  role: string
  gc_id: number | null
  gc_name?: string
}

export default function AuthGuard({
  children,
  allowedRoles,
}: {
  children: (user: User) => React.ReactNode
  allowedRoles: string[]
}) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then(data => {
        if (!allowedRoles.includes(data.user.role)) {
          // Redirect to correct dashboard
          const dest = data.user.role === 'supervisor' ? '/supervisor'
            : data.user.role === 'leader' ? '/leader' : '/member'
          router.replace(dest)
          return
        }
        setUser(data.user)
      })
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!user) return null

  return (
    <>
      <Navbar userName={user.name} role={user.role} gcName={user.gc_name} />
      <main className="max-w-5xl mx-auto px-4 py-6">{children(user)}</main>
    </>
  )
}

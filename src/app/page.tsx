'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then(data => {
        const dest = data.user.role === 'supervisor' ? '/supervisor'
          : data.user.role === 'leader' ? '/leader' : '/member'
        router.replace(dest)
      })
      .catch(() => router.replace('/login'))
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" />
    </div>
  )
}

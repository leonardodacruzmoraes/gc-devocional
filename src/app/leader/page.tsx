'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'

export default function LeaderPage() {
  return (
    <AuthGuard allowedRoles={['leader']}>
      {(user) => <LeaderDashboard user={user} />}
    </AuthGuard>
  )
}

function LeaderDashboard({ user }: { user: any }) {
  const [members, setMembers] = useState<any[]>([])
  const [todayCompletions, setTodayCompletions] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!user.gc_id) return

    fetch(`/api/gcs/${user.gc_id}`)
      .then(r => r.json())
      .then(data => {
        setMembers(data.members || [])
      })

    // Get today's completions for GC members
    const today = new Date().toISOString().slice(0, 10)
    fetch('/api/plans')
      .then(r => r.json())
      .then(async (data) => {
        const now = new Date()
        const plan = data.plans?.find((p: any) => p.month === now.getMonth() + 1 && p.year === now.getFullYear())
        if (!plan) return

        const res = await fetch(`/api/plans/${plan.id}/readings?date=${today}`)
        const readingsData = await res.json()
        // Check completions for each member
        const completedIds = new Set<number>()
        if (readingsData.readings?.[0]) {
          const membersRes = await fetch(`/api/users?gc_id=${user.gc_id}`)
          const membersData = await membersRes.json()
          // We'll check in the rankings endpoint
        }
      })
  }, [user.gc_id])

  if (!user.gc_id) {
    return (
      <div className="card text-center py-12">
        <p className="text-stone-500">Você ainda não foi atribuído a um GC.</p>
        <p className="text-sm text-stone-400 mt-2">Peça ao supervisor para associá-lo a um grupo.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Meu GC</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-brand-600">{members.length}</p>
          <p className="text-sm text-stone-500">Membros</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-brand-600">{user.gc_name}</p>
          <p className="text-sm text-stone-500">Grupo</p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-stone-800 mb-3">Membros do GC</h2>
        {members.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum membro. <a href="/leader/members" className="text-brand-600 hover:underline">Adicionar membros</a></p>
        ) : (
          <div className="space-y-2">
            {members.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                <div>
                  <p className="font-medium text-stone-800">{m.name}</p>
                  <p className="text-xs text-stone-500">{m.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  m.role === 'leader' ? 'bg-blue-100 text-blue-700' : 'bg-stone-100 text-stone-600'
                }`}>
                  {m.role === 'leader' ? 'Líder' : 'Membro'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <a href="/leader/members" className="btn-primary">Gerenciar Membros</a>
        <a href="/leader/ranking" className="btn-secondary">Ver Rankings</a>
      </div>
    </div>
  )
}

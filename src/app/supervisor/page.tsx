'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'

export default function SupervisorDashboard() {
  return (
    <AuthGuard allowedRoles={['supervisor']}>
      {(user) => <Dashboard />}
    </AuthGuard>
  )
}

function Dashboard() {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/gcs').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
      fetch('/api/rankings?type=weekly').then(r => r.json()),
    ]).then(([gcsData, usersData, rankingsData]) => {
      setStats({
        totalGcs: gcsData.gcs?.length || 0,
        totalMembers: usersData.users?.filter((u: any) => u.role !== 'supervisor').length || 0,
        topGc: rankingsData.rankings?.[0] || null,
        gcs: gcsData.gcs || [],
      })
    })
  }, [])

  if (!stats) {
    return <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" /></div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatCard label="Total de GCs" value={stats.totalGcs} />
        <StatCard label="Total de Membros" value={stats.totalMembers} />
        <StatCard
          label="GC Líder (Semana)"
          value={stats.topGc?.gcName || '—'}
          sub={stats.topGc ? `${stats.topGc.totalPoints} pts` : ''}
        />
      </div>

      <div className="card">
        <h2 className="font-semibold text-stone-800 mb-3">Visão Geral dos GCs</h2>
        {stats.gcs.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum GC cadastrado. <a href="/supervisor/gcs" className="text-brand-600 hover:underline">Criar GC</a></p>
        ) : (
          <div className="space-y-2">
            {stats.gcs.map((gc: any) => (
              <div key={gc.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                <div>
                  <p className="font-medium text-stone-800">{gc.name}</p>
                  <p className="text-xs text-stone-500">
                    Líder: {gc.leader_name || 'Sem líder'} · {gc.member_count} membro(s)
                  </p>
                </div>
                <a href={`/supervisor/gcs`} className="text-sm text-brand-600 hover:underline">Ver</a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card text-center">
      <p className="text-2xl font-bold text-brand-600">{value}</p>
      <p className="text-sm text-stone-500 mt-1">{label}</p>
      {sub && <p className="text-xs text-stone-400">{sub}</p>}
    </div>
  )
}

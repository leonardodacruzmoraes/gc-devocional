'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import RankingTable from '@/components/RankingTable'

export default function MemberRankingPage() {
  return (
    <AuthGuard allowedRoles={['member']}>
      {(user) => <MemberRanking user={user} />}
    </AuthGuard>
  )
}

function MemberRanking({ user }: { user: any }) {
  const [tab, setTab] = useState<'weekly' | 'annual' | 'gc'>('weekly')
  const [weeklyRankings, setWeeklyRankings] = useState<any[]>([])
  const [annualRankings, setAnnualRankings] = useState<any[]>([])
  const [gcRankings, setGcRankings] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/rankings?type=weekly').then(r => r.json()).then(d => setWeeklyRankings(d.rankings || []))
    fetch('/api/rankings?type=annual').then(r => r.json()).then(d => setAnnualRankings(d.rankings || []))
    if (user.gc_id) {
      fetch(`/api/rankings?type=members&gc_id=${user.gc_id}`)
        .then(r => r.json())
        .then(d => setGcRankings(d.rankings || []))
    }
  }, [])

  const tabs = [
    { key: 'weekly', label: 'Semanal' },
    { key: 'annual', label: 'Anual' },
    { key: 'gc', label: 'Meu GC' },
  ]

  return (
    <div className="space-y-6 animate-in">
      <div className="pt-2">
        <h1 className="text-2xl font-black text-stone-800 tracking-tight">Rankings</h1>
        <p className="text-sm text-stone-400 mt-0.5">Veja quem está na frente</p>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              tab === t.key
                ? 'bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-md shadow-brand-200/40'
                : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'weekly' && (
        <RankingTable
          title="Ranking Semanal dos GCs"
          items={weeklyRankings.map((r: any, i: number) => ({
            position: i + 1, name: r.gcName, points: r.totalPoints,
            extra: `${r.memberCount} membros`,
          }))}
        />
      )}

      {tab === 'annual' && (
        <RankingTable
          title="Ranking Anual dos GCs"
          items={annualRankings.map((r: any, i: number) => ({
            position: i + 1, name: r.gcName, points: r.totalPoints,
            extra: `${r.memberCount} membros`,
          }))}
        />
      )}

      {tab === 'gc' && (
        <RankingTable
          title="Ranking do Meu GC"
          items={gcRankings.map((r: any, i: number) => ({
            position: i + 1,
            name: r.userId === user.id ? `${r.name} (Você)` : r.name,
            points: r.totalPoints,
            extra: `Streak: ${r.streak || 0} dias`,
          }))}
          emptyMessage="Nenhum dado disponível"
        />
      )}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import RankingTable from '@/components/RankingTable'

export default function LeaderRankingPage() {
  return (
    <AuthGuard allowedRoles={['leader']}>
      {(user) => <LeaderRanking user={user} />}
    </AuthGuard>
  )
}

function LeaderRanking({ user }: { user: any }) {
  const [tab, setTab] = useState<'gcs' | 'members'>('gcs')
  const [weeklyRankings, setWeeklyRankings] = useState<any[]>([])
  const [annualRankings, setAnnualRankings] = useState<any[]>([])
  const [memberRankings, setMemberRankings] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/rankings?type=weekly').then(r => r.json()).then(d => setWeeklyRankings(d.rankings || []))
    fetch('/api/rankings?type=annual').then(r => r.json()).then(d => setAnnualRankings(d.rankings || []))
    if (user.gc_id) {
      fetch(`/api/rankings?type=members&gc_id=${user.gc_id}`)
        .then(r => r.json())
        .then(d => setMemberRankings(d.rankings || []))
    }
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Rankings</h1>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('gcs')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'gcs' ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          Ranking dos GCs
        </button>
        <button
          onClick={() => setTab('members')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'members' ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          Meu GC
        </button>
      </div>

      {tab === 'gcs' ? (
        <div className="space-y-6">
          <RankingTable
            title="Ranking Semanal"
            items={weeklyRankings.map((r: any, i: number) => ({
              position: i + 1, name: r.gcName, points: r.totalPoints,
              extra: `${r.memberCount} membros`,
            }))}
          />
          <RankingTable
            title="Ranking Anual"
            items={annualRankings.map((r: any, i: number) => ({
              position: i + 1, name: r.gcName, points: r.totalPoints,
              extra: `${r.memberCount} membros`,
            }))}
          />
        </div>
      ) : (
        <RankingTable
          title="Ranking Interno do GC"
          items={memberRankings.map((r: any, i: number) => ({
            position: i + 1, name: r.name, points: r.totalPoints,
            extra: `Streak: ${r.streak || 0} dias`,
          }))}
          emptyMessage="Nenhum membro concluiu devocionais ainda"
        />
      )}
    </div>
  )
}

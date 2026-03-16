'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import RankingTable from '@/components/RankingTable'

export default function RankingsPage() {
  return (
    <AuthGuard allowedRoles={['supervisor']}>
      {() => <Rankings />}
    </AuthGuard>
  )
}

function Rankings() {
  const [tab, setTab] = useState<'weekly' | 'annual' | 'members'>('weekly')
  const [rankings, setRankings] = useState<any[]>([])
  const [gcs, setGcs] = useState<any[]>([])
  const [selectedGc, setSelectedGc] = useState('')

  useEffect(() => {
    fetch('/api/gcs').then(r => r.json()).then(d => setGcs(d.gcs || []))
  }, [])

  useEffect(() => {
    if (tab === 'members' && selectedGc) {
      fetch(`/api/rankings?type=members&gc_id=${selectedGc}`)
        .then(r => r.json())
        .then(d => setRankings(d.rankings || []))
    } else if (tab !== 'members') {
      fetch(`/api/rankings?type=${tab}`)
        .then(r => r.json())
        .then(d => setRankings(d.rankings || []))
    }
  }, [tab, selectedGc])

  const items = rankings.map((r: any, i: number) => ({
    position: i + 1,
    name: r.gcName || r.name,
    points: r.totalPoints,
    extra: r.memberCount !== undefined ? `${r.memberCount} membros` :
           r.streak !== undefined ? `Streak: ${r.streak} dias` : undefined,
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Rankings</h1>

      <div className="flex gap-2">
        {[
          { key: 'weekly', label: 'Semanal' },
          { key: 'annual', label: 'Anual' },
          { key: 'members', label: 'Individual' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'members' && (
        <select
          className="input max-w-xs"
          value={selectedGc}
          onChange={e => setSelectedGc(e.target.value)}
        >
          <option value="">Selecione um GC</option>
          {gcs.map((gc: any) => (
            <option key={gc.id} value={gc.id}>{gc.name}</option>
          ))}
        </select>
      )}

      <RankingTable
        title={
          tab === 'weekly' ? 'Ranking Semanal dos GCs' :
          tab === 'annual' ? 'Ranking Anual dos GCs' : 'Ranking Individual'
        }
        items={items}
        emptyMessage={tab === 'members' && !selectedGc ? 'Selecione um GC acima' : 'Nenhum dado disponível'}
      />
    </div>
  )
}

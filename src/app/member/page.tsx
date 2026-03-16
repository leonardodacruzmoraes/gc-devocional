'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import AuthGuard from '@/components/AuthGuard'

export default function MemberPage() {
  return (
    <AuthGuard allowedRoles={['member']}>
      {(user) => <MemberDashboard user={user} />}
    </AuthGuard>
  )
}

function MemberDashboard({ user }: { user: any }) {
  const router = useRouter()
  const [todayReading, setTodayReading] = useState<any>(null)
  const [completed, setCompleted] = useState(false)
  const [streak, setStreak] = useState(0)
  const [totalPoints, setTotalPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)
  const [chaptersRead, setChaptersRead] = useState<Set<number>>(new Set())

  const today = new Date().toISOString().slice(0, 10)

  const loadChaptersRead = useCallback(() => {
    const key = `read_${today}`
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]')
      setChaptersRead(new Set(stored))
    } catch {
      setChaptersRead(new Set())
    }
  }, [today])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadChaptersRead()
    const handleFocus = () => loadChaptersRead()
    window.addEventListener('focus', handleFocus)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') loadChaptersRead()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [loadChaptersRead])

  async function loadData() {
    try {
      const plansRes = await fetch('/api/plans')
      const plansData = await plansRes.json()
      const now = new Date()
      const plan = plansData.plans?.find(
        (p: any) => p.month === now.getMonth() + 1 && p.year === now.getFullYear()
      )

      if (plan) {
        const readingsRes = await fetch(`/api/plans/${plan.id}/readings?date=${today}`)
        const readingsData = await readingsRes.json()
        if (readingsData.readings?.length > 0) {
          const reading = readingsData.readings[0]
          setTodayReading(reading)
          setCompleted(reading.completed)
        }
      }

      if (user.gc_id) {
        const rankRes = await fetch(`/api/rankings?type=members&gc_id=${user.gc_id}`)
        const rankData = await rankRes.json()
        const me = rankData.rankings?.find((r: any) => r.userId === user.id)
        if (me) {
          setStreak(me.streak || 0)
          setTotalPoints(me.totalPoints || 0)
        }
      }
    } finally {
      setLoading(false)
      loadChaptersRead()
    }
  }

  async function handleComplete() {
    if (!todayReading || completed) return
    setCompleting(true)
    try {
      const res = await fetch('/api/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dailyReadingId: todayReading.id }),
      })
      if (res.ok) {
        setCompleted(true)
        setTotalPoints(p => p + 10)
        setStreak(s => s + 1)
      }
    } finally {
      setCompleting(false)
    }
  }

  function handleToggleChapter(index: number) {
    const key = `read_${today}`
    try {
      const stored: number[] = JSON.parse(localStorage.getItem(key) || '[]')
      if (stored.includes(index)) {
        const updated = stored.filter((idx) => idx !== index)
        localStorage.setItem(key, JSON.stringify(updated))
        setChaptersRead(prev => {
          const next = new Set(prev)
          next.delete(index)
          return next
        })
      } else {
        stored.push(index)
        localStorage.setItem(key, JSON.stringify(stored))
        setChaptersRead(prev => new Set(prev).add(index))
      }
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  const chapters = todayReading ? JSON.parse(todayReading.chapters) : []
  const allChaptersRead = chapters.length > 0 && chaptersRead.size >= chapters.length
  const progressPercent = chapters.length > 0 ? Math.round((chaptersRead.size / chapters.length) * 100) : 0

  return (
    <div className="space-y-6 animate-in">
      {/* Hero header */}
      <div className="text-center pt-2">
        <p className="text-sm font-medium text-brand-600 mb-1">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="text-2xl font-black text-stone-800 tracking-tight">Devocional do Dia</h1>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card !p-4 text-center group hover:shadow-md transition-shadow">
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-brand-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <p className="text-2xl font-black text-brand-600">{totalPoints}</p>
          <p className="text-xs text-stone-400 font-medium mt-0.5">Pontos</p>
        </div>
        <div className="card !p-4 text-center group hover:shadow-md transition-shadow">
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-orange-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
            </svg>
          </div>
          <p className="text-2xl font-black text-orange-500">{streak}</p>
          <p className="text-xs text-stone-400 font-medium mt-0.5">Streak</p>
        </div>
        <div className="card !p-4 text-center group hover:shadow-md transition-shadow">
          <div className={`w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center ${completed ? 'bg-emerald-50' : 'bg-stone-100'}`}>
            {completed ? (
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>
          <p className={`text-2xl font-black ${completed ? 'text-emerald-500' : 'text-stone-400'}`}>
            {completed ? 'Sim' : 'Não'}
          </p>
          <p className="text-xs text-stone-400 font-medium mt-0.5">Hoje</p>
        </div>
      </div>

      {/* Today's reading */}
      {!todayReading ? (
        <div className="card text-center py-10">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-stone-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p className="text-stone-500 font-medium">Nenhuma leitura programada para hoje</p>
          <p className="text-sm text-stone-400 mt-1">Aguarde o supervisor configurar o plano do mês.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Completed banner */}
          {completed && (
            <div className="card !bg-gradient-to-br !from-emerald-50 !to-green-50 !border-emerald-200/50 text-center animate-scale-in">
              <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-emerald-700 font-bold text-lg">Devocional concluído!</p>
              <p className="text-sm text-emerald-600/70 mt-0.5">Parabéns! Continue firme na leitura.</p>
            </div>
          )}

          {/* Chapter list card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-stone-800">Capítulos de Hoje</h2>
              <span className="badge-info">{chaptersRead.size}/{chapters.length}</span>
            </div>

            <div className="space-y-2.5">
              {chapters.map((c: any, i: number) => {
                const isRead = chaptersRead.has(i)
                return (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl border-2 transition-all duration-300 ${
                      isRead
                        ? 'bg-emerald-50/50 border-emerald-200 scale-[0.99]'
                        : 'bg-white border-stone-100 hover:border-stone-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Circle toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleChapter(i)
                        }}
                        className="flex-shrink-0 focus:outline-none active:scale-75 transition-all duration-200"
                        title={isRead ? 'Desmarcar leitura' : 'Marcar como lido'}
                      >
                        {isRead ? (
                          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white flex items-center justify-center shadow-sm shadow-emerald-200">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                        ) : (
                          <span className="w-8 h-8 rounded-full border-2 border-stone-200 hover:border-emerald-400 hover:bg-emerald-50 flex items-center justify-center transition-colors" />
                        )}
                      </button>

                      {/* Chapter name */}
                      <button
                        onClick={() => {
                          router.push(`/member/read/${today}?book=${encodeURIComponent(c.book)}&chapter=${c.chapter}&index=${i}`)
                        }}
                        className="flex-1 text-left group"
                      >
                        <span className={`font-semibold text-base transition-all ${
                          isRead ? 'text-emerald-700/60 line-through' : 'text-stone-800 group-hover:text-brand-700'
                        }`}>
                          {c.book} {c.chapter}
                        </span>
                      </button>

                      {/* Status */}
                      {isRead ? (
                        <span className="badge-success text-xs">Lido</span>
                      ) : (
                        <button
                          onClick={() => {
                            router.push(`/member/read/${today}?book=${encodeURIComponent(c.book)}&chapter=${c.chapter}&index=${i}`)
                          }}
                          className="text-brand-600 text-sm font-semibold hover:text-brand-700 transition-colors flex items-center gap-1"
                        >
                          Ler
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-4 pt-4 border-t border-stone-100">
              <div className="flex items-center justify-between text-xs font-medium mb-2">
                <span className="text-stone-500">{chaptersRead.size} de {chapters.length} capítulos lidos</span>
                <span className={`font-bold ${progressPercent === 100 ? 'text-emerald-600' : 'text-stone-400'}`}>
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-700 ease-out ${
                    progressPercent === 100
                      ? 'bg-gradient-to-r from-emerald-500 to-green-500'
                      : 'bg-gradient-to-r from-brand-400 to-brand-600'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Complete button */}
          {!completed && (
            <button
              onClick={handleComplete}
              disabled={!allChaptersRead || completing}
              className={`w-full py-3.5 rounded-2xl font-bold text-lg transition-all duration-300 ${
                allChaptersRead
                  ? 'bg-gradient-to-r from-brand-500 to-brand-700 text-white hover:shadow-lg hover:shadow-brand-200/50 active:scale-[0.98]'
                  : 'bg-stone-100 text-stone-400 cursor-not-allowed'
              }`}
            >
              {completing ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Concluindo...
                </span>
              ) : allChaptersRead ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Concluir Devocional
                </span>
              ) : (
                'Leia todos os capítulos primeiro'
              )}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

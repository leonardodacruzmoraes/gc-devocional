'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams, useParams } from 'next/navigation'
import AuthGuard from '@/components/AuthGuard'

export default function ReadPage() {
  return (
    <AuthGuard allowedRoles={['member', 'leader', 'supervisor']}>
      {() => <BibleReader />}
    </AuthGuard>
  )
}

function BibleReader() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const book = searchParams.get('book') || ''
  const chapter = searchParams.get('chapter') || '1'
  const chapterIndex = searchParams.get('index') || '0'
  const date = params.date as string

  const [verses, setVerses] = useState<any[]>([])
  const [reference, setReference] = useState('')
  const [translation, setTranslation] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [markedRead, setMarkedRead] = useState(false)

  useEffect(() => {
    const key = `read_${date}`
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]')
      if (stored.includes(Number(chapterIndex))) {
        setMarkedRead(true)
      }
    } catch {}
  }, [date, chapterIndex])

  useEffect(() => {
    if (!book) return
    setLoading(true)
    setError('')

    const abbrev = book.toLowerCase()
    fetch(`/api/bible/${encodeURIComponent(abbrev)}/${chapter}`)
      .then(r => r.json())
      .then(data => {
        if (data.error && (!data.verses || data.verses.length === 0)) {
          setError(data.error)
        } else {
          setVerses(data.verses || [])
          setReference(data.reference || `${book} ${chapter}`)
          setTranslation(data.translation || '')
        }
      })
      .catch(() => setError('Erro ao carregar texto'))
      .finally(() => setLoading(false))
  }, [book, chapter])

  function handleMarkRead() {
    const key = `read_${date}`
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]')
      if (!stored.includes(Number(chapterIndex))) {
        stored.push(Number(chapterIndex))
        localStorage.setItem(key, JSON.stringify(stored))
      }
    } catch {}
    setMarkedRead(true)
  }

  function handleUnmarkRead() {
    const key = `read_${date}`
    try {
      const stored: number[] = JSON.parse(localStorage.getItem(key) || '[]')
      const updated = stored.filter((idx) => idx !== Number(chapterIndex))
      localStorage.setItem(key, JSON.stringify(updated))
    } catch {}
    setMarkedRead(false)
  }

  return (
    <div className="space-y-5 animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/member')}
          className="p-2.5 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 transition-all active:scale-90"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-black text-stone-800 tracking-tight">{book} {chapter}</h1>
          {translation && <p className="text-xs text-stone-400 font-medium">{translation}</p>}
        </div>
        {markedRead && (
          <span className="badge-success">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Lido
          </span>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full" />
          <p className="text-sm text-stone-400">Carregando versículos...</p>
        </div>
      ) : error ? (
        <div className="card text-center py-10">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-amber-50 flex items-center justify-center">
            <svg className="w-7 h-7 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-stone-600 font-medium">{error}</p>
          <p className="text-sm text-stone-400 mt-2">
            Leia este capítulo em sua Bíblia física e marque como lido abaixo.
          </p>
        </div>
      ) : (
        <div className="card !px-5 sm:!px-8">
          <div className="prose prose-stone max-w-none">
            {verses.map((v: any) => (
              <p key={v.verse} className="text-stone-700 leading-[1.85] mb-3 text-[15px]">
                <sup className="text-brand-500 font-black mr-1.5 text-[10px] align-super">{v.verse}</sup>
                <span>{v.text}</span>
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Bottom actions */}
      {!loading && (
        <div className="space-y-3 pb-6">
          {!markedRead ? (
            <button
              onClick={handleMarkRead}
              className="w-full py-3.5 rounded-2xl font-bold text-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:shadow-lg hover:shadow-emerald-200/50 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Li este capítulo
            </button>
          ) : (
            <div className="space-y-2">
              <div className="w-full py-3.5 rounded-2xl font-bold text-lg bg-emerald-50 text-emerald-600 text-center flex items-center justify-center gap-2 border-2 border-emerald-200">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Capítulo lido!
              </div>
              <button
                onClick={handleUnmarkRead}
                className="w-full py-2.5 rounded-xl text-sm text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all flex items-center justify-center gap-1.5 font-medium"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Desmarcar leitura
              </button>
            </div>
          )}
          <button
            onClick={() => router.push('/member')}
            className="w-full py-2.5 rounded-xl text-sm text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-all font-medium"
          >
            &larr; Voltar ao Devocional
          </button>
        </div>
      )}
    </div>
  )
}

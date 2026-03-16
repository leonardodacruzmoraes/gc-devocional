'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import Modal from '@/components/Modal'
import { BOOK_NAMES, BIBLE_BOOKS } from '@/lib/bible'

const MONTHS = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

interface ChapterRef {
  book: string
  chapter: number
}

interface Reading {
  id?: number
  date: string
  chapters: ChapterRef[]
}

export default function PlansPage() {
  return (
    <AuthGuard allowedRoles={['supervisor']}>
      {() => <PlansManager />}
    </AuthGuard>
  )
}

function PlansManager() {
  const [plans, setPlans] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editPlan, setEditPlan] = useState<any>(null)
  const [editReadings, setEditReadings] = useState<Reading[]>([])
  const [editingReading, setEditingReading] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    books: [] as string[],
    chaptersPerDay: 2,
    weekdays: [1, 2, 3, 4, 5] as number[],
  })
  const [bookSearch, setBookSearch] = useState('')

  function load() {
    fetch('/api/plans').then(r => r.json()).then(d => setPlans(d.plans || []))
  }

  useEffect(() => { load() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (form.books.length === 0) {
      alert('Selecione pelo menos um livro')
      return
    }
    if (form.weekdays.length === 0) {
      alert('Selecione pelo menos um dia da semana')
      return
    }
    const res = await fetch('/api/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (res.ok) {
      setShowModal(false)
      load()
      alert(`Plano criado com ${data.readingDays} dias de leitura!`)
    } else {
      alert(data.error)
    }
  }

  async function handleOpenEdit(plan: any) {
    setEditPlan(plan)
    const res = await fetch(`/api/plans/${plan.id}`)
    const data = await res.json()
    const readings = (data.readings || []).map((r: any) => ({
      id: r.id,
      date: r.date,
      chapters: JSON.parse(r.chapters),
    }))
    setEditReadings(readings)
    setEditingReading(null)
  }

  async function handleSaveEdit() {
    if (!editPlan) return
    setSaving(true)
    const res = await fetch(`/api/plans/${editPlan.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ readings: editReadings }),
    })
    setSaving(false)
    if (res.ok) {
      alert('Plano atualizado com sucesso!')
      setEditPlan(null)
      setEditReadings([])
      load()
    } else {
      const data = await res.json()
      alert(data.error || 'Erro ao salvar')
    }
  }

  function removeReading(index: number) {
    setEditReadings(prev => prev.filter((_, i) => i !== index))
    if (editingReading === index) setEditingReading(null)
  }

  function removeChapter(readingIndex: number, chapterIndex: number) {
    setEditReadings(prev => prev.map((r, i) => {
      if (i !== readingIndex) return r
      const newChapters = r.chapters.filter((_, ci) => ci !== chapterIndex)
      return { ...r, chapters: newChapters }
    }))
  }

  function addChapter(readingIndex: number, book: string, chapter: number) {
    setEditReadings(prev => prev.map((r, i) => {
      if (i !== readingIndex) return r
      return { ...r, chapters: [...r.chapters, { book, chapter }] }
    }))
  }

  function addNewReading() {
    if (!editPlan) return
    const month = editPlan.month
    const year = editPlan.year
    const usedDates = new Set(editReadings.map(r => r.date))
    const daysInMonth = new Date(year, month, 0).getDate()
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      if (!usedDates.has(dateStr)) {
        setEditReadings(prev => [...prev, { date: dateStr, chapters: [] }].sort((a, b) => a.date.localeCompare(b.date)))
        return
      }
    }
    alert('Todos os dias do mês já possuem leitura.')
  }

  function changeReadingDate(readingIndex: number, newDate: string) {
    setEditReadings(prev => prev.map((r, i) => {
      if (i !== readingIndex) return r
      return { ...r, date: newDate }
    }).sort((a, b) => a.date.localeCompare(b.date)))
  }

  async function handleDelete(id: number) {
    if (!confirm('Remover este plano?')) return
    await fetch(`/api/plans/${id}`, { method: 'DELETE' })
    load()
  }

  function toggleBook(book: string) {
    setForm(f => ({
      ...f,
      books: f.books.includes(book) ? f.books.filter(b => b !== book) : [...f.books, book],
    }))
  }

  const filteredBooks = BOOK_NAMES.filter(b => b.toLowerCase().includes(bookSearch.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Planos de Leitura</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Novo Plano</button>
      </div>

      {plans.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-stone-500">Nenhum plano cadastrado.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map(plan => {
            const books = JSON.parse(plan.books)
            const planWeekdays: number[] = (() => { try { return JSON.parse(plan.weekdays || '[]') } catch { return [] } })()
            const daysLabel = planWeekdays.length === 7 ? 'Todos os dias'
              : planWeekdays.length === 0 ? 'Seg-Sex'
              : planWeekdays.map((d: number) => DAY_NAMES[d]).join(', ')
            return (
              <div key={plan.id} className="card">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-stone-800">
                      {MONTHS[plan.month]} {plan.year}
                    </h3>
                    <p className="text-sm text-stone-500 mt-1">
                      {books.join(', ')}
                    </p>
                    <p className="text-xs text-stone-400 mt-1">
                      {plan.chapters_per_day} cap/dia · {daysLabel}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleOpenEdit(plan)} className="text-sm text-brand-600 hover:underline">
                      Editar
                    </button>
                    <button onClick={() => handleDelete(plan.id)} className="text-sm text-red-500 hover:underline">
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Edit plan modal */}
      {editPlan && (
        <Modal wide open={!!editPlan} onClose={() => { setEditPlan(null); setEditReadings([]); setEditingReading(null) }} title={`Editar Plano — ${MONTHS[editPlan.month]} ${editPlan.year}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-stone-500">{editReadings.length} dias de leitura</p>
              <button onClick={addNewReading} className="text-sm px-3 py-1 bg-brand-100 text-brand-700 rounded-lg hover:bg-brand-200 transition-colors">
                + Adicionar Dia
              </button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {editReadings.map((reading, rIdx) => {
                const date = new Date(reading.date + 'T12:00:00')
                const dayName = DAY_NAMES[date.getDay()]
                const isEditing = editingReading === rIdx
                const isWeekend = date.getDay() === 0 || date.getDay() === 6

                return (
                  <div key={rIdx} className={`border rounded-lg transition-colors ${isEditing ? 'border-brand-400 bg-brand-50' : 'border-stone-200 bg-stone-50'}`}>
                    <div className="flex items-center gap-3 p-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${isWeekend ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {dayName}
                      </span>
                      <span className="text-sm font-medium text-stone-700 w-16">
                        {date.getDate()}/{date.getMonth() + 1}
                      </span>
                      <span className="text-sm text-stone-600 flex-1 truncate">
                        {reading.chapters.length > 0
                          ? reading.chapters.map(c => `${c.book} ${c.chapter}`).join(', ')
                          : <span className="text-stone-400 italic">Sem capítulos</span>
                        }
                      </span>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => setEditingReading(isEditing ? null : rIdx)}
                          className={`text-xs px-2 py-1 rounded transition-colors ${isEditing ? 'bg-brand-600 text-white' : 'bg-stone-200 text-stone-600 hover:bg-stone-300'}`}
                        >
                          {isEditing ? 'Fechar' : 'Editar'}
                        </button>
                        <button
                          onClick={() => removeReading(rIdx)}
                          className="text-xs px-2 py-1 rounded bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                        >
                          Remover
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="border-t border-stone-200 p-3 space-y-3">
                        <div>
                          <label className="text-xs font-medium text-stone-500 block mb-1">Data</label>
                          <input
                            type="date"
                            value={reading.date}
                            onChange={(e) => changeReadingDate(rIdx, e.target.value)}
                            className="input text-sm"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-stone-500 block mb-1">Capítulos ({reading.chapters.length})</label>
                          {reading.chapters.length === 0 ? (
                            <p className="text-xs text-stone-400 italic">Nenhum capítulo adicionado</p>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {reading.chapters.map((ch, cIdx) => (
                                <span key={cIdx} className="inline-flex items-center gap-1 text-xs bg-white border border-stone-200 rounded-full px-2 py-1">
                                  {ch.book} {ch.chapter}
                                  <button
                                    onClick={() => removeChapter(rIdx, cIdx)}
                                    className="text-red-400 hover:text-red-600 font-bold"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <AddChapterForm onAdd={(book, chapter) => addChapter(rIdx, book, chapter)} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="flex gap-2 pt-2 border-t border-stone-200">
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="btn-primary flex-1"
              >
                {saving ? 'Salvando...' : 'Salvar Alterações'}
              </button>
              <button
                onClick={() => { setEditPlan(null); setEditReadings([]); setEditingReading(null) }}
                className="px-4 py-2 text-sm text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Create plan modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Plano de Leitura">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Mês</label>
              <select className="input" value={form.month} onChange={e => setForm(f => ({ ...f, month: Number(e.target.value) }))}>
                {MONTHS.slice(1).map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Ano</label>
              <input type="number" className="input" value={form.year} onChange={e => setForm(f => ({ ...f, year: Number(e.target.value) }))} />
            </div>
          </div>

          <div>
            <label className="label">Capítulos por dia</label>
            <input type="number" min={1} max={20} className="input" value={form.chaptersPerDay} onChange={e => setForm(f => ({ ...f, chaptersPerDay: Number(e.target.value) }))} />
          </div>

          <div>
            <label className="label">Dias da semana com leitura</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {DAY_NAMES.map((name, idx) => {
                const selected = form.weekdays.includes(idx)
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setForm(f => ({
                      ...f,
                      weekdays: selected ? f.weekdays.filter(d => d !== idx) : [...f.weekdays, idx].sort(),
                    }))}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      selected
                        ? 'bg-brand-600 text-white'
                        : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    }`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-stone-400 mt-1">
              {form.weekdays.length === 0 ? 'Selecione ao menos um dia' : `${form.weekdays.length} dia(s) por semana`}
            </p>
          </div>

          <div>
            <label className="label">Livros ({form.books.length} selecionado(s))</label>
            <input
              className="input mb-2"
              placeholder="Buscar livro..."
              value={bookSearch}
              onChange={e => setBookSearch(e.target.value)}
            />
            <div className="max-h-48 overflow-y-auto border border-stone-200 rounded-lg p-2 space-y-1">
              {filteredBooks.map(book => (
                <label key={book} className="flex items-center gap-2 p-1 hover:bg-stone-50 rounded cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={form.books.includes(book)}
                    onChange={() => toggleBook(book)}
                    className="rounded border-stone-300 text-brand-600 focus:ring-brand-500"
                  />
                  {book}
                </label>
              ))}
            </div>
          </div>

          {form.books.length > 0 && (
            <div className="bg-brand-50 text-brand-800 text-sm p-3 rounded-lg">
              Selecionados: {form.books.join(', ')}
            </div>
          )}

          <button type="submit" className="btn-primary w-full">Criar Plano</button>
        </form>
      </Modal>
    </div>
  )
}

function AddChapterForm({ onAdd }: { onAdd: (book: string, chapter: number) => void }) {
  const [book, setBook] = useState('')
  const [chapter, setChapter] = useState(1)
  const [search, setSearch] = useState('')

  const maxChapter = book ? (BIBLE_BOOKS[book]?.chapters || 1) : 1
  const filtered = BOOK_NAMES.filter(b => b.toLowerCase().includes(search.toLowerCase()))

  function handleAdd() {
    if (!book) return
    onAdd(book, chapter)
    setChapter(prev => Math.min(prev + 1, maxChapter))
  }

  return (
    <div className="bg-white border border-stone-200 rounded-lg p-2 space-y-2">
      <p className="text-xs font-medium text-stone-500">Adicionar capítulo</p>
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            className="input text-xs"
            placeholder="Buscar livro..."
            value={search}
            onChange={e => { setSearch(e.target.value); setBook('') }}
          />
          {search && !book && (
            <div className="max-h-24 overflow-y-auto border border-stone-200 rounded mt-1 bg-white">
              {filtered.slice(0, 8).map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => { setBook(b); setSearch(b); setChapter(1) }}
                  className="block w-full text-left text-xs px-2 py-1 hover:bg-brand-50"
                >
                  {b}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="w-20">
          <input
            type="number"
            min={1}
            max={maxChapter}
            value={chapter}
            onChange={e => setChapter(Number(e.target.value))}
            className="input text-xs"
            placeholder="Cap"
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!book}
          className="text-xs px-3 py-1 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-40 transition-colors shrink-0"
        >
          +
        </button>
      </div>
      {book && (
        <p className="text-xs text-stone-400">{book}: 1 a {maxChapter} capítulos</p>
      )}
    </div>
  )
}

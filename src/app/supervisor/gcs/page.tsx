'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import Modal from '@/components/Modal'

export default function GcsPage() {
  return (
    <AuthGuard allowedRoles={['supervisor']}>
      {() => <GcsManager />}
    </AuthGuard>
  )
}

function GcsManager() {
  const [gcs, setGcs] = useState<any[]>([])
  const [leaders, setLeaders] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editGc, setEditGc] = useState<any>(null)
  const [form, setForm] = useState({ name: '', leaderId: '' })

  function load() {
    fetch('/api/gcs').then(r => r.json()).then(d => setGcs(d.gcs || []))
    fetch('/api/users').then(r => r.json()).then(d => {
      setLeaders(d.users?.filter((u: any) => u.role === 'leader') || [])
    })
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditGc(null)
    setForm({ name: '', leaderId: '' })
    setShowModal(true)
  }

  function openEdit(gc: any) {
    setEditGc(gc)
    setForm({ name: gc.name, leaderId: gc.leader_id?.toString() || '' })
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editGc) {
      await fetch(`/api/gcs/${editGc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, leaderId: form.leaderId ? Number(form.leaderId) : null }),
      })
    } else {
      await fetch('/api/gcs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, leaderId: form.leaderId ? Number(form.leaderId) : null }),
      })
    }
    setShowModal(false)
    load()
  }

  async function handleDelete(id: number) {
    if (!confirm('Remover este GC?')) return
    await fetch(`/api/gcs/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Grupos de Células</h1>
        <button onClick={openCreate} className="btn-primary">+ Novo GC</button>
      </div>

      {gcs.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-stone-500">Nenhum GC cadastrado ainda.</p>
          <button onClick={openCreate} className="btn-primary mt-4">Criar primeiro GC</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {gcs.map(gc => (
            <div key={gc.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-stone-800">{gc.name}</h3>
                  <p className="text-sm text-stone-500 mt-1">
                    Líder: {gc.leader_name || 'Sem líder'}
                  </p>
                  <p className="text-sm text-stone-500">{gc.member_count} membro(s)</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(gc)} className="text-sm text-brand-600 hover:underline">
                    Editar
                  </button>
                  <button onClick={() => handleDelete(gc.id)} className="text-sm text-red-500 hover:underline">
                    Remover
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editGc ? 'Editar GC' : 'Novo GC'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nome do GC</label>
            <input
              className="input"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">Líder</label>
            <select
              className="input"
              value={form.leaderId}
              onChange={e => setForm(f => ({ ...f, leaderId: e.target.value }))}
            >
              <option value="">Sem líder</option>
              {leaders.map(l => (
                <option key={l.id} value={l.id}>{l.name} ({l.email})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">
            {editGc ? 'Salvar' : 'Criar GC'}
          </button>
        </form>
      </Modal>
    </div>
  )
}

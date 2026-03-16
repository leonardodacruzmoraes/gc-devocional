'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import Modal from '@/components/Modal'

export default function LeaderMembersPage() {
  return (
    <AuthGuard allowedRoles={['leader']}>
      {(user) => <MembersManager user={user} />}
    </AuthGuard>
  )
}

function MembersManager({ user }: { user: any }) {
  const [members, setMembers] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  function load() {
    fetch(`/api/users?gc_id=${user.gc_id}`)
      .then(r => r.json())
      .then(d => setMembers(d.users?.filter((u: any) => u.id !== user.id) || []))
  }

  useEffect(() => { load() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role: 'member', gcId: user.gc_id }),
    })
    if (res.ok) {
      setShowModal(false)
      setForm({ name: '', email: '', password: '' })
      load()
    } else {
      const data = await res.json()
      setError(data.error)
    }
  }

  async function handleRemove(id: number) {
    if (!confirm('Remover este membro do GC?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Membros</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Adicionar</button>
      </div>

      <div className="card">
        {members.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum membro no seu GC ainda.</p>
        ) : (
          <div className="space-y-2">
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                <div>
                  <p className="font-medium text-stone-800">{m.name}</p>
                  <p className="text-xs text-stone-500">{m.email}</p>
                </div>
                <button onClick={() => handleRemove(m.id)} className="text-sm text-red-500 hover:underline">
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Adicionar Membro">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 text-sm p-2 rounded-lg">{error}</div>
          )}
          <div>
            <label className="label">Nome</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Senha</label>
            <input type="password" className="input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={4} />
          </div>
          <button type="submit" className="btn-primary w-full">Adicionar Membro</button>
        </form>
      </Modal>
    </div>
  )
}

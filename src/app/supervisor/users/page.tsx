'use client'

import { useEffect, useState } from 'react'
import AuthGuard from '@/components/AuthGuard'
import Modal from '@/components/Modal'

export default function UsersPage() {
  return (
    <AuthGuard allowedRoles={['supervisor']}>
      {() => <UsersManager />}
    </AuthGuard>
  )
}

function UsersManager() {
  const [users, setUsers] = useState<any[]>([])
  const [gcs, setGcs] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)
  const [resetUser, setResetUser] = useState<any>(null)
  const [newPassword, setNewPassword] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member', gcId: '' })

  function load() {
    fetch('/api/users').then(r => r.json()).then(d => setUsers(d.users || []))
    fetch('/api/gcs').then(r => r.json()).then(d => setGcs(d.gcs || []))
  }

  useEffect(() => { load() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setShowModal(false)
      setForm({ name: '', email: '', password: '', role: 'member', gcId: '' })
      load()
    } else {
      const data = await res.json()
      alert(data.error)
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    await fetch(`/api/users/${resetUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPassword }),
    })
    setShowResetModal(false)
    setNewPassword('')
  }

  async function handleDelete(id: number) {
    if (!confirm('Remover este usuário?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    load()
  }

  const roleLabel = (r: string) => r === 'supervisor' ? 'Supervisor' : r === 'leader' ? 'Líder' : 'Membro'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Usuários</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Novo Usuário</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left">
              <th className="pb-2 font-medium text-stone-500">Nome</th>
              <th className="pb-2 font-medium text-stone-500 hidden sm:table-cell">Email</th>
              <th className="pb-2 font-medium text-stone-500">Papel</th>
              <th className="pb-2 font-medium text-stone-500 hidden sm:table-cell">GC</th>
              <th className="pb-2 font-medium text-stone-500">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-stone-100 last:border-0">
                <td className="py-2 font-medium">{u.name}</td>
                <td className="py-2 text-stone-500 hidden sm:table-cell">{u.email}</td>
                <td className="py-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    u.role === 'supervisor' ? 'bg-purple-100 text-purple-700' :
                    u.role === 'leader' ? 'bg-blue-100 text-blue-700' :
                    'bg-stone-100 text-stone-600'
                  }`}>
                    {roleLabel(u.role)}
                  </span>
                </td>
                <td className="py-2 text-stone-500 hidden sm:table-cell">{u.gc_name || '—'}</td>
                <td className="py-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setResetUser(u); setShowResetModal(true) }}
                      className="text-xs text-brand-600 hover:underline"
                    >
                      Senha
                    </button>
                    {u.role !== 'supervisor' && (
                      <button onClick={() => handleDelete(u.id)} className="text-xs text-red-500 hover:underline">
                        Remover
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create user modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Usuário">
        <form onSubmit={handleCreate} className="space-y-4">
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
          <div>
            <label className="label">Papel</label>
            <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="leader">Líder</option>
              <option value="member">Membro</option>
            </select>
          </div>
          <div>
            <label className="label">GC</label>
            <select className="input" value={form.gcId} onChange={e => setForm(f => ({ ...f, gcId: e.target.value }))}>
              <option value="">Nenhum</option>
              {gcs.map(gc => (
                <option key={gc.id} value={gc.id}>{gc.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Criar Usuário</button>
        </form>
      </Modal>

      {/* Reset password modal */}
      <Modal open={showResetModal} onClose={() => setShowResetModal(false)} title={`Redefinir Senha — ${resetUser?.name}`}>
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="label">Nova Senha</label>
            <input type="password" className="input" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={4} />
          </div>
          <button type="submit" className="btn-primary w-full">Redefinir</button>
        </form>
      </Modal>
    </div>
  )
}

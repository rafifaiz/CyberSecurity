import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../../services/api'

type UserForm = {
  username: string
  password: string
  foto: string
}

export default function UserCreate() {
  const navigate = useNavigate()
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined

  const isEdit = typeof id === 'number' && !Number.isNaN(id)

  const [form, setForm] = useState<UserForm>({
    username: '',
    password: '',
    foto: '',
  })

  const [loading, setLoading] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isEdit) return

    ;(async () => {
      try {
        setLoading(true)
        setMessage(null)

        const res = await api.get(`/users/${id}`)
        const payload = res.data
        if (!payload?.success) throw new Error(payload?.message || 'Gagal mengambil user')

        setForm({
          username: payload.data?.username ?? '',
          password: '',
          foto: payload.data?.foto ?? '',
        })
      } catch (e: any) {
        setMessage(e?.message || 'Terjadi kesalahan')
      } finally {
        setLoading(false)
      }
    })()
  }, [isEdit, id])

  const onChange = (key: keyof UserForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.username || !form.foto) {
      setMessage('Username dan foto wajib diisi')
      return
    }

    try {
      setLoading(true)
      setMessage(null)

      if (isEdit) {
        if (!form.password) {
          setMessage('Password wajib diisi saat update')
          return
        }

        const res = await api.put(`/users/${id}`, {
          username: form.username,
          password: form.password,
          foto: form.foto,
        })

        const payload = res.data
        if (!payload?.success) throw new Error(payload?.message || 'Gagal update user')

        navigate('/dashboard/users')
      } else {
        if (!form.password) {
          setMessage('Password wajib diisi saat membuat user')
          return
        }

        const res = await api.post('/users', {
          username: form.username,
          password: form.password,
          foto: form.foto,
        })

        const payload = res.data
        if (!payload?.success) throw new Error(payload?.message || 'Gagal membuat user')

        navigate('/dashboard/users')
      }
    } catch (e: any) {
      setMessage(e?.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const onDelete = async () => {
    if (!isEdit || !id) return

    const ok = window.confirm('Hapus user ini?')
    if (!ok) return

    try {
      setLoadingDelete(true)
      setMessage(null)

      const res = await api.delete(`/users/${id}`)
      const payload = res.data
      if (!payload?.success) throw new Error(payload?.message || 'Gagal menghapus user')

      navigate('/dashboard/users')
    } catch (e: any) {
      setMessage(e?.message || 'Terjadi kesalahan')
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className="bg-black text-gray-300 min-h-[calc(100vh-0px)] p-8">
      <h1 className="text-3xl font-black text-emerald-500 uppercase tracking-widest font-mono text-center mb-10">
        {isEdit ? 'Edit User' : 'Buat User'}
      </h1>


      <form
        onSubmit={onSubmit}
        style={{ display: 'grid', gap: 12, marginTop: 16, maxWidth: 420 }}
      >
        <label>
          <div>Username</div>
          <input
            value={form.username}
            onChange={(e) => onChange('username', e.target.value)}
            style={{ width: '100%', padding: 8, color: 'black', backgroundColor: 'white' }}
          />
        </label>

        <label>
          <div>Password</div>
          <input
            type="password"
            value={form.password}
            onChange={(e) => onChange('password', e.target.value)}
            style={{ width: '100%', padding: 8, color: 'black' }}
          />
        </label>

        <label>
          <div>Foto (URL)</div>
          <input
            value={form.foto}
            onChange={(e) => onChange('foto', e.target.value)}
            style={{ width: '100%', padding: 8, color: 'black' }}
          />
        </label>

        {message && <div style={{ color: 'crimson' }}>{message}</div>}

        <button type="submit" disabled={loading} style={{ padding: 10, cursor: 'pointer' }}>
          {loading ? 'Memproses...' : isEdit ? 'Update' : 'Simpan'}
        </button>

        {isEdit && (
          <button
            type="button"
            disabled={loadingDelete}
            onClick={onDelete}
            style={{ padding: 10, cursor: 'pointer', background: '#dc2626', color: 'white' }}
          >
            {loadingDelete ? 'Menghapus...' : 'Hapus User'}
          </button>
        )}
      </form>
    </div>
  )
}


import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import api from '../../../services/api';

type User = {
  id: number;
  username: string;
  foto: string;
};

export default function UserIndex() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data?.data ?? []);
    } catch (e) {
      console.error('Gagal mengambil users', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      await fetchUsers();
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  const executeDelete = async () => {
    if (deleteId == null) return;
    try {
      await api.delete(`/users/${deleteId}`);
      setDeleteId(null);
      await fetchUsers();
    } catch (e) {
      console.error('Gagal menghapus user', e);
      alert('Gagal menghapus user');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto bg-black text-gray-300 min-h-screen">
      <div className="flex justify-between items-center mb-8 border-b border-zinc-900 pb-6">
        <h1 className="text-3xl font-black text-emerald-500 uppercase tracking-wider font-mono">USER_REGISTRY</h1>
        <Link
          to="/dashboard/users/create"
          className="bg-emerald-600 px-6 py-3 rounded-xl font-bold text-xs uppercase flex items-center gap-2 hover:bg-emerald-700 transition"
        >
          <Plus size={16} /> Tambah User
        </Link>
      </div>

      <div className="bg-zinc-950 rounded-2xl border border-zinc-900 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading...</div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-gray-500">Data user tidak ditemukan.</div>
        ) : (
          users.map((u) => (
            <div
              key={u.id}
              className="p-6 border-b border-zinc-900 flex justify-between items-center gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center">
                  {u.foto ? (
                    // foto bisa jadi URL
                    <img src={u.foto} alt={u.username} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-gray-500">IMG</span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-200 truncate">{u.username}</h3>
                  <p className="text-xs font-mono text-gray-500">ID: {u.id}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Link
                  to={`/dashboard/users/${u.id}/edit`}
                  className="p-2 border border-zinc-800 rounded-lg text-gray-400 hover:text-emerald-400 transition"
                  title="Edit"
                >
                  <Edit3 size={16} />
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteId(u.id)}
                  className="p-2 border border-zinc-800 rounded-lg text-gray-400 hover:text-red-400 transition"
                  title="Hapus"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {deleteId != null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-950 border border-red-900 p-6 rounded-2xl max-w-sm w-full">
            <h3 className="text-red-400 font-bold mb-4">KONFIRM_HAPUS</h3>
            <p className="text-xs text-zinc-400 mb-6">Yakin hapus user ID {deleteId}?</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-zinc-800 rounded-lg text-xs"
              >
                Batal
              </button>
              <button
                onClick={executeDelete}
                className="px-4 py-2 bg-red-800 rounded-lg text-xs"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


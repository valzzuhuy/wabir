import React, { useState, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  ShieldCheck,
  UserCheck,
  Briefcase,
  Eye,
  EyeOff,
  AlertCircle,
  Power,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../utils/formatters';

const EMPTY_FORM = {
  namaLengkap: '',
  username: '',
  email: '',
  password: '',
  role: 'Petugas',
  status: 'Aktif',
};

export default function ManajemenPenggunaPage() {
  const { users, currentUser, addUser, updateUser, toggleUserStatus, deleteUser } = useAuth();
  const { notify } = useInventory();

  const [filterRole, setFilterRole] = useState('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPass, setShowPass] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredUsers = useMemo(() => {
    if (filterRole === 'ALL') return users;
    return users.filter((u) => u.role === filterRole);
  }, [users, filterRole]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowPass(false);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      namaLengkap: user.namaLengkap,
      username: user.username,
      email: user.email || '',
      password: '',
      role: user.role,
      status: user.status,
    });
    setShowPass(false);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.namaLengkap.trim()) return setFormError('Nama lengkap wajib diisi.');
    if (!form.username.trim() || form.username.trim().length < 3) {
      return setFormError('Username minimal 3 karakter.');
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setFormError('Format email tidak valid.');
    }
    if (!editingUser && (!form.password || form.password.length < 5)) {
      return setFormError('Password baru minimal 5 karakter.');
    }
    if (editingUser && form.password && form.password.length < 5) {
      return setFormError('Jika diubah, password minimal 5 karakter.');
    }

    const res = editingUser ? await updateUser(editingUser.id, form) : await addUser(form);
    if (!res.ok) return setFormError(res.message);

    notify(
      editingUser ? 'Data pengguna berhasil diperbarui.' : 'Pengguna baru berhasil ditambahkan.'
    );
    setFormOpen(false);
  };

  const handleToggleStatus = async (user) => {
    const res = await toggleUserStatus(user.id);
    if (!res.ok) {
      notify(res.message, 'error');
    } else {
      notify(`Status akun @${user.username} diubah menjadi ${res.status}.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteUser(deleteTarget.id);
    if (!res.ok) {
      notify(res.message, 'error');
    } else {
      notify(`Pengguna "${deleteTarget.namaLengkap}" berhasil dihapus.`);
    }
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'namaLengkap',
      header: 'Nama Pengguna',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center text-[#60A5FA] shrink-0">
            {row.role === 'Admin' ? (
              <ShieldCheck className="w-4 h-4" />
            ) : row.role === 'Pimpinan' ? (
              <Briefcase className="w-4 h-4 text-amber-400" />
            ) : (
              <UserCheck className="w-4 h-4" />
            )}
          </div>
          <div>
            <p className="font-semibold text-white">
              {row.namaLengkap}{' '}
              {row.id === currentUser?.id && (
                <span className="text-[11px] text-[#06B6D4] font-normal">(Anda)</span>
              )}
            </p>
            <p className="text-xs font-mono text-[#9CA3AF]">
              @{row.username} • {row.email || '-'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role Akses',
      align: 'center',
      render: (row) => (
        <Badge
          variant={
            row.role === 'Admin' ? 'blue' : row.role === 'Pimpinan' ? 'yellow' : 'cyan'
          }
        >
          {row.role}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status Akun',
      align: 'center',
      render: (row) => (
        <Badge dot variant={row.status === 'Aktif' ? 'green' : 'red'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Terdaftar',
      render: (row) => <span className="text-xs text-[#9CA3AF]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            disabled={row.id === currentUser?.id}
            className={`p-2 rounded-lg bg-[#0B0F19] border border-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
              row.status === 'Aktif'
                ? 'text-emerald-400 hover:border-emerald-400/50'
                : 'text-[#9CA3AF] hover:border-white/30'
            }`}
            title={row.status === 'Aktif' ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
          >
            <Power className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-amber-400 hover:border-amber-400/50"
            title="Edit Pengguna"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={row.id === currentUser?.id}
            className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-rose-400 hover:border-rose-400/50 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Hapus Pengguna"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Manajemen Akun &amp; Hak Akses (3 Aktor)</h3>
            <p className="text-xs text-[#9CA3AF]">
              Admin (akses penuh), Petugas (operasional transaksi), Pimpinan (pemantauan &amp; laporan)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredUsers}
        searchPlaceholder="Cari nama, username, email, atau role..."
        searchKeys={['namaLengkap', 'username', 'email', 'role', 'status']}
        filters={
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            aria-label="Filter berdasarkan role"
          >
            <option value="ALL">Semua Role</option>
            <option value="Admin">Admin</option>
            <option value="Petugas">Petugas</option>
            <option value="Pimpinan">Pimpinan</option>
          </select>
        }
      />

      {/* Modal Tambah / Edit Pengguna */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? 'Edit Akun Pengguna' : 'Tambah Pengguna Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Nama Lengkap *
            </label>
            <input
              type="text"
              value={form.namaLengkap}
              onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
              placeholder="Contoh: Siti Rahmawati"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Username *
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Contoh: siti_wabir"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Contoh: siti@wabir.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Password {editingUser ? '(Kosongkan jika tidak diubah)' : '*'}
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editingUser ? '••••••••' : 'Minimal 5 karakter'}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-white"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Role Pengguna *
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Admin">Admin</option>
                <option value="Petugas">Petugas</option>
                <option value="Pimpinan">Pimpinan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Status Akun *
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 border border-white/10"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white"
            >
              {editingUser ? 'Simpan Perubahan' : 'Simpan Pengguna'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Pengguna"
        message={
          <>
            Apakah Anda yakin ingin menghapus akun{' '}
            <strong className="text-white">{deleteTarget?.namaLengkap}</strong> (@
            {deleteTarget?.username})?
          </>
        }
      />
    </div>
  );
}

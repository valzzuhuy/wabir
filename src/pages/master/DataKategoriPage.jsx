import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Tags, Lock, AlertCircle } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';

const EMPTY_FORM = { kodeKategori: '', namaKategori: '', deskripsi: '' };

export default function DataKategoriPage() {
  const { kategori, barang, addKategori, updateKategori, deleteKategori, notify } = useInventory();
  const { isAdmin } = useAuth();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enrichedData = useMemo(() => {
    return kategori.map((k) => ({
      ...k,
      jumlahBarang: barang.filter((b) => b.kategoriId === k.id).length,
    }));
  }, [kategori, barang]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      kodeKategori: `KAT-${String(kategori.length + 1).padStart(3, '0')}`,
      namaKategori: '',
      deskripsi: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (kat) => {
    setEditingId(kat.id);
    setForm({
      kodeKategori: kat.kodeKategori,
      namaKategori: kat.namaKategori,
      deskripsi: kat.deskripsi || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.kodeKategori.trim()) return setFormError('Kode kategori wajib diisi.');
    if (!form.namaKategori.trim()) return setFormError('Nama kategori wajib diisi.');

    const res = editingId ? await updateKategori(editingId, form) : await addKategori(form);
    if (!res.ok) return setFormError(res.message);
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteKategori(deleteTarget.id);
    if (!res.ok) notify(res.message, 'error');
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'kodeKategori',
      header: 'Kode',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#06B6D4]">{row.kodeKategori}</span>
      ),
    },
    {
      key: 'namaKategori',
      header: 'Nama Kategori',
      render: (row) => <span className="font-semibold text-white">{row.namaKategori}</span>,
    },
    {
      key: 'deskripsi',
      header: 'Deskripsi',
      render: (row) => <span className="text-[#9CA3AF]">{row.deskripsi || '-'}</span>,
    },
    {
      key: 'jumlahBarang',
      header: 'Jumlah Item',
      align: 'center',
      render: (row) => <Badge variant="blue">{row.jumlahBarang} Barang</Badge>,
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: 'Aksi',
            align: 'center',
            render: (row) => (
              <div className="flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(row)}
                  className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-amber-400 hover:border-amber-400/50"
                  title="Edit Kategori"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-rose-400 hover:border-rose-400/50"
                  title="Hapus Kategori"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-[#22D3EE]">
            <Tags className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Daftar Kategori Barang</h3>
            <p className="text-xs text-[#9CA3AF]">Total {kategori.length} kategori aktif</p>
          </div>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kategori</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172033] border border-white/10 text-xs text-[#9CA3AF]">
            <Lock className="w-3.5 h-3.5 text-[#06B6D4]" />
            <span>Mode Lihat (Kelola Kategori hanya oleh Admin)</span>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={enrichedData}
        searchPlaceholder="Cari kode atau nama kategori..."
        searchKeys={['kodeKategori', 'namaKategori', 'deskripsi']}
      />

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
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
              Kode Kategori *
            </label>
            <input
              type="text"
              value={form.kodeKategori}
              onChange={(e) => setForm({ ...form, kodeKategori: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Nama Kategori *
            </label>
            <input
              type="text"
              value={form.namaKategori}
              onChange={(e) => setForm({ ...form, namaKategori: e.target.value })}
              placeholder="Contoh: Alat Kebersihan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Deskripsi
            </label>
            <textarea
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Keterangan jenis barang dalam kategori ini..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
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
              {editingId ? 'Simpan Perubahan' : 'Simpan Kategori'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Kategori"
        message={
          <>
            Yakin ingin menghapus kategori{' '}
            <strong className="text-white">{deleteTarget?.namaKategori}</strong>?
          </>
        }
      />
    </div>
  );
}

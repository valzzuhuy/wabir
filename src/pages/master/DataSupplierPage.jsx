import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Truck, Phone, MapPin, Lock, AlertCircle } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';

const EMPTY_FORM = { kodeSupplier: '', namaSupplier: '', telepon: '', alamat: '' };

export default function DataSupplierPage() {
  const { supplier, barangMasuk, addSupplier, updateSupplier, deleteSupplier, notify } =
    useInventory();
  const { isAdmin } = useAuth();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enrichedData = useMemo(() => {
    return supplier.map((s) => ({
      ...s,
      totalPasokan: barangMasuk.filter((m) => m.supplierId === s.id).length,
    }));
  }, [supplier, barangMasuk]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      kodeSupplier: `SUP-${String(supplier.length + 1).padStart(3, '0')}`,
      namaSupplier: '',
      telepon: '',
      alamat: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (sup) => {
    setEditingId(sup.id);
    setForm({
      kodeSupplier: sup.kodeSupplier,
      namaSupplier: sup.namaSupplier,
      telepon: sup.telepon,
      alamat: sup.alamat,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.kodeSupplier.trim()) return setFormError('Kode supplier wajib diisi.');
    if (!form.namaSupplier.trim()) return setFormError('Nama supplier wajib diisi.');
    if (!form.telepon.trim() || !/^[0-9+\-\s()]{6,25}$/.test(form.telepon.trim())) {
      return setFormError('Nomor telepon tidak valid (minimal 6 digit/karakter telepon).');
    }
    if (!form.alamat.trim()) return setFormError('Alamat supplier wajib diisi.');

    const res = editingId ? await updateSupplier(editingId, form) : await addSupplier(form);
    if (!res.ok) return setFormError(res.message);
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteSupplier(deleteTarget.id);
    if (!res.ok) notify(res.message, 'error');
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'kodeSupplier',
      header: 'Kode',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#60A5FA]">{row.kodeSupplier}</span>
      ),
    },
    {
      key: 'namaSupplier',
      header: 'Nama Supplier',
      render: (row) => <span className="font-semibold text-white">{row.namaSupplier}</span>,
    },
    {
      key: 'telepon',
      header: 'Nomor Telepon',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[#9CA3AF]">
          <Phone className="w-3.5 h-3.5 text-[#06B6D4]" />
          {row.telepon}
        </span>
      ),
    },
    {
      key: 'alamat',
      header: 'Alamat Supplier',
      render: (row) => (
        <span className="inline-flex items-start gap-1.5 text-[#9CA3AF]">
          <MapPin className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mt-0.5" />
          <span>{row.alamat}</span>
        </span>
      ),
    },
    {
      key: 'totalPasokan',
      header: 'Riwayat Supply',
      align: 'center',
      render: (row) => <Badge variant="cyan">{row.totalPasokan} Transaksi</Badge>,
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
                  title="Edit Supplier"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-rose-400 hover:border-rose-400/50"
                  title="Hapus Supplier"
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
          <div className="p-2.5 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Daftar Supplier Resmi</h3>
            <p className="text-xs text-[#9CA3AF]">Total {supplier.length} mitra pemasok barang</p>
          </div>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Supplier</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172033] border border-white/10 text-xs text-[#9CA3AF]">
            <Lock className="w-3.5 h-3.5 text-[#06B6D4]" />
            <span>Mode Lihat (Kelola Supplier hanya oleh Admin)</span>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={enrichedData}
        searchPlaceholder="Cari nama, kode, telepon, atau alamat supplier..."
        searchKeys={['kodeSupplier', 'namaSupplier', 'telepon', 'alamat']}
      />

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Data Supplier' : 'Tambah Supplier Baru'}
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
              Kode Supplier *
            </label>
            <input
              type="text"
              value={form.kodeSupplier}
              onChange={(e) => setForm({ ...form, kodeSupplier: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Nama Supplier *
            </label>
            <input
              type="text"
              value={form.namaSupplier}
              onChange={(e) => setForm({ ...form, namaSupplier: e.target.value })}
              placeholder="Contoh: PT Sumber Makmur Jaya"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Nomor Telepon *
            </label>
            <input
              type="text"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              placeholder="Contoh: 021-8890-1122"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Alamat Supplier *
            </label>
            <textarea
              rows={3}
              value={form.alamat}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              placeholder="Alamat lengkap kantor atau gudang supplier..."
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
              {editingId ? 'Simpan Perubahan' : 'Simpan Supplier'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Data Supplier"
        message={
          <>
            Yakin ingin menghapus supplier{' '}
            <strong className="text-white">{deleteTarget?.namaSupplier}</strong>?
          </>
        }
      />
    </div>
  );
}

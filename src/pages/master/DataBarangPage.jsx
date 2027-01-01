import React, { useState, useMemo } from 'react';
import { Plus, Eye, Pencil, Trash2, Lock, Package, AlertCircle } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import { formatCurrency, formatNumber, getStockStatus } from '../../utils/formatters';

const EMPTY_FORM = {
  kodeBarang: '',
  namaBarang: '',
  kategoriId: '',
  satuan: 'Pcs',
  hargaBeli: '',
  hargaJual: '',
  stokMinimum: '5',
  lokasiRak: '',
  deskripsi: '',
};

export default function DataBarangPage() {
  const { barang, kategori, kartuStok, addBarang, updateBarang, deleteBarang, notify } =
    useInventory();
  const { isAdmin } = useAuth();

  const [filterKategori, setFilterKategori] = useState('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const kategoriMap = useMemo(() => new Map(kategori.map((k) => [k.id, k.namaKategori])), [kategori]);

  const enrichedData = useMemo(() => {
    return barang
      .filter((b) => filterKategori === 'ALL' || b.kategoriId === filterKategori)
      .map((b) => ({
        ...b,
        namaKategori: kategoriMap.get(b.kategoriId) || '-',
        status: getStockStatus(b.stok, b.stokMinimum),
      }));
  }, [barang, filterKategori, kategoriMap]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      kodeBarang: `WBR-${String(barang.length + 1).padStart(3, '0')}`,
      kategoriId: kategori[0]?.id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      kodeBarang: item.kodeBarang,
      namaBarang: item.namaBarang,
      kategoriId: item.kategoriId,
      satuan: item.satuan,
      hargaBeli: String(item.hargaBeli ?? 0),
      hargaJual: String(item.hargaJual ?? 0),
      stokMinimum: String(item.stokMinimum ?? 5),
      lokasiRak: item.lokasiRak || '',
      deskripsi: item.deskripsi || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.kodeBarang.trim()) return setFormError('Kode barang wajib diisi.');
    if (!form.namaBarang.trim()) return setFormError('Nama barang wajib diisi.');
    if (!form.kategoriId) return setFormError('Kategori barang wajib dipilih.');
    if (!form.satuan.trim()) return setFormError('Satuan barang wajib diisi.');
    if (Number(form.hargaBeli) < 0 || Number(form.hargaJual) < 0) {
      return setFormError('Harga barang tidak boleh bernilai negatif.');
    }
    if (Number(form.stokMinimum) < 0 || Number.isNaN(Number(form.stokMinimum))) {
      return setFormError('Stok minimum harus berupa angka >= 0.');
    }

    const res = editingId ? await updateBarang(editingId, form) : await addBarang(form);
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteBarang(deleteTarget.id);
    if (!res.ok) {
      notify(res.message, 'error');
    }
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'kodeBarang',
      header: 'Kode',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#60A5FA]">{row.kodeBarang}</span>
      ),
    },
    {
      key: 'namaBarang',
      header: 'Nama Barang',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.namaBarang}</p>
          <p className="text-xs text-[#9CA3AF]">Lokasi: {row.lokasiRak || '-'}</p>
        </div>
      ),
    },
    {
      key: 'namaKategori',
      header: 'Kategori',
      render: (row) => <Badge variant="blue">{row.namaKategori}</Badge>,
    },
    {
      key: 'satuan',
      header: 'Satuan',
      render: (row) => <span className="text-[#9CA3AF]">{row.satuan}</span>,
    },
    {
      key: 'hargaJual',
      header: 'Harga Jual',
      align: 'right',
      render: (row) => <span className="font-medium">{formatCurrency(row.hargaJual)}</span>,
    },
    {
      key: 'stok',
      header: 'Stok',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <span className="font-bold text-white">{formatNumber(row.stok)}</span>
          <Badge
            dot
            variant={
              row.status === 'Habis' ? 'red' : row.status === 'Menipis' ? 'yellow' : 'green'
            }
          >
            {row.status}
          </Badge>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailItem(row)}
            className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-[#06B6D4] hover:border-[#06B6D4]/50 transition-colors"
            title="Detail Barang"
            aria-label={`Detail ${row.namaBarang}`}
          >
            <Eye className="w-4 h-4" />
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => openEdit(row)}
                className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-amber-400 hover:border-amber-400/50 transition-colors"
                title="Edit Barang"
                aria-label={`Edit ${row.namaBarang}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(row)}
                className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-rose-400 hover:border-rose-400/50 transition-colors"
                title="Hapus Barang"
                aria-label={`Hapus ${row.namaBarang}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const itemHistoryCount = useMemo(() => {
    if (!detailItem) return 0;
    return kartuStok.filter((ks) => ks.barangId === detailItem.id).length;
  }, [detailItem, kartuStok]);

  return (
    <div className="space-y-5">
      {/* Header Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Daftar Master Barang</h3>
            <p className="text-xs text-[#9CA3AF]">
              Total {barang.length} barang terdaftar • Kode barang bersifat unik
            </p>
          </div>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Barang</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172033] border border-white/10 text-xs text-[#9CA3AF]">
            <Lock className="w-3.5 h-3.5 text-[#06B6D4]" />
            <span>Mode Lihat (Perubahan Master hanya oleh Admin)</span>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={enrichedData}
        searchPlaceholder="Cari kode atau nama barang..."
        searchKeys={['kodeBarang', 'namaBarang', 'lokasiRak']}
        filters={
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            aria-label="Filter kategori"
          >
            <option value="ALL">Semua Kategori</option>
            {kategori.map((k) => (
              <option key={k.id} value={k.id}>
                {k.namaKategori}
              </option>
            ))}
          </select>
        }
      />

      {/* Modal Tambah / Edit Barang */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Data Barang' : 'Tambah Barang Baru'}
        subtitle="Stok awal barang baru dimulai dari 0 dan bertambah melalui transaksi Barang Masuk"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Kode Barang *
              </label>
              <input
                type="text"
                value={form.kodeBarang}
                onChange={(e) => setForm({ ...form, kodeBarang: e.target.value })}
                placeholder="Contoh: WBR-011"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Kategori Barang *
              </label>
              <select
                value={form.kategoriId}
                onChange={(e) => setForm({ ...form, kategoriId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="">-- Pilih Kategori --</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.namaKategori}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Nama Barang *
              </label>
              <input
                type="text"
                value={form.namaBarang}
                onChange={(e) => setForm({ ...form, namaBarang: e.target.value })}
                placeholder="Masukkan nama lengkap barang"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Satuan Barang *
              </label>
              <input
                type="text"
                value={form.satuan}
                onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                placeholder="Pcs, Unit, Roll, Pail, Dus"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Batas Minimum Stok *
              </label>
              <input
                type="number"
                min="0"
                value={form.stokMinimum}
                onChange={(e) => setForm({ ...form, stokMinimum: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Harga Beli (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={form.hargaBeli}
                onChange={(e) => setForm({ ...form, hargaBeli: e.target.value })}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Harga Jual (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={form.hargaJual}
                onChange={(e) => setForm({ ...form, hargaJual: e.target.value })}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Lokasi Rak / Penyimpanan
              </label>
              <input
                type="text"
                value={form.lokasiRak}
                onChange={(e) => setForm({ ...form, lokasiRak: e.target.value })}
                placeholder="Contoh: Rak A-02"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Deskripsi Barang
              </label>
              <textarea
                rows={2}
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                placeholder="Spesifikasi singkat atau catatan barang..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white shadow-lg shadow-[#2563EB]/25"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Barang'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Barang */}
      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Informasi Barang"
        subtitle={detailItem?.kodeBarang}
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#9CA3AF]">Nama Barang</p>
                <p className="text-base font-bold text-white mt-0.5">{detailItem.namaBarang}</p>
              </div>
              <Badge
                dot
                variant={
                  detailItem.status === 'Habis'
                    ? 'red'
                    : detailItem.status === 'Menipis'
                    ? 'yellow'
                    : 'green'
                }
              >
                {detailItem.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Kategori</p>
                <p className="font-semibold text-white mt-1">{detailItem.namaKategori}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Satuan &amp; Rak</p>
                <p className="font-semibold text-white mt-1">
                  {detailItem.satuan} ({detailItem.lokasiRak || '-'})
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Stok Tersedia</p>
                <p className="font-bold text-[#06B6D4] mt-1">
                  {formatNumber(detailItem.stok)} {detailItem.satuan}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Batas Minimum</p>
                <p className="font-semibold text-white mt-1">
                  {formatNumber(detailItem.stokMinimum)} {detailItem.satuan}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Harga Beli</p>
                <p className="font-semibold text-white mt-1">
                  {formatCurrency(detailItem.hargaBeli)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Harga Jual</p>
                <p className="font-semibold text-white mt-1">
                  {formatCurrency(detailItem.hargaJual)}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0F19]/60 border border-white/10">
              <p className="text-xs text-[#9CA3AF]">Deskripsi &amp; Riwayat</p>
              <p className="text-white/90 mt-1">{detailItem.deskripsi || 'Tidak ada deskripsi.'}</p>
              <p className="text-xs text-[#06B6D4] mt-2">
                Tercatat pada {itemHistoryCount} entri kartu stok.
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Dialog Konfirmasi Hapus */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Data Barang"
        message={
          <>
            Apakah Anda yakin ingin menghapus{' '}
            <strong className="text-white">{deleteTarget?.namaBarang}</strong>? Sistem akan menolak
            penghapusan jika barang sudah memiliki riwayat transaksi.
          </>
        }
      />
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Eye,
  Pencil,
  Trash2,
  ArrowDownToLine,
  AlertCircle,
  Calendar,
  RotateCcw,
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import {
  formatDate,
  formatNumber,
  generateTransactionNumber,
  getTodayISO,
} from '../../utils/formatters';

export default function BarangMasukPage() {
  const { barang, supplier, barangMasuk, addBarangMasuk, updateBarangMasuk, deleteBarangMasuk, notify } = useInventory();
  const { currentUser, isAdmin } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [detailTx, setDetailTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    tanggal: getTodayISO(),
    barangId: '',
    supplierId: '',
    jumlah: '',
    keterangan: '',
  });

  const barangMap = useMemo(() => new Map(barang.map((b) => [b.id, b])), [barang]);
  const supplierMap = useMemo(() => new Map(supplier.map((s) => [s.id, s])), [supplier]);

  const enrichedRows = useMemo(() => {
    return barangMasuk
      .filter((tx) => {
        if (startDate && tx.tanggal < startDate) return false;
        if (endDate && tx.tanggal > endDate) return false;
        return true;
      })
      .map((tx) => {
        const item = barangMap.get(tx.barangId);
        const sup = supplierMap.get(tx.supplierId);
        return {
          ...tx,
          kodeBarang: item?.kodeBarang || '-',
          namaBarang: item?.namaBarang || 'Barang tidak ditemukan',
          satuan: item?.satuan || '',
          namaSupplier: sup?.namaSupplier || '-',
        };
      })
      .sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) || b.noTransaksi.localeCompare(a.noTransaksi)
      );
  }, [barangMasuk, startDate, endDate, barangMap, supplierMap]);

  const previewNoTransaksi = useMemo(() => {
    if (editingTx) return editingTx.noTransaksi;
    return generateTransactionNumber('BM', barangMasuk, form.tanggal);
  }, [editingTx, barangMasuk, form.tanggal]);

  const selectedBarang = useMemo(
    () => barang.find((b) => b.id === form.barangId),
    [barang, form.barangId]
  );

  const openCreate = () => {
    setEditingTx(null);
    setForm({
      tanggal: getTodayISO(),
      barangId: barang[0]?.id || '',
      supplierId: supplier[0]?.id || '',
      jumlah: '',
      keterangan: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (tx) => {
    setEditingTx(tx);
    setForm({
      tanggal: tx.tanggal,
      barangId: tx.barangId,
      supplierId: tx.supplierId,
      jumlah: String(tx.jumlah),
      keterangan: tx.keterangan || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tanggal) return setFormError('Tanggal transaksi wajib diisi.');
    if (!form.barangId) return setFormError('Barang wajib dipilih.');
    if (!form.supplierId) return setFormError('Supplier wajib dipilih.');
    if (!form.jumlah || Number(form.jumlah) <= 0) {
      return setFormError('Jumlah barang masuk harus lebih dari 0.');
    }

    const res = editingTx
      ? await updateBarangMasuk(editingTx.id, {
          tanggal: form.tanggal,
          supplierId: form.supplierId,
          jumlah: Number(form.jumlah),
          keterangan: form.keterangan,
        })
      : await addBarangMasuk({
          tanggal: form.tanggal,
          barangId: form.barangId,
          supplierId: form.supplierId,
          jumlah: Number(form.jumlah),
          keterangan: form.keterangan,
          createdBy: currentUser?.namaLengkap,
        });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setFormOpen(false);
  };

  const columns = [
    {
      key: 'noTransaksi',
      header: 'No. Transaksi',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#60A5FA]">{row.noTransaksi}</span>
      ),
    },
    {
      key: 'tanggal',
      header: 'Tanggal',
      render: (row) => <span className="text-[#9CA3AF]">{formatDate(row.tanggal)}</span>,
    },
    {
      key: 'namaBarang',
      header: 'Barang',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.namaBarang}</p>
          <p className="text-xs font-mono text-[#9CA3AF]">{row.kodeBarang}</p>
        </div>
      ),
    },
    {
      key: 'namaSupplier',
      header: 'Supplier',
      render: (row) => <span className="text-white/90">{row.namaSupplier}</span>,
    },
    {
      key: 'jumlah',
      header: 'Jumlah Masuk',
      align: 'right',
      render: (row) => (
        <Badge variant="green">
          +{formatNumber(row.jumlah)} {row.satuan}
        </Badge>
      ),
    },
    {
      key: 'createdBy',
      header: 'Petugas',
      render: (row) => <span className="text-xs text-[#9CA3AF]">{row.createdBy}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailTx(row)}
            className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-[#06B6D4] hover:border-[#06B6D4]/50"
            title="Detail Transaksi"
          >
            <Eye className="w-4 h-4" />
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => openEdit(row)}
                className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-amber-400 hover:border-amber-400/50"
                title="Edit Transaksi (Admin)"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(row)}
                className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-rose-400 hover:border-rose-400/50"
                title="Hapus Transaksi (Admin)"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <ArrowDownToLine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Riwayat Transaksi Barang Masuk</h3>
            <p className="text-xs text-[#9CA3AF]">
              Menampilkan {enrichedRows.length} transaksi penerimaan barang
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Barang Masuk</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={enrichedRows}
        searchPlaceholder="Cari no transaksi, barang, supplier..."
        searchKeys={['noTransaksi', 'kodeBarang', 'namaBarang', 'namaSupplier', 'keterangan']}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#0B0F19] border border-white/10 rounded-xl px-3 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#06B6D4]" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent text-xs text-white focus:outline-none"
                aria-label="Filter tanggal awal"
              />
              <span className="text-xs text-[#9CA3AF]">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent text-xs text-white focus:outline-none"
                aria-label="Filter tanggal akhir"
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-[#9CA3AF] hover:text-white border border-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        }
      />

      {/* Modal Tambah / Edit Barang Masuk */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingTx ? 'Edit Transaksi Barang Masuk' : 'Catat Barang Masuk Baru'}
        subtitle="Stok barang dan Kartu Stok otomatis diperbarui saat transaksi disimpan"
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
                Nomor Transaksi (Otomatis)
              </label>
              <input
                type="text"
                readOnly
                value={previewNoTransaksi}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19]/60 border border-white/10 text-sm font-mono text-[#06B6D4] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Tanggal Transaksi *
              </label>
              <input
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Pilih Barang *
            </label>
            <select
              disabled={Boolean(editingTx)}
              value={form.barangId}
              onChange={(e) => setForm({ ...form, barangId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB] disabled:opacity-60"
            >
              <option value="">-- Pilih Barang --</option>
              {barang.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.kodeBarang} — {b.namaBarang} (Stok: {b.stok} {b.satuan})
                </option>
              ))}
            </select>
          </div>

          {selectedBarang && (
            <div className="p-3 rounded-xl bg-[#0B0F19]/80 border border-[#2563EB]/30 flex items-center justify-between text-xs">
              <span className="text-[#9CA3AF]">Stok Tersedia Saat Ini:</span>
              <span className="font-bold text-white">
                {formatNumber(selectedBarang.stok)} {selectedBarang.satuan}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Pilih Supplier *
            </label>
            <select
              value={form.supplierId}
              onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">-- Pilih Supplier --</option>
              {supplier.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.kodeSupplier} — {s.namaSupplier}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Jumlah Barang Masuk *
            </label>
            <input
              type="number"
              min="1"
              value={form.jumlah}
              onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
              placeholder="Masukkan jumlah unit masuk"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Keterangan Transaksi
            </label>
            <textarea
              rows={2}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Contoh: Pengiriman PO #102 dari supplier..."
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
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white shadow-lg shadow-[#2563EB]/25"
            >
              {editingTx ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Transaksi */}
      <Modal
        isOpen={Boolean(detailTx)}
        onClose={() => setDetailTx(null)}
        title="Detail Transaksi Barang Masuk"
        subtitle={detailTx?.noTransaksi}
      >
        {detailTx && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9CA3AF]">Barang Diterima</p>
                <p className="font-bold text-white mt-0.5">{detailTx.namaBarang}</p>
                <p className="text-xs font-mono text-[#60A5FA]">{detailTx.kodeBarang}</p>
              </div>
              <Badge variant="green">
                +{formatNumber(detailTx.jumlah)} {detailTx.satuan}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Tanggal Transaksi</p>
                <p className="font-semibold text-white mt-1">{formatDate(detailTx.tanggal)}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0F19]/60 border border-white/10">
                <p className="text-xs text-[#9CA3AF]">Dicatat Oleh</p>
                <p className="font-semibold text-white mt-1">{detailTx.createdBy}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F19]/60 border border-white/10">
              <p className="text-xs text-[#9CA3AF]">Supplier</p>
              <p className="font-semibold text-white mt-1">{detailTx.namaSupplier}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F19]/60 border border-white/10">
              <p className="text-xs text-[#9CA3AF]">Keterangan</p>
              <p className="text-white/90 mt-1">{detailTx.keterangan || '-'}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const res = await deleteBarangMasuk(deleteTarget.id);
          if (!res.ok) notify(res.message, 'error');
          setDeleteTarget(null);
        }}
        title="Hapus Transaksi Barang Masuk"
        message={
          <>
            Yakin ingin menghapus transaksi{' '}
            <strong className="text-white">{deleteTarget?.noTransaksi}</strong>? Stok barang akan
            otomatis dikurangi kembali (ditolak jika stok menjadi negatif).
          </>
        }
      />
    </div>
  );
}

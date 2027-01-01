import React, { useState, useMemo } from 'react';
import {
  Plus,
  Eye,
  ArrowUpFromLine,
  AlertCircle,
  Calendar,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import {
  formatDate,
  formatNumber,
  generateTransactionNumber,
  getTodayISO,
} from '../../utils/formatters';

export default function BarangKeluarPage() {
  const { barang, barangKeluar, addBarangKeluar } = useInventory();
  const { currentUser } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [detailTx, setDetailTx] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    tanggal: getTodayISO(),
    barangId: '',
    jumlah: '',
    tujuan: '',
    keterangan: '',
  });

  const barangMap = useMemo(() => new Map(barang.map((b) => [b.id, b])), [barang]);

  const enrichedRows = useMemo(() => {
    return barangKeluar
      .filter((tx) => {
        if (startDate && tx.tanggal < startDate) return false;
        if (endDate && tx.tanggal > endDate) return false;
        return true;
      })
      .map((tx) => {
        const item = barangMap.get(tx.barangId);
        return {
          ...tx,
          kodeBarang: item?.kodeBarang || '-',
          namaBarang: item?.namaBarang || 'Barang tidak ditemukan',
          satuan: item?.satuan || '',
        };
      })
      .sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) || b.noTransaksi.localeCompare(a.noTransaksi)
      );
  }, [barangKeluar, startDate, endDate, barangMap]);

  const previewNoTransaksi = useMemo(
    () => generateTransactionNumber('BK', barangKeluar, form.tanggal),
    [barangKeluar, form.tanggal]
  );

  const selectedBarang = useMemo(
    () => barang.find((b) => b.id === form.barangId),
    [barang, form.barangId]
  );

  const openCreate = () => {
    const firstAvailable = barang.find((b) => b.stok > 0) || barang[0];
    setForm({
      tanggal: getTodayISO(),
      barangId: firstAvailable?.id || '',
      jumlah: '',
      tujuan: '',
      keterangan: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tanggal) return setFormError('Tanggal transaksi wajib diisi.');
    if (!form.barangId) return setFormError('Barang wajib dipilih.');
    const qty = Number(form.jumlah);
    if (!form.jumlah || Number.isNaN(qty) || qty <= 0) {
      return setFormError('Jumlah barang keluar harus lebih dari 0.');
    }
    if (selectedBarang && qty > selectedBarang.stok) {
      return setFormError(
        `Stok tidak mencukupi! Stok tersedia untuk "${selectedBarang.namaBarang}" hanya ${selectedBarang.stok} ${selectedBarang.satuan}.`
      );
    }
    if (!form.tujuan.trim()) {
      return setFormError('Tujuan / penerima barang keluar wajib diisi.');
    }

    const res = await addBarangKeluar({
      tanggal: form.tanggal,
      barangId: form.barangId,
      jumlah: qty,
      tujuan: form.tujuan,
      keterangan: form.keterangan,
      createdBy: currentUser?.namaLengkap,
    });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setFormOpen(false);
  };

  const isExceedingStock =
    selectedBarang && form.jumlah !== '' && Number(form.jumlah) > selectedBarang.stok;

  const columns = [
    {
      key: 'noTransaksi',
      header: 'No. Transaksi',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#22D3EE]">{row.noTransaksi}</span>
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
      key: 'tujuan',
      header: 'Tujuan / Penerima',
      render: (row) => (
        <div>
          <p className="text-white/90">{row.tujuan}</p>
          {row.keterangan && <p className="text-xs text-[#9CA3AF]">{row.keterangan}</p>}
        </div>
      ),
    },
    {
      key: 'jumlah',
      header: 'Jumlah Keluar',
      align: 'right',
      render: (row) => (
        <Badge variant="cyan">
          -{formatNumber(row.jumlah)} {row.satuan}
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
        <button
          type="button"
          onClick={() => setDetailTx(row)}
          className="p-2 rounded-lg bg-[#0B0F19] border border-white/10 text-[#06B6D4] hover:border-[#06B6D4]/50"
          title="Detail Transaksi"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-[#22D3EE]">
            <ArrowUpFromLine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Riwayat Transaksi Barang Keluar</h3>
            <p className="text-xs text-[#9CA3AF]">
              Menampilkan {enrichedRows.length} transaksi pengeluaran • Anti-stok negatif aktif
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-lg shadow-[#2563EB]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Barang Keluar</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={enrichedRows}
        searchPlaceholder="Cari no transaksi, barang, tujuan..."
        searchKeys={['noTransaksi', 'kodeBarang', 'namaBarang', 'tujuan', 'keterangan']}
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

      {/* Modal Tambah Barang Keluar */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Catat Barang Keluar Baru"
        subtitle="Sistem memvalidasi ketersediaan stok agar tidak terjadi saldo negatif"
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
              value={form.barangId}
              onChange={(e) => setForm({ ...form, barangId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">-- Pilih Barang --</option>
              {barang.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.kodeBarang} — {b.namaBarang} (Tersedia: {b.stok} {b.satuan})
                </option>
              ))}
            </select>
          </div>

          {/* Informasi Stok Tersedia sebelum transaksi */}
          {selectedBarang && (
            <div
              className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                selectedBarang.stok <= 0
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : selectedBarang.stok <= selectedBarang.stokMinimum
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-[#0B0F19]/80 border-[#06B6D4]/30 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                {selectedBarang.stok <= 0 && <ShieldAlert className="w-4 h-4 text-rose-400" />}
                <span>Stok Tersedia Sebelum Transaksi:</span>
              </div>
              <span className="font-bold text-sm">
                {formatNumber(selectedBarang.stok)} {selectedBarang.satuan}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Jumlah Barang Keluar *
            </label>
            <input
              type="number"
              min="1"
              value={form.jumlah}
              onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
              placeholder="Masukkan jumlah unit keluar"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border text-sm text-white focus:outline-none ${
                isExceedingStock
                  ? 'border-rose-500 focus:border-rose-500'
                  : 'border-white/10 focus:border-[#2563EB]'
              }`}
            />
            {isExceedingStock && (
              <p className="mt-1 text-xs text-rose-400">
                Jumlah melebihi stok tersedia ({selectedBarang.stok} {selectedBarang.satuan}).
                Transaksi tidak dapat disimpan.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Tujuan / Penerima Barang Keluar *
            </label>
            <input
              type="text"
              value={form.tujuan}
              onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
              placeholder="Contoh: Penjualan Retail Toko / Proyek PT Bina Karya"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Keterangan Tambahan
            </label>
            <textarea
              rows={2}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Catatan pengiriman atau nomor referensi..."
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
              disabled={!selectedBarang || selectedBarang.stok <= 0 || isExceedingStock}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-lg shadow-[#2563EB]/25"
            >
              Simpan Transaksi
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Transaksi */}
      <Modal
        isOpen={Boolean(detailTx)}
        onClose={() => setDetailTx(null)}
        title="Detail Transaksi Barang Keluar"
        subtitle={detailTx?.noTransaksi}
      >
        {detailTx && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9CA3AF]">Barang Keluar</p>
                <p className="font-bold text-white mt-0.5">{detailTx.namaBarang}</p>
                <p className="text-xs font-mono text-[#22D3EE]">{detailTx.kodeBarang}</p>
              </div>
              <Badge variant="cyan">
                -{formatNumber(detailTx.jumlah)} {detailTx.satuan}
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
              <p className="text-xs text-[#9CA3AF]">Tujuan / Penerima</p>
              <p className="font-semibold text-white mt-1">{detailTx.tujuan}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F19]/60 border border-white/10">
              <p className="text-xs text-[#9CA3AF]">Keterangan</p>
              <p className="text-white/90 mt-1">{detailTx.keterangan || '-'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

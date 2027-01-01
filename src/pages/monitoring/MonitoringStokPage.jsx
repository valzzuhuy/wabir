import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  ClipboardList,
  AlertCircle,
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { formatNumber, getStockStatus } from '../../utils/formatters';

export default function MonitoringStokPage() {
  const { barang, kategori, updateMinStock } = useInventory();
  const { isPimpinan } = useAuth();
  const navigate = useNavigate();

  const [filterKategori, setFilterKategori] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [editMinItem, setEditMinItem] = useState(null);
  const [minInput, setMinInput] = useState('');
  const [minError, setMinError] = useState('');

  const kategoriMap = useMemo(() => new Map(kategori.map((k) => [k.id, k.namaKategori])), [kategori]);

  const enrichedAll = useMemo(() => {
    return barang.map((b) => ({
      ...b,
      namaKategori: kategoriMap.get(b.kategoriId) || '-',
      status: getStockStatus(b.stok, b.stokMinimum),
    }));
  }, [barang, kategoriMap]);

  const counts = useMemo(() => {
    let aman = 0;
    let menipis = 0;
    let habis = 0;
    for (const item of enrichedAll) {
      if (item.status === 'Aman') aman++;
      else if (item.status === 'Menipis') menipis++;
      else habis++;
    }
    return { aman, menipis, habis };
  }, [enrichedAll]);

  const filteredRows = useMemo(() => {
    return enrichedAll.filter((item) => {
      if (filterKategori !== 'ALL' && item.kategoriId !== filterKategori) return false;
      if (filterStatus !== 'ALL' && item.status !== filterStatus) return false;
      return true;
    });
  }, [enrichedAll, filterKategori, filterStatus]);

  const openMinModal = (item) => {
    setEditMinItem(item);
    setMinInput(String(item.stokMinimum));
    setMinError('');
  };

  const handleSaveMin = async (e) => {
    e.preventDefault();
    const val = Number(minInput);
    if (minInput === '' || Number.isNaN(val) || val < 0) {
      setMinError('Batas minimum stok harus berupa angka >= 0.');
      return;
    }
    const res = await updateMinStock(editMinItem.id, val);
    if (!res.ok) {
      setMinError(res.message);
      return;
    }
    setEditMinItem(null);
  };

  const columns = [
    {
      key: 'kodeBarang',
      header: 'Kode Barang',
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
      key: 'stok',
      header: 'Stok Tersedia',
      align: 'right',
      render: (row) => (
        <span
          className={`text-sm font-bold ${
            row.status === 'Habis'
              ? 'text-rose-400'
              : row.status === 'Menipis'
              ? 'text-amber-400'
              : 'text-emerald-400'
          }`}
        >
          {formatNumber(row.stok)} {row.satuan}
        </span>
      ),
    },
    {
      key: 'stokMinimum',
      header: 'Batas Min.',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-[#9CA3AF]">
          {formatNumber(row.stokMinimum)} {row.satuan}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status Persediaan',
      align: 'center',
      render: (row) => (
        <Badge
          dot
          variant={
            row.status === 'Habis' ? 'red' : row.status === 'Menipis' ? 'yellow' : 'green'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Pengaturan',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-1.5">
          {!isPimpinan && (
            <button
              type="button"
              onClick={() => openMinModal(row)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0F19] border border-white/10 text-xs font-medium text-white hover:border-[#2563EB] transition-colors"
              title="Atur Batas Minimum Stok"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#06B6D4]" />
              <span>Batas Min</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(`/kartu-stok?barangId=${row.id}`)}
            className="p-1.5 rounded-lg bg-[#0B0F19] border border-white/10 text-[#60A5FA] hover:border-[#2563EB] transition-colors"
            title="Lihat Kartu Stok"
          >
            <ClipboardList className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Status Ringkas Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setFilterStatus((s) => (s === 'Aman' ? 'ALL' : 'Aman'))}
          className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
            filterStatus === 'Aman'
              ? 'bg-emerald-500/15 border-emerald-500/50'
              : 'bg-[#172033] border-white/10 hover:border-emerald-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#9CA3AF]">Stok Aman (Hijau)</p>
              <p className="text-xl font-bold text-white">{counts.aman} Barang</p>
            </div>
          </div>
          <Badge dot variant="green">
            Aman
          </Badge>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus((s) => (s === 'Menipis' ? 'ALL' : 'Menipis'))}
          className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
            filterStatus === 'Menipis'
              ? 'bg-amber-500/15 border-amber-500/50'
              : 'bg-[#172033] border-white/10 hover:border-amber-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#9CA3AF]">Stok Menipis (Kuning)</p>
              <p className="text-xl font-bold text-white">{counts.menipis} Barang</p>
            </div>
          </div>
          <Badge dot variant="yellow">
            Menipis
          </Badge>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus((s) => (s === 'Habis' ? 'ALL' : 'Habis'))}
          className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
            filterStatus === 'Habis'
              ? 'bg-rose-500/15 border-rose-500/50'
              : 'bg-[#172033] border-white/10 hover:border-rose-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
              <PackageX className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#9CA3AF]">Stok Habis (Merah)</p>
              <p className="text-xl font-bold text-white">{counts.habis} Barang</p>
            </div>
          </div>
          <Badge dot variant="red">
            Habis
          </Badge>
        </button>
      </div>

      {/* Header + Table */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
          <Activity className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Status Persediaan Barang Real-Time</h3>
          <p className="text-xs text-[#9CA3AF]">
            Klik kartu status di atas atau gunakan filter untuk menyaring kondisi stok
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredRows}
        searchPlaceholder="Cari kode atau nama barang..."
        searchKeys={['kodeBarang', 'namaBarang', 'namaKategori']}
        filters={
          <div className="flex flex-wrap items-center gap-2">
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

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              aria-label="Filter status stok"
            >
              <option value="ALL">Semua Status</option>
              <option value="Aman">Aman</option>
              <option value="Menipis">Menipis</option>
              <option value="Habis">Habis</option>
            </select>
          </div>
        }
      />

      {/* Modal Pengaturan Batas Minimum Stok */}
      <Modal
        isOpen={Boolean(editMinItem)}
        onClose={() => setEditMinItem(null)}
        title="Pengaturan Batas Minimum Stok"
        subtitle={editMinItem ? `${editMinItem.kodeBarang} — ${editMinItem.namaBarang}` : ''}
        maxWidth="max-w-md"
      >
        {editMinItem && (
          <form onSubmit={handleSaveMin} className="space-y-4">
            {minError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{minError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#0B0F19] border border-white/10 flex items-center justify-between text-xs">
              <span className="text-[#9CA3AF]">Stok Tersedia Saat Ini:</span>
              <span className="font-bold text-white">
                {formatNumber(editMinItem.stok)} {editMinItem.satuan}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Batas Minimum Stok ({editMinItem.satuan}) *
              </label>
              <input
                type="number"
                min="0"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
              <p className="mt-1.5 text-[11px] text-[#9CA3AF]">
                Jika stok lebih kecil atau sama dengan batas ini, status otomatis menjadi{' '}
                <span className="text-amber-400 font-semibold">Menipis</span>.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditMinItem(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 border border-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white"
              >
                Simpan Batas Minimum
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

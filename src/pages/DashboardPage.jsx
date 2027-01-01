import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Tags,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  PackageX,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { formatNumber, formatDate, formatCurrency, getStockStatus } from '../utils/formatters';

export default function DashboardPage() {
  const { barang, kategori, barangMasuk, barangKeluar } = useInventory();
  const { isPimpinan } = useAuth();
  const navigate = useNavigate();

  const summary = useMemo(() => {
    const totalBarang = barang.length;
    const totalKategori = kategori.length;
    const totalMasukUnit = barangMasuk.reduce((acc, m) => acc + Number(m.jumlah), 0);
    const totalKeluarUnit = barangKeluar.reduce((acc, k) => acc + Number(k.jumlah), 0);
    const totalStokTersedia = barang.reduce((acc, b) => acc + Number(b.stok), 0);
    const nilaiPersediaan = barang.reduce(
      (acc, b) => acc + Number(b.stok) * Number(b.hargaBeli || 0),
      0
    );

    let amanCount = 0;
    let menipisCount = 0;
    let habisCount = 0;

    for (const item of barang) {
      const st = getStockStatus(item.stok, item.stokMinimum);
      if (st === 'Aman') amanCount++;
      else if (st === 'Menipis') menipisCount++;
      else habisCount++;
    }

    return {
      totalBarang,
      totalKategori,
      totalMasukUnit,
      totalKeluarUnit,
      totalStokTersedia,
      nilaiPersediaan,
      amanCount,
      menipisCount,
      habisCount,
      perluPerhatian: menipisCount + habisCount,
    };
  }, [barang, kategori, barangMasuk, barangKeluar]);

  // Grafik Barang Masuk & Barang Keluar + Perkembangan Transaksi per tanggal
  const chartData = useMemo(() => {
    const map = new Map();

    for (const m of barangMasuk) {
      const entry = map.get(m.tanggal) || {
        tanggal: m.tanggal,
        label: formatDate(m.tanggal),
        masuk: 0,
        keluar: 0,
        transaksi: 0,
      };
      entry.masuk += Number(m.jumlah);
      entry.transaksi += 1;
      map.set(m.tanggal, entry);
    }

    for (const k of barangKeluar) {
      const entry = map.get(k.tanggal) || {
        tanggal: k.tanggal,
        label: formatDate(k.tanggal),
        masuk: 0,
        keluar: 0,
        transaksi: 0,
      };
      entry.keluar += Number(k.jumlah);
      entry.transaksi += 1;
      map.set(k.tanggal, entry);
    }

    const sorted = Array.from(map.values()).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    let kumulatif = 0;
    return sorted.map((row) => {
      kumulatif += row.transaksi;
      return { ...row, kumulatifTransaksi: kumulatif };
    });
  }, [barangMasuk, barangKeluar]);

  // Aktivitas transaksi terbaru (gabungan masuk & keluar)
  const recentActivities = useMemo(() => {
    const barangMap = new Map(barang.map((b) => [b.id, b]));
    const masukRows = barangMasuk.map((m) => ({
      id: m.id,
      tanggal: m.tanggal,
      noTransaksi: m.noTransaksi,
      jenis: 'Masuk',
      namaBarang: barangMap.get(m.barangId)?.namaBarang || 'Barang Dihapus',
      satuan: barangMap.get(m.barangId)?.satuan || '',
      jumlah: m.jumlah,
      createdBy: m.createdBy,
    }));
    const keluarRows = barangKeluar.map((k) => ({
      id: k.id,
      tanggal: k.tanggal,
      noTransaksi: k.noTransaksi,
      jenis: 'Keluar',
      namaBarang: barangMap.get(k.barangId)?.namaBarang || 'Barang Dihapus',
      satuan: barangMap.get(k.barangId)?.satuan || '',
      jumlah: k.jumlah,
      createdBy: k.createdBy,
    }));

    return [...masukRows, ...keluarRows]
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.noTransaksi.localeCompare(a.noTransaksi))
      .slice(0, 6);
  }, [barang, barangMasuk, barangKeluar]);

  // Daftar barang dengan stok terendah
  const lowestStockItems = useMemo(() => {
    const katMap = new Map(kategori.map((k) => [k.id, k.namaKategori]));
    return [...barang]
      .sort((a, b) => a.stok - b.stok)
      .slice(0, 6)
      .map((item) => ({
        ...item,
        namaKategori: katMap.get(item.kategoriId) || '-',
        status: getStockStatus(item.stok, item.stokMinimum),
      }));
  }, [barang, kategori]);

  const tooltipStyle = {
    backgroundColor: '#111827',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px',
    color: '#FFFFFF',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          title="Total Seluruh Barang"
          value={formatNumber(summary.totalBarang)}
          subtitle="Item terdaftar dalam katalog"
          icon={Package}
          accent="blue"
          onClick={() => navigate('/master/barang')}
        />
        <StatCard
          title="Total Kategori Barang"
          value={formatNumber(summary.totalKategori)}
          subtitle="Kelompok produk aktif"
          icon={Tags}
          accent="cyan"
          onClick={() => navigate('/master/kategori')}
        />
        <StatCard
          title="Total Stok Tersedia"
          value={formatNumber(summary.totalStokTersedia)}
          subtitle={`Nilai aset ~ ${formatCurrency(summary.nilaiPersediaan)}`}
          icon={Boxes}
          accent="indigo"
          onClick={() => navigate('/monitoring-stok')}
        />
        <StatCard
          title="Total Barang Masuk"
          value={formatNumber(summary.totalMasukUnit)}
          subtitle={`${barangMasuk.length} transaksi penerimaan tercatat`}
          icon={ArrowDownToLine}
          accent="green"
          onClick={() => navigate('/barang-masuk')}
        />
        <StatCard
          title="Total Barang Keluar"
          value={formatNumber(summary.totalKeluarUnit)}
          subtitle={`${barangKeluar.length} transaksi pengeluaran tercatat`}
          icon={ArrowUpFromLine}
          accent="blue"
          onClick={() => navigate('/barang-keluar')}
        />
        <StatCard
          title="Stok Menipis & Habis"
          value={formatNumber(summary.perluPerhatian)}
          subtitle={`${summary.menipisCount} menipis, ${summary.habisCount} habis`}
          icon={AlertTriangle}
          accent={summary.perluPerhatian > 0 ? 'amber' : 'green'}
          onClick={() => navigate('/monitoring-stok')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Grafik Barang Masuk dan Barang Keluar */}
        <div className="bg-[#172033] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-white">
                Grafik Barang Masuk &amp; Barang Keluar
              </h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Perbandingan kuantitas unit masuk vs keluar per tanggal
              </p>
            </div>
            <Badge variant="blue">Unit Harian</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }} />
                <Bar dataKey="masuk" name="Barang Masuk" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="keluar" name="Barang Keluar" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik Perkembangan Transaksi */}
        <div className="bg-[#172033] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#06B6D4]" />
                <span>Grafik Perkembangan Transaksi</span>
              </h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Akumulasi pertumbuhan jumlah transaksi masuk &amp; keluar
              </p>
            </div>
            <Badge variant="cyan">Kumulatif</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="wabirAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }} />
                <Area
                  type="monotone"
                  dataKey="kumulatifTransaksi"
                  name="Total Transaksi Kumulatif"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#wabirAreaGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="transaksi"
                  name="Transaksi Harian"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ringkasan Kondisi Persediaan */}
      <div className="bg-[#172033] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Ringkasan Kondisi Persediaan</h3>
            <p className="text-xs text-[#9CA3AF]">
              Proporsi kesehatan stok dari {summary.totalBarang} jenis barang di Toko WABIR
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/monitoring-stok')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#06B6D4] hover:underline self-start sm:self-auto"
          >
            <span>Buka Monitoring Stok</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#0B0F19]/70 border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#9CA3AF]">Stok Aman</p>
                <p className="text-xl font-bold text-white">{summary.amanCount} Barang</p>
              </div>
            </div>
            <Badge variant="green">Optimal</Badge>
          </div>

          <div className="p-4 rounded-xl bg-[#0B0F19]/70 border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#9CA3AF]">Stok Menipis</p>
                <p className="text-xl font-bold text-white">{summary.menipisCount} Barang</p>
              </div>
            </div>
            <Badge variant="yellow">Perlu Restok</Badge>
          </div>

          <div className="p-4 rounded-xl bg-[#0B0F19]/70 border border-rose-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
                <PackageX className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#9CA3AF]">Stok Habis</p>
                <p className="text-xl font-bold text-white">{summary.habisCount} Barang</p>
              </div>
            </div>
            <Badge variant="red">Kritis</Badge>
          </div>
        </div>
      </div>

      {/* Bottom Tables: Aktivitas Terbaru & Barang Stok Terendah */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Aktivitas Transaksi Terbaru */}
        <div className="bg-[#172033] border border-white/10 rounded-2xl shadow-lg shadow-black/25 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#111827]/50">
            <div>
              <h3 className="text-sm font-bold text-white">Aktivitas Transaksi Terbaru</h3>
              <p className="text-xs text-[#9CA3AF]">6 pencatatan barang masuk &amp; keluar terakhir</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/kartu-stok')}
              className="text-xs font-semibold text-[#06B6D4] hover:underline"
            >
              Kartu Stok
            </button>
          </div>
          <div className="divide-y divide-white/5">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.02]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-[#60A5FA]">
                      {act.noTransaksi}
                    </span>
                    <Badge variant={act.jenis === 'Masuk' ? 'green' : 'cyan'}>
                      {act.jenis}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-white truncate mt-1">{act.namaBarang}</p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {formatDate(act.tanggal)} • Oleh {act.createdBy}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`text-sm font-bold ${
                      act.jenis === 'Masuk' ? 'text-emerald-400' : 'text-[#22D3EE]'
                    }`}
                  >
                    {act.jenis === 'Masuk' ? '+' : '-'}
                    {formatNumber(act.jumlah)}
                  </span>
                  <p className="text-[11px] text-[#9CA3AF]">{act.satuan}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daftar Barang dengan Stok Terendah */}
        <div className="bg-[#172033] border border-white/10 rounded-2xl shadow-lg shadow-black/25 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#111827]/50">
            <div>
              <h3 className="text-sm font-bold text-white">Daftar Barang Stok Terendah</h3>
              <p className="text-xs text-[#9CA3AF]">Prioritas pengadaan ulang untuk Toko WABIR</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(isPimpinan ? '/monitoring-stok' : '/barang-masuk')}
              className="text-xs font-semibold text-[#06B6D4] hover:underline"
            >
              {isPimpinan ? 'Monitoring Stok' : '+ Restok Barang'}
            </button>
          </div>
          <div className="divide-y divide-white/5">
            {lowestStockItems.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.02]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#9CA3AF]">{item.kodeBarang}</span>
                    <span className="text-[11px] text-[#9CA3AF]">• {item.namaKategori}</span>
                  </div>
                  <p className="text-sm font-medium text-white truncate mt-0.5">
                    {item.namaBarang}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    Batas minimum: {item.stokMinimum} {item.satuan}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">
                      {formatNumber(item.stok)} {item.satuan}
                    </p>
                  </div>
                  <Badge
                    dot
                    variant={
                      item.status === 'Habis'
                        ? 'red'
                        : item.status === 'Menipis'
                        ? 'yellow'
                        : 'green'
                    }
                  >
                    {item.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

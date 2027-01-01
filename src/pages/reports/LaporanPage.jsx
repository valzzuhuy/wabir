import React, { useState, useMemo } from 'react';
import {
  FileBarChart2,
  Printer,
  FileDown,
  FileSpreadsheet,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  getStockStatus,
} from '../../utils/formatters';
import { exportReportToExcel, exportReportToPDF } from '../../utils/exportUtils';

const REPORT_TYPES = [
  { id: 'masuk', label: 'Laporan Barang Masuk' },
  { id: 'keluar', label: 'Laporan Barang Keluar' },
  { id: 'stok', label: 'Laporan Stok Barang' },
  { id: 'kartu', label: 'Laporan Kartu Stok' },
];

export default function LaporanPage() {
  const { barang, kategori, supplier, barangMasuk, barangKeluar, kartuStok, notify } =
    useInventory();
  const { currentUser } = useAuth();

  const [reportType, setReportType] = useState('masuk');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterKategori, setFilterKategori] = useState('ALL');
  const [filterBarang, setFilterBarang] = useState('ALL');

  const barangMap = useMemo(() => new Map(barang.map((b) => [b.id, b])), [barang]);
  const kategoriMap = useMemo(() => new Map(kategori.map((k) => [k.id, k.namaKategori])), [kategori]);
  const supplierMap = useMemo(() => new Map(supplier.map((s) => [s.id, s.namaSupplier])), [supplier]);

  const availableBarangOptions = useMemo(() => {
    if (filterKategori === 'ALL') return barang;
    return barang.filter((b) => b.kategoriId === filterKategori);
  }, [barang, filterKategori]);

  const reportPayload = useMemo(() => {
    const matchItemFilter = (barangId) => {
      const item = barangMap.get(barangId);
      if (filterBarang !== 'ALL' && barangId !== filterBarang) return false;
      if (filterKategori !== 'ALL' && item?.kategoriId !== filterKategori) return false;
      return true;
    };

    const matchDateFilter = (tanggal) => {
      if (startDate && tanggal < startDate) return false;
      if (endDate && tanggal > endDate) return false;
      return true;
    };

    if (reportType === 'masuk') {
      const rows = barangMasuk
        .filter((m) => matchItemFilter(m.barangId) && matchDateFilter(m.tanggal))
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

      const totalUnit = rows.reduce((s, r) => s + Number(r.jumlah), 0);

      return {
        title: 'Laporan Barang Masuk',
        filenamePrefix: 'Laporan_Barang_Masuk_WABIR',
        columns: ['No', 'Tanggal', 'No. Transaksi', 'Kode', 'Nama Barang', 'Supplier', 'Jumlah', 'Petugas'],
        tableRows: rows.map((r, i) => {
          const item = barangMap.get(r.barangId);
          return [
            i + 1,
            formatDate(r.tanggal),
            r.noTransaksi,
            item?.kodeBarang || '-',
            item?.namaBarang || '-',
            supplierMap.get(r.supplierId) || '-',
            `${formatNumber(r.jumlah)} ${item?.satuan || ''}`,
            r.createdBy,
          ];
        }),
        summaryLines: [
          `Total Transaksi: ${rows.length} transaksi`,
          `Total Kuantitas Masuk: ${formatNumber(totalUnit)} unit`,
        ],
      };
    }

    if (reportType === 'keluar') {
      const rows = barangKeluar
        .filter((k) => matchItemFilter(k.barangId) && matchDateFilter(k.tanggal))
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

      const totalUnit = rows.reduce((s, r) => s + Number(r.jumlah), 0);

      return {
        title: 'Laporan Barang Keluar',
        filenamePrefix: 'Laporan_Barang_Keluar_WABIR',
        columns: ['No', 'Tanggal', 'No. Transaksi', 'Kode', 'Nama Barang', 'Tujuan', 'Jumlah', 'Petugas'],
        tableRows: rows.map((r, i) => {
          const item = barangMap.get(r.barangId);
          return [
            i + 1,
            formatDate(r.tanggal),
            r.noTransaksi,
            item?.kodeBarang || '-',
            item?.namaBarang || '-',
            r.tujuan,
            `${formatNumber(r.jumlah)} ${item?.satuan || ''}`,
            r.createdBy,
          ];
        }),
        summaryLines: [
          `Total Transaksi: ${rows.length} transaksi`,
          `Total Kuantitas Keluar: ${formatNumber(totalUnit)} unit`,
        ],
      };
    }

    if (reportType === 'stok') {
      const rows = barang
        .filter((b) => matchItemFilter(b.id))
        .sort((a, b) => a.kodeBarang.localeCompare(b.kodeBarang));

      const totalStok = rows.reduce((s, b) => s + Number(b.stok), 0);
      const totalNilai = rows.reduce(
        (s, b) => s + Number(b.stok) * Number(b.hargaBeli || 0),
        0
      );

      return {
        title: 'Laporan Stok Barang',
        filenamePrefix: 'Laporan_Stok_Barang_WABIR',
        columns: [
          'No',
          'Kode',
          'Nama Barang',
          'Kategori',
          'Satuan',
          'Stok',
          'Min.',
          'Status',
          'Nilai Aset (Beli)',
        ],
        tableRows: rows.map((b, i) => [
          i + 1,
          b.kodeBarang,
          b.namaBarang,
          kategoriMap.get(b.kategoriId) || '-',
          b.satuan,
          formatNumber(b.stok),
          formatNumber(b.stokMinimum),
          getStockStatus(b.stok, b.stokMinimum),
          formatCurrency(Number(b.stok) * Number(b.hargaBeli || 0)),
        ]),
        summaryLines: [
          `Total Jenis Barang: ${rows.length} item  |  Total Stok Tersedia: ${formatNumber(totalStok)} unit`,
          `Estimasi Total Nilai Persediaan (Harga Beli): ${formatCurrency(totalNilai)}`,
        ],
      };
    }

    // Kartu Stok
    const rows = kartuStok
      .filter((ks) => matchItemFilter(ks.barangId) && matchDateFilter(ks.tanggal))
      .sort(
        (a, b) =>
          a.tanggal.localeCompare(b.tanggal) || a.noTransaksi.localeCompare(b.noTransaksi)
      );

    const totalIn = rows.reduce((s, r) => s + Number(r.jumlahMasuk || 0), 0);
    const totalOut = rows.reduce((s, r) => s + Number(r.jumlahKeluar || 0), 0);

    return {
      title: 'Laporan Kartu Stok',
      filenamePrefix: 'Laporan_Kartu_Stok_WABIR',
      columns: [
        'No',
        'Tanggal',
        'No. Transaksi',
        'Barang',
        'Jenis',
        'Masuk',
        'Keluar',
        'Sisa Stok',
        'Keterangan',
      ],
      tableRows: rows.map((r, i) => {
        const item = barangMap.get(r.barangId);
        return [
          i + 1,
          formatDate(r.tanggal),
          r.noTransaksi,
          item ? `${item.kodeBarang} - ${item.namaBarang}` : '-',
          r.jenisTransaksi,
          r.jumlahMasuk > 0 ? `+${formatNumber(r.jumlahMasuk)}` : '-',
          r.jumlahKeluar > 0 ? `-${formatNumber(r.jumlahKeluar)}` : '-',
          `${formatNumber(r.sisaStok)} ${item?.satuan || ''}`,
          r.keterangan || '-',
        ];
      }),
      summaryLines: [
        `Total Mutasi Tercatat: ${rows.length} entri`,
        `Akumulasi Masuk: +${formatNumber(totalIn)}  |  Akumulasi Keluar: -${formatNumber(totalOut)}`,
      ],
    };
  }, [
    reportType,
    startDate,
    endDate,
    filterKategori,
    filterBarang,
    barang,
    barangMasuk,
    barangKeluar,
    kartuStok,
    barangMap,
    kategoriMap,
    supplierMap,
  ]);

  const periodeLabel = useMemo(() => {
    if (reportType === 'stok') return 'Posisi Stok Real-Time';
    if (startDate && endDate) return `Periode ${formatDate(startDate)} s/d ${formatDate(endDate)}`;
    if (startDate) return `Mulai ${formatDate(startDate)}`;
    if (endDate) return `Sampai ${formatDate(endDate)}`;
    return 'Semua Periode';
  }, [reportType, startDate, endDate]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    exportReportToPDF({
      title: reportPayload.title,
      subtitle: periodeLabel,
      columns: reportPayload.columns,
      rows: reportPayload.tableRows,
      filenamePrefix: reportPayload.filenamePrefix,
      summaryLines: reportPayload.summaryLines,
    });
    notify(`${reportPayload.title} berhasil diexport ke PDF.`);
  };

  const handleExportExcel = () => {
    exportReportToExcel({
      sheetName: reportPayload.title,
      columns: reportPayload.columns,
      rows: reportPayload.tableRows,
      filenamePrefix: reportPayload.filenamePrefix,
    });
    notify(`${reportPayload.title} berhasil diexport ke Excel (.xlsx).`);
  };

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setFilterKategori('ALL');
    setFilterBarang('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Control Panel (Non-Print) */}
      <div className="no-print bg-[#172033] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
              <FileBarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Generator Laporan Toko WABIR</h3>
              <p className="text-xs text-[#9CA3AF]">
                Pilih jenis laporan, atur filter, lalu cetak atau export ke PDF/Excel
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0F19] hover:bg-white/10 border border-white/15 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#06B6D4]" />
              <span>Cetak Laporan</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* Report Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.id}
              type="button"
              onClick={() => setReportType(rt.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                reportType === rt.id
                  ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-lg shadow-[#2563EB]/25'
                  : 'bg-[#0B0F19]/80 border-white/10 text-[#9CA3AF] hover:text-white hover:border-white/25'
              }`}
            >
              {rt.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Tanggal Awal
            </label>
            <input
              type="date"
              disabled={reportType === 'stok'}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white disabled:opacity-40 focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
              Tanggal Akhir
            </label>
            <input
              type="date"
              disabled={reportType === 'stok'}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white disabled:opacity-40 focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">Kategori</label>
            <select
              value={filterKategori}
              onChange={(e) => {
                setFilterKategori(e.target.value);
                setFilterBarang('ALL');
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="ALL">Semua Kategori</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.namaKategori}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">Barang</label>
            <select
              value={filterBarang}
              onChange={(e) => setFilterBarang(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="ALL">Semua Barang</option>
              {availableBarangOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.kodeBarang} — {b.namaBarang}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-[#9CA3AF] hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>

      {/* Preview Laporan (Siap Cetak) */}
      <div className="print-area bg-[#172033] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg shadow-black/25">
        {/* Kop Laporan Formal */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-white/15">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="blue" className="no-print">
                <Filter className="w-3 h-3" /> Preview Resmi
              </Badge>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                TOKO WABIR
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1.5">{reportPayload.title}</h2>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Sistem Informasi Pencatatan Barang Masuk &amp; Keluar • {periodeLabel}
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-[#9CA3AF] space-y-1">
            <p>
              Tanggal Cetak:{' '}
              <strong className="text-white">{new Date().toLocaleDateString('id-ID')}</strong>
            </p>
            <p>
              Disiapkan Oleh: <strong className="text-white">{currentUser?.namaLengkap}</strong> (
              {currentUser?.role})
            </p>
          </div>
        </div>

        {/* Summary Lines */}
        <div className="my-4 p-3.5 rounded-xl bg-[#0B0F19]/70 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
          {reportPayload.summaryLines.map((line, i) => (
            <span key={i} className="font-medium">
              {line}
            </span>
          ))}
        </div>

        {/* Report Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/15 bg-[#111827]/80">
                {reportPayload.columns.map((col, idx) => (
                  <th
                    key={idx}
                    className="px-3.5 py-3 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {reportPayload.tableRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={reportPayload.columns.length}
                    className="px-4 py-10 text-center text-sm text-[#9CA3AF]"
                  >
                    Tidak ada data yang sesuai dengan filter laporan yang dipilih.
                  </td>
                </tr>
              ) : (
                reportPayload.tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/[0.02]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3.5 py-3 text-xs sm:text-sm text-white/90">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Tanda Tangan untuk Cetak */}
        <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
          <div className="text-center text-xs text-[#9CA3AF] w-52">
            <p>Mengetahui,</p>
            <p className="font-semibold text-white mt-0.5">Penanggung Jawab Toko WABIR</p>
            <div className="h-14" />
            <p className="border-t border-white/20 pt-1.5 text-white font-medium">
              {currentUser?.namaLengkap}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

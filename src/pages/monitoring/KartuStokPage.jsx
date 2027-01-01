import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, ArrowDownToLine, ArrowUpFromLine, Package } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { formatDate, formatNumber, getStockStatus } from '../../utils/formatters';

export default function KartuStokPage() {
  const { barang, kategori, kartuStok } = useInventory();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialId = searchParams.get('barangId') || barang[0]?.id || '';
  const [selectedBarangId, setSelectedBarangId] = useState(initialId);

  useEffect(() => {
    const paramId = searchParams.get('barangId');
    if (paramId && barang.some((b) => b.id === paramId)) {
      setSelectedBarangId(paramId);
    }
  }, [searchParams, barang]);

  const handleSelectBarang = (id) => {
    setSelectedBarangId(id);
    if (id) setSearchParams({ barangId: id });
  };

  const selectedBarang = useMemo(
    () => barang.find((b) => b.id === selectedBarangId) || null,
    [barang, selectedBarangId]
  );

  const kategoriName = useMemo(() => {
    if (!selectedBarang) return '-';
    return kategori.find((k) => k.id === selectedBarang.kategoriId)?.namaKategori || '-';
  }, [selectedBarang, kategori]);

  const ledgerRows = useMemo(() => {
    if (!selectedBarangId) return [];
    return kartuStok
      .filter((ks) => ks.barangId === selectedBarangId)
      .sort(
        (a, b) =>
          a.tanggal.localeCompare(b.tanggal) || a.noTransaksi.localeCompare(b.noTransaksi)
      );
  }, [kartuStok, selectedBarangId]);

  const totals = useMemo(() => {
    const masuk = ledgerRows.reduce((acc, r) => acc + Number(r.jumlahMasuk || 0), 0);
    const keluar = ledgerRows.reduce((acc, r) => acc + Number(r.jumlahKeluar || 0), 0);
    const saldoAkhir = ledgerRows.length > 0 ? ledgerRows[ledgerRows.length - 1].sisaStok : 0;
    return { masuk, keluar, saldoAkhir };
  }, [ledgerRows]);

  const columns = [
    {
      key: 'tanggal',
      header: 'Tanggal',
      render: (row) => <span className="text-[#9CA3AF]">{formatDate(row.tanggal)}</span>,
    },
    {
      key: 'noTransaksi',
      header: 'No. Transaksi',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#60A5FA]">{row.noTransaksi}</span>
      ),
    },
    {
      key: 'jenisTransaksi',
      header: 'Jenis',
      align: 'center',
      render: (row) => (
        <Badge variant={row.jenisTransaksi === 'Masuk' ? 'green' : 'cyan'}>
          {row.jenisTransaksi}
        </Badge>
      ),
    },
    {
      key: 'jumlahMasuk',
      header: 'Masuk',
      align: 'right',
      render: (row) =>
        row.jumlahMasuk > 0 ? (
          <span className="font-semibold text-emerald-400">+{formatNumber(row.jumlahMasuk)}</span>
        ) : (
          <span className="text-[#9CA3AF]/40">-</span>
        ),
    },
    {
      key: 'jumlahKeluar',
      header: 'Keluar',
      align: 'right',
      render: (row) =>
        row.jumlahKeluar > 0 ? (
          <span className="font-semibold text-[#22D3EE]">-{formatNumber(row.jumlahKeluar)}</span>
        ) : (
          <span className="text-[#9CA3AF]/40">-</span>
        ),
    },
    {
      key: 'sisaStok',
      header: 'Sisa Stok',
      align: 'right',
      render: (row) => (
        <span className="font-bold text-white">
          {formatNumber(row.sisaStok)} {selectedBarang?.satuan}
        </span>
      ),
    },
    {
      key: 'keterangan',
      header: 'Keterangan',
      render: (row) => (
        <div>
          <p className="text-white/90 text-xs sm:text-sm">{row.keterangan || '-'}</p>
          <p className="text-[11px] text-[#9CA3AF]">Oleh: {row.createdBy}</p>
        </div>
      ),
    },
  ];

  const stockStatus = selectedBarang
    ? getStockStatus(selectedBarang.stok, selectedBarang.stokMinimum)
    : 'Aman';

  return (
    <div className="space-y-5">
      {/* Selector & Ringkasan Barang */}
      <div className="bg-[#172033] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#60A5FA]">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Pilih Barang untuk Kartu Stok</h3>
              <p className="text-xs text-[#9CA3AF]">
                Menampilkan mutasi masuk, keluar, dan saldo berjalan secara kronologis
              </p>
            </div>
          </div>

          <div className="w-full lg:w-96">
            <select
              value={selectedBarangId}
              onChange={(e) => handleSelectBarang(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              aria-label="Pilih barang kartu stok"
            >
              {barang.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.kodeBarang} — {b.namaBarang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedBarang && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 pt-2 border-t border-white/10">
            <div className="p-4 rounded-xl bg-[#0B0F19]/80 border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#60A5FA]">
                  {selectedBarang.kodeBarang}
                </span>
                <Badge
                  dot
                  variant={
                    stockStatus === 'Habis'
                      ? 'red'
                      : stockStatus === 'Menipis'
                      ? 'yellow'
                      : 'green'
                  }
                >
                  {stockStatus}
                </Badge>
              </div>
              <p className="text-sm font-bold text-white mt-1.5 truncate">
                {selectedBarang.namaBarang}
              </p>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Kategori: {kategoriName} • {selectedBarang.lokasiRak || '-'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0F19]/80 border border-emerald-500/20 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9CA3AF]">Total Barang Masuk</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">
                  +{formatNumber(totals.masuk)} {selectedBarang.satuan}
                </p>
              </div>
              <ArrowDownToLine className="w-5 h-5 text-emerald-400/70" />
            </div>

            <div className="p-4 rounded-xl bg-[#0B0F19]/80 border border-[#06B6D4]/20 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9CA3AF]">Total Barang Keluar</p>
                <p className="text-xl font-bold text-[#22D3EE] mt-1">
                  -{formatNumber(totals.keluar)} {selectedBarang.satuan}
                </p>
              </div>
              <ArrowUpFromLine className="w-5 h-5 text-[#22D3EE]/70" />
            </div>

            <div className="p-4 rounded-xl bg-[#0B0F19]/80 border border-[#2563EB]/30 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9CA3AF]">Saldo Akhir (Konsisten)</p>
                <p className="text-xl font-bold text-white mt-1">
                  {formatNumber(totals.saldoAkhir)} {selectedBarang.satuan}
                </p>
              </div>
              <Package className="w-5 h-5 text-[#60A5FA]" />
            </div>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={ledgerRows}
        searchPlaceholder="Cari nomor transaksi atau keterangan..."
        searchKeys={['noTransaksi', 'jenisTransaksi', 'keterangan', 'createdBy']}
        emptyMessage="Belum ada riwayat mutasi pada kartu stok untuk barang ini."
      />
    </div>
  );
}

import { hashPassword } from '../utils/authUtils.js';

export const INITIAL_USERS = [
  {
    id: 'usr-1',
    namaLengkap: 'Noval Rabbani',
    username: 'admin',
    email: 'admin@wabir.com',
    passwordHash: hashPassword('admin123'),
    role: 'Admin',
    status: 'Aktif',
    createdAt: '2026-01-05',
  },
  {
    id: 'usr-2',
    namaLengkap: 'Rina Marlina',
    username: 'petugas',
    email: 'petugas@wabir.com',
    passwordHash: hashPassword('petugas123'),
    role: 'Petugas',
    status: 'Aktif',
    createdAt: '2026-02-10',
  },
  {
    id: 'usr-3',
    namaLengkap: 'Hendra Wijaya',
    username: 'pimpinan',
    email: 'pimpinan@wabir.com',
    passwordHash: hashPassword('pimpinan123'),
    role: 'Pimpinan',
    status: 'Aktif',
    createdAt: '2026-02-15',
  },
  {
    id: 'usr-4',
    namaLengkap: 'Budi Santoso',
    username: 'budi_gudang',
    email: 'budi@wabir.com',
    passwordHash: hashPassword('budi123'),
    role: 'Petugas',
    status: 'Aktif',
    createdAt: '2026-03-14',
  },
];

export const INITIAL_KATEGORI = [
  { id: 'kat-1', kodeKategori: 'KAT-ELK', namaKategori: 'Elektronik & Listrik', deskripsi: 'Lampu LED, kabel, stop kontak, MCB, dan perangkat listrik.' },
  { id: 'kat-2', kodeKategori: 'KAT-PRK', namaKategori: 'Perkakas & Teknik', deskripsi: 'Bor listrik, gerinda, kunci pas, tang, dan palu.' },
  { id: 'kat-3', kodeKategori: 'KAT-CAT', namaKategori: 'Cat & Pelapis', deskripsi: 'Cat tembok, cat besi/kayu, thinner, kuas, dan roll.' },
  { id: 'kat-4', kodeKategori: 'KAT-PIP', namaKategori: 'Pipa & Sanitasi', deskripsi: 'Pipa PVC, kran air, lem pipa, dan fitting sambungan.' },
  { id: 'kat-5', kodeKategori: 'KAT-ATK', namaKategori: 'Perlengkapan Toko & Umum', deskripsi: 'Lakban, baterai, gembok, dan kebutuhan umum rumah tangga.' },
];

export const INITIAL_SUPPLIER = [
  { id: 'sup-1', kodeSupplier: 'SUP-001', namaSupplier: 'PT Sinar Mandiri Nusantara', telepon: '021-5540-8812', alamat: 'Jl. Industri Raya No. 45, Tangerang' },
  { id: 'sup-2', kodeSupplier: 'SUP-002', namaSupplier: 'CV Jaya Teknik Abadi', telepon: '022-7312-9045', alamat: 'Jl. Soekarno Hatta No. 118, Bandung' },
  { id: 'sup-3', kodeSupplier: 'SUP-003', namaSupplier: 'PT Warna Prima Sejahtera', telepon: '031-8477-3210', alamat: 'Kawasan Rungkut Industri Blok C-12, Surabaya' },
  { id: 'sup-4', kodeSupplier: 'SUP-004', namaSupplier: 'UD Karya Logam Sentosa', telepon: '024-6719-5501', alamat: 'Jl. Majapahit No. 210, Semarang' },
];

// Catatan: seluruh nilai `stok` awal dihitung persis dari riwayat transaksi INITIAL_BARANG_MASUK & INITIAL_BARANG_KELUAR
export const INITIAL_BARANG = [
  {
    id: 'brg-1',
    kodeBarang: 'WBR-001',
    namaBarang: 'Lampu LED Philips 12W Putih',
    kategoriId: 'kat-1',
    satuan: 'Pcs',
    hargaBeli: 32000,
    hargaJual: 42000,
    stok: 45, // +60 -15
    stokMinimum: 15,
    lokasiRak: 'Rak A-01',
    deskripsi: 'Lampu LED hemat energi 12 Watt cahaya putih dingin 6500K.',
  },
  {
    id: 'brg-2',
    kodeBarang: 'WBR-002',
    namaBarang: 'Kabel NYM Eterna 2x1.5mm (50m)',
    kategoriId: 'kat-1',
    satuan: 'Roll',
    hargaBeli: 385000,
    hargaJual: 435000,
    stok: 8, // +12 -4
    stokMinimum: 10, // Menipis
    lokasiRak: 'Rak A-03',
    deskripsi: 'Kabel instalasi listrik tembaga murni panjang 50 meter.',
  },
  {
    id: 'brg-3',
    kodeBarang: 'WBR-003',
    namaBarang: 'Bor Listrik Bosch GSB 550',
    kategoriId: 'kat-2',
    satuan: 'Unit',
    hargaBeli: 620000,
    hargaJual: 725000,
    stok: 14, // +20 -6
    stokMinimum: 5,
    lokasiRak: 'Rak B-01',
    deskripsi: 'Mesin bor beton dan besi 550W dengan fitur reversible.',
  },
  {
    id: 'brg-4',
    kodeBarang: 'WBR-004',
    namaBarang: 'Gerinda Tangan Makita 4 Inch',
    kategoriId: 'kat-2',
    satuan: 'Unit',
    hargaBeli: 540000,
    hargaJual: 630000,
    stok: 0, // +5 -5 -> Habis!
    stokMinimum: 4,
    lokasiRak: 'Rak B-02',
    deskripsi: 'Mesin gerinda tangan 4 inch daya 540W.',
  },
  {
    id: 'brg-5',
    kodeBarang: 'WBR-005',
    namaBarang: 'Cat Tembok Dulux Catylac 5Kg Putih',
    kategoriId: 'kat-3',
    satuan: 'Pail',
    hargaBeli: 145000,
    hargaJual: 175000,
    stok: 28, // +40 -12
    stokMinimum: 10,
    lokasiRak: 'Rak C-01',
    deskripsi: 'Cat tembok interior kemasan 5 Kg warna Brilliant White.',
  },
  {
    id: 'brg-6',
    kodeBarang: 'WBR-006',
    namaBarang: 'Kuas Cat Eterna 3 Inch',
    kategoriId: 'kat-3',
    satuan: 'Pcs',
    hargaBeli: 12000,
    hargaJual: 18000,
    stok: 9, // +25 -16 -> Menipis
    stokMinimum: 12,
    lokasiRak: 'Rak C-04',
    deskripsi: 'Kuas cat gagang kayu bulu halus ukuran 3 inch.',
  },
  {
    id: 'brg-7',
    kodeBarang: 'WBR-007',
    namaBarang: 'Pipa PVC Rucika AW 3/4 Inch (4m)',
    kategoriId: 'kat-4',
    satuan: 'Batang',
    hargaBeli: 34000,
    hargaJual: 44000,
    stok: 55, // +80 -25
    stokMinimum: 20,
    lokasiRak: 'Rak D-01',
    deskripsi: 'Pipa PVC tebal tipe AW ukuran 3/4 inch panjang 4 meter.',
  },
  {
    id: 'brg-8',
    kodeBarang: 'WBR-008',
    namaBarang: 'Kran Air Kuningan Onda 1/2 Inch',
    kategoriId: 'kat-4',
    satuan: 'Pcs',
    hargaBeli: 48000,
    hargaJual: 65000,
    stok: 30, // +45 -15
    stokMinimum: 10,
    lokasiRak: 'Rak D-03',
    deskripsi: 'Kran taman bahan kuningan anti karat drat 1/2 inch.',
  },
  {
    id: 'brg-9',
    kodeBarang: 'WBR-009',
    namaBarang: 'Gembok Leher Panjang 50mm Sherlock',
    kategoriId: 'kat-5',
    satuan: 'Pcs',
    hargaBeli: 55000,
    hargaJual: 72000,
    stok: 4, // +15 -11 -> Menipis
    stokMinimum: 6,
    lokasiRak: 'Rak E-02',
    deskripsi: 'Gembok baja anti potong ukuran 50mm.',
  },
  {
    id: 'brg-10',
    kodeBarang: 'WBR-010',
    namaBarang: 'Lakban Bening Nachi 48mm x 90 Yard',
    kategoriId: 'kat-5',
    satuan: 'Roll',
    hargaBeli: 11500,
    hargaJual: 16000,
    stok: 62, // +90 -28
    stokMinimum: 20,
    lokasiRak: 'Rak E-05',
    deskripsi: 'Lakban bening perekat kuat untuk pengemasan.',
  },
];

// Riwayat transaksi kronologis Desember 2026 (sebelum/hingga 2026-12-11)
export const INITIAL_BARANG_MASUK = [
  { id: 'bm-1', noTransaksi: 'BM-20261201-001', tanggal: '2026-12-01', barangId: 'brg-1', supplierId: 'sup-1', jumlah: 60, keterangan: 'Restok lampu LED bulanan', createdBy: 'Noval Rabbani' },
  { id: 'bm-2', noTransaksi: 'BM-20261202-001', tanggal: '2026-12-02', barangId: 'brg-2', supplierId: 'sup-1', jumlah: 12, keterangan: 'Pengadaan kabel instalasi Eterna', createdBy: 'Noval Rabbani' },
  { id: 'bm-3', noTransaksi: 'BM-20261203-001', tanggal: '2026-12-03', barangId: 'brg-3', supplierId: 'sup-2', jumlah: 20, keterangan: 'Stok bor listrik proyek akhir tahun', createdBy: 'Rina Marlina' },
  { id: 'bm-4', noTransaksi: 'BM-20261203-002', tanggal: '2026-12-03', barangId: 'brg-4', supplierId: 'sup-2', jumlah: 5, keterangan: 'Pengiriman mesin gerinda batch 1', createdBy: 'Rina Marlina' },
  { id: 'bm-5', noTransaksi: 'BM-20261205-001', tanggal: '2026-12-05', barangId: 'brg-5', supplierId: 'sup-3', jumlah: 40, keterangan: 'Kiriman cat tembok Dulux putih', createdBy: 'Noval Rabbani' },
  { id: 'bm-6', noTransaksi: 'BM-20261205-002', tanggal: '2026-12-05', barangId: 'brg-6', supplierId: 'sup-3', jumlah: 25, keterangan: 'Tambahan stok kuas cat 3 inch', createdBy: 'Budi Santoso' },
  { id: 'bm-7', noTransaksi: 'BM-20261207-001', tanggal: '2026-12-07', barangId: 'brg-7', supplierId: 'sup-4', jumlah: 80, keterangan: 'Restok pipa PVC Rucika 3/4', createdBy: 'Rina Marlina' },
  { id: 'bm-8', noTransaksi: 'BM-20261208-001', tanggal: '2026-12-08', barangId: 'brg-8', supplierId: 'sup-4', jumlah: 45, keterangan: 'Stok kran kuningan Onda', createdBy: 'Noval Rabbani' },
  { id: 'bm-9', noTransaksi: 'BM-20261209-001', tanggal: '2026-12-09', barangId: 'brg-9', supplierId: 'sup-2', jumlah: 15, keterangan: 'Stok gembok keamanan gudang & retail', createdBy: 'Budi Santoso' },
  { id: 'bm-10', noTransaksi: 'BM-20261210-001', tanggal: '2026-12-10', barangId: 'brg-10', supplierId: 'sup-1', jumlah: 90, keterangan: 'Stok lakban packing Nachi', createdBy: 'Rina Marlina' },
];

export const INITIAL_BARANG_KELUAR = [
  { id: 'bk-1', noTransaksi: 'BK-20261202-001', tanggal: '2026-12-02', barangId: 'brg-1', jumlah: 15, tujuan: 'Penjualan Retail Toko', keterangan: 'Pembelian paket lampu pelanggan ruko', createdBy: 'Rina Marlina' },
  { id: 'bk-2', noTransaksi: 'BK-20261204-001', tanggal: '2026-12-04', barangId: 'brg-2', jumlah: 4, tujuan: 'Kontraktor PT Bina Karya', keterangan: 'Proyek instalasi listrik perumahan', createdBy: 'Noval Rabbani' },
  { id: 'bk-3', noTransaksi: 'BK-20261204-002', tanggal: '2026-12-04', barangId: 'brg-3', jumlah: 6, tujuan: 'Bengkel Maju Jaya', keterangan: 'Pengadaan perkakas bengkel', createdBy: 'Rina Marlina' },
  { id: 'bk-4', noTransaksi: 'BK-20261205-001', tanggal: '2026-12-05', barangId: 'brg-4', jumlah: 5, tujuan: 'CV Konstruksi Prima', keterangan: 'Pembelian seluruh unit gerinda 4 inch', createdBy: 'Noval Rabbani' },
  { id: 'bk-5', noTransaksi: 'BK-20261206-001', tanggal: '2026-12-06', barangId: 'brg-5', jumlah: 12, tujuan: 'Penjualan Retail Toko', keterangan: 'Renovasi rumah pelanggan', createdBy: 'Budi Santoso' },
  { id: 'bk-6', noTransaksi: 'BK-20261207-001', tanggal: '2026-12-07', barangId: 'brg-6', jumlah: 16, tujuan: 'Mandor Pak Hendra', keterangan: 'Kebutuhan pengecatan gedung', createdBy: 'Rina Marlina' },
  { id: 'bk-7', noTransaksi: 'BK-20261208-001', tanggal: '2026-12-08', barangId: 'brg-7', jumlah: 25, tujuan: 'Proyek Perumahan Griya Asri', keterangan: 'Pengiriman pipa air tahap 1', createdBy: 'Noval Rabbani' },
  { id: 'bk-8', noTransaksi: 'BK-20261209-001', tanggal: '2026-12-09', barangId: 'brg-8', jumlah: 15, tujuan: 'Penjualan Retail Toko', keterangan: 'Penjualan harian kran air', createdBy: 'Budi Santoso' },
  { id: 'bk-9', noTransaksi: 'BK-20261210-001', tanggal: '2026-12-10', barangId: 'brg-9', jumlah: 11, tujuan: 'Koperasi Karyawan Sejahtera', keterangan: 'Pengadaan gembok loker & gudang', createdBy: 'Rina Marlina' },
  { id: 'bk-10', noTransaksi: 'BK-20261211-001', tanggal: '2026-12-11', barangId: 'brg-10', jumlah: 28, tujuan: 'Pelanggan Marketplace & Grosir', keterangan: 'Order grosir lakban bening', createdBy: 'Rina Marlina' },
];

// Dibangun sinkron dari transaksi masuk & keluar di atas sehingga saldo berjalan 100% konsisten
export const INITIAL_KARTU_STOK = [
  { id: 'ks-1', tanggal: '2026-12-01', noTransaksi: 'BM-20261201-001', barangId: 'brg-1', jenisTransaksi: 'Masuk', jumlahMasuk: 60, jumlahKeluar: 0, sisaStok: 60, keterangan: 'Restok lampu LED bulanan (PT Sinar Mandiri Nusantara)', createdBy: 'Noval Rabbani' },
  { id: 'ks-2', tanggal: '2026-12-02', noTransaksi: 'BK-20261202-001', barangId: 'brg-1', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 15, sisaStok: 45, keterangan: 'Penjualan Retail Toko — Pembelian paket lampu pelanggan ruko', createdBy: 'Rina Marlina' },
  { id: 'ks-3', tanggal: '2026-12-02', noTransaksi: 'BM-20261202-001', barangId: 'brg-2', jenisTransaksi: 'Masuk', jumlahMasuk: 12, jumlahKeluar: 0, sisaStok: 12, keterangan: 'Pengadaan kabel instalasi Eterna (PT Sinar Mandiri Nusantara)', createdBy: 'Noval Rabbani' },
  { id: 'ks-4', tanggal: '2026-12-03', noTransaksi: 'BM-20261203-001', barangId: 'brg-3', jenisTransaksi: 'Masuk', jumlahMasuk: 20, jumlahKeluar: 0, sisaStok: 20, keterangan: 'Stok bor listrik proyek akhir tahun (CV Jaya Teknik Abadi)', createdBy: 'Rina Marlina' },
  { id: 'ks-5', tanggal: '2026-12-03', noTransaksi: 'BM-20261203-002', barangId: 'brg-4', jenisTransaksi: 'Masuk', jumlahMasuk: 5, jumlahKeluar: 0, sisaStok: 5, keterangan: 'Pengiriman mesin gerinda batch 1 (CV Jaya Teknik Abadi)', createdBy: 'Rina Marlina' },
  { id: 'ks-6', tanggal: '2026-12-04', noTransaksi: 'BK-20261204-001', barangId: 'brg-2', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 4, sisaStok: 8, keterangan: 'Kontraktor PT Bina Karya — Proyek instalasi listrik perumahan', createdBy: 'Noval Rabbani' },
  { id: 'ks-7', tanggal: '2026-12-04', noTransaksi: 'BK-20261204-002', barangId: 'brg-3', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 6, sisaStok: 14, keterangan: 'Bengkel Maju Jaya — Pengadaan perkakas bengkel', createdBy: 'Rina Marlina' },
  { id: 'ks-8', tanggal: '2026-12-05', noTransaksi: 'BM-20261205-001', barangId: 'brg-5', jenisTransaksi: 'Masuk', jumlahMasuk: 40, jumlahKeluar: 0, sisaStok: 40, keterangan: 'Kiriman cat tembok Dulux putih (PT Warna Prima Sejahtera)', createdBy: 'Noval Rabbani' },
  { id: 'ks-9', tanggal: '2026-12-05', noTransaksi: 'BM-20261205-002', barangId: 'brg-6', jenisTransaksi: 'Masuk', jumlahMasuk: 25, jumlahKeluar: 0, sisaStok: 25, keterangan: 'Tambahan stok kuas cat 3 inch (PT Warna Prima Sejahtera)', createdBy: 'Budi Santoso' },
  { id: 'ks-10', tanggal: '2026-12-05', noTransaksi: 'BK-20261205-001', barangId: 'brg-4', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 5, sisaStok: 0, keterangan: 'CV Konstruksi Prima — Pembelian seluruh unit gerinda 4 inch', createdBy: 'Noval Rabbani' },
  { id: 'ks-11', tanggal: '2026-12-06', noTransaksi: 'BK-20261206-001', barangId: 'brg-5', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 12, sisaStok: 28, keterangan: 'Penjualan Retail Toko — Renovasi rumah pelanggan', createdBy: 'Budi Santoso' },
  { id: 'ks-12', tanggal: '2026-12-07', noTransaksi: 'BM-20261207-001', barangId: 'brg-7', jenisTransaksi: 'Masuk', jumlahMasuk: 80, jumlahKeluar: 0, sisaStok: 80, keterangan: 'Restok pipa PVC Rucika 3/4 (UD Karya Logam Sentosa)', createdBy: 'Rina Marlina' },
  { id: 'ks-13', tanggal: '2026-12-07', noTransaksi: 'BK-20261207-001', barangId: 'brg-6', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 16, sisaStok: 9, keterangan: 'Mandor Pak Hendra — Kebutuhan pengecatan gedung', createdBy: 'Rina Marlina' },
  { id: 'ks-14', tanggal: '2026-12-08', noTransaksi: 'BM-20261208-001', barangId: 'brg-8', jenisTransaksi: 'Masuk', jumlahMasuk: 45, jumlahKeluar: 0, sisaStok: 45, keterangan: 'Stok kran kuningan Onda (UD Karya Logam Sentosa)', createdBy: 'Noval Rabbani' },
  { id: 'ks-15', tanggal: '2026-12-08', noTransaksi: 'BK-20261208-001', barangId: 'brg-7', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 25, sisaStok: 55, keterangan: 'Proyek Perumahan Griya Asri — Pengiriman pipa air tahap 1', createdBy: 'Noval Rabbani' },
  { id: 'ks-16', tanggal: '2026-12-09', noTransaksi: 'BM-20261209-001', barangId: 'brg-9', jenisTransaksi: 'Masuk', jumlahMasuk: 15, jumlahKeluar: 0, sisaStok: 15, keterangan: 'Stok gembok keamanan gudang & retail (CV Jaya Teknik Abadi)', createdBy: 'Budi Santoso' },
  { id: 'ks-17', tanggal: '2026-12-09', noTransaksi: 'BK-20261209-001', barangId: 'brg-8', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 15, sisaStok: 30, keterangan: 'Penjualan Retail Toko — Penjualan harian kran air', createdBy: 'Budi Santoso' },
  { id: 'ks-18', tanggal: '2026-12-10', noTransaksi: 'BM-20261210-001', barangId: 'brg-10', jenisTransaksi: 'Masuk', jumlahMasuk: 90, jumlahKeluar: 0, sisaStok: 90, keterangan: 'Stok lakban packing Nachi (PT Sinar Mandiri Nusantara)', createdBy: 'Rina Marlina' },
  { id: 'ks-19', tanggal: '2026-12-10', noTransaksi: 'BK-20261210-001', barangId: 'brg-9', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 11, sisaStok: 4, keterangan: 'Koperasi Karyawan Sejahtera — Pengadaan gembok loker & gudang', createdBy: 'Rina Marlina' },
  { id: 'ks-20', tanggal: '2026-12-11', noTransaksi: 'BK-20261211-001', barangId: 'brg-10', jenisTransaksi: 'Keluar', jumlahMasuk: 0, jumlahKeluar: 28, sisaStok: 62, keterangan: 'Pelanggan Marketplace & Grosir — Order grosir lakban bening', createdBy: 'Rina Marlina' },
];

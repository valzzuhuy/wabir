import pool from '../config/db.js';
import { hashPassword } from '../../src/utils/authUtils.js';

/**
 * Mengisi data awal ke db_toko_wabir jika tabel users masih kosong.
 */
export async function ensureDatabaseSeeded() {
  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM users');
  if (count > 0) return;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Users (3 Aktor: Admin, Petugas, Pimpinan)
    await conn.query(
      `INSERT INTO users (nama_lengkap, username, email, password_hash, role, status) VALUES
      (?, ?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?, ?)`,
      [
        'Noval Rabbani', 'admin', 'admin@wabir.com', hashPassword('admin123'), 'Admin', 'Aktif',
        'Rina Marlina', 'petugas', 'petugas@wabir.com', hashPassword('petugas123'), 'Petugas', 'Aktif',
        'Hendra Wijaya', 'pimpinan', 'pimpinan@wabir.com', hashPassword('pimpinan123'), 'Pimpinan', 'Aktif',
        'Budi Santoso', 'budi_gudang', 'budi@wabir.com', hashPassword('budi123'), 'Petugas', 'Aktif',
      ]
    );

    // 2. Kategori
    await conn.query(
      `INSERT INTO kategori (kode_kategori, nama_kategori, deskripsi) VALUES
      ('KAT-ELK', 'Elektronik & Listrik', 'Lampu LED, kabel, stop kontak, MCB, dan perangkat listrik.'),
      ('KAT-PRK', 'Perkakas & Teknik', 'Bor listrik, gerinda, kunci pas, tang, dan palu.'),
      ('KAT-CAT', 'Cat & Pelapis', 'Cat tembok, cat besi/kayu, thinner, kuas, dan roll.'),
      ('KAT-PIP', 'Pipa & Sanitasi', 'Pipa PVC, kran air, lem pipa, dan fitting sambungan.'),
      ('KAT-ATK', 'Perlengkapan Toko & Umum', 'Lakban, baterai, gembok, dan kebutuhan umum rumah tangga.')`
    );

    // 3. Supplier
    await conn.query(
      `INSERT INTO supplier (kode_supplier, nama_supplier, telepon, alamat) VALUES
      ('SUP-001', 'PT Sinar Mandiri Nusantara', '021-5540-8812', 'Jl. Industri Raya No. 45, Tangerang'),
      ('SUP-002', 'CV Jaya Teknik Abadi', '022-7312-9045', 'Jl. Soekarno Hatta No. 118, Bandung'),
      ('SUP-003', 'PT Warna Prima Sejahtera', '031-8477-3210', 'Kawasan Rungkut Industri Blok C-12, Surabaya'),
      ('SUP-004', 'UD Karya Logam Sentosa', '024-6719-5501', 'Jl. Majapahit No. 210, Semarang')`
    );

    // 4. Barang
    await conn.query(
      `INSERT INTO barang (kode_barang, nama_barang, kategori_id, satuan, harga_beli, harga_jual, stok, stok_minimum, lokasi_rak, deskripsi) VALUES
      ('WBR-001', 'Lampu LED Philips 12W Putih', 1, 'Pcs', 32000, 42000, 45, 15, 'Rak A-01', 'Lampu LED hemat energi 12 Watt cahaya putih dingin 6500K.'),
      ('WBR-002', 'Kabel NYM Eterna 2x1.5mm (50m)', 1, 'Roll', 385000, 435000, 8, 10, 'Rak A-03', 'Kabel instalasi listrik tembaga murni panjang 50 meter.'),
      ('WBR-003', 'Bor Listrik Bosch GSB 550', 2, 'Unit', 620000, 725000, 14, 5, 'Rak B-01', 'Mesin bor beton dan besi 550W dengan fitur reversible.'),
      ('WBR-004', 'Gerinda Tangan Makita 4 Inch', 2, 'Unit', 540000, 630000, 0, 4, 'Rak B-02', 'Mesin gerinda tangan 4 inch daya 540W.'),
      ('WBR-005', 'Cat Tembok Dulux Catylac 5Kg Putih', 3, 'Pail', 145000, 175000, 28, 10, 'Rak C-01', 'Cat tembok interior kemasan 5 Kg warna Brilliant White.'),
      ('WBR-006', 'Kuas Cat Eterna 3 Inch', 3, 'Pcs', 12000, 18000, 9, 12, 'Rak C-04', 'Kuas cat gagang kayu bulu halus ukuran 3 inch.'),
      ('WBR-007', 'Pipa PVC Rucika AW 3/4 Inch (4m)', 4, 'Batang', 34000, 44000, 55, 20, 'Rak D-01', 'Pipa PVC tebal tipe AW ukuran 3/4 inch panjang 4 meter.'),
      ('WBR-008', 'Kran Air Kuningan Onda 1/2 Inch', 4, 'Pcs', 48000, 65000, 30, 10, 'Rak D-03', 'Kran taman bahan kuningan anti karat drat 1/2 inch.'),
      ('WBR-009', 'Gembok Leher Panjang 50mm Sherlock', 5, 'Pcs', 55000, 72000, 4, 6, 'Rak E-02', 'Gembok baja anti potong ukuran 50mm.'),
      ('WBR-010', 'Lakban Bening Nachi 48mm x 90 Yard', 5, 'Roll', 11500, 16000, 62, 20, 'Rak E-05', 'Lakban bening perekat kuat untuk pengemasan.')`
    );

    // 5. Barang Masuk
    await conn.query(
      `INSERT INTO barang_masuk (no_transaksi, tanggal, barang_id, supplier_id, jumlah, keterangan, user_id) VALUES
      ('BM-20261201-001', '2026-12-01', 1, 1, 60, 'Restok lampu LED bulanan', 1),
      ('BM-20261202-001', '2026-12-02', 2, 1, 12, 'Pengadaan kabel instalasi Eterna', 1),
      ('BM-20261203-001', '2026-12-03', 3, 2, 20, 'Stok bor listrik proyek akhir tahun', 2),
      ('BM-20261203-002', '2026-12-03', 4, 2, 5, 'Pengiriman mesin gerinda batch 1', 2),
      ('BM-20261205-001', '2026-12-05', 5, 3, 40, 'Kiriman cat tembok Dulux putih', 1),
      ('BM-20261205-002', '2026-12-05', 6, 3, 25, 'Tambahan stok kuas cat 3 inch', 4),
      ('BM-20261207-001', '2026-12-07', 7, 4, 80, 'Restok pipa PVC Rucika 3/4', 2),
      ('BM-20261208-001', '2026-12-08', 8, 4, 45, 'Stok kran kuningan Onda', 1),
      ('BM-20261209-001', '2026-12-09', 9, 2, 15, 'Stok gembok keamanan gudang & retail', 4),
      ('BM-20261210-001', '2026-12-10', 10, 1, 90, 'Stok lakban packing Nachi', 2)`
    );

    // 6. Barang Keluar
    await conn.query(
      `INSERT INTO barang_keluar (no_transaksi, tanggal, barang_id, jumlah, tujuan, keterangan, user_id) VALUES
      ('BK-20261202-001', '2026-12-02', 1, 15, 'Penjualan Retail Toko', 'Pembelian paket lampu pelanggan ruko', 2),
      ('BK-20261204-001', '2026-12-04', 2, 4, 'Kontraktor PT Bina Karya', 'Proyek instalasi listrik perumahan', 1),
      ('BK-20261204-002', '2026-12-04', 3, 6, 'Bengkel Maju Jaya', 'Pengadaan perkakas bengkel', 2),
      ('BK-20261205-001', '2026-12-05', 4, 5, 'CV Konstruksi Prima', 'Pembelian seluruh unit gerinda 4 inch', 1),
      ('BK-20261206-001', '2026-12-06', 5, 12, 'Penjualan Retail Toko', 'Renovasi rumah pelanggan', 4),
      ('BK-20261207-001', '2026-12-07', 6, 16, 'Mandor Pak Hendra', 'Kebutuhan pengecatan gedung', 2),
      ('BK-20261208-001', '2026-12-08', 7, 25, 'Proyek Perumahan Griya Asri', 'Pengiriman pipa air tahap 1', 1),
      ('BK-20261209-001', '2026-12-09', 8, 15, 'Penjualan Retail Toko', 'Penjualan harian kran air', 4),
      ('BK-20261210-001', '2026-12-10', 9, 11, 'Koperasi Karyawan Sejahtera', 'Pengadaan gembok loker & gudang', 2),
      ('BK-20261211-001', '2026-12-11', 10, 28, 'Pelanggan Marketplace & Grosir', 'Order grosir lakban bening', 2)`
    );

    // 7. Kartu Stok
    await conn.query(
      `INSERT INTO kartu_stok (tanggal, no_transaksi, barang_id, jenis_transaksi, jumlah_masuk, jumlah_keluar, sisa_stok, keterangan, user_id) VALUES
      ('2026-12-01', 'BM-20261201-001', 1, 'Masuk', 60, 0, 60, 'Restok lampu LED bulanan (PT Sinar Mandiri Nusantara)', 1),
      ('2026-12-02', 'BK-20261202-001', 1, 'Keluar', 0, 15, 45, 'Penjualan Retail Toko — Pembelian paket lampu pelanggan ruko', 2),
      ('2026-12-02', 'BM-20261202-001', 2, 'Masuk', 12, 0, 12, 'Pengadaan kabel instalasi Eterna (PT Sinar Mandiri Nusantara)', 1),
      ('2026-12-03', 'BM-20261203-001', 3, 'Masuk', 20, 0, 20, 'Stok bor listrik proyek akhir tahun (CV Jaya Teknik Abadi)', 2),
      ('2026-12-03', 'BM-20261203-002', 4, 'Masuk', 5, 0, 5, 'Pengiriman mesin gerinda batch 1 (CV Jaya Teknik Abadi)', 2),
      ('2026-12-04', 'BK-20261204-001', 2, 'Keluar', 0, 4, 8, 'Kontraktor PT Bina Karya — Proyek instalasi listrik perumahan', 1),
      ('2026-12-04', 'BK-20261204-002', 3, 'Keluar', 0, 6, 14, 'Bengkel Maju Jaya — Pengadaan perkakas bengkel', 2),
      ('2026-12-05', 'BM-20261205-001', 5, 'Masuk', 40, 0, 40, 'Kiriman cat tembok Dulux putih (PT Warna Prima Sejahtera)', 1),
      ('2026-12-05', 'BM-20261205-002', 6, 'Masuk', 25, 0, 25, 'Tambahan stok kuas cat 3 inch (PT Warna Prima Sejahtera)', 4),
      ('2026-12-05', 'BK-20261205-001', 4, 'Keluar', 0, 5, 0, 'CV Konstruksi Prima — Pembelian seluruh unit gerinda 4 inch', 1),
      ('2026-12-06', 'BK-20261206-001', 5, 'Keluar', 0, 12, 28, 'Penjualan Retail Toko — Renovasi rumah pelanggan', 4),
      ('2026-12-07', 'BM-20261207-001', 7, 'Masuk', 80, 0, 80, 'Restok pipa PVC Rucika 3/4 (UD Karya Logam Sentosa)', 2),
      ('2026-12-07', 'BK-20261207-001', 6, 'Keluar', 0, 16, 9, 'Mandor Pak Hendra — Kebutuhan pengecatan gedung', 2),
      ('2026-12-08', 'BM-20261208-001', 8, 'Masuk', 45, 0, 45, 'Stok kran kuningan Onda (UD Karya Logam Sentosa)', 1),
      ('2026-12-08', 'BK-20261208-001', 7, 'Keluar', 0, 25, 55, 'Proyek Perumahan Griya Asri — Pengiriman pipa air tahap 1', 1),
      ('2026-12-09', 'BM-20261209-001', 9, 'Masuk', 15, 0, 15, 'Stok gembok keamanan gudang & retail (CV Jaya Teknik Abadi)', 4),
      ('2026-12-09', 'BK-20261209-001', 8, 'Keluar', 0, 15, 30, 'Penjualan Retail Toko — Penjualan harian kran air', 4),
      ('2026-12-10', 'BM-20261210-001', 10, 'Masuk', 90, 0, 90, 'Stok lakban packing Nachi (PT Sinar Mandiri Nusantara)', 2),
      ('2026-12-10', 'BK-20261210-001', 9, 'Keluar', 0, 11, 4, 'Koperasi Karyawan Sejahtera — Pengadaan gembok loker & gudang', 2),
      ('2026-12-11', 'BK-20261211-001', 10, 'Keluar', 0, 28, 62, 'Pelanggan Marketplace & Grosir — Order grosir lakban bening', 2)`
    );

    await conn.commit();
    console.log('[WABIR DB] Seed data awal berhasil dimasukkan ke db_toko_wabir.');
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

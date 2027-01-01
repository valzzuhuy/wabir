# Arsitektur Sistem & Dokumentasi RAD — Toko WABIR

**Judul Sistem:** Sistem Informasi Pencatatan Barang Masuk dan Barang Keluar Berbasis Web dengan Metode RAD pada Toko WABIR

## 1. Metode Pengembangan: Rapid Application Development (RAD)
1. **Requirements Planning**: Identifikasi 8 modul inti (Dashboard, Manajemen Data Master, Barang Masuk, Barang Keluar, Monitoring Stok, Kartu Stok, Laporan, Manajemen Pengguna) serta aturan bisnis integritas stok & hak akses (Admin & Petugas).
2. **User Design**: Desain *Modern Futuristic SaaS Dashboard* bertema Blue & Black (`#0B0F19`, `#111827`, `#172033`, `#2563EB`, `#1E40AF`, `#06B6D4`), navigasi sidebar terstruktur, topbar informatif, serta komponen UI yang konsisten dan responsif.
3. **Construction**: Implementasi modular React + Vite + Tailwind CSS + Recharts + Lucide React pada frontend dengan state terpusat (`InventoryContext`) dan penyimpanan lokal persisten, disertai lapisan backend Express.js + MySQL pada folder `server/`.
4. **Cutover**: Pengujian seluruh alur CRUD, validasi stok anti-negatif, mutasi kartu stok otomatis, export PDF/Excel/Print, RBAC Admin vs Petugas, dan verifikasi build produksi.

## 2. Struktur Folder Aplikasi
```text
stok-barang-wabir/
├── docs/
│   └── ARSITEKTUR_DAN_RAD.md       # Dokumentasi arsitektur, alur sistem, & RAD
├── server/                         # Backend Node.js + Express.js + MySQL
│   ├── config/db.js                # Koneksi pool MySQL (mysql2/promise)
│   ├── database/schema.sql         # DDL & seed data awal MySQL
│   ├── middleware/auth.js          # Verifikasi role Admin & Petugas
│   ├── routes/inventoryRoutes.js   # Endpoint REST API siap integrasi
│   └── index.js                    # Entry point Express server
├── src/                            # Frontend React.js + Vite + Tailwind CSS
│   ├── components/
│   │   ├── layout/                 # MainLayout, Sidebar, Topbar
│   │   └── ui/                     # Modal, DataTable, StatCard, Badge, ConfirmDialog, Toast
│   ├── context/
│   │   ├── AuthContext.jsx         # Autentikasi, sesi login, & RBAC
│   │   └── InventoryContext.jsx    # State terintegrasi, aturan bisnis stok & kartu stok
│   ├── data/
│   │   └── seedData.js             # Dummy data realistis Toko WABIR
│   ├── pages/
│   │   ├── LoginPage.jsx           # Halaman Login
│   │   ├── DashboardPage.jsx       # Modul 1: Dashboard
│   │   ├── master/                 # Modul 2: Barang, Kategori, Supplier
│   │   ├── transactions/           # Modul 3 & 4: Barang Masuk & Barang Keluar
│   │   ├── monitoring/             # Modul 5 & 6: Monitoring Stok & Kartu Stok
│   │   ├── reports/                # Modul 7: Laporan (Preview, Print, PDF, Excel)
│   │   └── users/                  # Modul 8: Manajemen Pengguna
│   ├── utils/
│   │   ├── formatters.js           # Format angka, mata uang IDR, tanggal, generator kode
│   │   └── exportUtils.js          # Export PDF (jsPDF) & Excel (SheetJS/xlsx)
│   ├── App.jsx                     # Konfigurasi React Router & proteksi route berbasis role
│   ├── index.css                   # Tema Tailwind, custom scrollbar, & style cetak (@media print)
│   └── main.jsx
└── package.json
```

## 3. Alur Sistem & Aturan Bisnis
- **Autentikasi & RBAC**: Pengguna login via username & password; sesi aktif menentukan menu dan aksi yang diizinkan (`Admin` akses penuh, `Petugas` dibatasi dari manajemen pengguna, hapus data master sensitif, serta edit/hapus transaksi sesuai kebijakan).
- **Integritas Stok & Kartu Stok**:
  - Setiap `Barang` memiliki `kode_barang` unik dan `stok_minimum`.
  - Setiap transaksi Barang Masuk menghasilkan nomor otomatis (`BM-YYYYMMDD-XXX`), menambah stok barang, dan otomatis mencatat baris `MASUK` beserta `saldo_akhir` ke `kartu_stok`.
  - Setiap transaksi Barang Keluar menghasilkan nomor otomatis (`BK-YYYYMMDD-XXX`), memvalidasi `jumlah <= stok_tersedia` (menolak stok negatif), mengurangi stok barang, dan otomatis mencatat baris `KELUAR` beserta `saldo_akhir` ke `kartu_stok`.
  - Barang yang sudah memiliki riwayat transaksi tidak dapat dihapus (proteksi integritas historis).

import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const PAGE_META = {
  '/dashboard': {
    title: 'Dashboard Persediaan',
    subtitle: 'Ringkasan stok, arus transaksi masuk/keluar, dan kondisi gudang Toko WABIR',
  },
  '/master/barang': {
    title: 'Manajemen Data Barang',
    subtitle: 'Kelola katalog barang, kode unik, satuan, harga, dan stok minimum',
  },
  '/master/kategori': {
    title: 'Manajemen Data Kategori',
    subtitle: 'Pengelompokan kategori barang Toko WABIR',
  },
  '/master/supplier': {
    title: 'Manajemen Data Supplier',
    subtitle: 'Daftar pemasok resmi untuk pengadaan barang masuk',
  },
  '/barang-masuk': {
    title: 'Transaksi Barang Masuk',
    subtitle: 'Pencatatan penerimaan barang dari supplier yang menambah stok otomatis',
  },
  '/barang-keluar': {
    title: 'Transaksi Barang Keluar',
    subtitle: 'Pencatatan pengeluaran barang dengan validasi stok anti-negatif',
  },
  '/monitoring-stok': {
    title: 'Monitoring Stok Real-Time',
    subtitle: 'Pantau status stok Aman, Menipis, Habis dan atur batas minimum',
  },
  '/kartu-stok': {
    title: 'Kartu Stok Barang',
    subtitle: 'Riwayat mutasi masuk/keluar dan perhitungan saldo berjalan per barang',
  },
  '/laporan': {
    title: 'Laporan Persediaan & Transaksi',
    subtitle: 'Pratinjau laporan, cetak, export PDF, dan export Excel',
  },
  '/pengguna': {
    title: 'Manajemen Pengguna',
    subtitle: 'Kelola akun pengguna, role Admin/Petugas, dan status akses sistem',
  },
};

export default function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || {
    title: 'Toko WABIR',
    subtitle: 'Sistem Informasi Pencatatan Barang Masuk dan Barang Keluar',
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white flex">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          pageTitle={meta.title}
          pageSubtitle={meta.subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main key={location.pathname} className="flex-1 p-4 sm:p-6 lg:p-7 page-transition">
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

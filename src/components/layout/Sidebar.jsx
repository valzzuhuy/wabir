import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  Package,
  Tags,
  Truck,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  ClipboardList,
  FileBarChart2,
  Users,
  LogOut,
  ChevronDown,
  Boxes,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ConfirmDialog from '../ui/ConfirmDialog';

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { isAdmin, isPimpinan, logout } = useAuth();
  const location = useLocation();
  const isMasterActive = location.pathname.startsWith('/master');
  const [masterOpen, setMasterOpen] = useState(true);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  useEffect(() => {
    if (isMasterActive) setMasterOpen(true);
  }, [isMasterActive]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-[#2563EB] text-white shadow-lg shadow-[#2563EB]/25'
        : 'text-[#9CA3AF] hover:text-white hover:bg-white/5'
    }`;

  const subLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 pl-10 pr-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'text-[#06B6D4] bg-[#2563EB]/15 border border-[#2563EB]/30'
        : 'text-[#9CA3AF] hover:text-white hover:bg-white/5'
    }`;

  const handleNavClick = () => {
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Backdrop mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 w-72 shrink-0 bg-[#111827] border-r border-white/10 flex flex-col transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 shrink-0 px-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] flex items-center justify-center shadow-lg shadow-[#2563EB]/30">
              <Boxes className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-none">
                TOKO WABIR
              </h1>
              <p className="text-[11px] font-medium text-[#06B6D4] mt-1">
                Inventory RAD System
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/10"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]/60">
            Menu Utama
          </p>

          <NavLink to="/dashboard" className={linkClass} onClick={handleNavClick}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </NavLink>

          {/* Manajemen Data Master (Admin & Petugas) */}
          {!isPimpinan && (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMasterOpen((v) => !v)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isMasterActive
                    ? 'text-white bg-white/5'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Database className="w-4 h-4 shrink-0" />
                  <span>Manajemen Data Master</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    masterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {masterOpen && (
                <div className="space-y-1">
                  <NavLink to="/master/barang" className={subLinkClass} onClick={handleNavClick}>
                    <Package className="w-4 h-4 shrink-0" />
                    <span>Data Barang</span>
                  </NavLink>
                  <NavLink to="/master/kategori" className={subLinkClass} onClick={handleNavClick}>
                    <Tags className="w-4 h-4 shrink-0" />
                    <span>Data Kategori</span>
                  </NavLink>
                  <NavLink to="/master/supplier" className={subLinkClass} onClick={handleNavClick}>
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>Data Supplier</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]/60">
            {isPimpinan ? 'Pemantauan Stok' : 'Transaksi & Stok'}
          </p>

          {!isPimpinan && (
            <>
              <NavLink to="/barang-masuk" className={linkClass} onClick={handleNavClick}>
                <ArrowDownToLine className="w-4 h-4 shrink-0" />
                <span>Barang Masuk</span>
              </NavLink>

              <NavLink to="/barang-keluar" className={linkClass} onClick={handleNavClick}>
                <ArrowUpFromLine className="w-4 h-4 shrink-0" />
                <span>Barang Keluar</span>
              </NavLink>
            </>
          )}

          <NavLink to="/monitoring-stok" className={linkClass} onClick={handleNavClick}>
            <Activity className="w-4 h-4 shrink-0" />
            <span>Monitoring Stok</span>
          </NavLink>

          <NavLink to="/kartu-stok" className={linkClass} onClick={handleNavClick}>
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>Kartu Stok</span>
          </NavLink>

          <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]/60">
            Analisis &amp; Sistem
          </p>

          <NavLink to="/laporan" className={linkClass} onClick={handleNavClick}>
            <FileBarChart2 className="w-4 h-4 shrink-0" />
            <span>Laporan</span>
          </NavLink>

          {isAdmin && (
            <NavLink to="/pengguna" className={linkClass} onClick={handleNavClick}>
              <Users className="w-4 h-4 shrink-0" />
              <span>Manajemen Pengguna</span>
            </NavLink>
          )}
        </nav>

        {/* Menu Keluar Akun Footer */}
        <div className="p-3.5 shrink-0 border-t border-white/10">
          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      <ConfirmDialog
        isOpen={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        onConfirm={logout}
        title="Konfirmasi Keluar Akun"
        message="Apakah Anda yakin ingin keluar dari akun Toko WABIR dan kembali ke halaman login?"
        confirmText="Ya, Keluar Akun"
        danger
      />
    </>
  );
}

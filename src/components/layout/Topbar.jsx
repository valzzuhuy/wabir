import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Menu,
  AlertTriangle,
  PackageX,
  ShieldCheck,
  User,
  ChevronDown,
  LogOut,
  Users,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import { getFormattedTodayLong, getStockStatus } from '../../utils/formatters';
import Badge from '../ui/Badge';
import ConfirmDialog from '../ui/ConfirmDialog';

export default function Topbar({ pageTitle, pageSubtitle, onOpenMobileMenu }) {
  const { currentUser, isAdmin, logout } = useAuth();
  const { barang } = useInventory();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  const alerts = useMemo(() => {
    return barang
      .map((item) => ({
        ...item,
        status: getStockStatus(item.stok, item.stokMinimum),
      }))
      .filter((item) => item.status === 'Habis' || item.status === 'Menipis')
      .sort((a, b) => a.stok - b.stok);
  }, [barang]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="no-print h-16 shrink-0 bg-[#111827]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-[#9CA3AF] hover:text-white"
          aria-label="Buka navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-white truncate">{pageTitle}</h2>
          {pageSubtitle && (
            <p className="hidden sm:block text-xs text-[#9CA3AF] truncate">{pageSubtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
        {/* Tanggal */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B0F19]/80 border border-white/10 text-xs text-[#9CA3AF]">
          <Calendar className="w-3.5 h-3.5 text-[#06B6D4]" />
          <span>{getFormattedTodayLong()}</span>
        </div>

        {/* Notifikasi Stok */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2 rounded-xl bg-[#0B0F19]/80 border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#2563EB]/50 transition-colors"
            aria-label="Notifikasi stok"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                {alerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#172033] border border-white/10 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-[#111827]/70">
                <span className="text-xs font-semibold uppercase tracking-wider text-white">
                  Peringatan Persediaan ({alerts.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/monitoring-stok');
                  }}
                  className="text-xs font-medium text-[#06B6D4] hover:underline"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                {alerts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#9CA3AF]">
                    Seluruh stok barang dalam kondisi aman.
                  </div>
                ) : (
                  alerts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/monitoring-stok');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors flex items-start gap-3"
                    >
                      {item.status === 'Habis' ? (
                        <PackageX className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-white truncate">
                          {item.namaBarang}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                          Sisa stok: <strong className="text-white">{item.stok}</strong> {item.satuan}{' '}
                          (Min: {item.stokMinimum})
                        </p>
                      </div>
                      <Badge variant={item.status === 'Habis' ? 'red' : 'yellow'}>
                        {item.status}
                      </Badge>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profil Pengguna & Menu Keluar Akun */}
        <div className="relative pl-2 sm:pl-3 border-l border-white/10" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Menu profil pengguna"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB]/30 to-[#06B6D4]/20 border border-[#2563EB]/40 flex items-center justify-center text-[#60A5FA]">
              {currentUser?.role === 'Admin' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">
                {currentUser?.namaLengkap}
              </p>
              <p className="text-[11px] text-[#06B6D4] font-medium mt-0.5">
                {currentUser?.role}
              </p>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#9CA3AF] transition-transform duration-150 ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#172033] border border-white/10 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50">
              <div className="px-4 py-3.5 border-b border-white/10 bg-[#111827]/70">
                <p className="text-xs font-bold text-white truncate">
                  {currentUser?.namaLengkap}
                </p>
                <p className="text-[11px] font-mono text-[#9CA3AF] mt-0.5">
                  @{currentUser?.username}
                </p>
                <div className="mt-2">
                  <Badge variant={currentUser?.role === 'Admin' ? 'blue' : 'cyan'}>
                    Role: {currentUser?.role}
                  </Badge>
                </div>
              </div>

              <div className="p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/dashboard');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#9CA3AF] hover:text-white hover:bg-white/5 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#60A5FA]" />
                  <span>Dashboard</span>
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/pengguna');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#9CA3AF] hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <Users className="w-4 h-4 text-[#06B6D4]" />
                    <span>Manajemen Pengguna</span>
                  </button>
                )}

                <div className="my-1 border-t border-white/10" />

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setConfirmLogoutOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar Akun</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        onConfirm={logout}
        title="Konfirmasi Keluar Akun"
        message="Apakah Anda yakin ingin keluar dari akun Toko WABIR dan kembali ke halaman login?"
        confirmText="Ya, Keluar Akun"
        danger
      />
    </header>
  );
}

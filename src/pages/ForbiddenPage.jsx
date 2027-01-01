import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#172033] border border-rose-500/30 rounded-3xl p-8 text-center shadow-2xl shadow-black/50">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-rose-500/15 text-rose-400 border border-rose-500/30">
          Error 403 — Akses Ditolak
        </span>
        <h2 className="mt-4 text-xl font-bold text-white">
          Anda Tidak Memiliki Hak Akses
        </h2>
        <p className="mt-2 text-sm text-[#9CA3AF] leading-relaxed">
          Halaman ini tidak tersedia untuk role{' '}
          <strong className="text-[#06B6D4]">{currentUser?.role || 'Anda'}</strong>. Silakan
          kembali ke dashboard atau hubungi Admin Toko WABIR jika memerlukan izin tambahan.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard', { replace: true })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition-colors cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Ke Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}

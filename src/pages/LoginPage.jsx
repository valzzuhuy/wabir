import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  Eye,
  EyeOff,
  Lock,
  User,
  AlertCircle,
  ArrowRight,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';

export default function LoginPage() {
  const { login, verifyResetAccount, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // State Lupa Password
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetUsername, setResetUsername] = useState('');
  const [resetNama, setResetNama] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [resetError, setResetError] = useState('');
  const [verifiedInfo, setVerifiedInfo] = useState(null);

  const openForgotModal = () => {
    setResetStep(1);
    setResetUsername(username || '');
    setResetNama('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPass(false);
    setResetError('');
    setVerifiedInfo(null);
    setForgotOpen(true);
  };

  const handleVerifyAccount = async (e) => {
    e.preventDefault();
    setResetError('');
    const res = await verifyResetAccount(resetUsername, resetNama);
    if (!res.ok) {
      setResetError(res.message);
      return;
    }
    setVerifiedInfo(res.user);
    setResetStep(2);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!newPassword || newPassword.length < 5) {
      setResetError('Password baru minimal 5 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Konfirmasi password tidak cocok dengan password baru.');
      return;
    }
    const res = await resetPassword(resetUsername, resetNama, newPassword);
    if (!res.ok) {
      setResetError(res.message);
      return;
    }
    setForgotOpen(false);
    setUsername(verifiedInfo?.username || resetUsername.trim());
    setPassword('');
    setError('');
    setSuccessMsg(res.message);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const nextErrors = {};

    if (!username.trim()) nextErrors.username = 'Username atau Email wajib diisi.';
    if (!password) nextErrors.password = 'Password wajib diisi.';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    const res = await login(username, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background futuristic glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#2563EB]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#06B6D4]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div className="bg-[#172033] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/60">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] flex items-center justify-center shadow-lg shadow-[#2563EB]/30 mb-4">
              <Boxes className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">TOKO WABIR</h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
              Sistem Informasi Pencatatan Barang Masuk &amp; Barang Keluar
            </p>
          </div>

          {error && (
            <div className="mt-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Username atau Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="username"
                  type="text"
                  autoComplete="off"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: '' }));
                  }}
                  placeholder="Masukkan username atau email Anda"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B0F19] border text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:ring-1 transition-colors ${
                    fieldErrors.username
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                      : 'border-white/10 focus:border-[#2563EB] focus:ring-[#2563EB]'
                  }`}
                />
              </div>
              {fieldErrors.username && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.username}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold text-[#9CA3AF]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-xs font-semibold text-[#06B6D4] hover:text-[#22D3EE] hover:underline transition-colors cursor-pointer"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Masukkan password Anda"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#0B0F19] border text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:ring-1 transition-colors ${
                    fieldErrors.password
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                      : 'border-white/10 focus:border-[#2563EB] focus:ring-[#2563EB]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-white transition-colors"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/30 transition-all cursor-pointer"
            >
              <span>Masuk ke Sistem</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Modal Lupa Password */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Pemulihan Password Akun"
        subtitle={
          resetStep === 1
            ? 'Langkah 1 dari 2: Verifikasi identitas akun Toko WABIR'
            : `Langkah 2 dari 2: Buat password baru untuk @${verifiedInfo?.username}`
        }
        maxWidth="max-w-md"
      >
        {resetError && (
          <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{resetError}</span>
          </div>
        )}

        {resetStep === 1 ? (
          <form onSubmit={handleVerifyAccount} className="space-y-4">
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Masukkan <strong className="text-white">Username</strong> dan{' '}
              <strong className="text-white">Nama Lengkap</strong> yang terdaftar pada akun Anda
              untuk memverifikasi kepemilikan akun.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Username Terdaftar *
              </label>
              <input
                type="text"
                value={resetUsername}
                onChange={(e) => setResetUsername(e.target.value)}
                placeholder="Contoh: admin atau petugas"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Nama Lengkap Sesuai Akun *
              </label>
              <input
                type="text"
                value={resetNama}
                onChange={(e) => setResetNama(e.target.value)}
                placeholder="Contoh: Noval Rabbani atau Rina Marlina"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 border border-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Verifikasi Akun</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#06B6D4]/30 text-xs">
              <p className="text-[#9CA3AF]">Akun Terverifikasi:</p>
              <p className="font-semibold text-white mt-0.5">
                {verifiedInfo?.namaLengkap} (@{verifiedInfo?.username}) — {verifiedInfo?.role}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Password Baru *
              </label>
              <div className="relative">
                <input
                  type={showNewPass ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 5 karakter"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-white"
                  aria-label="Toggle lihat password baru"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                Konfirmasi Password Baru *
              </label>
              <input
                type={showNewPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setResetStep(1);
                  setResetError('');
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 border border-white/10"
              >
                Kembali
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-[#1E40AF] text-white cursor-pointer"
              >
                Simpan Password Baru
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

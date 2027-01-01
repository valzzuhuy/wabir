import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Konfirmasi Hapus',
  message,
  confirmText = 'Ya, Hapus',
  danger = true,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-4">
        <div
          className={`shrink-0 p-3 rounded-xl border ${
            danger
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
              : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
          }`}
        >
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="text-sm text-[#9CA3AF] leading-relaxed">{message}</div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-sm font-medium text-[#9CA3AF] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors ${
            danger
              ? 'bg-rose-600 hover:bg-rose-500'
              : 'bg-[#2563EB] hover:bg-[#1E40AF]'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}

import React from 'react';

const VARIANTS = {
  blue: 'bg-[#2563EB]/15 text-[#60A5FA] border-[#2563EB]/30',
  cyan: 'bg-[#06B6D4]/15 text-[#22D3EE] border-[#06B6D4]/30',
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  yellow: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  red: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  gray: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export default function Badge({ children, variant = 'blue', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        VARIANTS[variant] || VARIANTS.blue
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            variant === 'green'
              ? 'bg-emerald-400'
              : variant === 'yellow'
              ? 'bg-amber-400'
              : variant === 'red'
              ? 'bg-rose-400'
              : variant === 'cyan'
              ? 'bg-[#06B6D4]'
              : 'bg-[#2563EB]'
          }`}
        />
      )}
      {children}
    </span>
  );
}

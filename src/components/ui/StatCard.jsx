import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  onClick,
}) {
  const accentStyles = {
    blue: 'bg-[#2563EB]/15 text-[#60A5FA] border-[#2563EB]/30',
    cyan: 'bg-[#06B6D4]/15 text-[#22D3EE] border-[#06B6D4]/30',
    green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    rose: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    indigo: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  };

  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-[#172033] border border-white/10 rounded-2xl p-5 shadow-lg shadow-black/25 transition-all duration-200 hover:border-[#2563EB]/50 hover:-translate-y-0.5 hover:shadow-[#2563EB]/10 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight truncate">
            {value}
          </p>
          {subtitle && <p className="mt-1.5 text-xs text-[#9CA3AF] truncate">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`shrink-0 p-3 rounded-xl border ${
              accentStyles[accent] || accentStyles.blue
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Component>
  );
}

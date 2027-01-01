import React, { useState, useMemo, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export default function DataTable({
  columns,
  data,
  searchPlaceholder = 'Cari data...',
  searchKeys = [],
  filters = null,
  pageSizeOptions = [8, 15, 25],
  emptyMessage = 'Belum ada data yang sesuai.',
  showSearch = true,
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || searchKeys.length === 0) return data;
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = typeof key === 'function' ? key(row) : row[key];
        return String(val ?? '').toLowerCase().includes(q);
      })
    );
  }, [data, query, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [query, data.length, pageSize]);

  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  return (
    <div className="bg-[#172033] border border-white/10 rounded-2xl shadow-lg shadow-black/25 overflow-hidden">
      {(showSearch || filters) && (
        <div className="p-4 sm:px-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-[#111827]/40">
          {showSearch ? (
            <div className="relative w-full lg:max-w-xs">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white placeholder-[#9CA3AF]/70 focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-colors"
              />
            </div>
          ) : (
            <div />
          )}
          {filters && <div className="flex flex-wrap items-center gap-2.5">{filters}</div>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#111827]/70">
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-[#9CA3AF]">
                    <Inbox className="w-9 h-9 text-[#9CA3AF]/50" />
                    <p className="text-sm">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((row, rowIdx) => (
                <tr
                  key={row.id || rowIdx}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  {columns.map((col, colIdx) => (
                    <td
                      key={col.key || colIdx}
                      className={`px-4 py-3.5 text-sm text-white/90 ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${col.cellClassName || ''}`}
                    >
                      {col.render
                        ? col.render(row, (safePage - 1) * pageSize + rowIdx)
                        : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-white/10 bg-[#111827]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#9CA3AF]">
        <div className="flex items-center gap-3">
          <span>
            Menampilkan{' '}
            <strong className="text-white">
              {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
            </strong>
            –
            <strong className="text-white">
              {Math.min(safePage * pageSize, filteredData.length)}
            </strong>{' '}
            dari <strong className="text-white">{filteredData.length}</strong> data
          </span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="bg-[#0B0F19] border border-white/10 rounded-lg px-2 py-1 text-white focus:outline-none focus:border-[#2563EB]"
            aria-label="Jumlah baris per halaman"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt} / hal
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-lg border border-white/10 bg-[#0B0F19] text-white disabled:opacity-40 hover:border-[#2563EB] transition-colors"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2.5 text-white font-medium">
            Hal {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1.5 rounded-lg border border-white/10 bg-[#0B0F19] text-white disabled:opacity-40 hover:border-[#2563EB] transition-colors"
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

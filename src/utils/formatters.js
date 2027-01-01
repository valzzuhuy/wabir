/**
 * Format angka ke format ribuan Indonesia (contoh: 12500 -> 12.500)
 */
export function formatNumber(val) {
  return new Intl.NumberFormat('id-ID').format(Number(val || 0));
}

/**
 * Format angka ke mata uang Rupiah (IDR)
 */
export function formatCurrency(val) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(val || 0));
}

/**
 * Format tanggal ISO (YYYY-MM-DD) ke format lokal Indonesia (contoh: 11 Des 2026)
 */
export function formatDate(isoDate) {
  if (!isoDate) return '-';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Dapatkan tanggal hari ini dalam format YYYY-MM-DD (waktu lokal)
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Dapatkan tanggal lengkap hari ini untuk topbar
 */
export function getFormattedTodayLong() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

/**
 * Hitung status stok berdasarkan jumlah stok & batas minimum
 * - Habis: stok === 0
 * - Menipis: 0 < stok <= stokMinimum
 * - Aman: stok > stokMinimum
 */
export function getStockStatus(stok, stokMinimum) {
  if (Number(stok) <= 0) return 'Habis';
  if (Number(stok) <= Number(stokMinimum)) return 'Menipis';
  return 'Aman';
}

/**
 * Generator nomor transaksi otomatis: PREFIX-YYYYMMDD-XXX
 */
export function generateTransactionNumber(prefix, existingList, tanggalISO) {
  const dateCompact = (tanggalISO || getTodayISO()).replace(/-/g, '');
  const pattern = `${prefix}-${dateCompact}-`;
  const matching = existingList.filter((item) => item.noTransaksi?.startsWith(pattern));
  let maxSeq = 0;
  for (const row of matching) {
    const parts = row.noTransaksi.split('-');
    const seq = parseInt(parts[2], 10);
    if (!Number.isNaN(seq) && seq > maxSeq) {
      maxSeq = seq;
    }
  }
  return `${pattern}${String(maxSeq + 1).padStart(3, '0')}`;
}

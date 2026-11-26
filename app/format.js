// format.js — pemformatan Rupiah dan tanggal berbahasa Indonesia.

/** Format angka menjadi "Rp 1.250.000". */
export function rupiah(amount) {
  const value = Math.round(Number(amount) || 0);
  return "Rp " + value.toLocaleString("id-ID");
}

/** Format angka dengan tanda, mis. "+Rp 850.000" atau "−Rp 32.000". */
export function rupiahSigned(amount) {
  const value = Math.round(Number(amount) || 0);
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return sign + rupiah(Math.abs(value));
}

/** Format pecahan 0..1 menjadi "72%". */
export function percent(ratio) {
  return Math.round((Number(ratio) || 0) * 100) + "%";
}

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "2026-11-05" -> "5 Nov 2026". */
export function shortDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return d + " " + MONTH_SHORT[m - 1] + " " + y;
}

/** "2026-11" -> "November 2026". */
export function monthLabel(yearMonth) {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m) return yearMonth;
  return MONTH_NAMES[m - 1] + " " + y;
}

/** "2026-11" -> "Nov 2026" (label pendek untuk sumbu grafik). */
export function monthShortLabel(yearMonth) {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m) return yearMonth;
  return MONTH_SHORT[m - 1] + " " + String(y).slice(2);
}

/** Geser "2026-11" sebanyak n bulan; mengembalikan "yyyy-mm". */
export function shiftMonth(yearMonth, n) {
  const [y, m] = yearMonth.split("-").map(Number);
  const date = new Date(y, m - 1 + n, 1);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return date.getFullYear() + "-" + mm;
}

/** Hari ini dalam zona waktu lokal sebagai "yyyy-mm-dd". */
export function todayIso() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + mm + "-" + dd;
}

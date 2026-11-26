// store.js — data contoh keluarga Santoso dan penyimpanan lokal (localStorage).
// Semua angka adalah data contoh realistis untuk bulan November 2026.

export const STORAGE_KEY = "dompetkeluarga.v1";

export const EXPENSE_CATEGORIES = [
  "Belanja Harian",
  "Makanan",
  "Transportasi",
  "Rumah & Utilitas",
  "Pendidikan",
  "Kesehatan",
  "Hiburan",
  "Cicilan",
  "Tabungan",
  "Lainnya",
];

export const INCOME_CATEGORIES = ["Gaji", "Usaha Sampingan", "Lainnya"];

/** Warna tetap tiap kategori, dipakai grafik dan titik daftar. */
export const CATEGORY_COLORS = {
  "Belanja Harian": "#1d5c43",
  "Makanan": "#d98a1f",
  "Transportasi": "#2f5d8a",
  "Rumah & Utilitas": "#7a5c9e",
  "Pendidikan": "#3f8f7b",
  "Kesehatan": "#b3382e",
  "Hiburan": "#c25e8c",
  "Cicilan": "#6b7c5e",
  "Tabungan": "#b98a2f",
  "Lainnya": "#8a8a7a",
  "Gaji": "#1d5c43",
  "Usaha Sampingan": "#3f8f7b",
};

let nextId = 1000;
function tx(id, date, kind, category, note, amount) {
  return { id, date, kind, category, note, amount };
}

function seedTransactions() {
  return [
    tx("t01", "2026-11-01", "in", "Gaji", "Gaji bulanan — PT Cahaya Batam", 12500000),
    tx("t02", "2026-11-02", "out", "Belanja Harian", "Belanja mingguan di pasar", 425000),
    tx("t03", "2026-11-02", "out", "Transportasi", "Bensin motor", 50000),
    tx("t04", "2026-11-03", "out", "Makanan", "Makan siang warteg", 32000),
    tx("t05", "2026-11-04", "out", "Rumah & Utilitas", "Token listrik PLN", 485000),
    tx("t06", "2026-11-05", "out", "Pendidikan", "SPP anak — November", 750000),
    tx("t07", "2026-11-06", "out", "Belanja Harian", "Indomaret: susu, roti, sabun", 186500),
    tx("t08", "2026-11-07", "out", "Makanan", "Bakso dan es teh sekeluarga", 96000),
    tx("t09", "2026-11-08", "out", "Cicilan", "Cicilan motor — angsuran ke-14", 1250000),
    tx("t10", "2026-11-08", "in", "Usaha Sampingan", "Jualan online — pesanan minggu ini", 850000),
    tx("t11", "2026-11-09", "out", "Kesehatan", "Iuran BPJS Kesehatan", 210000),
    tx("t12", "2026-11-10", "out", "Rumah & Utilitas", "Tagihan air PDAM", 120000),
    tx("t13", "2026-11-11", "out", "Transportasi", "Ojek online ke kantor", 28000),
    tx("t14", "2026-11-12", "out", "Belanja Harian", "Sayur dan lauk harian", 132000),
    tx("t15", "2026-11-13", "out", "Hiburan", "Nonton bioskop sekeluarga", 180000),
    tx("t16", "2026-11-14", "out", "Kesehatan", "Obat flu anak", 87000),
    tx("t17", "2026-11-15", "out", "Belanja Harian", "Beras 10 kg dan minyak goreng", 168000),
    tx("t18", "2026-11-15", "out", "Rumah & Utilitas", "Internet rumah — November", 350000),
    tx("t19", "2026-11-16", "out", "Transportasi", "Parkir dan tol", 45000),
    tx("t20", "2026-11-17", "out", "Pendidikan", "Les bahasa Inggris anak", 300000),
    tx("t21", "2026-11-18", "out", "Makanan", "Ayam geprek makan malam", 58000),
    tx("t22", "2026-11-19", "out", "Rumah & Utilitas", "Air galon isi ulang 2x", 44000),
    tx("t23", "2026-11-20", "out", "Tabungan", "Setor dana darurat", 1000000),
    tx("t24", "2026-11-21", "out", "Makanan", "Kopi dan camilan sore", 41000),
    tx("t25", "2026-11-22", "out", "Transportasi", "Servis motor berkala", 175000),
    tx("t26", "2026-11-23", "out", "Belanja Harian", "Belanja bulanan: deterjen, tisu", 243000),
    tx("t27", "2026-11-24", "out", "Rumah & Utilitas", "Pulsa dan paket data", 100000),
    tx("t28", "2026-11-25", "out", "Makanan", "Sate ayam makan malam", 72000),
    tx("t29", "2026-11-26", "out", "Pendidikan", "Buku dan alat tulis anak", 96500),
  ];
}

function seedState() {
  return {
    version: 1,
    household: {
      name: "Keluarga Santoso",
      members: 4,
      city: "Batam",
      monthlyIncome: 12500000,
      month: "2026-11",
    },
    transactions: seedTransactions(),
    budgets: {
      "Belanja Harian": 1800000,
      "Makanan": 900000,
      "Transportasi": 650000,
      "Rumah & Utilitas": 1100000,
      "Pendidikan": 1300000,
      "Kesehatan": 400000,
      "Hiburan": 500000,
      "Cicilan": 1250000,
      "Tabungan": 1500000,
      "Lainnya": 300000,
    },
    bills: [
      { id: "b01", name: "Listrik PLN", amount: 485000, dueDay: 5, category: "Rumah & Utilitas", paid: true },
      { id: "b02", name: "SPP Sekolah Anak", amount: 750000, dueDay: 5, category: "Pendidikan", paid: true },
      { id: "b03", name: "Cicilan Motor", amount: 1250000, dueDay: 8, category: "Cicilan", paid: true },
      { id: "b04", name: "BPJS Kesehatan", amount: 210000, dueDay: 9, category: "Kesehatan", paid: true },
      { id: "b05", name: "Air PDAM", amount: 120000, dueDay: 10, category: "Rumah & Utilitas", paid: true },
      { id: "b06", name: "Internet Rumah", amount: 350000, dueDay: 15, category: "Rumah & Utilitas", paid: true },
      { id: "b07", name: "Les Bahasa Inggris", amount: 300000, dueDay: 17, category: "Pendidikan", paid: true },
      { id: "b08", name: "Langganan Streaming", amount: 54000, dueDay: 20, category: "Hiburan", paid: false },
      { id: "b09", name: "Iuran RT", amount: 50000, dueDay: 25, category: "Lainnya", paid: false },
    ],
    goals: [
      { id: "g01", name: "Dana Darurat", target: 10000000, saved: 6500000, note: "Target 6x pengeluaran bulanan" },
      { id: "g02", name: "Liburan Keluarga", target: 5000000, saved: 1850000, note: "Rencana libur sekolah Desember" },
      { id: "g03", name: "DP Motor Baru", target: 8000000, saved: 2400000, note: "Ganti motor lama tahun depan" },
    ],
    // Ringkasan bulan-bulan sebelumnya, untuk grafik tren.
    history: [
      { month: "2026-06", income: 12500000, expense: 8420000 },
      { month: "2026-07", income: 12500000, expense: 9185000 },
      { month: "2026-08", income: 13350000, expense: 9740000 },
      { month: "2026-09", income: 12500000, expense: 8610000 },
      { month: "2026-10", income: 12900000, expense: 9025000 },
    ],
  };
}

/** Muat state dari localStorage; bila belum ada, buat dari data contoh. */
export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (err) {
    // localStorage rusak atau tidak tersedia: pakai data contoh di memori.
  }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Penyimpanan penuh atau diblokir: perubahan tetap berlaku di sesi ini.
  }
}

/** Kembalikan data contoh awal dan simpan. */
export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

/** Id unik untuk baris baru. */
export function newId(prefix) {
  nextId += 1;
  return prefix + "-" + Date.now().toString(36) + "-" + nextId;
}

// ---- Agregat bulan berjalan ----

/** Semua transaksi pada bulan "yyyy-mm". */
export function transactionsInMonth(state, yearMonth) {
  return state.transactions.filter((t) => t.date.slice(0, 7) === yearMonth);
}

export function monthTotals(state, yearMonth) {
  let income = 0;
  let expense = 0;
  for (const t of transactionsInMonth(state, yearMonth)) {
    if (t.kind === "in") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, remaining: income - expense };
}

/** Total keluar per kategori pada bulan berjalan. */
export function expenseByCategory(state, yearMonth) {
  const totals = {};
  for (const c of EXPENSE_CATEGORIES) totals[c] = 0;
  for (const t of transactionsInMonth(state, yearMonth)) {
    if (t.kind !== "out") continue;
    if (!(t.category in totals)) totals[t.category] = 0;
    totals[t.category] += t.amount;
  }
  return totals;
}

/** Status tiap anggaran: terpakai, sisa, rasio, dan label. */
export function budgetStatus(state, yearMonth) {
  const spent = expenseByCategory(state, yearMonth);
  return EXPENSE_CATEGORIES.map((category) => {
    const budget = state.budgets[category] || 0;
    const used = spent[category] || 0;
    const ratio = budget > 0 ? used / budget : 0;
    const status = ratio > 1 ? "over" : ratio >= 0.85 ? "near" : "ok";
    return { category, budget, used, remaining: budget - used, ratio, status };
  });
}

/** Ringkasan tagihan bulan ini. */
export function billSummary(state) {
  let total = 0;
  let paid = 0;
  let unpaidCount = 0;
  for (const b of state.bills) {
    total += b.amount;
    if (b.paid) paid += b.amount;
    else unpaidCount += 1;
  }
  return { total, paid, unpaid: total - paid, unpaidCount };
}

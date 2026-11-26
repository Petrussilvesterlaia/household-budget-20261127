// view-dashboard.js — halaman Ringkasan: angka bulan berjalan, grafik, tujuan tabungan.

import { rupiah, percent, monthLabel, monthShortLabel, shortDate } from "./format.js";
import { monthTotals, expenseByCategory, budgetStatus, billSummary, CATEGORY_COLORS, EXPENSE_CATEGORIES } from "./store.js";
import { drawDonut, drawTrendBars } from "./charts.js";

function statusChip(status) {
  if (status === "over") return '<span class="chip over">Lewat anggaran</span>';
  if (status === "near") return '<span class="chip near">Hampir habis</span>';
  return '<span class="chip ok">Aman</span>';
}

export function renderDashboard(root, state) {
  const month = state.household.month;
  const totals = monthTotals(state, month);
  const byCategory = expenseByCategory(state, month);
  const budgets = budgetStatus(state, month);
  const bills = billSummary(state);
  const savedThisMonth = byCategory["Tabungan"] || 0;
  const spentRatio = totals.income > 0 ? totals.expense / totals.income : 0;

  const overBudget = budgets.filter((b) => b.status === "over");
  const nearBudget = budgets.filter((b) => b.status === "near");

  const recent = [...state.transactions]
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 5);

  const slices = EXPENSE_CATEGORIES
    .map((c) => ({ label: c, value: byCategory[c] || 0, color: CATEGORY_COLORS[c] || "#8a8a7a" }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  const trendPoints = [...state.history, { month, income: totals.income, expense: totals.expense }]
    .slice(-6)
    .map((p) => ({ label: monthShortLabel(p.month), income: p.income, expense: p.expense }));

  let notice = "";
  if (overBudget.length > 0) {
    notice =
      '<div class="notice warn" role="alert"><h3>Perhatian: ' +
      overBudget.length +
      " kategori melewati anggaran</h3><p>" +
      overBudget.map((b) => b.category + " (" + rupiah(b.used) + " dari " + rupiah(b.budget) + ")").join(", ") +
      ". Cek halaman <a href=\"#/anggaran\">Anggaran</a> untuk menyesuaikan atau menahan belanja sampai gajian berikutnya.</p></div>";
  } else if (nearBudget.length > 0) {
    notice =
      '<div class="notice warn" role="alert"><h3>Hampir habis: ' +
      nearBudget.map((b) => b.category).join(", ") +
      "</h3><p>Anggaran kategori ini sudah terpakai lebih dari 85%. Sisa bulan masih " +
      remainingDays(month) +
      " hari — tahan belanja yang bisa ditunda.</p></div>";
  } else {
    notice =
      '<div class="notice good"><h3>Semua anggaran masih dalam batas</h3><p>Belanja bulan ini ' +
      percent(spentRatio) +
      " dari pemasukan. Teruskan — sisa " +
      rupiah(totals.remaining) +
      " bisa dialihkan ke tabungan.</p></div>";
  }

  root.innerHTML =
    '<div class="page-head"><h1>Ringkasan ' +
    monthLabel(month) +
    "</h1>" +
    '<p class="lede">Keluarga ' +
    escapeHtml(state.household.name.replace(/^Keluarga /, "")) +
    " · " +
    state.household.members +
    " anggota · " +
    escapeHtml(state.household.city) +
    ". Semua angka dihitung dari transaksi yang tercatat bulan ini.</p></div>" +
    notice +
    '<div class="grid grid-4">' +
    statCard("Pemasukan", rupiah(totals.income), "Gaji + usaha sampingan", "good") +
    statCard("Pengeluaran", rupiah(totals.expense), percent(spentRatio) + " dari pemasukan", "") +
    statCard("Sisa uang", rupiah(totals.remaining), totals.remaining >= 0 ? "Bisa ditabung atau disisihkan" : "Pengeluaran melebihi pemasukan!", totals.remaining >= 0 ? "good" : "warn") +
    statCard("Ditabung bulan ini", rupiah(savedThisMonth), "Dana darurat + tujuan lain", "good") +
    "</div>" +
    '<div class="grid grid-main section">' +
    '<section class="card" aria-labelledby="donut-title"><h2 id="donut-title">Ke mana uang pergi?</h2>' +
    '<div class="chart-wrap"><canvas id="donut" role="img" aria-label="Grafik donat pengeluaran per kategori"></canvas></div>' +
    '<ul class="legend">' +
    slices
      .map(
        (s) =>
          '<li><span class="swatch" style="background:' +
          s.color +
          '"></span>' +
          escapeHtml(s.label) +
          '<span class="legend-amount">' +
          rupiah(s.value) +
          "</span></li>"
      )
      .join("") +
    "</ul></section>" +
    '<section class="card" aria-labelledby="budget-title"><h2 id="budget-title">Anggaran bulan ini</h2>' +
    '<p class="hint">Kategori dengan pemakaian terbesar.</p>' +
    budgets
      .slice()
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, 4)
      .map(
        (b) =>
          '<div class="budget-row"><div class="budget-top"><strong>' +
          escapeHtml(b.category) +
          "</strong><span>" +
          statusChip(b.status) +
          '</span></div><div class="progress ' +
          (b.status === "over" ? "over" : b.status === "near" ? "near" : "") +
          '" style="margin-top:8px"><span style="width:' +
          Math.min(100, Math.round(b.ratio * 100)) +
          '%"></span></div><div class="budget-meta"><span>' +
          rupiah(b.used) +
          " dari " +
          rupiah(b.budget) +
          "</span><span>" +
          percent(b.ratio) +
          " terpakai</span></div></div>"
      )
      .join("") +
    '<p class="mt"><a class="btn btn-secondary" href="#/anggaran">Lihat semua anggaran</a></p></section>' +
    "</div>" +
    '<div class="grid grid-main section">' +
    '<section class="card" aria-labelledby="trend-title"><h2 id="trend-title">Tren 6 bulan terakhir</h2>' +
    '<p class="hint">Pemasukan hijau, pengeluaran kuning. Bulan berjalan dihitung sampai hari ini.</p>' +
    '<div class="chart-wrap"><canvas id="trend" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan terakhir"></canvas></div></section>' +
    '<section class="card" aria-labelledby="goals-title"><h2 id="goals-title">Tujuan tabungan</h2>' +
    state.goals
      .map((g) => {
        const ratio = g.target > 0 ? g.saved / g.target : 0;
        return (
          '<div class="goal-row"><div class="budget-top"><strong>' +
          escapeHtml(g.name) +
          "</strong><span>" +
          percent(ratio) +
          '</span></div><div class="progress" style="margin-top:8px"><span style="width:' +
          Math.min(100, Math.round(ratio * 100)) +
          '%"></span></div><div class="budget-meta"><span>' +
          rupiah(g.saved) +
          " dari " +
          rupiah(g.target) +
          "</span><span>" +
          escapeHtml(g.note) +
          "</span></div></div>"
        );
      })
      .join("") +
    '<p class="mt muted">Tagihan rutin: ' +
    bills.unpaidCount +
    " belum dibayar (" +
    rupiah(bills.unpaid) +
    ") dari total " +
    rupiah(bills.total) +
    '. <a href="#/tagihan">Lihat tagihan</a></p></section>' +
    "</div>" +
    '<section class="card section" aria-labelledby="recent-title"><h2 id="recent-title">Transaksi terakhir</h2>' +
    (recent.length === 0
      ? '<p class="empty">Belum ada transaksi bulan ini.</p>'
      : '<ul class="tx-list">' +
        recent.map(txRow).join("") +
        "</ul>") +
    '<p class="mt"><a class="btn btn-secondary" href="#/transaksi">Semua transaksi</a> <a class="btn" href="#/transaksi">+ Tambah transaksi</a></p></section>';

  drawDonut(root.querySelector("#donut"), slices, rupiah(totals.expense));
  drawTrendBars(root.querySelector("#trend"), trendPoints);
}

function statCard(label, value, sub, tone) {
  return (
    '<div class="card tight stat ' +
    tone +
    '"><span class="label">' +
    label +
    '</span><span class="value">' +
    value +
    '</span><span class="sub">' +
    sub +
    "</span></div>"
  );
}

function txRow(t) {
  const color = CATEGORY_COLORS[t.category] || "#8a8a7a";
  const signed = t.kind === "in" ? "+" + rupiah(t.amount) : "−" + rupiah(t.amount);
  return (
    '<li class="tx-item"><span class="tx-dot" style="background:' +
    color +
    '"></span><div class="tx-main"><div class="tx-note">' +
    escapeHtml(t.note) +
    '</div><div class="tx-meta">' +
    shortDate(t.date) +
    " · " +
    escapeHtml(t.category) +
    '</div></div><span class="tx-amount ' +
    t.kind +
    '">' +
    signed +
    "</span></li>"
  );
}

/** Sisa hari sampai akhir bulan "yyyy-mm". */
function remainingDays(yearMonth) {
  const [y, m] = yearMonth.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const today = new Date();
  if (today.getFullYear() !== y || today.getMonth() + 1 !== m) return lastDay;
  return Math.max(0, lastDay - today.getDate());
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

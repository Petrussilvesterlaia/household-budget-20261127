// view-budgets.js — halaman Anggaran: batas tiap kategori, progres, dan ubah anggaran.

import { rupiah, percent, monthLabel } from "./format.js";
import { saveState, budgetStatus, CATEGORY_COLORS } from "./store.js";
import { escapeHtml } from "./view-dashboard.js";

let editingCategory = null;

export function renderBudgets(root, state) {
  const month = state.household.month;
  const statuses = budgetStatus(state, month);
  const totalBudget = statuses.reduce((s, b) => s + b.budget, 0);
  const totalUsed = statuses.reduce((s, b) => s + b.used, 0);
  const totalRatio = totalBudget > 0 ? totalUsed / totalBudget : 0;
  const over = statuses.filter((b) => b.status === "over");
  const near = statuses.filter((b) => b.status === "near");

  root.innerHTML =
    '<div class="page-head"><h1>Anggaran ' +
    monthLabel(month) +
    "</h1>" +
    '<p class="lede">Tentukan batas belanja tiap kategori di awal bulan, lalu pantau pemakaiannya. Anggaran yang lewat batas berwarna merah — bukan untuk menghukum, tapi supaya keluarga tahu ke mana uang pergi.</p></div>' +
    '<div class="grid grid-3">' +
    statMini("Total anggaran", rupiah(totalBudget), "Untuk 10 kategori belanja") +
    statMini("Sudah terpakai", rupiah(totalUsed), percent(totalRatio) + " dari total anggaran") +
    statMini("Sisa anggaran", rupiah(totalBudget - totalUsed), over.length + " kategori lewat batas · " + near.length + " hampir habis") +
    "</div>" +
    '<div class="grid grid-main section">' +
    '<section class="card" aria-labelledby="bars-title"><h2 id="bars-title">Progres tiap kategori</h2>' +
    statuses
      .map((b) => budgetRow(b, editingCategory === b.category))
      .join("") +
    "</section>" +
    '<section class="card" aria-labelledby="tips-title"><h2 id="tips-title">Cara memakai halaman ini</h2>' +
    "<ol>" +
    "<li><strong>Tetapkan di awal bulan.</strong> Jumlahkan semua anggaran — idealnya tidak melebihi pemasukan keluarga (" +
    rupiah(state.household.monthlyIncome) +
    ").</li>" +
    "<li><strong>Perhatikan warna.</strong> Hijau berarti aman, kuning berarti sudah di atas 85%, merah berarti sudah lewat batas.</li>" +
    "<li><strong>Ubah bila perlu.</strong> Tekan “Ubah” pada kategori, isi anggaran baru, lalu simpan. Perubahan langsung tercermin di Ringkasan.</li>" +
    "<li><strong>Sisakan untuk tabungan.</strong> Anggaran “Tabungan” adalah janji kepada diri sendiri — perlakukan seperti tagihan yang wajib dibayar.</li>" +
    "</ol>" +
    '<p class="muted">Contoh keluarga Santoso: total anggaran ' +
    rupiah(totalBudget) +
    " dari pemasukan " +
    rupiah(state.household.monthlyIncome) +
    ", sehingga " +
    rupiah(state.household.monthlyIncome - totalBudget) +
    " tersisa sebagai ruang gerak.</p>" +
    '<p><a class="btn btn-secondary" href="#/transaksi">Catat pengeluaran baru</a></p></section>' +
    "</div>";

  root.querySelectorAll("[data-edit-budget]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingCategory = btn.getAttribute("data-edit-budget");
      renderBudgets(root, state);
      const input = root.querySelector("#budget-input");
      if (input) input.focus();
    });
  });

  root.querySelectorAll("[data-cancel-budget]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingCategory = null;
      renderBudgets(root, state);
    });
  });

  root.querySelectorAll("[data-save-budget]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-save-budget");
      const input = root.querySelector("#budget-input");
      const value = Math.round(Number(input.value));
      const errorEl = root.querySelector("#budget-error");
      if (!Number.isFinite(value) || value < 0) {
        errorEl.textContent = "Isi anggaran dengan angka Rp 0 atau lebih.";
        return;
      }
      state.budgets[category] = value;
      saveState(state);
      editingCategory = null;
      renderBudgets(root, state);
    });
  });
}

function statMini(label, value, sub) {
  return (
    '<div class="card tight stat"><span class="label">' +
    label +
    '</span><span class="value">' +
    value +
    '</span><span class="sub">' +
    sub +
    "</span></div>"
  );
}

function budgetRow(b, editing) {
  const color = CATEGORY_COLORS[b.category] || "#8a8a7a";
  const chip =
    b.status === "over"
      ? '<span class="chip over">Lewat ' + rupiah(b.used - b.budget) + "</span>"
      : b.status === "near"
        ? '<span class="chip near">Hampir habis</span>'
        : '<span class="chip ok">Aman</span>';
  let editor = "";
  if (editing) {
    editor =
      '<div class="form-row mt" style="grid-template-columns: 1fr auto auto; align-items: end;">' +
      '<div class="field" style="margin-bottom:0"><label for="budget-input">Anggaran baru (Rp)</label>' +
      '<input id="budget-input" type="number" min="0" step="1000" value="' +
      b.budget +
      '"></div>' +
      '<button type="button" data-save-budget="' +
      escapeHtml(b.category) +
      '">Simpan</button>' +
      '<button type="button" class="btn-secondary" data-cancel-budget>Batal</button></div>' +
      '<p class="form-note" id="budget-error" role="alert"></p>';
  }
  return (
    '<div class="budget-row"><div class="budget-top"><strong><span class="tx-dot" style="display:inline-block; margin: 0 8px 0 0; vertical-align: middle; background:' +
    color +
    '"></span>' +
    escapeHtml(b.category) +
    "</strong>" +
    chip +
    '</div><div class="progress ' +
    (b.status === "over" ? "over" : b.status === "near" ? "near" : "") +
    '" style="margin-top:8px"><span style="width:' +
    Math.min(100, Math.round(b.ratio * 100)) +
    '%"></span></div><div class="budget-meta"><span>' +
    rupiah(b.used) +
    " dari " +
    rupiah(b.budget) +
    "</span><span>" +
    (b.remaining >= 0 ? "Sisa " + rupiah(b.remaining) : "Lebih " + rupiah(-b.remaining)) +
    " · " +
    percent(b.ratio) +
    '</span></div><div class="mt"><button type="button" class="btn-small btn-secondary" data-edit-budget="' +
    escapeHtml(b.category) +
    '">Ubah anggaran</button></div>' +
    editor +
    "</div>"
  );
}

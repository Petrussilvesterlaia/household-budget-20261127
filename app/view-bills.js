// view-bills.js — halaman Tagihan: tagihan rutin bulanan, jatuh tempo, dan status lunas.

import { rupiah, monthLabel } from "./format.js";
import { saveState, newId, billSummary, EXPENSE_CATEGORIES } from "./store.js";
import { escapeHtml } from "./view-dashboard.js";

export function renderBills(root, state) {
  const month = state.household.month;
  const summary = billSummary(state);
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = sorted.filter((b) => !b.paid);
  const nextDue = unpaid.length > 0 ? unpaid[0] : null;

  root.innerHTML =
    '<div class="page-head"><h1>Tagihan Rutin ' +
    monthLabel(month) +
    "</h1>" +
    '<p class="lede">Semua kewajiban bulanan keluarga dalam satu tempat: listrik, air, sekolah, cicilan, sampai iuran RT. Tandai “Lunas” begitu dibayar supaya tidak ada yang terlewat atau terbayar dua kali.</p></div>' +
    (nextDue
      ? '<div class="notice warn"><h3>Segera jatuh tempo: ' +
        escapeHtml(nextDue.name) +
        " — " +
        rupiah(nextDue.amount) +
        " (tanggal " +
        nextDue.dueDay +
        ")</h3><p>" +
        unpaid.length +
        " tagihan belum dibayar, total " +
        rupiah(summary.unpaid) +
        ". Bayar dari menu di bawah, lalu tekan “Tandai lunas”.</p></div>"
      : '<div class="notice good"><h3>Semua tagihan bulan ini sudah lunas</h3><p>Tidak ada kewajiban yang tertunda. Tagihan bulan depan akan muncul kembali di sini.</p></div>') +
    '<div class="grid grid-3">' +
    statMini("Total tagihan", rupiah(summary.total), state.bills.length + " tagihan rutin") +
    statMini("Sudah dibayar", rupiah(summary.paid), "Lunas bulan ini") +
    statMini("Belum dibayar", rupiah(summary.unpaid), summary.unpaidCount + " tagihan menunggu") +
    "</div>" +
    '<div class="grid grid-main section">' +
    '<section class="card" aria-labelledby="bills-title"><h2 id="bills-title">Daftar tagihan</h2>' +
    sorted.map((b) => billRow(b)).join("") +
    "</section>" +
    '<section class="card" aria-labelledby="add-bill-title"><h2 id="add-bill-title">Tambah tagihan rutin</h2>' +
    '<form id="bill-form">' +
    '<div class="field"><label for="bill-name">Nama tagihan</label>' +
    '<input id="bill-name" name="name" type="text" required maxlength="60" placeholder="contoh: Iuran sampah"></div>' +
    '<div class="form-row"><div class="field"><label for="bill-amount">Jumlah (Rp)</label>' +
    '<input id="bill-amount" name="amount" type="number" min="1" step="1" required placeholder="contoh: 75000"></div>' +
    '<div class="field"><label for="bill-due">Jatuh tempo (tanggal)</label>' +
    '<input id="bill-due" name="dueDay" type="number" min="1" max="31" step="1" required placeholder="contoh: 10"></div></div>' +
    '<div class="field"><label for="bill-category">Kategori</label><select id="bill-category" name="category">' +
    EXPENSE_CATEGORIES.map((c) => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + "</option>").join("") +
    "</select></div>" +
    '<p class="form-note" id="bill-error" role="alert"></p>' +
    '<div class="form-actions"><button type="submit">Tambah tagihan</button></div></form>' +
    '<p class="muted mt">Tagihan yang ditambahkan di sini bersifat rutin bulanan. Untuk menghapus tagihan yang sudah tidak berlaku, tekan “Hapus” pada barisnya.</p></section>' +
    "</div>";

  root.querySelector("#bill-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const errorEl = root.querySelector("#bill-error");
    const name = form.name.value.trim();
    const amount = Math.round(Number(form.amount.value));
    const dueDay = Math.round(Number(form.dueDay.value));
    const category = form.category.value;
    if (!name || !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(dueDay) || dueDay < 1 || dueDay > 31) {
      errorEl.textContent = "Lengkapi nama, jumlah di atas Rp 0, dan tanggal jatuh tempo 1–31.";
      return;
    }
    state.bills.push({ id: newId("b"), name, amount, dueDay, category, paid: false });
    saveState(state);
    renderBills(root, state);
  });

  root.querySelectorAll("[data-toggle-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute("data-toggle-bill"));
      if (!bill) return;
      bill.paid = !bill.paid;
      saveState(state);
      renderBills(root, state);
    });
  });

  root.querySelectorAll("[data-delete-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute("data-delete-bill"));
      if (!bill) return;
      if (window.confirm("Hapus tagihan “" + bill.name + "”?")) {
        state.bills = state.bills.filter((b) => b.id !== bill.id);
        saveState(state);
        renderBills(root, state);
      }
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

function billRow(b) {
  return (
    '<div class="bill-row"><div class="bill-main"><div class="bill-name">' +
    escapeHtml(b.name) +
    '</div><div class="bill-meta">Jatuh tempo tanggal ' +
    b.dueDay +
    " · " +
    escapeHtml(b.category) +
    '</div></div><span class="bill-amount">' +
    rupiah(b.amount) +
    "</span>" +
    (b.paid ? '<span class="chip ok">Lunas</span>' : '<span class="chip near">Belum dibayar</span>') +
    '<span class="tx-actions"><button type="button" class="btn-small ' +
    (b.paid ? "btn-secondary" : "") +
    '" data-toggle-bill="' +
    b.id +
    '">' +
    (b.paid ? "Batalkan lunas" : "Tandai lunas") +
    '</button><button type="button" class="btn-small btn-danger" data-delete-bill="' +
    b.id +
    '">Hapus</button></span></div>'
  );
}

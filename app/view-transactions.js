// view-transactions.js — halaman Transaksi: tambah, ubah, hapus, saring, dan cari.

import { rupiah, shortDate, monthLabel, todayIso } from "./format.js";
import { saveState, newId, CATEGORY_COLORS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "./store.js";
import { escapeHtml } from "./view-dashboard.js";

let filterKind = "all";
let filterCategory = "all";
let filterQuery = "";
let editingId = null;

export function renderTransactions(root, state) {
  const month = state.household.month;
  const monthTx = state.transactions.filter((t) => t.date.slice(0, 7) === month);
  const shown = monthTx
    .filter((t) => (filterKind === "all" ? true : t.kind === filterKind))
    .filter((t) => (filterCategory === "all" ? true : t.category === filterCategory))
    .filter((t) => {
      if (!filterQuery) return true;
      const q = filterQuery.toLowerCase();
      return t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const outTotal = shown.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
  const inTotal = shown.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);

  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  root.innerHTML =
    '<div class="page-head"><h1>Transaksi ' +
    monthLabel(month) +
    "</h1>" +
    '<p class="lede">Semua pemasukan dan pengeluaran keluarga bulan ini. Tambah transaksi baru, ubah yang salah ketik, atau hapus yang tidak jadi.</p></div>' +
    '<div class="grid grid-main">' +
    '<section class="card" aria-labelledby="form-title"><h2 id="form-title">' +
    (editing ? "Ubah transaksi" : "Tambah transaksi") +
    "</h2>" +
    '<form id="tx-form">' +
    '<div class="form-row"><div class="field"><label for="tx-date">Tanggal</label>' +
    '<input id="tx-date" name="date" type="date" required value="' +
    (editing ? editing.date : todayIso()) +
    '"></div>' +
    '<div class="field"><label for="tx-kind">Jenis</label><select id="tx-kind" name="kind">' +
    '<option value="out"' +
    (editing && editing.kind === "out" ? " selected" : "") +
    ">Pengeluaran</option>" +
    '<option value="in"' +
    (editing && editing.kind === "in" ? " selected" : "") +
    ">Pemasukan</option></select></div></div>" +
    '<div class="form-row"><div class="field"><label for="tx-category">Kategori</label><select id="tx-category" name="category"></select></div>' +
    '<div class="field"><label for="tx-amount">Jumlah (Rp)</label>' +
    '<input id="tx-amount" name="amount" type="number" min="1" step="1" inputmode="numeric" required placeholder="contoh: 50000" value="' +
    (editing ? editing.amount : "") +
    '"></div></div>' +
    '<div class="field"><label for="tx-note">Keterangan</label>' +
    '<input id="tx-note" name="note" type="text" required maxlength="80" placeholder="contoh: Belanja sayur di pasar" value="' +
    (editing ? escapeHtml(editing.note) : "") +
    '"></div>' +
    '<p class="form-note" id="tx-error" role="alert"></p>' +
    '<div class="form-actions"><button type="submit">' +
    (editing ? "Simpan perubahan" : "Tambah transaksi") +
    "</button>" +
    (editing ? '<button type="button" class="btn-secondary" id="tx-cancel">Batal</button>' : "") +
    "</div></form></section>" +
    '<section class="card" aria-labelledby="summary-title"><h2 id="summary-title">Ringkasan saringan</h2>' +
    '<p>Menampilkan <strong>' +
    shown.length +
    "</strong> dari " +
    monthTx.length +
    " transaksi bulan ini.</p>" +
    '<table class="data"><tbody>' +
    "<tr><th scope=\"row\">Pemasukan tampil</th><td class=\"num\">" +
    rupiah(inTotal) +
    "</td></tr>" +
    "<tr><th scope=\"row\">Pengeluaran tampil</th><td class=\"num\">" +
    rupiah(outTotal) +
    "</td></tr>" +
    "<tr><th scope=\"row\">Selisih</th><td class=\"num\"><strong>" +
    rupiah(inTotal - outTotal) +
    "</strong></td></tr>" +
    "</tbody></table>" +
    '<p class="muted mt">Kiat: cari “pasar”, “listrik”, atau “SPP” di kolom pencarian untuk menemukan transaksi lama dengan cepat.</p></section>' +
    "</div>" +
    '<section class="card section" aria-labelledby="list-title"><h2 id="list-title">Daftar transaksi</h2>' +
    '<div class="chip-row" role="group" aria-label="Saring menurut jenis">' +
    chipBtn("all", "Semua", filterKind) +
    chipBtn("out", "Pengeluaran", filterKind) +
    chipBtn("in", "Pemasukan", filterKind) +
    "</div>" +
    '<div class="filters"><div class="field grow"><label for="filter-query">Cari keterangan atau kategori</label>' +
    '<input id="filter-query" type="search" placeholder="contoh: pasar" value="' +
    escapeHtml(filterQuery) +
    '"></div>' +
    '<div class="field"><label for="filter-category">Kategori</label><select id="filter-category">' +
    '<option value="all">Semua kategori</option>' +
    [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]
      .map((c) => '<option value="' + escapeHtml(c) + '"' + (filterCategory === c ? " selected" : "") + ">" + escapeHtml(c) + "</option>")
      .join("") +
    "</select></div></div>" +
    (shown.length === 0
      ? '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>'
      : '<ul class="tx-list">' + shown.map((t) => txRowEditable(t)).join("") + "</ul>") +
    "</section>";

  const kindSelect = root.querySelector("#tx-kind");
  const categorySelect = root.querySelector("#tx-category");
  const fillCategories = () => {
    const list = kindSelect.value === "in" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const current = editing ? editing.category : null;
    categorySelect.innerHTML = list
      .map((c) => '<option value="' + escapeHtml(c) + '"' + (current === c ? " selected" : "") + ">" + escapeHtml(c) + "</option>")
      .join("");
  };
  fillCategories();
  kindSelect.addEventListener("change", fillCategories);

  root.querySelector("#tx-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const errorEl = root.querySelector("#tx-error");
    const date = form.date.value;
    const kind = form.kind.value;
    const category = form.category.value;
    const amount = Math.round(Number(form.amount.value));
    const note = form.note.value.trim();
    if (!date || !category || !note || !Number.isFinite(amount) || amount <= 0) {
      errorEl.textContent = "Lengkapi semua isian: tanggal, kategori, jumlah di atas Rp 0, dan keterangan.";
      return;
    }
    if (editing) {
      Object.assign(editing, { date, kind, category, amount, note });
      editingId = null;
    } else {
      state.transactions.push({ id: newId("t"), date, kind, category, amount, note });
    }
    saveState(state);
    renderTransactions(root, state);
    root.querySelector("#form-title").scrollIntoView({ block: "nearest" });
  });

  const cancelBtn = root.querySelector("#tx-cancel");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      editingId = null;
      renderTransactions(root, state);
    });
  }

  root.querySelectorAll("[data-filter-kind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterKind = btn.getAttribute("data-filter-kind");
      renderTransactions(root, state);
    });
  });

  root.querySelector("#filter-query").addEventListener("input", (event) => {
    filterQuery = event.target.value;
    refreshListAndSummary(root, state);
  });

  root.querySelector("#filter-category").addEventListener("change", (event) => {
    filterCategory = event.target.value;
    renderTransactions(root, state);
  });

  root.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingId = btn.getAttribute("data-edit");
      renderTransactions(root, state);
      root.querySelector("#tx-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  root.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-delete");
      const target = state.transactions.find((t) => t.id === id);
      if (!target) return;
      if (window.confirm("Hapus transaksi “" + target.note + "” (" + rupiah(target.amount) + ")?")) {
        state.transactions = state.transactions.filter((t) => t.id !== id);
        if (editingId === id) editingId = null;
        saveState(state);
        renderTransactions(root, state);
      }
    });
  });
}

function chipBtn(value, label, current) {
  return (
    '<button type="button" class="chip-btn" data-filter-kind="' +
    value +
    '" aria-pressed="' +
    (current === value) +
    '">' +
    label +
    "</button>"
  );
}

function txRowEditable(t) {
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
    '</span><span class="tx-actions"><button type="button" class="btn-small btn-secondary" data-edit="' +
    t.id +
    '">Ubah</button><button type="button" class="btn-small btn-danger" data-delete="' +
    t.id +
    '">Hapus</button></span></li>'
  );
}

function buildListHtml(state, month) {
  const shown = state.transactions
    .filter((t) => t.date.slice(0, 7) === month)
    .filter((t) => (filterKind === "all" ? true : t.kind === filterKind))
    .filter((t) => (filterCategory === "all" ? true : t.category === filterCategory))
    .filter((t) => {
      if (!filterQuery) return true;
      const q = filterQuery.toLowerCase();
      return t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (shown.length === 0) return '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>';
  return '<ul class="tx-list">' + shown.map((t) => txRowEditable(t)).join("") + "</ul>";
}

/** Perbarui daftar + ringkasan tanpa menggambar ulang formulir (fokus pencarian tetap terjaga). */
function refreshListAndSummary(root, state) {
  const month = state.household.month;
  const monthTx = state.transactions.filter((t) => t.date.slice(0, 7) === month);
  const shown = monthTx
    .filter((t) => (filterKind === "all" ? true : t.kind === filterKind))
    .filter((t) => (filterCategory === "all" ? true : t.category === filterCategory))
    .filter((t) => {
      if (!filterQuery) return true;
      const q = filterQuery.toLowerCase();
      return t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    });
  const outTotal = shown.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
  const inTotal = shown.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);

  const listSection = root.querySelector("#list-title").parentElement;
  const oldList = listSection.querySelector(".tx-list, .empty");
  if (oldList) oldList.outerHTML = buildListHtml(state, month);

  const summary = root.querySelector("#summary-title").parentElement;
  summary.querySelector("p").innerHTML =
    "Menampilkan <strong>" +
    shown.length +
    "</strong> dari " +
    monthTx.length +
    " transaksi bulan ini.";
  const cells = summary.querySelectorAll("table.data td.num");
  if (cells.length === 3) {
    cells[0].textContent = rupiah(inTotal);
    cells[1].textContent = rupiah(outTotal);
    cells[2].innerHTML = "<strong>" + rupiah(inTotal - outTotal) + "</strong>";
  }
  bindRowButtons(root, state);
}

/** Pasang aksi Ubah/Hapus pada baris transaksi yang sedang tampil. */
function bindRowButtons(root, state) {
  root.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingId = btn.getAttribute("data-edit");
      renderTransactions(root, state);
      root.querySelector("#tx-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  root.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-delete");
      const target = state.transactions.find((t) => t.id === id);
      if (!target) return;
      if (window.confirm("Hapus transaksi “" + target.note + "” (" + rupiah(target.amount) + ")?")) {
        state.transactions = state.transactions.filter((t) => t.id !== id);
        if (editingId === id) editingId = null;
        saveState(state);
        renderTransactions(root, state);
      }
    });
  });
}

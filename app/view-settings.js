// view-settings.js — halaman Pengaturan: profil keluarga, pemasukan, dan pengelolaan data.

import { rupiah } from "./format.js";
import { saveState, resetState } from "./store.js";
import { escapeHtml } from "./view-dashboard.js";

export function renderSettings(root, state) {
  const household = state.household;

  root.innerHTML =
    '<div class="page-head"><h1>Pengaturan Keluarga</h1>' +
    '<p class="lede">Atur nama keluarga, jumlah anggota, dan pemasukan bulanan. Perubahan tersimpan otomatis di perangkat ini dan langsung dipakai seluruh halaman.</p></div>' +
    '<div class="grid grid-main">' +
    '<section class="card" aria-labelledby="profile-title"><h2 id="profile-title">Profil keluarga</h2>' +
    '<form id="settings-form">' +
    '<div class="field"><label for="set-name">Nama keluarga</label>' +
    '<input id="set-name" name="name" type="text" required maxlength="60" value="' +
    escapeHtml(household.name) +
    '"></div>' +
    '<div class="form-row"><div class="field"><label for="set-members">Jumlah anggota keluarga</label>' +
    '<input id="set-members" name="members" type="number" min="1" max="20" step="1" required value="' +
    household.members +
    '"></div>' +
    '<div class="field"><label for="set-city">Kota tempat tinggal</label>' +
    '<input id="set-city" name="city" type="text" required maxlength="40" value="' +
    escapeHtml(household.city) +
    '"></div></div>' +
    '<div class="field"><label for="set-income">Pemasukan bulanan (Rp)</label>' +
    '<input id="set-income" name="monthlyIncome" type="number" min="0" step="1000" required value="' +
    household.monthlyIncome +
    '">' +
    '<p class="form-note">Dipakai sebagai patokan di halaman Anggaran — total anggaran sebaiknya tidak melebihi angka ini.</p></div>' +
    '<p class="form-note" id="settings-error" role="alert"></p>' +
    '<div class="form-actions"><button type="submit">Simpan pengaturan</button>' +
    '<span class="form-note" id="settings-saved" aria-live="polite"></span></div></form></section>' +
    '<section class="card" aria-labelledby="goals-title"><h2 id="goals-title">Tujuan tabungan</h2>' +
    '<p class="hint">Ubah jumlah yang sudah terkumpul untuk tiap tujuan.</p>' +
    state.goals
      .map(
        (g) =>
          '<div class="goal-row"><div class="budget-top"><strong>' +
          escapeHtml(g.name) +
          "</strong><span>" +
          rupiah(g.saved) +
          " dari " +
          rupiah(g.target) +
          '</span></div><div class="form-row mt" style="grid-template-columns: 1fr auto; align-items: end;">' +
          '<div class="field" style="margin-bottom:0"><label for="goal-' +
          g.id +
          '">Terkumpul (Rp)</label><input id="goal-' +
          g.id +
          '" type="number" min="0" step="1000" value="' +
          g.saved +
          '"></div>' +
          '<button type="button" class="btn-secondary" data-save-goal="' +
          g.id +
          '">Simpan</button></div></div>'
      )
      .join("") +
    "</section>" +
    "</div>" +
    '<section class="card section" aria-labelledby="data-title"><h2 id="data-title">Data Anda</h2>' +
    '<p>DompetKeluarga menyimpan seluruh data di peramban Anda sendiri (localStorage). Tidak ada akun, tidak ada pelacakan, dan tidak ada data yang dikirim ke server mana pun — situs ini bekerja sepenuhnya luring.</p>' +
    '<table class="data"><tbody>' +
    "<tr><th scope=\"row\">Transaksi tercatat</th><td class=\"num\">" +
    state.transactions.length +
    "</td></tr>" +
    "<tr><th scope=\"row\">Tagihan rutin</th><td class=\"num\">" +
    state.bills.length +
    "</td></tr>" +
    "<tr><th scope=\"row\">Tujuan tabungan</th><td class=\"num\">" +
    state.goals.length +
    "</td></tr>" +
    "<tr><th scope=\"row\">Bulan yang ditampilkan</th><td class=\"num\">November 2026</td></tr>" +
    "</tbody></table>" +
    '<div class="form-actions mt"><button type="button" class="btn-secondary" id="export-data">Unduh salinan data (JSON)</button>' +
    '<button type="button" class="btn-danger" id="reset-data">Kembalikan data contoh</button></div>' +
    '<p class="form-note mt">“Kembalikan data contoh” menghapus semua perubahan Anda dan mengisi ulang data keluarga Santoso seperti pertama kali. Gunakan bila ingin memulai dari awal.</p></section>' +
    '<section class="card section" aria-labelledby="about-title"><h2 id="about-title">Tentang DompetKeluarga</h2>' +
    "<p>DompetKeluarga dibuat untuk keluarga Indonesia yang ingin tahu ke mana perginya uang tiap bulan — tanpa aplikasi berbayar, tanpa iklan, dan tanpa harus menyerahkan data keuangan kepada siapa pun.</p>" +
    "<p>Lima hal yang bisa dilakukan di sini: melihat ringkasan bulan berjalan, mencatat pemasukan dan pengeluaran, menjaga anggaran tiap kategori, mengingatkan tagihan rutin, dan menabung untuk tujuan bersama.</p>" +
    '<p class="muted">Situs statis: HTML, CSS, dan JavaScript biasa, tanpa pustaka luar dan tanpa sambungan jaringan.</p></section>';

  root.querySelector("#settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const errorEl = root.querySelector("#settings-error");
    const savedEl = root.querySelector("#settings-saved");
    const name = form.name.value.trim();
    const members = Math.round(Number(form.members.value));
    const city = form.city.value.trim();
    const monthlyIncome = Math.round(Number(form.monthlyIncome.value));
    if (!name || !city || !Number.isFinite(members) || members < 1 || !Number.isFinite(monthlyIncome) || monthlyIncome < 0) {
      errorEl.textContent = "Periksa isian: nama dan kota tidak boleh kosong, anggota minimal 1, pemasukan Rp 0 atau lebih.";
      savedEl.textContent = "";
      return;
    }
    household.name = name;
    household.members = members;
    household.city = city;
    household.monthlyIncome = monthlyIncome;
    saveState(state);
    errorEl.textContent = "";
    savedEl.textContent = "Tersimpan.";
  });

  root.querySelectorAll("[data-save-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const goal = state.goals.find((g) => g.id === btn.getAttribute("data-save-goal"));
      if (!goal) return;
      const input = root.querySelector("#goal-" + goal.id);
      const value = Math.round(Number(input.value));
      if (!Number.isFinite(value) || value < 0) return;
      goal.saved = value;
      saveState(state);
      renderSettings(root, state);
    });
  });

  root.querySelector("#export-data").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dompetkeluarga-data.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  root.querySelector("#reset-data").addEventListener("click", () => {
    if (window.confirm("Kembalikan semua data ke contoh awal keluarga Santoso? Perubahan Anda akan hilang.")) {
      const fresh = resetState();
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
      renderSettings(root, state);
    }
  });
}

// app.js — titik masuk situs: memuat data, merutekan halaman berdasarkan hash,
// dan menggambar ulang tampilan tiap kali hash berubah.

import { loadState } from "./store.js";
import { renderDashboard } from "./view-dashboard.js";
import { renderTransactions } from "./view-transactions.js";
import { renderBudgets } from "./view-budgets.js";
import { renderBills } from "./view-bills.js";
import { renderSettings } from "./view-settings.js";

const state = loadState();
const viewRoot = document.getElementById("view");

const ROUTES = {
  ringkasan: renderDashboard,
  transaksi: renderTransactions,
  anggaran: renderBudgets,
  tagihan: renderBills,
  pengaturan: renderSettings,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return ROUTES[hash] ? hash : "ringkasan";
}

function render() {
  const route = currentRoute();
  document.querySelectorAll(".mainnav a").forEach((link) => {
    const active = link.getAttribute("data-route") === route;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  ROUTES[route](viewRoot, state);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();

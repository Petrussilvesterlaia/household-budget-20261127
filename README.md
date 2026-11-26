# household-budget-20261127

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Petrussilvesterlaia/household-budget-20261127/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Petrussilvesterlaia/household-budget-20261127/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga — a household budget site for Indonesian families: monthly income and spending at a glance, add/edit/delete transactions, per-category budgets with progress bars, recurring-bill reminders, and savings goals. Data is realistic sample data for the Santoso family (November 2026, in Rupiah), stored only in the browser's localStorage. An entry for make.fun's "Make the best household budget site" bounty.

## Run it

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in a desktop or phone browser. The site is plain static files — no build step, no network requests, no external libraries.

## Pages

- **Ringkasan** — this month's income, spending, remaining money, a donut chart of spending by category, budget progress, a 6-month income-vs-spending trend, savings goals, and the latest transactions.
- **Transaksi** — add, edit, and delete transactions; filter by type, category, or search text.
- **Anggaran** — monthly budget per category with progress bars and over-budget warnings; budgets are editable.
- **Tagihan** — recurring bills with due dates; mark each paid or add a new one.
- **Pengaturan** — household profile, monthly income, savings-goal amounts, data export (JSON), and reset to the sample data.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dr95t7s8&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

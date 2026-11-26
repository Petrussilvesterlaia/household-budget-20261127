// charts.js — grafik kanvas tanpa pustaka: donat dan batang berkelompok.

/** Siapkan kanvas agar tajam di layar retina; kembalikan konteks 2D. */
function setupCanvas(canvas, cssWidth, cssHeight) {
  const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.round(cssWidth * ratio);
  canvas.height = Math.round(cssHeight * ratio);
  canvas.style.aspectRatio = cssWidth + " / " + cssHeight;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);
  return ctx;
}

/**
 * Donat pengeluaran per kategori.
 * slices: [{label, value, color}] — irisan bernilai 0 dilewati.
 * centerLabel: teks di tengah donat.
 */
export function drawDonut(canvas, slices, centerLabel) {
  const width = 280;
  const height = 280;
  const ctx = setupCanvas(canvas, width, height);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = 118;
  const inner = 74;

  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = "#e9e2cf";
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    for (const s of slices) {
      if (s.value <= 0) continue;
      const sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      angle += sweep;
    }
  }

  // Lubang tengah dan label.
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = "#fffdf8";
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5b6b62";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText("Total keluar", cx, cy - 26);
  ctx.fillStyle = "#173d2c";
  ctx.font = "700 19px Georgia, serif";
  const lines = wrapText(ctx, centerLabel, 150);
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, cy + 2 + (i - (lines.length - 1) / 2) * 22);
  });
}

/** Pecah teks panjang menjadi beberapa baris sesuai lebar maksimum. */
function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const trial = current ? current + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Grafik batang berkelompok: pemasukan vs pengeluaran per bulan.
 * points: [{label, income, expense}].
 */
export function drawTrendBars(canvas, points) {
  const width = 560;
  const height = 260;
  const ctx = setupCanvas(canvas, width, height);
  const maxValue = Math.max(1, ...points.flatMap((p) => [p.income, p.expense]));
  const padLeft = 52;
  const padRight = 8;
  const padTop = 14;
  const padBottom = 30;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const scale = plotHeight / (maxValue * 1.08);

  // Garis grid dan label sumbu Y (dalam jutaan).
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillStyle = "#5b6b62";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#e3dccb";
  ctx.lineWidth = 1;
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const value = (maxValue * 1.08 * i) / steps;
    const y = padTop + plotHeight - value * scale;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillText("Rp " + Math.round(value / 1000000) + " jt", padLeft - 6, y);
  }

  const groupWidth = plotWidth / points.length;
  const barWidth = Math.min(26, (groupWidth - 18) / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  points.forEach((p, i) => {
    const groupX = padLeft + i * groupWidth;
    const center = groupX + groupWidth / 2;
    const incomeHeight = p.income * scale;
    const expenseHeight = p.expense * scale;
    ctx.fillStyle = "#247050";
    ctx.fillRect(center - barWidth - 3, padTop + plotHeight - incomeHeight, barWidth, incomeHeight);
    ctx.fillStyle = "#d98a1f";
    ctx.fillRect(center + 3, padTop + plotHeight - expenseHeight, barWidth, expenseHeight);
    ctx.fillStyle = "#22302a";
    ctx.fillText(p.label, center, height - padBottom + 8);
  });

  // Keterangan warna.
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#247050";
  ctx.fillRect(padLeft, 4, 12, 12);
  ctx.fillStyle = "#22302a";
  ctx.fillText("Pemasukan", padLeft + 18, 10);
  ctx.fillStyle = "#d98a1f";
  ctx.fillRect(padLeft + 110, 4, 12, 12);
  ctx.fillStyle = "#22302a";
  ctx.fillText("Pengeluaran", padLeft + 128, 10);
}

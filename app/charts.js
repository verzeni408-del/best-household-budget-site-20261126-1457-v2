"use strict";
/* Porchlight Ledger — charts drawn by hand as inline SVG. No libraries,
   no canvas, no network: every number comes from data.js. */

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* Donut of spending per category. Center shows total spent. */
function donutSVG(parts, size) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 70, cx = 100, cy = 100, circ = 2 * Math.PI * r;
  let offset = 0;
  let circles = "";
  for (const p of parts) {
    const frac = p.value / total;
    const len = Math.max(frac * circ - 1.5, 0);
    circles += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color +
      '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + " " + (circ - len).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '"/>';
    offset += frac * circ;
  }
  let legend = "";
  for (const p of parts) {
    legend += '<li><span class="dot" style="background:' + p.color + '"></span>' + esc(p.label) +
      ' <b>' + money(p.value) + "</b> · " + Math.round((p.value / total) * 100) + "%</li>";
  }
  return '<div class="donut-wrap"><svg viewBox="0 0 200 200" width="' + size + '" height="' + size +
    '" role="img" aria-label="Spending by category">' + circles +
    '<text x="100" y="96" text-anchor="middle" class="donut-total">' + money(total) + "</text>" +
    '<text x="100" y="116" text-anchor="middle" class="donut-sub">spent in Nov</text></svg>' +
    '<ul class="legend">' + legend + "</ul></div>";
}

/* Six-month spending bars with a dashed income line at $5,350. */
function trendSVG(trend, income) {
  const W = 560, H = 220, base = 190, max = 5600;
  const bw = 56, gap = (W - trend.length * bw) / (trend.length + 1);
  let bars = "";
  trend.forEach((t, i) => {
    const h = (t.spent / max) * 160;
    const x = gap + i * (bw + gap);
    const y = base - h;
    const last = i === trend.length - 1;
    bars += '<rect x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '" width="' + bw + '" height="' + h.toFixed(0) +
      '" rx="5" fill="' + (last ? "#c65d3b" : "#7a9b76") + '"/>' +
      '<text x="' + (x + bw / 2).toFixed(0) + '" y="' + (y - 6).toFixed(0) + '" text-anchor="middle" class="bar-val">' +
      money(t.spent) + '</text><text x="' + (x + bw / 2).toFixed(0) + '" y="' + (base + 18) + '" text-anchor="middle" class="bar-mo">' +
      t.month + "</text>";
  });
  const iy = base - (income / max) * 160;
  const gridY = base - (5000 / max) * 160;
  return '<svg viewBox="0 0 ' + W + " " + H + '" class="trend" role="img" aria-label="Spending trend, last 6 months">' +
    '<line x1="0" y1="' + gridY.toFixed(0) + '" x2="' + W + '" y2="' + gridY.toFixed(0) +
    '" stroke="#ddd2bd" stroke-width="1"/>' +
    '<line x1="0" y1="' + iy.toFixed(0) + '" x2="' + W + '" y2="' + iy.toFixed(0) +
    '" stroke="#22364f" stroke-width="2" stroke-dasharray="7 5"/>' +
    '<text x="' + (W - 4) + '" y="' + (iy - 7).toFixed(0) + '" text-anchor="end" class="bar-val">income ' + money(income) + "</text>" +
    bars + '<line x1="0" y1="' + base + '" x2="' + W + '" y2="' + base + '" stroke="#1e2a38" stroke-width="1.5"/></svg>';
}

/* Horizontal progress bar: value against a max, with a label row. */
function hbar(label, value, max, color, note) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const over = value > max;
  return '<div class="hbar-row"><div class="hbar-top"><span>' + esc(label) + "</span><span><b>" + money(value) +
    "</b> of " + money(max) + (note ? " · " + esc(note) : "") + "</span></div>" +
    '<div class="hbar"><div class="hbar-fill' + (over ? " over" : "") + '" style="width:' + pct.toFixed(1) +
    "%;background:" + color + '"></div></div></div>';
}

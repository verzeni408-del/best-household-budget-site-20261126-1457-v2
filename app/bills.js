"use strict";
/* Porchlight Ledger — bills & reminders (#/bills).
   Toggle paid/unpaid, monthly recurring total, December mini-calendar. */

function renderBills(view) {
  const paid = getBillPaid();
  const total = OKAFOR.bills.reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = OKAFOR.bills.filter((b) => !paid[b.id]).reduce((s, b) => s + b.amount, 0);

  function draw() {
    const paidNow = getBillPaid();
    let rows = "";
    for (const b of OKAFOR.bills) {
      const isPaid = paidNow[b.id];
      rows += '<div class="bill-row"><div><b>' + esc(b.name) + "</b><div style=\"font-size:13px;color:#6b6252\">Due " +
        esc(b.due) + " · " + esc(b.note) + '</div></div><div style="display:flex;gap:10px;align-items:center">' +
        '<span class="amt">' + money(b.amount) + "</span>" +
        '<button class="toggle' + (isPaid ? " paid" : "") + '" data-bill="' + b.id + '">' + (isPaid ? "✓ Paid" : "Mark paid") + "</button></div></div>";
    }

    // December 2026 mini-calendar, built from the real calendar.
    const year = 2026, month = 11; // December
    const first = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const dueDays = {};
    for (const b of OKAFOR.bills) dueDays[b.day] = b.name;
    const payDay = nextPayday(new Date("2026-11-28T12:00:00")).getDate();
    let cells = ["S", "M", "T", "W", "T", "F", "S"].map((d) => '<div class="head">' + d + "</div>").join("");
    for (let i = 0; i < first; i++) cells += "<div></div>";
    for (let d = 1; d <= days; d++) {
      let cls = "";
      if (dueDays[d]) cls = "bill";
      if (d === payDay) cls = "pay";
      const title = dueDays[d] ? " title=\"" + esc(dueDays[d]) + "\"" : (d === payDay ? ' title="Payday — $2,675"' : "");
      cells += "<div class=\"" + cls + "\"" + title + ">" + d + "</div>";
    }

    view.innerHTML =
      "<h2>Bills &amp; reminders — December 2026</h2>" +
      '<p class="lede">Everything the Okafors owe in a month, with due dates. Tap a bill when it is paid — the dashboard\'s upcoming list follows.</p>' +
      '<div class="grid three">' +
      '<div class="card stat"><div class="lbl">Recurring bills / month</div><div class="num">' + money(total) + '</div><div class="sub">Rent + childcare + utilities + streaming</div></div>' +
      '<div class="card stat"><div class="lbl">Still to pay</div><div class="num">' + money(unpaidTotal) + '</div><div class="sub">' +
      OKAFOR.bills.filter((b) => !paidNow[b.id]).length + " of " + OKAFOR.bills.length + " bills unpaid</div></div>" +
      '<div class="card stat"><div class="lbl">Next payday</div><div class="num">Dec 11</div><div class="sub">' + money(OKAFOR.paycheck) + " lands — covers rent + childcare</div></div>" +
      "</div>" +
      '<div class="grid two">' +
      '<div class="card"><h3>All bills</h3>' + rows + "</div>" +
      '<div><div class="card"><h3>December at a glance</h3><div class="mini-cal">' + cells + "</div>" +
      '<p style="margin:10px 0 0"><span class="pill" style="background:#c65d3b;color:#fff">Terracotta = bill due</span> ' +
      '<span class="pill" style="background:#7a9b76;color:#fff">Green = payday</span></p>' +
      "<p>Biggest pinch point: <b>Dec 1–3</b>, when rent ($1,750), childcare ($700) and electric ($132) land within three days — $2,582 before the Dec 11 paycheck. The family keeps a " + money(OKAFOR.buffer) + " buffer in checking for exactly this week.</p></div>" +
      '<div class="card"><h3>Never miss one</h3><p>Autopay is on for rent, internet and mobile. Everything else gets a phone reminder two days before it is due, and the bill is marked paid here the same night.</p></div></div>' +
      "</div>";

    view.querySelectorAll("[data-bill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = getBillPaid();
        const id = btn.getAttribute("data-bill");
        cur[id] = !cur[id];
        saveBillPaid(cur);
        draw();
      });
    });
  }
  draw();
}

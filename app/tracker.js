"use strict";
/* Porchlight Ledger — expense tracker (#/expenses).
   Add, delete and filter real rows; totals recompute live and persist. */

function renderTracker(view) {
  const plan = getPlan();
  let expenses = getExpenses();
  let filter = "all";

  function draw() {
    const spent = spentByCat(expenses);
    const total = totalSpent(expenses);
    const shown = filter === "all" ? expenses : expenses.filter((e) => e.cat === filter);
    const shownTotal = shown.reduce((s, e) => s + e.amount, 0);

    let rows = "";
    const sorted = shown.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    for (const e of sorted) {
      const c = catById(e.cat);
      rows += "<tr><td>" + fmtDate(e.date) + "</td><td>" + esc(e.what) + "</td><td>" + esc(c ? c.name : e.cat) +
        '</td><td class="num">' + money2(e.amount) + '</td><td><button class="danger" data-del="' + e.id + '">Delete</button></td></tr>';
    }
    if (!rows) rows = '<tr><td colspan="5">No expenses in this category yet — add one below.</td></tr>';

    let bars = "";
    for (const c of OKAFOR.categories) {
      const over = spent[c.id] > plan.budgets[c.id];
      bars += hbar(c.name, spent[c.id], plan.budgets[c.id], c.color,
        over ? "OVER by " + money(spent[c.id] - plan.budgets[c.id]) : money(plan.budgets[c.id] - spent[c.id]) + " left");
    }

    let opts = '<option value="all">All categories</option>';
    for (const c of OKAFOR.categories) {
      opts += '<option value="' + c.id + '"' + (filter === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }

    view.innerHTML =
      "<h2>Expense tracker — November 2026</h2>" +
      '<p class="lede">Every dollar the Okafors spent, logged with a date. Add a row and the totals, envelopes and dashboard update at once. Saved in this browser.</p>' +
      '<div class="grid three">' +
      '<div class="card stat"><div class="lbl">Logged expenses</div><div class="num">' + money(total) + '</div><div class="sub">' + expenses.length + " rows</div></div>" +
      '<div class="card stat"><div class="lbl">Monthly income</div><div class="num">' + money(plan.income) + '</div><div class="sub">Budget total ' + money(Object.values(plan.budgets).reduce((s, v) => s + v, 0)) + "</div></div>" +
      '<div class="card stat"><div class="lbl">Still unspent</div><div class="num">' + money(plan.income - total) + '</div><div class="sub">Safe to spend — see dashboard</div></div>' +
      "</div>" +
      '<div class="card"><h3>Add an expense</h3>' +
      '<form id="addForm"><div class="form-row">' +
      '<label>Date<input type="date" id="fDate" value="2026-11-28" required></label>' +
      '<label>What<input type="text" id="fWhat" placeholder="e.g. GreenMart weekly shop" required></label>' +
      '<label>Category<select id="fCat">' + OKAFOR.categories.map((c) => '<option value="' + c.id + '">' + esc(c.name) + "</option>").join("") + "</select></label>" +
      '<label>Amount ($)<input type="number" id="fAmt" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<button type="submit">Add expense</button></div></form>' +
      '<div class="toolbar"><label>Filter <select id="fFilter">' + opts + "</select></label>" +
      "<span>Showing <b>" + money(shownTotal) + "</b> in " + shown.length + " rows</span>" +
      '<button class="ghost" id="resetExp" type="button">Reset to November seed</button></div>' +
      '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<div class="card"><h3>Running total vs budget — every category</h3>' + bars + "</div>";

    const form = document.getElementById("addForm");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const what = document.getElementById("fWhat").value.trim();
      const amt = parseFloat(document.getElementById("fAmt").value);
      const date = document.getElementById("fDate").value;
      const cat = document.getElementById("fCat").value;
      if (!what || !(amt > 0) || !date) return;
      expenses = getExpenses();
      expenses.push({ id: "u" + Date.now().toString(36), date, cat, what, amount: Math.round(amt * 100) / 100 });
      saveExpenses(expenses);
      draw();
    });
    document.getElementById("fFilter").addEventListener("change", (ev) => {
      filter = ev.target.value;
      draw();
    });
    document.getElementById("resetExp").addEventListener("click", () => {
      try { localStorage.removeItem(EXP_KEY); } catch (e) { /* keep going */ }
      expenses = getExpenses();
      draw();
    });
    view.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        expenses = getExpenses().filter((e) => e.id !== btn.getAttribute("data-del"));
        saveExpenses(expenses);
        draw();
      });
    });
  }
  draw();
}

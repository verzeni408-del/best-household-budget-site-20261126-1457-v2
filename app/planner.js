"use strict";
/* Porchlight Ledger — monthly planner (#/planner).
   Edit income and every category budget; 50/30/20 split, envelope balances
   and over-budget warnings all recompute live and persist. */

function renderPlanner(view) {
  const plan = getPlan();
  const spent = spentByCat(getExpenses());

  function draw() {
    const totalBudget = Object.values(plan.budgets).reduce((s, v) => s + v, 0);
    const remaining = plan.income - totalBudget;
    const needs = OKAFOR.categories.filter((c) => c.group === "needs").reduce((s, c) => s + plan.budgets[c.id], 0);
    const wants = OKAFOR.categories.filter((c) => c.group === "wants").reduce((s, c) => s + plan.budgets[c.id], 0);
    const savings = OKAFOR.categories.filter((c) => c.group === "savings").reduce((s, c) => s + plan.budgets[c.id], 0);
    const pct = (v) => (plan.income > 0 ? Math.round((v / plan.income) * 100) : 0);

    let inputs = "";
    for (const c of OKAFOR.categories) {
      const left = plan.budgets[c.id] - spent[c.id];
      inputs += '<div class="bill-row"><div><b>' + esc(c.name) + '</b><div style="font-size:13px;color:#6b6252">Spent ' +
        money(spent[c.id]) + " · envelope left <b>" + money(left) + "</b></div></div>" +
        '<label style="font-size:13px;font-weight:600;color:#22364f">Budget $ <input type="number" min="0" step="1" style="width:110px" data-cat="' +
        c.id + '" value="' + plan.budgets[c.id] + '"></label></div>';
    }

    view.innerHTML =
      "<h2>Monthly planner</h2>" +
      '<p class="lede">Plan November before it happens. Change any number — the split, the envelopes and the warnings all follow. Saved in this browser.</p>' +
      '<div class="card"><div class="form-row"><label>Monthly take-home pay ($) ' +
      '<input type="number" id="pIncome" min="0" step="1" style="width:140px" value="' + plan.income + '"></label>' +
      "<span>Paychecks: <b>2 × " + money(plan.income / 2) + "</b> a month</span>" +
      '<button class="ghost" id="resetPlan" type="button">Reset to Okafor plan</button></div>' +
      (remaining < 0
        ? '<div class="callout"><b>Over budget by ' + money(-remaining) + ".</b> The plan spends more than the paychecks bring in — trim a category below.</div>"
        : '<div class="callout good"><b>Balanced.</b> ' + money(totalBudget) + " planned of " + money(plan.income) +
          " income — <b>" + money(remaining) + " unassigned</b>. Give every dollar a job, or let it roll to savings.</div>") +
      "</div>" +
      '<div class="grid two">' +
      '<div class="card"><h3>Budget by category</h3>' + inputs + "</div>" +
      '<div><div class="card"><h3>50 / 30 / 20 — this household\'s real split</h3>' +
      hbar("Needs — rent, groceries, utilities, transport, childcare, health", needs, plan.income, "#22364f", pct(needs) + "% · target 50% (" + money(plan.income * 0.5) + ")") +
      hbar("Wants — dining out, subscriptions, misc", wants, plan.income, "#c65d3b", pct(wants) + "% · target 30% (" + money(plan.income * 0.3) + ")") +
      hbar("Savings", savings, plan.income, "#2e7d5b", pct(savings) + "% · target 20% (" + money(plan.income * 0.2) + ")") +
      "<p>Needs run at " + pct(needs) + "% because rent ($1,750) plus childcare ($700) alone take 46% of pay. " +
      "The family cannot hit textbook 50% — and does not try. The honest target is keeping wants inside 11% and savings at or above $600.</p></div>" +
      '<div class="card"><h3>Envelopes</h3><p>What is left in each envelope after what November already spent:</p>' +
      OKAFOR.categories.map((c) => {
        const left = plan.budgets[c.id] - spent[c.id];
        return '<div class="kv"><span>' + esc(c.name) + "</span><b>" + money(left) + (left < 0 ? " OVER" : " left") + "</b></div>";
      }).join("") + "</div></div>" +
      "</div>";

    document.getElementById("pIncome").addEventListener("change", (ev) => {
      const v = parseFloat(ev.target.value);
      if (v > 0) { plan.income = Math.round(v); savePlan(plan); draw(); }
    });
    document.getElementById("resetPlan").addEventListener("click", () => {
      try { localStorage.removeItem(PLAN_KEY); } catch (e) { /* keep going */ }
      const fresh = defaultPlan();
      plan.income = fresh.income;
      plan.budgets = fresh.budgets;
      draw();
    });
    view.querySelectorAll("[data-cat]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const v = parseFloat(inp.value);
        if (v >= 0) { plan.budgets[inp.getAttribute("data-cat")] = Math.round(v); savePlan(plan); draw(); }
      });
    });
  }
  draw();
}

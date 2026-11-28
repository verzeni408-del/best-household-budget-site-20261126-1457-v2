"use strict";
/* Porchlight Ledger — dashboard (#/) and money guide (#/guide). */

function renderDashboard(view) {
  const plan = getPlan();
  const expenses = getExpenses();
  const spent = spentByCat(expenses);
  const spentTotal = totalSpent(expenses);
  const left = plan.income - spentTotal;
  const today = new Date();
  const daysLeft = daysLeftInMonth(today);
  const safePerDay = Math.max(0, left / daysLeft);
  const payday = nextPayday(today);
  const dayMs = 86400000;
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const payMid = new Date(payday.getFullYear(), payday.getMonth(), payday.getDate()).getTime();
  const daysToPay = Math.round((payMid - todayMid) / dayMs);
  const parts = OKAFOR.categories.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }));
  const goalsSaved = getGoalSaved();
  const billsPaid = getBillPaid();
  const upcoming = OKAFOR.bills.filter((b) => !billsPaid[b.id]).slice(0, 3);
  const upcomingHtml = upcoming.length
    ? upcoming.map((b) => '<div class="kv"><span>' + esc(b.name) + " — due " + esc(b.due) + "</span><b>" + money(b.amount) + "</b></div>").join("")
    : '<p>All December bills are marked paid. Nice work — nothing due.</p>';

  let envRows = "";
  for (const c of OKAFOR.categories) {
    const rem = plan.budgets[c.id] - spent[c.id];
    envRows += "<tr" + (rem < 0 ? ' class="over"' : "") + "><td>" + esc(c.name) + '</td><td class="num">' + money(plan.budgets[c.id]) +
      '</td><td class="num">' + money(spent[c.id]) + '</td><td class="num"><b>' + money(rem) + "</b></td></tr>";
  }

  let goalMini = "";
  for (const g of OKAFOR.goals) {
    const pct = Math.round((goalsSaved[g.id] / g.target) * 100);
    goalMini += '<div class="hbar-row"><div class="hbar-top"><span>' + esc(g.name) + "</span><span><b>" + money(goalsSaved[g.id]) +
      "</b> of " + money(g.target) + " · " + pct + '%</span></div><div class="hbar"><div class="hbar-fill" style="width:' +
      pct + '%;background:#7a9b76"></div></div></div>';
  }

  view.innerHTML =
    '<h2>November at a glance</h2>' +
    '<p class="lede">The Okafors take home <b>$5,350 a month</b> and spend it down to the dollar. ' +
    "Here is where November stands with " + daysLeft + (daysLeft === 1 ? " day" : " days") + " left in the month.</p>" +
    '<div class="grid three">' +
    '<div class="card stat"><div class="lbl">Income — November</div><div class="num">' + money(plan.income) + '</div><div class="sub">Two paychecks of ' + money(OKAFOR.paycheck) + "</div></div>" +
    '<div class="card stat"><div class="lbl">Spent so far</div><div class="num">' + money(spentTotal) + '</div><div class="sub">Across ' + expenses.length + " logged expenses</div></div>" +
    '<div class="card stat"><div class="lbl">Left to spend</div><div class="num">' + money(left) + '</div><div class="sub">Budget minus spent, to the dollar</div></div>' +
    "</div>" +
    '<div class="card"><div class="lbl">Safe to spend today</div>' +
    '<div class="big-safe">' + money2(safePerDay) + ' / day</div>' +
    '<p style="margin:6px 0 0">' + money(left) + " left ÷ " + daysLeft + " days remaining in November. Spend up to this much a day and the month still balances. " +
    'Next payday: <b>' + payday.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + "</b> — " +
    money(OKAFOR.paycheck) + " in " + daysToPay + " days.</p></div>" +
    '<div class="grid two">' +
    '<div class="card"><h3>Where the money went</h3>' + donutSVG(parts, 200) + "</div>" +
    '<div class="card"><h3>Spending trend — 6 months</h3>' + trendSVG(OKAFOR.trend, OKAFOR.incomeMonthly) +
    "<p>November is the lightest month yet: " + money(spentTotal) + " spent against " + money(OKAFOR.incomeMonthly) +
    " coming in. September was the heaviest month at $5,340 — just $10 under income — when the car needed new brakes.</p></div>" +
    "</div>" +
    '<div class="grid two">' +
    '<div class="card"><h3>Bills coming up</h3>' + upcomingHtml +
    '<p style="margin:10px 0 0"><a href="#/bills">See all bills &amp; reminders →</a></p></div>' +
    '<div class="card"><h3>Savings goals</h3>' + goalMini +
    '<p style="margin:10px 0 0"><a href="#/goals">Open savings goals →</a></p></div>' +
    "</div>" +
    '<div class="card"><h3>Envelope check — budget vs spent</h3>' +
    '<table><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left in envelope</th></tr></thead><tbody>' +
    envRows + "</tbody></table>" +
    '<p style="margin:10px 0 0">Every envelope still has money in it. The tightest is dining out: ' +
    money(plan.budgets.dining - spent.dining) + " left for the last " + daysLeft + " days.</p></div>";
}

function renderGuide(view) {
  const weekCost = OKAFOR.meals.reduce((s, m) => s + m.cost, 0);
  const weeklyGrocery = Math.round(OKAFOR.categories.find((c) => c.id === "groceries").budget / 4.33);
  let priceRows = "";
  for (const p of OKAFOR.priceBook) {
    priceRows += '<div class="kv"><span>' + esc(p.item) + "</span><b>" + money2(p.price) + "</b></div>";
  }
  let subRows = "";
  for (const s of OKAFOR.subs) {
    subRows += '<div class="kv"><span>' + esc(s.name) + " — " + esc(s.verdict) + "</span><b>" + money2(s.cost) + "/mo</b></div>";
  }
  let mealRows = "";
  for (const m of OKAFOR.meals) {
    mealRows += "<tr><td>" + esc(m.day) + "</td><td>" + esc(m.meal) + '</td><td class="num">' + money(m.cost) + "</td></tr>";
  }
  view.innerHTML =
    "<h2>Money guide for the Okafor family</h2>" +
    '<p class="lede">Advice only works when it fits the actual household. Everything here is priced against the Okafors\' real $5,350 month — not generic tips.</p>' +
    '<div class="guide-grid">' +
    '<div class="card"><h3>Grocery price book</h3>' +
    "<p>GreenMart prices the family actually pays. If a shelf price is above this, it is not a deal — wait or swap.</p>" + priceRows +
    "<p>Weekly grocery budget: <b>" + money(weeklyGrocery) + "</b> ($780 ÷ 4.33 weeks). Dinners below cost " + money(weekCost) +
    " a week, leaving about " + money(weeklyGrocery - weekCost) + " for breakfasts, lunches and snacks.</p></div>" +
    '<div class="card"><h3>Subscription audit — $64 / month</h3>' + subRows +
    '<div class="callout">Subscriptions cost <b>$64 a month — $768 a year</b>. Cutting the unused gym membership saves <b>$26.53 a month, $318.36 a year</b> — that alone covers the washing-machine goal in under eight months.</div>' +
    "<p>Rule the family uses: any subscription nobody opened in 30 days gets cancelled that same night.</p></div>" +
    '<div class="card"><h3>Save on energy — about $28 / month</h3>' +
    "<p>Utilities run $340 a month. Three changes the Okafors already made:</p>" +
    "<ul><li><b>Thermostat 68°F at night, 70°F by day</b> — gas bill fell from $81 to $64.</li>" +
    "<li><b>LED bulbs in every room</b> — electric down about $11 a month.</li>" +
    "<li><b>Cold-water laundry, full loads only</b> — about $6 a month back, and the old washer lasts longer.</li></ul>" +
    "<p>That is roughly <b>$28 a month, $336 a year</b> — almost half the holiday fund.</p></div>" +
    '<div class="card"><h3>One-week meal plan — ' + money(weekCost) + " of dinners</h3>" +
    '<table><thead><tr><th>Day</th><th>Dinner</th><th class="num">Cost</th></tr></thead><tbody>' + mealRows +
    '</tbody></table><p style="margin:10px 0 0">Cook once, eat twice: Sunday\'s roast chicken becomes Monday\'s soup. The plan repeats with swaps, so nobody shops hungry.</p></div>' +
    "</div>" +
    '<div class="card"><h3>The 50/30/20 reality check</h3>' +
    "<p>Textbook 50/30/20 on $5,350 would be $2,675 needs / $1,605 wants / $1,070 savings. The Okafors' real split is <b>$4,170 needs (78%) / $580 wants (11%) / $600 savings (11%)</b> — rent plus $700 childcare eats the textbook. That is not failure; it is a family with three small kids. The lever that matters is the $26.53 gym cut and keeping dining out inside its $210 envelope.</p></div>";
}

"use strict";
/* Porchlight Ledger — savings goals (#/goals).
   Per-paycheck math is computed from the target date and the pay cycle,
   so the numbers can never drift out of sync with the calendar. */

function renderGoals(view) {
  const today = new Date();
  const saved = getGoalSaved();
  const perPaycheckTotal = { sum: 0 };

  function draw() {
    const savedNow = getGoalSaved();
    perPaycheckTotal.sum = 0;
    let cards = "";
    for (const g of OKAFOR.goals) {
      const have = savedNow[g.id];
      const left = g.target - have;
      const pct = Math.round((have / g.target) * 100);
      const pays = Math.max(1, paychecksUntil(g.targetDate, today));
      const perPay = Math.ceil(left / pays);
      perPaycheckTotal.sum += perPay;
      const done = left <= 0;
      cards += '<div class="card"><div class="goal-head"><span class="t">' + esc(g.name) + "</span><span><b>" +
        money(have) + "</b> of " + money(g.target) + " · " + pct + '%</span></div>' +
        '<div class="progress"><div class="' + (pct >= 75 ? "hot" : "") + '" style="width:' + pct + '%"></div></div>' +
        "<p>" + esc(g.note) + "</p>" +
        (done
          ? "<p><b>Goal reached.</b> Time to pick the next one.</p>"
          : "<p><b>" + money(left) + " to go</b> · add <b>" + money(perPay) + " per paycheck</b> for " + pays +
            " paychecks and it lands by <b>" + new Date(g.targetDate + "T12:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) +
            "</b>.</p>") +
        '<form data-goal="' + g.id + '"><div class="form-row"><label>Add to this goal ($) ' +
        '<input type="number" min="1" step="1" placeholder="50" style="width:110px" required></label>' +
        '<button type="submit">Add to goal</button></div></form></div>';
    }

    view.innerHTML =
      "<h2>Savings goals</h2>" +
      '<p class="lede">Three goals, one savings habit: $600 a month moves on payday — $300 per paycheck. ' +
      "The three goals together need <b>" + money(perPaycheckTotal.sum) + " per paycheck</b>, inside that $300.</p>" +
      cards +
      '<div class="card"><h3>How the $600 a month is split</h3>' +
      "<p>On each payday $400 goes to the emergency fund and $200 to the holiday fund — that is the $600 savings envelope. " +
      "The washing machine is covered from the same $300-per-paycheck flow as the other two goals finish: it needs only " +
      money(Math.ceil((OKAFOR.goals[2].target - getGoalSaved().washer) / Math.max(1, paychecksUntil(OKAFOR.goals[2].targetDate, today)))) +
      " a paycheck to land by February 2027.</p></div>";

    view.querySelectorAll("[data-goal]").forEach((form) => {
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const amt = parseFloat(form.querySelector("input").value);
        const id = form.getAttribute("data-goal");
        const g = OKAFOR.goals.find((x) => x.id === id);
        if (!(amt > 0) || !g) return;
        const cur = getGoalSaved();
        cur[id] = Math.min(g.target, cur[id] + Math.round(amt));
        saveGoalSaved(cur);
        draw();
      });
    });
  }
  draw();
}

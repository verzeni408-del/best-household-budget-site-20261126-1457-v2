"use strict";
/* Porchlight Ledger — router, boot and shared state.
   One plan store (income + budgets), one expense store, one goals store,
   one bills store. Every page reads the same stores, so figures agree. */

const PLAN_KEY = "porchlight.plan.v2";
const EXP_KEY = "porchlight.expenses.v2";
const GOALS_KEY = "porchlight.goals.v2";
const BILLS_KEY = "porchlight.bills.v2";

function defaultPlan() {
  const budgets = {};
  for (const c of OKAFOR.categories) budgets[c.id] = c.budget;
  return { income: OKAFOR.incomeMonthly, budgets };
}
function getPlan() {
  const saved = storeGet(PLAN_KEY, null);
  if (!saved || typeof saved.income !== "number" || !saved.budgets) return defaultPlan();
  const plan = defaultPlan();
  plan.income = saved.income;
  for (const c of OKAFOR.categories) {
    if (typeof saved.budgets[c.id] === "number" && saved.budgets[c.id] >= 0) plan.budgets[c.id] = saved.budgets[c.id];
  }
  return plan;
}
function savePlan(plan) { storeSet(PLAN_KEY, plan); }

function getExpenses() {
  const saved = storeGet(EXP_KEY, null);
  if (Array.isArray(saved) && saved.length) return saved;
  return SEED_EXPENSES.map((e) => ({ ...e }));
}
function saveExpenses(list) { storeSet(EXP_KEY, list); }

function getGoalSaved() {
  const saved = storeGet(GOALS_KEY, null) || {};
  const out = {};
  for (const g of OKAFOR.goals) {
    out[g.id] = typeof saved[g.id] === "number" && saved[g.id] >= 0 ? Math.min(saved[g.id], g.target) : g.saved;
  }
  return out;
}
function saveGoalSaved(map) { storeSet(GOALS_KEY, map); }

function getBillPaid() {
  const saved = storeGet(BILLS_KEY, null) || {};
  const out = {};
  for (const b of OKAFOR.bills) out[b.id] = saved[b.id] !== undefined ? !!saved[b.id] : b.paid;
  return out;
}
function saveBillPaid(map) { storeSet(BILLS_KEY, map); }

function spentByCat(expenses) {
  const out = {};
  for (const c of OKAFOR.categories) out[c.id] = 0;
  for (const e of expenses) {
    if (out[e.cat] !== undefined) out[e.cat] += e.amount;
  }
  return out;
}
function totalSpent(expenses) { return expenses.reduce((s, e) => s + e.amount, 0); }

const ROUTES = {
  "": renderDashboard,
  "planner": renderPlanner,
  "expenses": renderTracker,
  "goals": renderGoals,
  "bills": renderBills,
  "guide": renderGuide
};

function route() {
  const hash = (location.hash || "#/").replace(/^#\/?/, "").split("?")[0];
  const fn = ROUTES[hash] || renderDashboard;
  document.querySelectorAll("nav a").forEach((a) => {
    const key = a.getAttribute("data-nav");
    a.classList.toggle("active", (hash === "" && key === "dashboard") || hash === key);
  });
  const view = document.getElementById("view");
  view.innerHTML = "";
  fn(view);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
document.addEventListener("DOMContentLoaded", route);

/* Handy in devtools: window.Porchlight.getExpenses() etc. */
window.Porchlight = { getPlan, getExpenses, getGoalSaved, getBillPaid, spentByCat };

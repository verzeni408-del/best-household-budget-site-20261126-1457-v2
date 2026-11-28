"use strict";
/* Porchlight Ledger — household data for the Okafor family.
   One source of truth: every page reads these numbers, so the dashboard,
   planner, tracker, goals and bills can never disagree with each other.
   Take-home pay $5,350 a month, paid $2,675 every two weeks. */

const OKAFOR = {
  family: "The Okafor Family",
  members: "2 adults + 3 kids (ages 9, 6 and 3)",
  home: "Maple Court, Apt 4B — 3 bedrooms",
  monthLabel: "November 2026",
  incomeMonthly: 5350,
  paycheck: 2675,
  paydayBase: "2026-11-27", // a Friday; paydays repeat every 14 days
  buffer: 500, // checking buffer kept for the Dec 1-3 pinch week
  categories: [
    { id: "rent",          name: "Rent",          budget: 1750, color: "#22364f", group: "needs" },
    { id: "groceries",     name: "Groceries",     budget: 780,  color: "#7a9b76", group: "needs" },
    { id: "utilities",     name: "Utilities",     budget: 340,  color: "#4a7d8f", group: "needs" },
    { id: "transport",     name: "Transport",     budget: 420,  color: "#c98a2e", group: "needs" },
    { id: "childcare",     name: "Childcare",     budget: 700,  color: "#8a6fb8", group: "needs" },
    { id: "subscriptions", name: "Subscriptions", budget: 64,   color: "#b0563a", group: "wants" },
    { id: "dining",        name: "Dining out",    budget: 210,  color: "#c65d3b", group: "wants" },
    { id: "savings",       name: "Savings",       budget: 600,  color: "#2e7d5b", group: "savings" },
    { id: "health",        name: "Health",        budget: 180,  color: "#5b8a6e", group: "needs" },
    { id: "misc",          name: "Misc",          budget: 306,  color: "#a67c52", group: "wants" }
  ],
  trend: [
    { month: "Jun", spent: 5210 }, { month: "Jul", spent: 5280 },
    { month: "Aug", spent: 5195 }, { month: "Sep", spent: 5340 },
    { month: "Oct", spent: 5265 }, { month: "Nov", spent: 5002 }
  ],
  goals: [
    { id: "emergency", name: "Emergency fund", target: 6000, saved: 3850,
      targetDate: "2027-06-30", note: "Six months of rent and bills, so one bad month never becomes a crisis." },
    { id: "holiday", name: "Family holiday", target: 1800, saved: 920,
      targetDate: "2027-03-31", note: "A week at the lake in spring — cabin, fuel and food, no flights." },
    { id: "washer", name: "New washing machine", target: 650, saved: 410,
      targetDate: "2027-02-28", note: "The old one leaks a little more every month. Replace before it floods." }
  ],
  bills: [
    { id: "rent",     name: "Rent — Maple Court Apt 4B", amount: 1750, due: "Dec 1",  day: 1,  paid: true,  note: "Paid Nov 1" },
    { id: "child",    name: "Little Sprouts nursery",    amount: 700,  due: "Dec 2",  day: 2,  paid: true,  note: "Paid Nov 2" },
    { id: "electric", name: "City Power — electric",     amount: 132,  due: "Dec 3",  day: 3,  paid: true,  note: "Nov bill was $132" },
    { id: "stream",   name: "Streaming bundle",          amount: 64,   due: "Dec 5",  day: 5,  paid: true,  note: "Netflix, Spotify, iCloud, gym" },
    { id: "water",    name: "Water & sewer",             amount: 58,   due: "Dec 8",  day: 8,  paid: true,  note: "Nov bill was $58" },
    { id: "internet", name: "Internet — 300 Mbps",       amount: 44,   due: "Dec 12", day: 12, paid: true,  note: "Nov bill was $44" },
    { id: "gas",      name: "Gas heating",               amount: 64,   due: "Dec 15", day: 15, paid: true,  note: "Nov bill was $64" },
    { id: "mobile",   name: "Mobile plan — 2 lines",     amount: 42,   due: "Dec 20", day: 20, paid: true,  note: "Nov bill was $42" }
  ],
  subs: [
    { name: "Netflix (Standard)", cost: 15.49, verdict: "Keep — family movie night every Friday." },
    { name: "Spotify Family",     cost: 11.99, verdict: "Keep — both adults and the 9-year-old use it daily." },
    { name: "iCloud+ 200 GB",    cost: 9.99,  verdict: "Keep — kids' photos and school files live here." },
    { name: "Gym membership",    cost: 26.53, verdict: "Cut — nobody went in October. Park runs are free." }
  ],
  priceBook: [
    { item: "Milk, 1 gallon", price: 3.89 }, { item: "Eggs, dozen", price: 4.20 },
    { item: "Rice, 1 lb", price: 0.89 }, { item: "Chicken thighs, 1 lb", price: 2.49 },
    { item: "Ground beef, 1 lb", price: 4.99 }, { item: "Bread loaf", price: 2.79 },
    { item: "Bananas, 1 lb", price: 0.69 }, { item: "Pasta, 1 lb", price: 1.29 },
    { item: "Peanut butter, 16 oz", price: 3.49 }, { item: "Cheddar, 1 lb", price: 4.59 },
    { item: "Oats, 42 oz", price: 4.19 }, { item: "Frozen peas, 2 lb", price: 2.19 }
  ],
  meals: [
    { day: "Mon", meal: "Lentil soup + bread", cost: 11 },
    { day: "Tue", meal: "Chicken thighs, rice & peas", cost: 16 },
    { day: "Wed", meal: "Pasta bake with cheddar", cost: 13 },
    { day: "Thu", meal: "Beef tacos + beans", cost: 18 },
    { day: "Fri", meal: "Homemade pizza night", cost: 14 },
    { day: "Sat", meal: "Slow-cooker stew", cost: 17 },
    { day: "Sun", meal: "Roast chicken + leftovers", cost: 19 }
  ]
};

/* November 2026 expenses, as logged. Category sums (rent 1750, groceries 612,
   utilities 340, transport 366, childcare 700, subscriptions 64, dining 187,
   savings 600, health 142, misc 241) add to $5,002 spent of $5,350. */
const SEED_EXPENSES = [
  { id: "e01", date: "2026-11-01", cat: "rent",          what: "Rent — Maple Court Apt 4B", amount: 1750 },
  { id: "e02", date: "2026-11-02", cat: "groceries",     what: "GreenMart weekly shop", amount: 148 },
  { id: "e03", date: "2026-11-02", cat: "transport",     what: "Fuel — Shell", amount: 52 },
  { id: "e04", date: "2026-11-02", cat: "childcare",     what: "Little Sprouts nursery — November", amount: 700 },
  { id: "e05", date: "2026-11-03", cat: "utilities",     what: "City Power — electric", amount: 132 },
  { id: "e06", date: "2026-11-04", cat: "health",        what: "Pharmacy — kids' vitamins", amount: 38 },
  { id: "e07", date: "2026-11-05", cat: "utilities",     what: "Water & sewer", amount: 58 },
  { id: "e08", date: "2026-11-05", cat: "subscriptions", what: "Netflix (Standard)", amount: 15.49 },
  { id: "e09", date: "2026-11-05", cat: "subscriptions", what: "Spotify Family", amount: 11.99 },
  { id: "e10", date: "2026-11-05", cat: "subscriptions", what: "iCloud+ 200 GB", amount: 9.99 },
  { id: "e11", date: "2026-11-05", cat: "subscriptions", what: "Gym membership", amount: 26.53 },
  { id: "e12", date: "2026-11-06", cat: "transport",     what: "Fuel — Shell", amount: 48 },
  { id: "e13", date: "2026-11-07", cat: "dining",        what: "Pizza night — takeaway", amount: 46 },
  { id: "e14", date: "2026-11-08", cat: "misc",          what: "Kids' school supplies", amount: 57 },
  { id: "e15", date: "2026-11-09", cat: "groceries",     what: "GreenMart weekly shop", amount: 162 },
  { id: "e16", date: "2026-11-10", cat: "transport",     what: "Bus passes x2", amount: 96 },
  { id: "e17", date: "2026-11-11", cat: "health",        what: "Dentist copay — checkup", amount: 64 },
  { id: "e18", date: "2026-11-12", cat: "utilities",     what: "Gas heating", amount: 64 },
  { id: "e19", date: "2026-11-13", cat: "savings",       what: "Auto-transfer — emergency fund", amount: 400 },
  { id: "e20", date: "2026-11-14", cat: "transport",     what: "Fuel — Shell", amount: 54 },
  { id: "e21", date: "2026-11-14", cat: "dining",        what: "Noodle house — family dinner", amount: 58 },
  { id: "e22", date: "2026-11-15", cat: "misc",          what: "Haircuts (3)", amount: 66 },
  { id: "e23", date: "2026-11-16", cat: "groceries",     what: "GreenMart + bulk rice", amount: 141 },
  { id: "e24", date: "2026-11-18", cat: "utilities",     what: "Internet — 300 Mbps", amount: 44 },
  { id: "e25", date: "2026-11-19", cat: "health",        what: "Pharmacy — cold medicine", amount: 40 },
  { id: "e26", date: "2026-11-20", cat: "transport",     what: "Fuel — Shell", amount: 51 },
  { id: "e27", date: "2026-11-20", cat: "utilities",     what: "Mobile plan — 2 lines", amount: 42 },
  { id: "e28", date: "2026-11-21", cat: "dining",        what: "Takeaway tacos", amount: 39 },
  { id: "e29", date: "2026-11-22", cat: "misc",          what: "Household — detergent & bulbs", amount: 49 },
  { id: "e30", date: "2026-11-23", cat: "groceries",     what: "GreenMart weekly shop", amount: 161 },
  { id: "e31", date: "2026-11-24", cat: "transport",     what: "Car wash + parking", amount: 65 },
  { id: "e32", date: "2026-11-26", cat: "misc",          what: "Birthday gift — nephew", amount: 69 },
  { id: "e33", date: "2026-11-27", cat: "savings",       what: "Auto-transfer — holiday fund", amount: 200 },
  { id: "e34", date: "2026-11-27", cat: "dining",        what: "Burger joint — Friday treat", amount: 44 }
];

/* ---- small shared helpers (no libraries, no network) ---- */
function money(n) {
  const v = Math.round(n * 100) / 100;
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
function money2(n) {
  return "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function catById(id) { return OKAFOR.categories.find((c) => c.id === id); }
function budgetTotal() { return OKAFOR.categories.reduce((s, c) => s + c.budget, 0); }
function groupSum(group, field) {
  return OKAFOR.categories.filter((c) => c.group === group).reduce((s, c) => s + c[field], 0);
}
function daysLeftInMonth(d) {
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return last - d.getDate() + 1; // today counts
}
function nextPayday(from) {
  const base = new Date(OKAFOR.paydayBase + "T12:00:00");
  const day = 86400000;
  let n = base;
  while (n <= from) n = new Date(n.getTime() + 14 * day);
  return n;
}
function paychecksUntil(targetDateStr, from) {
  const target = new Date(targetDateStr + "T12:00:00");
  const day = 86400000;
  let n = nextPayday(from);
  let count = 0;
  while (n <= target) { count++; n = new Date(n.getTime() + 14 * day); }
  return count;
}
function fmtDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function storeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function storeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: keep going */ }
}

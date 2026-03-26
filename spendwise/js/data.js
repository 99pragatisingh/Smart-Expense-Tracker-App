/**
 * data.js
 * ─────────────────────────────────────────────────────────
 * Simulates a Room Database using localStorage.
 * Provides CRUD helpers for transactions.
 */

'use strict';

/* ── Constants ─────────────────────────────────────────── */
const STORAGE_KEY = 'sw_transactions';

const CAT_COLORS = {
  Food:          '#f0c060',
  Transport:     '#60c0f0',
  Shopping:      '#f06090',
  Bills:         '#a060f0',
  Health:        '#60f0a0',
  Entertainment: '#f09060',
  Education:     '#60a0f0',
  Salary:        '#40e0a0',
  Other:         '#a0a0c0',
};

const CAT_EMOJI = {
  Food:          '🍔',
  Transport:     '🚗',
  Shopping:      '🛍️',
  Bills:         '💡',
  Health:        '🏥',
  Entertainment: '🎬',
  Education:     '📚',
  Salary:        '💼',
  Other:         '📦',
};

/* ── In-memory store (mirrors localStorage) ────────────── */
let db = [];

/* ── Persistence helpers ───────────────────────────────── */
function dbLoad() {
  try {
    db = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (e) {
    db = [];
  }
}

function dbSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/* ── CRUD ──────────────────────────────────────────────── */

/**
 * Insert a new transaction.
 * @param {Object} tx – { type, amount, desc, date, category, payment }
 * @returns {Object} the stored transaction with generated id
 */
function dbInsert(tx) {
  const record = { ...tx, id: Date.now().toString() + Math.random().toString(36).slice(2) };
  db.unshift(record);
  dbSave();
  return record;
}

/**
 * Delete a transaction by id.
 * @param {string} id
 */
function dbDelete(id) {
  db = db.filter(t => t.id !== id);
  dbSave();
}

/** Wipe all transactions. */
function dbClear() {
  db = [];
  dbSave();
}

/**
 * Return transactions filtered to a specific month.
 * @param {Date} monthDate – any date in the target month
 * @returns {Array}
 */
function dbGetMonth(monthDate) {
  const y = monthDate.getFullYear();
  const m = monthDate.getMonth();
  return db.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === y && d.getMonth() === m;
  });
}

/* ── Seed data (runs once on first visit) ──────────────── */
function seedIfEmpty() {
  if (db.length) return;

  const now = new Date();
  const y   = now.getFullYear();
  const mo  = String(now.getMonth() + 1).padStart(2, '0');

  const seeds = [
    { type:'income',  amount:55000, desc:'Monthly Salary',       category:'Salary',        payment:'Net Banking', date:`${y}-${mo}-01` },
    { type:'expense', amount:12000, desc:'House Rent',            category:'Bills',         payment:'Net Banking', date:`${y}-${mo}-02` },
    { type:'expense', amount:3200,  desc:'BigBazaar Groceries',   category:'Food',          payment:'UPI',         date:`${y}-${mo}-05` },
    { type:'expense', amount:890,   desc:'Swiggy Orders',         category:'Food',          payment:'UPI',         date:`${y}-${mo}-07` },
    { type:'expense', amount:2000,  desc:'Petrol',                category:'Transport',     payment:'Cash',        date:`${y}-${mo}-10` },
    { type:'expense', amount:1560,  desc:'Electricity Bill',      category:'Bills',         payment:'UPI',         date:`${y}-${mo}-12` },
    { type:'expense', amount:499,   desc:'Netflix Subscription',  category:'Entertainment', payment:'Card',        date:`${y}-${mo}-14` },
    { type:'expense', amount:2400,  desc:'Amazon Purchase',       category:'Shopping',      payment:'Card',        date:`${y}-${mo}-16` },
    { type:'expense', amount:600,   desc:'Doctor Visit',          category:'Health',        payment:'Cash',        date:`${y}-${mo}-18` },
  ];

  seeds.forEach(s => dbInsert(s));
}

/* ── Utility ───────────────────────────────────────────── */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function formatINR(amount) {
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/* ── Bootstrap ─────────────────────────────────────────── */
dbLoad();
seedIfEmpty();

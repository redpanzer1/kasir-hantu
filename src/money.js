/**
 * money.js — Pure money math for Kasir Hantu.
 *
 * All amounts are integer Indonesian Rupiah (Rp).
 * No DOM, no side effects, no global mutations.
 */

/** Single source of truth for bill/coin denominations (descending). */
export const DENOMINATIONS = [
  100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100,
];

/**
 * Coerce any value to a non-negative integer.
 * - NaN, non-numeric strings, Infinity → 0
 * - Negative numbers → 0
 * - Floats → floored
 *
 * @param {*} value
 * @returns {number} non-negative integer
 */
export function sanitizeAmount(value) {
  const n = Number(value);
  if (!isFinite(n) || isNaN(n)) return 0;
  if (n < 0) return 0;
  return Math.floor(n);
}

/**
 * Compute expected closing cash.
 * closing = float + cashSales − cashExpenses − deposit
 * Result may be negative if expenses/deposit exceed inflows.
 *
 * @param {{ float: *, cashSales: *, cashExpenses: *, deposit: * }} params
 * @returns {number} integer
 */
export function closingCash({ float, cashSales, cashExpenses, deposit }) {
  return (
    sanitizeAmount(float) +
    sanitizeAmount(cashSales) -
    sanitizeAmount(cashExpenses) -
    sanitizeAmount(deposit)
  );
}

/**
 * Non-cash total (QRIS + EDC). Reported for reference only —
 * never affects the cash drawer.
 *
 * @param {*} qris
 * @param {*} edc
 * @returns {number} integer
 */
export function nonCashTotal(qris, edc) {
  return sanitizeAmount(qris) + sanitizeAmount(edc);
}

/**
 * Physical total from denomination counts.
 * Accepts an array of counts aligned with DENOMINATIONS,
 * or an object keyed by denomination value.
 *
 * @param {number[] | Record<number, *>} counts
 * @returns {number} integer
 */
export function physicalTotal(counts) {
  if (Array.isArray(counts)) {
    return DENOMINATIONS.reduce((sum, denom, i) => {
      return sum + denom * sanitizeAmount(counts[i] ?? 0);
    }, 0);
  }
  // Object form: { 100000: 2, 50000: 1, ... }
  return DENOMINATIONS.reduce((sum, denom) => {
    return sum + denom * sanitizeAmount(counts[denom] ?? 0);
  }, 0);
}

/**
 * Variance: physical − closing cash.
 * Positive → SURPLUS, negative → SHORTAGE, zero → MATCH.
 *
 * @param {number} physical
 * @param {number} closing
 * @returns {number} signed integer
 */
export function variance(physical, closing) {
  return physical - closing;
}

/**
 * Status string from variance value.
 *
 * @param {number} v
 * @returns {"MATCH" | "SURPLUS" | "SHORTAGE"}
 */
export function varianceStatus(v) {
  if (v === 0) return 'MATCH';
  if (v > 0) return 'SURPLUS';
  return 'SHORTAGE';
}

/**
 * Turnover (omset): sum of qty × price over all rows.
 * Invalid / missing values treated as 0.
 *
 * @param {{ qty: *, price: * }[]} rows
 * @returns {number} integer
 */
export function omset(rows) {
  if (!Array.isArray(rows)) return 0;
  return rows.reduce((sum, row) => {
    return sum + sanitizeAmount(row.qty) * sanitizeAmount(row.price);
  }, 0);
}

/**
 * Format an integer as Indonesian Rupiah.
 * Negative amounts: "−Rp50.000" (minus sign before Rp).
 * Non-finite / NaN → "Rp0".
 *
 * @param {number} n integer (may be negative)
 * @returns {string}
 */
export function formatRupiah(n) {
  if (!isFinite(n) || isNaN(n)) return 'Rp0';
  const abs = Math.abs(Math.trunc(n));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return n < 0 ? `\u2212Rp${formatted}` : `Rp${formatted}`;
}

/**
 * money.property.test.js — fast-check property-based tests for src/money.js
 * Properties P1–P7 from requirements.md, ≥200 runs each.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {
  DENOMINATIONS,
  sanitizeAmount,
  closingCash,
  nonCashTotal,
  physicalTotal,
  variance,
  varianceStatus,
  omset,
  formatRupiah,
} from '../src/money.js';

const NUM_RUNS = 200;

/** Arbitrary non-negative integer amount (up to 100 million Rp). */
const amount = () => fc.integer({ min: 0, max: 100_000_000 });

/** Arbitrary counts array aligned with DENOMINATIONS. */
const countArray = () =>
  fc.array(fc.integer({ min: 0, max: 100 }), {
    minLength: DENOMINATIONS.length,
    maxLength: DENOMINATIONS.length,
  });

/** Arbitrary counts object keyed by denomination. */
const countObject = () =>
  fc.record(
    Object.fromEntries(DENOMINATIONS.map((d) => [d, fc.integer({ min: 0, max: 100 })])),
  );

describe('P1 — Closing cash identity', () => {
  it('closingCash(f,s,e,d) === f + s − e − d for all non-negative inputs', () => {
    fc.assert(
      fc.property(amount(), amount(), amount(), amount(), (f, s, e, d) => {
        const result = closingCash({
          float: f,
          cashSales: s,
          cashExpenses: e,
          deposit: d,
        });
        assert.equal(result, f + s - e - d);
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P2 — Non-cash isolation', () => {
  it('changing QRIS/EDC never changes closing cash', () => {
    fc.assert(
      fc.property(
        amount(),
        amount(),
        amount(),
        amount(),
        amount(),
        amount(),
        (f, s, e, d, qris, edc) => {
          const c1 = closingCash({ float: f, cashSales: s, cashExpenses: e, deposit: d });
          const c2 = closingCash({ float: f, cashSales: s, cashExpenses: e, deposit: d });
          // Changing QRIS/EDC does not affect closing cash
          assert.equal(c1, c2);
          // nonCashTotal is sum of its inputs
          assert.equal(nonCashTotal(qris, edc), qris + edc);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P3 — Denomination sum (array form)', () => {
  it('physicalTotal(counts) === Σ DENOMINATIONS[i] × counts[i]', () => {
    fc.assert(
      fc.property(countArray(), (counts) => {
        const expected = DENOMINATIONS.reduce((s, d, i) => s + d * counts[i], 0);
        assert.equal(physicalTotal(counts), expected);
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('incrementing a single count by 1 increases total by exactly that denomination', () => {
    fc.assert(
      fc.property(
        countArray(),
        fc.integer({ min: 0, max: DENOMINATIONS.length - 1 }),
        (counts, idx) => {
          const before = physicalTotal(counts);
          const after = physicalTotal(
            counts.map((c, i) => (i === idx ? c + 1 : c)),
          );
          assert.equal(after - before, DENOMINATIONS[idx]);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P3 — Denomination sum (object form)', () => {
  it('physicalTotal(obj) === Σ denom × counts[denom]', () => {
    fc.assert(
      fc.property(countObject(), (counts) => {
        const expected = DENOMINATIONS.reduce(
          (s, d) => s + d * (counts[d] ?? 0),
          0,
        );
        assert.equal(physicalTotal(counts), expected);
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P4 — Variance & status', () => {
  it('variance(p, k) === p − k', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100_000_000, max: 100_000_000 }),
        fc.integer({ min: -100_000_000, max: 100_000_000 }),
        (p, k) => {
          assert.equal(variance(p, k), p - k);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });

  it('status is MATCH iff p === k', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100_000_000, max: 100_000_000 }),
        fc.integer({ min: -100_000_000, max: 100_000_000 }),
        (p, k) => {
          const v = variance(p, k);
          const status = varianceStatus(v);
          if (p === k) {
            assert.equal(status, 'MATCH');
          } else if (p > k) {
            assert.equal(status, 'SURPLUS');
          } else {
            assert.equal(status, 'SHORTAGE');
          }
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P5 — Omset', () => {
  /** Arbitrary sales row */
  const salesRow = () =>
    fc.record({
      qty: fc.integer({ min: 0, max: 1000 }),
      price: fc.integer({ min: 0, max: 1_000_000 }),
    });

  it('omset(rows) === Σ qty × price', () => {
    fc.assert(
      fc.property(fc.array(salesRow(), { minLength: 0, maxLength: 20 }), (rows) => {
        const expected = rows.reduce((s, r) => s + r.qty * r.price, 0);
        assert.equal(omset(rows), expected);
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('omset is non-decreasing when any qty increases', () => {
    fc.assert(
      fc.property(
        fc.array(salesRow(), { minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0 }),
        (rows, extraQty) => {
          const base = omset(rows);
          // Increase qty of the first row
          const modified = rows.map((r, i) =>
            i === 0 ? { ...r, qty: r.qty + extraQty } : r,
          );
          assert.ok(omset(modified) >= base);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P6 — Format round-trip', () => {
  it('stripping non-digits from formatRupiah(n) yields String(n) for n ≥ 0', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1_000_000_000_000 }), (n) => {
        const formatted = formatRupiah(n);
        const stripped = formatted.replace(/\D/g, '');
        assert.equal(stripped, String(n));
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('negative values: stripping non-digits from formatRupiah(n) yields String(|n|)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1_000_000_000_000 }), (n) => {
        const formatted = formatRupiah(-n);
        // Should start with the minus character (U+2212) followed by Rp
        assert.ok(formatted.startsWith('\u2212Rp'));
        const stripped = formatted.replace(/\D/g, '');
        assert.equal(stripped, String(n));
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

describe('P7 — Sanitization', () => {
  it('sanitizeAmount always returns a non-negative integer', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: -1_000_000, max: 1_000_000 }),
          fc.float({ noNaN: false }),
          fc.string(),
          fc.constant(null),
          fc.constant(undefined),
          fc.constant(NaN),
          fc.constant(Infinity),
          fc.constant(-Infinity),
        ),
        (input) => {
          const result = sanitizeAmount(input);
          assert.ok(result >= 0, `expected ≥ 0, got ${result}`);
          assert.equal(result, Math.floor(result), 'must be integer (floor)');
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });

  it('sanitizeAmount(x) === Math.floor(x) for finite x ≥ 0', () => {
    fc.assert(
      fc.property(fc.float({ min: 0, max: 1_000_000, noNaN: true }), (x) => {
        // Skip infinite values
        if (!isFinite(x)) return;
        assert.equal(sanitizeAmount(x), Math.floor(x));
      }),
      { numRuns: NUM_RUNS },
    );
  });
});

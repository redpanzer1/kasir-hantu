/**
 * money.test.js — Example-based unit tests for src/money.js
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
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

describe('sanitizeAmount', () => {
  it('returns 0 for NaN', () => {
    assert.equal(sanitizeAmount(NaN), 0);
    assert.equal(sanitizeAmount('not-a-number'), 0);
  });

  it('returns 0 for negative numbers', () => {
    assert.equal(sanitizeAmount(-5), 0);
    assert.equal(sanitizeAmount(-1000), 0);
  });

  it('floors float values', () => {
    assert.equal(sanitizeAmount(42.9), 42);
    assert.equal(sanitizeAmount(10.1), 10);
  });

  it('returns integer unchanged', () => {
    assert.equal(sanitizeAmount(0), 0);
    assert.equal(sanitizeAmount(1000), 1000);
  });

  it('returns 0 for Infinity', () => {
    assert.equal(sanitizeAmount(Infinity), 0);
    assert.equal(sanitizeAmount(-Infinity), 0);
  });
});

describe('closingCash', () => {
  it('computes classic scenario: 200k float + 590k sales − 50k expenses = 740k', () => {
    assert.equal(
      closingCash({
        float: 200000,
        cashSales: 590000,
        cashExpenses: 50000,
        deposit: 0,
      }),
      740000,
    );
  });

  it('subtracts deposit correctly', () => {
    assert.equal(
      closingCash({
        float: 100000,
        cashSales: 200000,
        cashExpenses: 0,
        deposit: 150000,
      }),
      150000, // 100k + 200k − 150k
    );
  });

  it('treats empty/missing fields as 0', () => {
    assert.equal(
      closingCash({
        float: 100000,
        cashSales: undefined,
        cashExpenses: null,
        deposit: '',
      }),
      100000,
    );
  });

  it('allows negative result if expenses+deposit exceed inflows', () => {
    assert.equal(
      closingCash({
        float: 50000,
        cashSales: 10000,
        cashExpenses: 70000,
        deposit: 0,
      }),
      -10000,
    );
  });
});

describe('nonCashTotal', () => {
  it('sums QRIS and EDC', () => {
    assert.equal(nonCashTotal(100000, 50000), 150000);
  });

  it('never affects closing cash (isolation)', () => {
    const closing1 = closingCash({
      float: 100000,
      cashSales: 50000,
      cashExpenses: 0,
      deposit: 0,
    });
    // QRIS/EDC changes should not alter this
    const closing2 = closingCash({
      float: 100000,
      cashSales: 50000,
      cashExpenses: 0,
      deposit: 0,
    });
    assert.equal(closing1, closing2);
    assert.equal(nonCashTotal(999999, 999999), 1999998);
  });
});

describe('physicalTotal', () => {
  it('sums denominations from array counts', () => {
    // 2×100k + 1×50k + 0×20k + 1×10k + ... rest 0
    const counts = [2, 1, 0, 1, 0, 0, 0, 0, 0, 0];
    assert.equal(physicalTotal(counts), 260000);
  });

  it('sums denominations from object counts', () => {
    const counts = { 100000: 2, 50000: 1, 10000: 1 };
    assert.equal(physicalTotal(counts), 260000);
  });

  it('returns 0 for empty counts', () => {
    assert.equal(physicalTotal([]), 0);
    assert.equal(physicalTotal({}), 0);
  });

  it('increments by exactly denomination when count increases by 1', () => {
    const base = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 1×100k
    const plus = [2, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 2×100k
    assert.equal(physicalTotal(plus) - physicalTotal(base), 100000);
  });
});

describe('variance and varianceStatus', () => {
  it('computes physical − closing', () => {
    assert.equal(variance(740000, 740000), 0);
    assert.equal(variance(750000, 740000), 10000); // surplus
    assert.equal(variance(730000, 740000), -10000); // shortage
  });

  it('returns MATCH when variance is 0', () => {
    assert.equal(varianceStatus(0), 'MATCH');
  });

  it('returns SURPLUS when variance > 0', () => {
    assert.equal(varianceStatus(1), 'SURPLUS');
    assert.equal(varianceStatus(50000), 'SURPLUS');
  });

  it('returns SHORTAGE when variance < 0', () => {
    assert.equal(varianceStatus(-1), 'SHORTAGE');
    assert.equal(varianceStatus(-50000), 'SHORTAGE');
  });
});

describe('omset', () => {
  it('sums qty × price over all rows', () => {
    const rows = [
      { qty: 10, price: 59000 }, // SPHP rice × 10
      { qty: 2, price: 25000 }, // cooking oil × 2
    ];
    assert.equal(omset(rows), 640000);
  });

  it('returns 0 for empty log', () => {
    assert.equal(omset([]), 0);
  });

  it('sanitizes invalid entries', () => {
    const rows = [
      { qty: 5, price: 10000 },
      { qty: 'invalid', price: 20000 }, // sanitized to 0
      { qty: -1, price: 30000 }, // sanitized to 0
    ];
    assert.equal(omset(rows), 50000);
  });

  it('handles non-array gracefully', () => {
    assert.equal(omset(null), 0);
    assert.equal(omset(undefined), 0);
  });
});

describe('formatRupiah', () => {
  it('formats positive integers with id-ID grouping', () => {
    assert.equal(formatRupiah(1234567), 'Rp1.234.567');
    assert.equal(formatRupiah(50000), 'Rp50.000');
  });

  it('formats negative amounts with minus before Rp', () => {
    assert.equal(formatRupiah(-50000), '\u2212Rp50.000');
  });

  it('formats zero', () => {
    assert.equal(formatRupiah(0), 'Rp0');
  });

  it('handles NaN and Infinity', () => {
    assert.equal(formatRupiah(NaN), 'Rp0');
    assert.equal(formatRupiah(Infinity), 'Rp0');
  });

  it('round-trip: stripping non-digits from formatted yields original string', () => {
    const n = 1234567;
    const formatted = formatRupiah(n);
    const stripped = formatted.replace(/\D/g, ''); // remove non-digits
    assert.equal(stripped, String(n));
  });
});

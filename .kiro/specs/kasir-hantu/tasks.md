# Tasks — Kasir Hantu

- [x] 1. Scaffold: `package.json` (type module, test script, fast-check
      devDependency), empty `index.html`, `styles.css`, `src/money.js`,
      `src/app.js`. Verify `npm test` runs (even with a placeholder test).
- [x] 2. Implement `src/money.js` per design.md: `DENOMINATIONS`,
      `sanitizeAmount`, `closingCash`, `nonCashTotal`, `physicalTotal`,
      `variance`, `varianceStatus`, `omset`, `formatRupiah`.
- [x] 3. Write `tests/money.test.js` (example-based) covering Requirements
      1–4 and 6, including the 200.000 + 590.000 − 50.000 = 740.000 scenario.
- [x] 4. Write `tests/money.property.test.js` implementing correctness
      properties P1–P7 with fast-check (≥200 runs each). All green.
- [x] 5. Build `index.html`: header with inline-SVG ghost mascot, Shift
      Figures form, Denomination Counter container, Sales Log, aria-live
      result banner, footer explaining KDKMP/SPHP/QRIS terms.
- [x] 6. Build `styles.css`: haunted dark theme, pumpkin accents, ghost
      float + mood animations, reduced-motion support, responsive layout,
      ≥44px inputs, contrast ≥ 4.5:1.
- [x] 7. Implement `src/app.js`: generate denomination rows, live
      recompute, sales-log add/remove + SPHP preset + "use omset as cash
      sales", ghost mood switching (idle/happy/panic).
- [x] 8. Manual verification: serve locally, walk the full flow
      (enter figures → count cash → MATCH; break the count → SHORTAGE;
      add SPHP rows → omset). Fix any defect; re-run `npm test`.
- [x] 9. Write `README.md` (features, run instructions, architecture,
      how Kiro was used) and `LICENSE` (MIT).

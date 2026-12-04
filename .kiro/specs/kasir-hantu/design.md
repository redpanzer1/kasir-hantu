# Design — Kasir Hantu

## Overview
Static single-page app. A pure money core (`src/money.js`) holds every
calculation; a thin DOM layer (`src/app.js`) renders state. The split lets
Node test the exact code the browser runs — no duplication, no build step.

## Architecture

```
index.html ──loads──▶ src/app.js ──imports──▶ src/money.js
   │                      │                        ▲
   └── styles.css         └── DOM events           │ node --test
                                              tests/*.test.js
```

### `src/money.js` (pure, no DOM)
- `DENOMINATIONS` — `[100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100]`
- `sanitizeAmount(value)` — coerce any input to a non-negative integer
  (NaN/negative/non-numeric → 0; floats floored).
- `closingCash({float, cashSales, cashExpenses, deposit})` — integer identity.
- `nonCashTotal(qris, edc)` — reported separately, never in closing cash.
- `physicalTotal(counts)` — counts: array aligned with `DENOMINATIONS`
  (or object keyed by denomination); returns Σ denom × sanitized count.
- `variance(physical, closing)` and `varianceStatus(v)` →
  `"MATCH" | "SURPLUS" | "SHORTAGE"`.
- `omset(rows)` — rows of `{qty, price}` → Σ sanitized qty × price.
- `formatRupiah(n)` — `"Rp" + grouped`, minus sign before Rp for negatives.

### `src/app.js` (DOM wiring)
- Builds denomination rows from `DENOMINATIONS`.
- One `recompute()` reads all inputs → calls money.js → renders closing
  cash, non-cash total, physical total, variance, status banner, and sets
  the ghost's mood class (`ghost-happy` / `ghost-panic` / `ghost-idle`).
- Sales log: dynamic rows, preset SPHP button, "use omset as cash sales".
- All listeners use `input` events for live updates.

### `index.html` / `styles.css`
- Sections: header (title + ghost SVG), Shift Figures, Denomination
  Counter, Sales Log, Result banner (aria-live).
- Haunted theme via CSS custom properties; floating ghost keyframes,
  subtle pumpkin glow; `@media (prefers-reduced-motion)` disables motion.
- Responsive: single column on phones, two columns ≥ 900px.

## Testing strategy
- `tests/money.test.js` — examples: the classic closing scenario
  (float 200.000 + cash 590.000 − expenses 50.000 − deposit 0 = 740.000),
  denomination subtotals, status boundaries, formatting.
- `tests/money.property.test.js` — fast-check properties P1–P7 from
  requirements.md, ≥ 200 runs each.
- `npm test` → `node --test tests/`.

## Error handling
- No throwing paths in money.js: every public function sanitizes inputs.
- Empty sales log → omset 0. Empty counts → physical 0 → SHORTAGE shown
  only after the cashier interacts (initial state: neutral "start counting"
  ghost-idle until any count or figure is entered).

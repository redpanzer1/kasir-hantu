# Tech Steering — Kasir Hantu

## Stack (deliberately boring)
- Vanilla HTML + CSS + JavaScript ES modules. No framework, no build step.
  The app must run by opening `index.html` from any static host (GitHub Pages).
- All money math lives in pure functions in `src/money.js` so it can be unit
  tested in Node without a DOM.
- UI wiring lives in `src/app.js`; it imports from `src/money.js` only.
- Tests: Node's built-in test runner (`node --test`) plus `fast-check` for
  property-based tests. `fast-check` is a devDependency only — the shipped
  app has zero runtime dependencies.

## Money rules (non-negotiable)
- Indonesian Rupiah amounts are integers. No floats, no sen (cents).
  Every money function accepts and returns integers; reject or clamp
  non-integer / negative counts at the UI boundary.
- Denominations: 100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100.
- Closing cash = opening float + cash sales − cash expenses − deposit.
- QRIS and EDC totals are reported but NEVER added to closing cash.
- Variance = physical total − closing cash. 0 → MATCH, >0 → SURPLUS,
  <0 → SHORTAGE.
- Format with `Intl.NumberFormat("id-ID")` grouping (dots as thousand
  separators), prefixed "Rp".

## Quality bar
- Every money rule above must be covered by a property-based test, not only
  examples (see `.kiro/specs/kasir-hantu/requirements.md`).
- `npm test` must pass before any commit that touches `src/`.
- Accessible: labels on every input, status announced via `aria-live`,
  color is never the only signal (icons + text too), contrast ≥ 4.5:1
  for body text on the dark haunted theme.
- Performance: no web fonts from CDNs, no images — the ghost and pumpkins
  are inline SVG/CSS so the page works fully offline.

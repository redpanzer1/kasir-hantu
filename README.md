# Kasir Hantu 👻 (Haunted Cashier)

A single-page shift-reconciliation tool for cashiers at Indonesian village cooperatives (KDKMP — Koperasi Desa Merah Putih). Count your cash by denomination, enter shift figures, and get an instant MATCH / SURPLUS / SHORTAGE verdict — with a ghost mascot that reacts to the result.

Built as a [Kiroween Costume Contest 2026](https://kiro.dev) entry.

---

## Live Demo

🔗 **[https://your-username.github.io/kasir-hantu](https://your-username.github.io/kasir-hantu)** ← replace with your deployed URL

---

## Features

- **Shift figures form** — opening float, cash sales, QRIS (non-cash), EDC/card (non-cash), cash expenses, deposit (setoran)
- **Expected closing cash** computed live: `float + cash_sales − expenses − deposit`
- **Denomination counter** — Rp100.000 down to Rp100 coins, generated from a single source-of-truth array
- **Physical cash total** tallied as you type
- **Variance = physical − expected** with a clear MATCH / SURPLUS / SHORTAGE status banner
- **Sales log (omset)** — item × qty × unit price, with a one-click preset for subsidised SPHP Rice at Rp59.000 / 5 kg bag
- **"Use omset as cash sales"** button copies turnover into the cash sales field
- **Ghost mascot** that floats happily on MATCH, panics on any variance, and idles at the start
- **Glossary footer** explaining KDKMP, SPHP, QRIS, setoran, omset, and modal awal for international readers
- **Zero runtime dependencies** — works fully offline after first load; no account, no backend, no build step
- **Accessible** — labeled inputs, `aria-live` result region, icons + text (color is never the only signal), contrast ≥ 4.5:1

---

## Run Locally

No build step required. Serve the directory with any static server:

```bash
# Option A — Node
npx serve .

# Option B — Python
python3 -m http.server 8080

# Option C — VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

Then open `http://localhost:8080` (or whichever port the server reports).

> **Do not** open `index.html` as a `file://` URL — ES module imports are blocked by browsers in that context.

---

## Run Tests

```bash
npm install      # installs fast-check (devDependency only)
npm test         # node --test
```

The test suite covers:

- `tests/money.test.js` — example-based cases for every money function (closing cash, variance status, denomination totals, omset, Rupiah formatting)
- `tests/money.property.test.js` — fast-check property tests (≥ 200 runs each) for correctness properties P1–P7:
  - **P1** closing cash is always an integer
  - **P2** QRIS and EDC never affect closing cash
  - **P3** variance = physical − expected
  - **P4** status is exactly one of MATCH / SURPLUS / SHORTAGE
  - **P5** physical total equals Σ (denomination × count)
  - **P6** omset equals Σ (qty × unit price)
  - **P7** `formatRupiah` output starts with "Rp" and uses dot thousand-separators

---

## Architecture

```
kasir-hantu/
├── index.html          # Markup, inline SVG ghost, aria-live banner, glossary
├── styles.css          # Haunted dark theme — pumpkin orange, ghost white
├── src/
│   ├── money.js        # Pure functions only — no DOM, no globals
│   └── app.js          # DOM wiring — imports money.js, touches nothing else
├── tests/
│   ├── money.test.js
│   └── money.property.test.js
└── package.json        # test script + fast-check devDependency
```

**`src/money.js`** is the pure core: `DENOMINATIONS`, `sanitizeAmount`, `closingCash`, `nonCashTotal`, `physicalTotal`, `variance`, `varianceStatus`, `omset`, `formatRupiah`. No DOM, no globals. All money amounts are integers (Indonesian Rupiah has no sen).

**`src/app.js`** is the only file that touches the DOM. It imports from `money.js`, generates denomination rows from `DENOMINATIONS` (single source of truth — denominations are never hard-coded in HTML), reads inputs on every `input` event, and updates the result banner and ghost mood.

---

## How Kiro Was Used

This project was built entirely through **Kiro CLI non-interactive chat sessions**.

### Spec-driven development

Work started in `.kiro/specs/kasir-hantu/`:

- **`requirements.md`** — functional requirements, plus seven named correctness properties (P1–P7) written before any code, used to drive the property-based tests
- **`design.md`** — data model, function signatures, component layout, and ghost mood state machine
- **`tasks.md`** — nine tasks checked off one by one as each was implemented and verified

### Steering docs

`.kiro/steering/` holds three persistent instruction files that every agent session inherits automatically:

- `product.md` — what the app is, who uses it, the core user flow
- `tech.md` — the money rules (integer Rupiah, closing-cash formula, variance formula), quality bar, accessibility requirements
- `structure.md` — file layout and conventions (pure `money.js`, DOM-only `app.js`, `DENOMINATIONS` as single source of truth)

Steering kept every session consistent without repeating context.

### Agent hooks

`.kiro/hooks/` wires two automated checks:

- **Test runner hook** — runs `npm test` automatically whenever a file under `src/` is saved, so a failing test surfaces immediately without a manual step
- **Spec guard hook** — when `money.js` is edited, reminds the agent that any new money behavior requires a property test first (spec rule: *new money behaviour ⇒ new property test first, then implementation*)

### Property-based testing with fast-check

The correctness properties in `requirements.md` were written as specifications, then translated directly into fast-check arbitraries. This caught an integer-overflow edge case during development that example tests missed.

### Implementation sessions

Each task ran as a separate Kiro CLI session with `--non-interactive`. The session received the spec files, steering, and the previous session's output as context, implemented one task, and exited. The result was committed before the next session started.

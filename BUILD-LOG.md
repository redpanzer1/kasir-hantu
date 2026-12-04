# Build Log — Kasir Hantu (Kiroween 2026)

Built on 4 December 2026 with **Kiro CLI 3.8.2** (`kiro-cli chat --no-interactive`)
in three sessions. Spec was written and committed *before* any implementation
code (commit `spec: steering, requirements (P1-P7), design, tasks, hooks`).

## Session 1 — Implement tasks 1–7
Prompt (abridged): "Implement the Kasir Hantu spec in this workspace. Read
.kiro/steering/*.md and .kiro/specs/kasir-hantu/{requirements,design,tasks}.md
first. Then complete tasks 1-7 … Run npm test at the end and fix failures
until all tests pass. Check off completed tasks in tasks.md."

What Kiro did:
- Scaffolded `package.json` (ES modules, `node --test` script), installed
  `fast-check` devDependency.
- Implemented `src/money.js` (pure money core per design.md).
- Wrote 26 example-based tests + 15 fast-check property tests covering
  correctness properties P1–P7 (200 runs each).
- First test run failed on the test-runner glob; Kiro fixed the script and
  re-ran: **41/41 tests pass**.
- Built `index.html` (inline-SVG ghost with idle/happy/panic expressions,
  shift form, denomination counter, sales log, aria-live banner, glossary),
  `styles.css` (haunted dark theme, reduced-motion support), `src/app.js`
  (live recompute, SPHP preset, omset copy, ghost mood switching).
- Checked off tasks 1–7 in `tasks.md`.

## Manual verification (task 8)
Served locally and drove the app in headless Chromium (Playwright):
- Float Rp200.000 + cash sales Rp590.000 − expenses Rp50.000 → closing
  **Rp740.000**; QRIS Rp120.000 + EDC Rp80.000 → non-cash **Rp200.000**
  (correctly excluded from closing cash).
- Counted 7×Rp100.000 + 4×Rp10.000 → **MATCH, variance Rp0**, ghost happy.
- Removed one Rp10.000 → **SHORTAGE −Rp10.000**, ghost panicked.
- Found one defect: SPHP preset added qty `''`, so omset stayed Rp0.

## Session 2 — Fix from verification
Prompt (abridged): "Two small fixes from manual verification: SPHP preset
should use qty 1 and focus the qty field; add an inline SVG favicon."
Kiro fixed both; **41/41 tests still pass**; re-verification showed
omset Rp118.000 after two SPHP presets and zero console errors.

## Session 3 — Docs (task 9)
Kiro wrote `README.md` (including "How Kiro was used"), added MIT `LICENSE`,
fixed a footer year typo (2024 → 2026), checked off task 9, final
`npm test`: **41 pass, 0 fail**.

## Test summary
```
ℹ tests 41
ℹ suites 15
ℹ pass 41
ℹ fail 0
```
Property-based tests (fast-check, 200 runs each): closing identity,
non-cash isolation, denomination sum + increment, variance/status,
omset sum + monotonicity, format round-trip, input sanitization.

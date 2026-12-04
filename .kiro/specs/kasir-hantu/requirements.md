# Requirements — Kasir Hantu

## Introduction
Kasir Hantu reconciles a cooperative cashier's shift: it computes the cash
that *should* be in the drawer, totals the cash that *is* in the drawer
(counted by denomination), and reports the variance with a haunted twist.
All amounts are integer Indonesian Rupiah (Rp).

## Glossary
- **Opening float (modal awal)** — cash in the drawer at shift start.
- **Cash sales** — sales paid in physical cash.
- **QRIS / EDC sales** — non-cash sales (QR payments / card terminal).
  Tracked for turnover, never part of drawer cash.
- **Cash expenses** — money paid out of the drawer (e.g. fuel).
- **Deposit (setoran)** — cash handed over / deposited after closing.
- **Closing cash** — expected drawer cash: float + cash sales − expenses − deposit.
- **Physical total** — Σ denomination × count from the denomination counter.
- **Variance (selisih)** — physical total − closing cash.
- **Omset** — turnover: Σ qty × unit price over the sales log.

## Requirements

### Requirement 1 — Closing cash computation
**User story:** As a cashier, I enter my shift figures and immediately see
how much cash should be in the drawer.

#### Acceptance criteria
1. WHEN float, cash sales, cash expenses and deposit are entered THEN the
   system SHALL display closing cash = float + cash sales − expenses − deposit.
2. WHEN QRIS or EDC amounts change THEN closing cash SHALL NOT change
   (non-cash isolation), but a separate "non-cash total" SHALL update.
3. WHEN any field is empty THEN it SHALL be treated as 0.
4. WHEN a negative or non-numeric value is entered THEN the system SHALL
   clamp it to 0 and never display NaN.

### Requirement 2 — Denomination counter
**User story:** As a cashier, I count bills and coins per denomination and
see the physical total without doing arithmetic.

#### Acceptance criteria
1. The counter SHALL offer denominations 100000, 50000, 20000, 10000, 5000,
   2000, 1000, 500, 200, 100 with a count input each.
2. WHEN a count changes THEN the physical total SHALL update to
   Σ denomination × count, and each row SHALL show its subtotal.
3. Counts SHALL be non-negative integers; invalid input clamps to 0.

### Requirement 3 — Variance & status
**User story:** As a cashier, I instantly know whether my count matches.

#### Acceptance criteria
1. The system SHALL display variance = physical total − closing cash.
2. WHEN variance = 0 THEN status SHALL be MATCH (ghost delighted).
3. WHEN variance > 0 THEN status SHALL be SURPLUS; WHEN < 0, SHORTAGE
   (ghost panicked in both cases), with the signed amount shown.
4. Status SHALL be announced via an `aria-live` region and SHALL NOT rely
   on color alone.

### Requirement 4 — Mini sales log & omset
**User story:** As a cashier, I log items sold and see the shift turnover.

#### Acceptance criteria
1. The log SHALL support adding/removing rows of item name, qty, unit price.
2. Omset SHALL equal Σ qty × unit price and update live.
3. A preset button SHALL add "SPHP Rice 5 kg" at Rp59.000.
4. A "use omset as cash sales" action SHALL copy omset into the cash-sales
   field of Requirement 1.

### Requirement 5 — Haunted costume (Costume Contest)
**User story:** As a judge, I see a polished, unforgettable haunted UI that
enhances — never obstructs — the cashier workflow.

#### Acceptance criteria
1. Dark haunted theme: deep night background, pumpkin-orange accents,
   ghost-white text; floating ghost mascot (inline SVG) with smooth
   idle animation and mood changes per Requirement 3.
2. All text remains readable: contrast ≥ 4.5:1, inputs ≥ 44px tall.
3. Animations respect `prefers-reduced-motion`.
4. No external assets: the page works fully offline.

### Requirement 6 — Money formatting
1. Amounts SHALL render as `Rp` + id-ID grouped integer (e.g. Rp1.234.567).
2. Negative variance SHALL render with a leading minus (e.g. −Rp50.000).

## Correctness Properties (property-based tests)

These properties MUST be verified with fast-check over generated inputs,
not only with hand-picked examples:

- **P1 (Closing identity):** For all integers f, s, e, d ≥ 0:
  `closingCash(f,s,e,d) === f + s − e − d`.
- **P2 (Non-cash isolation):** For all inputs, changing QRIS/EDC amounts
  never changes closing cash; `nonCashTotal(q,e) === q + e`.
- **P3 (Denomination sum):** For all count vectors c:
  `physicalTotal(c) === Σ DENOMINATIONS[i] × c[i]`, and incrementing any
  single count by 1 increases the total by exactly that denomination.
- **P4 (Variance & status):** For all physical p and closing k:
  `variance(p,k) === p − k`; status is MATCH iff p = k, SURPLUS iff p > k,
  SHORTAGE iff p < k.
- **P5 (Omset):** For all row sets: `omset(rows) === Σ qty × price`;
  omset is monotonically non-decreasing when any qty increases.
- **P6 (Format round-trip):** For all integers n ≥ 0:
  stripping non-digits from `formatRupiah(n)` yields `String(n)`.
- **P7 (Sanitization):** For all inputs (including negatives, floats,
  NaN, non-numeric strings): `sanitizeAmount` returns a non-negative
  integer, and equals `Math.floor(x)` for finite x ≥ 0.

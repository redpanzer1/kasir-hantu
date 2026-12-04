# Product Steering — Kasir Hantu (Haunted Cashier)

## What this is
Kasir Hantu is a single-page web app that helps cashiers at Indonesian village
cooperatives (KDKMP — Koperasi Desa Merah Putih, "Red-and-White Village
Cooperatives") close their register correctly at the end of a shift.

Real-world context: these cooperatives sell subsidised staples (rice, cooking
oil, LPG) in rural villages. Cashiers count physical cash by hand every night
and must reconcile it against the POS shift report. A mismatch means recounting
until midnight. Kasir Hantu makes that reconciliation instant and — because
this is a Kiroween Costume Contest entry — hauntingly fun.

## Core user flow
1. Enter shift figures: opening float, cash sales, QRIS (Indonesia's QR
   payment standard) sales, EDC (card terminal) sales, cash expenses, and the
   deposit (setoran) handed over.
2. The app computes expected closing cash. QRIS and EDC are non-cash and are
   tracked separately — they never enter the cash drawer.
3. Count physical money by denomination (Rp100.000 down to Rp100 coins).
4. The app shows the variance (physical − expected) and a clear
   MATCH / SURPLUS / SHORTAGE status.
5. A mini sales log (item × qty × price) computes turnover (omset), with a
   preset for subsidised SPHP rice at Rp59.000 per 5 kg bag.
6. A ghost mascot reacts: delighted on MATCH, panicked on any variance.

## Audience & language
- UI language: English (international judges), with short explanations of
  Indonesian cooperative terms (KDKMP, SPHP, QRIS, setoran, omset).
- Users are non-technical cashiers on low-end phones: big tap targets,
  readable type, works offline after first load, no account, no backend.

## Non-goals
- No payments, no wallet, no accounts, no server, no analytics.
- No real personal or cooperative data — demo figures only.
- Not a POS: it reconciles a shift, it does not ring up sales.

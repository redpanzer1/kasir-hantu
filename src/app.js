/**
 * app.js — DOM wiring for Kasir Hantu.
 * Imports from money.js only. No DOM in money.js.
 */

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
} from './money.js';

/* ══════════════════════════════════════════════════════════════════════════
   Denomination counter — generate rows from DENOMINATIONS (single truth)
══════════════════════════════════════════════════════════════════════════ */

const denomTbody = document.getElementById('denom-tbody');

DENOMINATIONS.forEach((denom) => {
  const tr = document.createElement('tr');

  // Label cell
  const tdLabel = document.createElement('td');
  tdLabel.className = 'denom-label';
  tdLabel.textContent = formatRupiah(denom);

  // Count input cell
  const tdCount = document.createElement('td');
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.step = '1';
  input.value = '';
  input.placeholder = '0';
  input.className = 'denom-count-input';
  input.id = `denom-${denom}`;
  input.setAttribute('aria-label', `Count of ${formatRupiah(denom)} bills/coins`);
  input.inputMode = 'numeric';
  tdCount.style.textAlign = 'center';
  tdCount.appendChild(input);

  // Subtotal cell
  const tdSub = document.createElement('td');
  tdSub.className = 'denom-subtotal';
  tdSub.id = `denom-sub-${denom}`;
  tdSub.textContent = 'Rp0';

  tr.appendChild(tdLabel);
  tr.appendChild(tdCount);
  tr.appendChild(tdSub);
  denomTbody.appendChild(tr);

  input.addEventListener('input', recompute);
});

/* ══════════════════════════════════════════════════════════════════════════
   Sales log
══════════════════════════════════════════════════════════════════════════ */

const salesTbody = document.getElementById('sales-tbody');
let rowCounter = 0;

function addSalesRow({ name = '', qty = '', price = '', focusQty = false } = {}) {
  rowCounter++;
  const id = rowCounter;
  const tr = document.createElement('tr');
  tr.dataset.rowId = id;

  // Item name
  const tdName = document.createElement('td');
  tdName.className = 'sales-cell-name';
  const inputName = document.createElement('input');
  inputName.type = 'text';
  inputName.className = 'sales-input sales-input-name';
  inputName.value = name;
  inputName.placeholder = 'Item name';
  inputName.setAttribute('aria-label', 'Item name');
  tdName.appendChild(inputName);

  // Qty
  const tdQty = document.createElement('td');
  tdQty.className = 'sales-cell-qty';
  const inputQty = document.createElement('input');
  inputQty.type = 'number';
  inputQty.className = 'sales-input sales-input-qty';
  inputQty.value = qty;
  inputQty.placeholder = '0';
  inputQty.min = '0';
  inputQty.step = '1';
  inputQty.inputMode = 'numeric';
  inputQty.setAttribute('aria-label', 'Quantity');
  tdQty.appendChild(inputQty);

  // Unit price
  const tdPrice = document.createElement('td');
  tdPrice.className = 'sales-cell-price';
  const inputPrice = document.createElement('input');
  inputPrice.type = 'number';
  inputPrice.className = 'sales-input sales-input-price';
  inputPrice.value = price;
  inputPrice.placeholder = '0';
  inputPrice.min = '0';
  inputPrice.step = '1000';
  inputPrice.inputMode = 'numeric';
  inputPrice.setAttribute('aria-label', 'Unit price in Rupiah');
  tdPrice.appendChild(inputPrice);

  // Subtotal display
  const tdSub = document.createElement('td');
  tdSub.className = 'sales-cell-sub';
  tdSub.textContent = 'Rp0';

  // Remove button
  const tdRemove = document.createElement('td');
  tdRemove.className = 'sales-cell-remove';
  const btnRemove = document.createElement('button');
  btnRemove.type = 'button';
  btnRemove.className = 'btn-remove';
  btnRemove.setAttribute('aria-label', 'Remove row');
  btnRemove.textContent = '✕';
  btnRemove.addEventListener('click', () => {
    tr.remove();
    recompute();
  });
  tdRemove.appendChild(btnRemove);

  tr.appendChild(tdName);
  tr.appendChild(tdQty);
  tr.appendChild(tdPrice);
  tr.appendChild(tdSub);
  tr.appendChild(tdRemove);
  salesTbody.appendChild(tr);

  [inputName, inputQty, inputPrice].forEach((el) =>
    el.addEventListener('input', recompute),
  );

  if (focusQty) {
    inputQty.focus();
  } else {
    inputName.focus();
  }
  recompute();
  return tr;
}

document.getElementById('btn-add-row').addEventListener('click', () => {
  addSalesRow();
});

document.getElementById('btn-sphp-preset').addEventListener('click', () => {
  addSalesRow({ name: 'SPHP Rice 5 kg', qty: '1', price: '59000', focusQty: true });
});

document.getElementById('btn-use-omset').addEventListener('click', () => {
  const totalOmset = computeOmset();
  const cashSalesInput = document.getElementById('input-cash-sales');
  cashSalesInput.value = totalOmset;
  recompute();
});

/* ══════════════════════════════════════════════════════════════════════════
   Ghost mood
══════════════════════════════════════════════════════════════════════════ */

/**
 * @param {"idle"|"happy"|"panic"} mood
 */
function setGhostMood(mood) {
  const container = document.getElementById('ghost-container');
  container.classList.remove('ghost-happy', 'ghost-panic');
  if (mood === 'happy') container.classList.add('ghost-happy');
  if (mood === 'panic') container.classList.add('ghost-panic');

  // Eyes
  document.getElementById('ghost-eyes-happy').style.display = mood === 'happy' ? '' : 'none';
  document.getElementById('ghost-eyes-panic').style.display = mood === 'panic' ? '' : 'none';
  document.getElementById('ghost-eyes-idle').style.display = mood === 'idle' ? '' : 'none';

  // Mouths
  document.getElementById('ghost-mouth-happy').style.display = mood === 'happy' ? '' : 'none';
  document.getElementById('ghost-mouth-panic').style.display = mood === 'panic' ? '' : 'none';
  document.getElementById('ghost-mouth-idle').style.display = mood === 'idle' ? '' : 'none';

  // Accessories
  document.getElementById('ghost-stars').style.display = mood === 'happy' ? '' : 'none';
  document.getElementById('ghost-sweat').style.display = mood === 'panic' ? '' : 'none';
}

/* ══════════════════════════════════════════════════════════════════════════
   Result banner
══════════════════════════════════════════════════════════════════════════ */

function updateResultBanner(varianceValue, status, hasInteracted) {
  const banner = document.getElementById('result-banner');
  const icon = document.getElementById('result-icon');
  const statusEl = document.getElementById('result-status-label');
  const varianceEl = document.getElementById('result-variance');

  // Remove all status classes
  banner.classList.remove('status-match', 'status-surplus', 'status-shortage');

  if (!hasInteracted) {
    icon.textContent = '👻';
    statusEl.textContent = 'Start counting to see your result';
    varianceEl.textContent = '';
    setGhostMood('idle');
    return;
  }

  if (status === 'MATCH') {
    banner.classList.add('status-match');
    icon.textContent = '✅';
    statusEl.textContent = '✦ MATCH — Perfect reconciliation!';
    varianceEl.textContent = 'Variance: Rp0 — the drawer is spot on.';
    setGhostMood('happy');
  } else if (status === 'SURPLUS') {
    banner.classList.add('status-surplus');
    icon.textContent = '⚠️';
    statusEl.textContent = '⚠ SURPLUS — More cash than expected';
    varianceEl.textContent = `Variance: +${formatRupiah(varianceValue)} more than expected.`;
    setGhostMood('panic');
  } else {
    banner.classList.add('status-shortage');
    icon.textContent = '🚨';
    statusEl.textContent = '🚨 SHORTAGE — Less cash than expected';
    varianceEl.textContent = `Variance: ${formatRupiah(varianceValue)} less than expected.`;
    setGhostMood('panic');
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   Helpers: read inputs
══════════════════════════════════════════════════════════════════════════ */

function getAmount(id) {
  return sanitizeAmount(document.getElementById(id).value);
}

function getDenomCounts() {
  return DENOMINATIONS.map((denom) => {
    const el = document.getElementById(`denom-${denom}`);
    return sanitizeAmount(el ? el.value : 0);
  });
}

function computeOmset() {
  const rows = Array.from(salesTbody.querySelectorAll('tr')).map((tr) => {
    const inputs = tr.querySelectorAll('input');
    return {
      qty: sanitizeAmount(inputs[1] ? inputs[1].value : 0),
      price: sanitizeAmount(inputs[2] ? inputs[2].value : 0),
    };
  });
  return omset(rows);
}

/** Returns true if the user has entered anything into denomination or shift inputs. */
function hasInteracted() {
  // Check shift inputs
  const shiftIds = [
    'input-float', 'input-cash-sales', 'input-qris',
    'input-edc', 'input-expenses', 'input-deposit',
  ];
  for (const id of shiftIds) {
    if (document.getElementById(id).value.trim() !== '') return true;
  }
  // Check denom inputs
  for (const denom of DENOMINATIONS) {
    const el = document.getElementById(`denom-${denom}`);
    if (el && el.value.trim() !== '') return true;
  }
  return false;
}

/* ══════════════════════════════════════════════════════════════════════════
   Core recompute — called on every input event
══════════════════════════════════════════════════════════════════════════ */

function recompute() {
  // ── Shift figures ──────────────────────────────────────────────────────
  const float_       = getAmount('input-float');
  const cashSales    = getAmount('input-cash-sales');
  const qris         = getAmount('input-qris');
  const edc          = getAmount('input-edc');
  const cashExpenses = getAmount('input-expenses');
  const deposit      = getAmount('input-deposit');

  const closing    = closingCash({ float: float_, cashSales, cashExpenses, deposit });
  const nonCash    = nonCashTotal(qris, edc);

  document.getElementById('display-closing-cash').textContent = formatRupiah(closing);
  document.getElementById('display-noncash-total').textContent = formatRupiah(nonCash);

  // ── Denomination counter ───────────────────────────────────────────────
  const counts = getDenomCounts();
  let physical = 0;

  DENOMINATIONS.forEach((denom, i) => {
    const count = counts[i];
    const sub = denom * count;
    physical += sub;

    const subCell = document.getElementById(`denom-sub-${denom}`);
    if (subCell) {
      subCell.textContent = formatRupiah(sub);
      subCell.classList.toggle('has-value', count > 0);
    }
  });

  document.getElementById('display-physical-total').textContent = formatRupiah(physical);

  // ── Sales log ──────────────────────────────────────────────────────────
  let totalOmset = 0;
  salesTbody.querySelectorAll('tr').forEach((tr) => {
    const inputs = tr.querySelectorAll('input');
    if (inputs.length < 3) return;
    const qty   = sanitizeAmount(inputs[1].value);
    const price = sanitizeAmount(inputs[2].value);
    const sub   = qty * price;
    totalOmset += sub;

    const subCell = tr.querySelector('.sales-cell-sub');
    if (subCell) {
      subCell.textContent = formatRupiah(sub);
      subCell.classList.toggle('has-value', sub > 0);
    }
  });

  document.getElementById('display-omset').textContent = formatRupiah(totalOmset);

  // ── Variance & status ──────────────────────────────────────────────────
  const v = variance(physical, closing);
  const status = varianceStatus(v);

  updateResultBanner(v, status, hasInteracted());
}

// ── Wire up all shift figure inputs ──────────────────────────────────────
[
  'input-float', 'input-cash-sales', 'input-qris',
  'input-edc', 'input-expenses', 'input-deposit',
].forEach((id) => {
  document.getElementById(id).addEventListener('input', recompute);
});

// ── Initial render ────────────────────────────────────────────────────────
recompute();

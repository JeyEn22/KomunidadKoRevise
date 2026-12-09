const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const cyclePeriod = '2026-11';
const pageSize = 5;
const dayMilliseconds = 24 * 60 * 60 * 1000;
const billingSettings = {
  monthlyDues: 2400,
  dueDay: 15,
  graceDays: 5,
  penaltyRate: 2,
};

function localDate(value) {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const [year, month, day] = String(value).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function localDateValue(value = new Date()) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function nowTimestamp() {
  return new Date().toISOString();
}

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return 'Not provided';
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(localDate(value));
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function formatPeriod(value) {
  return new Intl.DateTimeFormat('en-PH', {
    month: 'long',
    year: 'numeric',
  }).format(localDate(`${value}-01`));
}

function dueDateForPeriod(period, dueDay = billingSettings.dueDay) {
  const [year, month] = period.split('-').map(Number);
  return localDateValue(new Date(year, month, dueDay));
}

function makeAudit(actor, action, reason, occurredAt = nowTimestamp()) {
  return { actor, action, reason, occurredAt };
}

function makeRecord({
  id, accountCode, invoiceNo, resident, property, owner, period, monthlyDues = 2400,
  paidAmount = 0, pendingVerification = false, specialAssessment = 0, adjustments = [],
  payments = [], auditTrail = [], dueDate, graceDays = 5, penaltyRate = 2,
}) {
  return {
    id,
    accountCode,
    invoiceNo,
    resident,
    property,
    owner,
    period,
    monthlyDues,
    paidAmount,
    pendingVerification,
    specialAssessment,
    adjustments,
    payments,
    auditTrail,
    reminders: [],
    dueDate: dueDate || dueDateForPeriod(period),
    graceDays,
    penaltyRate,
  };
}

function getOverdueDays(record) {
  const overdueStart = localDate(record.dueDate);
  overdueStart.setDate(overdueStart.getDate() + record.graceDays + 1);
  const today = localDate(new Date());
  if (today < overdueStart) return 0;
  return Math.floor((today - overdueStart) / dayMilliseconds) + 1;
}

function getLatePenalty(record) {
  const overdueDays = getOverdueDays(record);
  if (!overdueDays || !record.penaltyRate) return 0;
  const penaltyMonths = Math.ceil(overdueDays / 30);
  return Math.round(record.monthlyDues * (record.penaltyRate / 100) * penaltyMonths * 100) / 100;
}

function getTotalDue(record) {
  const adjustments = record.adjustments.reduce((total, adjustment) => total + adjustment.amount, 0);
  return Math.max(0, Math.round((
    record.monthlyDues + getLatePenalty(record) + record.specialAssessment + adjustments
  ) * 100) / 100);
}

function getBalance(record) {
  return Math.max(0, Math.round((getTotalDue(record) - record.paidAmount) * 100) / 100);
}

const records = [
  makeRecord({
    id: 'bill-114-nov', accountCode: 'AG-114', invoiceNo: 'INV-2611-114',
    resident: 'Sofia Cruz', property: 'Blk 04 · Lot 12', owner: 'Sofia Cruz',
    period: '2026-11', paidAmount: 2400,
    payments: [{
      date: '2026-11-10', amount: 2400, method: 'GCash',
      reference: 'GC-981142', receivedBy: 'Maria Lopez', verification: 'Verified',
    }],
    auditTrail: [makeAudit('Maria Lopez', 'Payment verified', 'Matched GCash reference GC-981142.', '2026-11-10T10:42:00')],
  }),
  makeRecord({
    id: 'bill-115-nov', accountCode: 'AG-115', invoiceNo: 'INV-2611-115',
    resident: 'James Reyes', property: 'Blk 12 · Lot 08', owner: 'Maria Santos',
    period: '2026-11',
    auditTrail: [
      makeAudit('Maria Lopez', 'Invoice generated', 'November 2026 monthly association dues.', '2026-11-01T09:00:00'),
      makeAudit('Maria Lopez', 'Reminder sent', 'Friendly reminder sent before the due date.', '2026-12-02T09:30:00'),
    ],
    reminders: ['2026-12-02T09:30:00'],
  }),
  makeRecord({
    id: 'bill-116-nov', accountCode: 'AG-116', invoiceNo: 'INV-2611-116',
    resident: 'Marco Tan', property: 'Blk 08 · Lot 03', owner: 'Marco Tan',
    period: '2026-11', paidAmount: 1200,
    payments: [{
      date: '2026-11-18', amount: 1200, method: 'Cash',
      reference: 'CASH-6116', receivedBy: 'Treasurer', verification: 'Verified',
    }],
    auditTrail: [makeAudit('Treasurer', 'Payment verified', 'Partial cash payment of ₱1,200.00 recorded.', '2026-11-18T14:15:00')],
  }),
  makeRecord({
    id: 'bill-117-oct', accountCode: 'AG-117', invoiceNo: 'INV-2610-117',
    resident: 'Grace Lim', property: 'Blk 03 · Lot 11', owner: 'Grace Lim',
    period: '2026-10', specialAssessment: 500,
    auditTrail: [makeAudit('Maria Lopez', 'Invoice generated', 'October dues with approved gate repair assessment.', '2026-10-01T08:30:00')],
  }),
  makeRecord({
    id: 'bill-119-nov', accountCode: 'AG-119', invoiceNo: 'INV-2611-119',
    resident: 'Anna Dela Cruz', property: 'Blk 09 · Lot 05', owner: 'Anna Dela Cruz',
    period: '2026-11', pendingVerification: true,
    payments: [{
      date: '2026-12-04', amount: 2400, method: 'Bank transfer',
      reference: 'BT-884119', receivedBy: 'Treasurer', verification: 'Pending verification',
    }],
    auditTrail: [makeAudit('Treasurer', 'Payment recorded', 'Bank transfer BT-884119 is awaiting verification.', '2026-12-04T16:05:00')],
  }),
  makeRecord({
    id: 'bill-120-aug', accountCode: 'AG-120', invoiceNo: 'INV-2608-120',
    resident: 'Ramon Garcia', property: 'Blk 10 · Lot 02', owner: 'Ramon Garcia',
    period: '2026-08',
    auditTrail: [makeAudit('Maria Lopez', 'Invoice generated', 'August 2026 monthly association dues.', '2026-08-01T08:30:00')],
  }),
];

export function getBillingPaymentOptions() {
  return records.map((record) => ({
    invoiceNo: record.invoiceNo,
    accountCode: record.accountCode,
    resident: record.resident,
    property: record.property,
    period: record.period,
    amountDue: getTotalDue(record),
    amountPaid: record.paidAmount,
    balance: getBalance(record),
  }));
}

export function confirmInvoicePayment(invoiceNo, payment) {
  const record = records.find((item) => item.invoiceNo === invoiceNo);
  const amount = Number(payment.amount);
  if (!record) throw new Error(`Invoice ${invoiceNo} was not found in the dues preview.`);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Payment amount must be greater than zero.');
  if (amount > getBalance(record)) throw new Error('Payment amount exceeds the invoice balance.');

  const matchingPending = record.payments.find((item) => (
    item.reference === payment.reference && item.verification === 'Pending verification'
  ));
  if (matchingPending) {
    matchingPending.verification = 'Verified';
    matchingPending.receivedBy = payment.recordedBy || 'Treasurer';
    matchingPending.date = payment.date;
    matchingPending.method = payment.method;
  } else {
    record.payments.unshift({
      date: payment.date,
      amount,
      method: payment.method,
      reference: payment.reference,
      receivedBy: payment.recordedBy || 'Treasurer',
      verification: 'Verified',
    });
  }
  record.paidAmount = Math.round((record.paidAmount + amount) * 100) / 100;
  record.pendingVerification = record.payments.some((item) => item.verification === 'Pending verification');
  record.auditTrail.unshift(makeAudit(
    payment.confirmedBy || 'Treasurer',
    'Payment verified',
    `${formatCurrency(amount)} confirmed from payment acknowledgment ${payment.acknowledgmentNo}.`,
  ));
  return getBillingPaymentOptions().find((item) => item.invoiceNo === invoiceNo);
}

export function voidInvoicePayment(invoiceNo, payment) {
  const record = records.find((item) => item.invoiceNo === invoiceNo);
  const amount = Number(payment.amount);
  if (!record) throw new Error(`Invoice ${invoiceNo} was not found in the dues preview.`);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Payment amount must be greater than zero.');
  const matchingPayment = record.payments.find((item) => (
    item.reference === payment.reference && item.verification === 'Verified'
  ));
  if (!matchingPayment || matchingPayment.amount !== amount) {
    throw new Error('The confirmed payment could not be matched to the invoice history.');
  }

  record.paidAmount = Math.max(0, Math.round((record.paidAmount - amount) * 100) / 100);
  matchingPayment.verification = 'Voided';
  record.pendingVerification = record.payments.some((item) => item.verification === 'Pending verification');
  record.auditTrail.unshift(makeAudit(
    payment.voidedBy || 'Treasurer',
    'Confirmed payment voided',
    `${formatCurrency(amount)} reversed from ${payment.acknowledgmentNo}. Reason: ${payment.reason}`,
  ));
  return getBillingPaymentOptions().find((item) => item.invoiceNo === invoiceNo);
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  modalMount.querySelectorAll('.dues-page-modal').forEach((modal) => {
    const instance = bootstrap.Modal.getInstance(modal);
    if (modal.classList.contains('show')) instance?.hide();
    instance?.dispose();
    modal.remove();
  });
  const pageModals = [...mount.querySelectorAll('.dues-page-modal')];
  pageModals.forEach((modal) => modalMount.append(modal));
  window.addEventListener('hashchange', () => {
    pageModals.forEach((modal) => {
      if (modal.classList.contains('show')) bootstrap.Modal.getInstance(modal)?.hide();
    });
  }, { once: true });

  const detailElement = mount.querySelector('#billing-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const setupModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#dues-setup-modal'));
  const generateModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#dues-generate-modal'));
  const remindersModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#dues-reminders-modal'));
  const paymentModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#dues-payment-modal'));
  const adjustModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#dues-adjust-modal'));

  const rows = mount.querySelector('[data-billing-rows]');
  const resultCount = mount.querySelector('[data-billing-result-count]');
  const pageLabel = mount.querySelector('[data-billing-page]');
  const previous = mount.querySelector('[data-billing-prev]');
  const next = mount.querySelector('[data-billing-next]');
  const searchInput = mount.querySelector('[data-billing-search]');
  const statusInput = mount.querySelector('[data-billing-status]');
  const periodInput = mount.querySelector('[data-billing-period]');
  let currentPage = 0;
  let currentSearch = '';
  let currentStatus = 'All';
  let currentPeriod = 'All periods';
  let currentSort = '';
  let sortDirection = 1;
  let selectedRecordId = '';

  function getRecord(id) {
    return records.find((record) => record.id === id);
  }

  function getStatus(record) {
    if (record.pendingVerification) return 'Pending verification';
    const totalDue = getTotalDue(record);
    if (record.paidAmount >= totalDue) return 'Paid';
    if (record.paidAmount > 0) return 'Partially paid';
    const overdueDays = getOverdueDays(record);
    return overdueDays ? `Overdue · ${overdueDays} days` : 'Unpaid';
  }

  function statusKind(status) {
    if (status.startsWith('Overdue')) return 'overdue';
    if (status === 'Pending verification') return 'pending-verification';
    if (status === 'Partially paid') return 'partially-paid';
    return status.toLocaleLowerCase().replaceAll(' ', '-');
  }

  function visibleRecords() {
    let filtered = records.filter((record) => {
      const periodLabel = formatPeriod(record.period);
      const status = getStatus(record);
      const text = [
        record.resident, record.accountCode, record.invoiceNo, record.period, periodLabel,
        record.property, record.owner,
      ].join(' ').toLocaleLowerCase();
      const matchesStatus = currentStatus === 'All'
        || (currentStatus === 'Overdue' ? status.startsWith('Overdue') : status === currentStatus);
      return (!currentSearch || text.includes(currentSearch))
        && matchesStatus
        && (currentPeriod === 'All periods' || record.period === currentPeriod);
    });

    if (currentSort) {
      filtered = filtered.slice().sort((first, second) => {
        let firstValue;
        let secondValue;
        if (currentSort === 'amountDue') {
          firstValue = getTotalDue(first);
          secondValue = getTotalDue(second);
        } else if (currentSort === 'amountPaid') {
          firstValue = first.paidAmount;
          secondValue = second.paidAmount;
        } else if (currentSort === 'status') {
          firstValue = getStatus(first);
          secondValue = getStatus(second);
        } else if (currentSort === 'period') {
          firstValue = first.period;
          secondValue = second.period;
        } else {
          firstValue = first[currentSort];
          secondValue = second[currentSort];
        }
        if (typeof firstValue === 'number' && typeof secondValue === 'number') {
          return (firstValue - secondValue) * sortDirection;
        }
        return String(firstValue ?? '').localeCompare(String(secondValue ?? ''), undefined, { numeric: true }) * sortDirection;
      });
    }
    return filtered;
  }

  function renderRows() {
    const filtered = visibleRecords();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, pageCount - 1);
    const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    rows.innerHTML = visible.length
      ? visible.map((record) => {
        const status = getStatus(record);
        return `<tr>
          <td><span class="billing-account-cell"><strong>${escapeHTML(record.resident)}</strong><small>${escapeHTML(record.accountCode)}</small></span></td>
          <td>${escapeHTML(record.invoiceNo)}</td>
          <td>${escapeHTML(formatPeriod(record.period))}</td>
          <td>${escapeHTML(formatCurrency(getTotalDue(record)))}</td>
          <td>${escapeHTML(formatCurrency(record.paidAmount))}</td>
          <td><span class="billing-status billing-status--${escapeHTML(statusKind(status))}">${escapeHTML(status)}</span></td>
          <td class="text-end"><button class="btn btn-sm btn-light border billing-view-button" type="button" data-view-bill="${escapeHTML(record.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`;
      }).join('')
      : `<tr><td class="empty-table-state" colspan="7"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching billing records</strong><span>Adjust your search or filters and try again.</span></td></tr>`;

    const first = visible.length ? currentPage * pageSize + 1 : 0;
    const last = Math.min((currentPage + 1) * pageSize, filtered.length);
    resultCount.textContent = `Showing ${first}-${last} of ${filtered.length} records`;
    pageLabel.textContent = `${currentPage + 1} / ${pageCount}`;
    previous.closest('.page-item').classList.toggle('disabled', currentPage === 0);
    next.closest('.page-item').classList.toggle('disabled', currentPage >= pageCount - 1);
  }

  function chargeRow(label, amount, reason = '') {
    const reasonMarkup = reason
      ? `<small class="billing-adjustment-reason">${escapeHTML(reason)}</small>`
      : '';
    return `<div class="billing-charge-row"><span>${escapeHTML(label)}${reasonMarkup}</span><strong>${escapeHTML(formatCurrency(amount))}</strong></div>`;
  }

  function renderDetail(record) {
    selectedRecordId = record.id;
    const status = getStatus(record);
    const overdueDays = getOverdueDays(record);
    const adjustmentRows = record.adjustments.length
      ? record.adjustments.map((adjustment) => chargeRow('Adjustment', adjustment.amount, adjustment.reason)).join('')
      : chargeRow('Adjustments', 0);
    const paymentRows = record.payments.length
      ? `<div class="table-responsive"><table class="billing-history-table">
          <thead><tr><th>Date</th><th>Amount</th><th>Method / reference</th><th>Received by</th></tr></thead>
          <tbody>${record.payments.map((payment) => `
            <tr>
              <td>${escapeHTML(formatDate(payment.date))}</td>
              <td>${escapeHTML(formatCurrency(payment.amount))}<small class="d-block text-secondary">${escapeHTML(payment.verification)}</small></td>
              <td>${escapeHTML(payment.method)}<small class="d-block text-secondary">${escapeHTML(payment.reference)}</small></td>
              <td>${escapeHTML(payment.receivedBy)}</td>
            </tr>`).join('')}</tbody>
        </table></div>`
      : '<p class="small text-secondary mb-0">No payments have been recorded for this invoice.</p>';
    const auditRows = record.auditTrail.length
      ? `<ul class="billing-audit-list">${record.auditTrail.slice().sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).map((item) => `
          <li class="billing-audit-item"><div class="billing-audit-copy">
            <strong>${escapeHTML(item.action)}</strong>
            <small>${escapeHTML(item.actor)} · ${escapeHTML(formatDateTime(item.occurredAt))}</small>
            <small>${escapeHTML(item.reason)}</small>
          </div></li>`).join('')}</ul>`
      : '<p class="small text-secondary mb-0">No audit entries yet.</p>';
    const penaltyNote = overdueDays
      ? `<small class="billing-adjustment-reason">Applied after ${record.graceDays}-day grace period · ${overdueDays} days overdue</small>`
      : '<small class="billing-adjustment-reason">No late penalty before the grace period ends.</small>';

    mount.querySelector('[data-billing-detail-heading]').innerHTML = `
      <h2 id="billing-detail-title">${escapeHTML(record.invoiceNo)} · ${escapeHTML(record.resident)}</h2>
      <p>${escapeHTML(record.property)} · Billed to: ${escapeHTML(record.owner)} (owner) · ${escapeHTML(formatPeriod(record.period))}</p>
      <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
        <span class="billing-status billing-status--${escapeHTML(statusKind(status))}">${escapeHTML(status)}</span>
        <span class="small text-secondary">Balance: ${escapeHTML(formatCurrency(getBalance(record)))}</span>
      </div>
      <div class="billing-drawer-actions">
        <button type="button" class="btn btn-outline-secondary btn-sm" data-adjust-bill="${escapeHTML(record.id)}"><i class="bi bi-pencil-square me-1" aria-hidden="true"></i>Adjust balance</button>
        <button type="button" class="btn btn-primary btn-sm" data-record-bill-payment="${escapeHTML(record.id)}" ${getBalance(record) <= 0 ? 'disabled' : ''}><i class="bi bi-cash-coin me-1" aria-hidden="true"></i>Record payment</button>
      </div>`;
    mount.querySelector('[data-billing-detail-body]').innerHTML = `
      ${overdueDays > 60 ? '<div class="alert alert-warning billing-delinquency-warning" role="status"><i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>Will appear in Delinquency Records after 60 days overdue.</div>' : ''}
      <section class="billing-detail-section" aria-labelledby="billing-charge-title">
        <h3 id="billing-charge-title"><i class="bi bi-receipt" aria-hidden="true"></i>Charge breakdown</h3>
        <div class="billing-charge-list">
          ${chargeRow('Monthly association dues', record.monthlyDues)}
          <div class="billing-charge-row"><span>Late penalty${penaltyNote}</span><strong>${escapeHTML(formatCurrency(getLatePenalty(record)))}</strong></div>
          ${chargeRow('Special assessment', record.specialAssessment)}
          ${adjustmentRows}
          <div class="billing-charge-row billing-charge-total"><span>Total amount due</span><strong>${escapeHTML(formatCurrency(getTotalDue(record)))}</strong></div>
          <div class="billing-charge-row"><span>Amount paid</span><strong>${escapeHTML(formatCurrency(record.paidAmount))}</strong></div>
          <div class="billing-charge-row billing-charge-total"><span>Remaining balance</span><strong>${escapeHTML(formatCurrency(getBalance(record)))}</strong></div>
        </div>
      </section>
      <section class="billing-detail-section" aria-labelledby="billing-payment-history-title">
        <h3 id="billing-payment-history-title"><i class="bi bi-clock-history" aria-hidden="true"></i>Payment history</h3>
        ${paymentRows}
      </section>
      <section class="billing-detail-section" aria-labelledby="billing-audit-title">
        <h3 id="billing-audit-title"><i class="bi bi-shield-check" aria-hidden="true"></i>Audit trail</h3>
        ${auditRows}
      </section>`;
    detailDrawer.show();
  }

  function setSetupFields() {
    mount.querySelector('[data-setup-monthly-dues]').textContent = formatCurrency(billingSettings.monthlyDues);
    const lastDigit = billingSettings.dueDay % 10;
    const suffix = billingSettings.dueDay % 100 >= 11 && billingSettings.dueDay % 100 <= 13
      ? 'th'
      : lastDigit === 1 ? 'st' : lastDigit === 2 ? 'nd' : lastDigit === 3 ? 'rd' : 'th';
    mount.querySelector('[data-setup-due-day]').textContent = `Every ${billingSettings.dueDay}${suffix}`;
    mount.querySelector('[data-setup-grace-days]').textContent = `${billingSettings.graceDays} days`;
    mount.querySelector('[data-setup-penalty]').textContent = `${billingSettings.penaltyRate}% per month`;
    mount.querySelector('[data-cycle-due-note]').textContent =
      `November bills are due ${formatDate(dueDateForPeriod(cyclePeriod))}.`;
  }

  function openSetupModal() {
    const form = modalMount.querySelector('#dues-setup-form');
    form.elements.namedItem('monthlyDues').value = billingSettings.monthlyDues;
    form.elements.namedItem('dueDay').value = billingSettings.dueDay;
    form.elements.namedItem('graceDays').value = billingSettings.graceDays;
    form.elements.namedItem('penaltyRate').value = billingSettings.penaltyRate;
    setupModal.show();
  }

  function refreshPaymentOptions(selectedId = '') {
    const select = modalMount.querySelector('[data-payment-account]');
    const available = records.filter((record) => getBalance(record) > 0);
    select.innerHTML = available.map((record) => `
      <option value="${escapeHTML(record.id)}">${escapeHTML(record.invoiceNo)} · ${escapeHTML(record.resident)} · ${escapeHTML(formatCurrency(getBalance(record)))}</option>
    `).join('');
    if (selectedId && available.some((record) => record.id === selectedId)) select.value = selectedId;
    const chosen = getRecord(select.value);
    const amount = modalMount.querySelector('#payment-amount');
    amount.value = chosen ? getBalance(chosen).toFixed(2) : '';
    amount.max = chosen ? String(getBalance(chosen)) : '';
    modalMount.querySelector('[data-payment-invoice]').textContent = chosen
      ? `${chosen.invoiceNo} · ${chosen.resident} · Billed to ${chosen.owner} (owner)`
      : 'No outstanding invoices are available.';
  }

  function openPaymentModal(recordId = '') {
    const form = modalMount.querySelector('#dues-payment-form');
    form.reset();
    refreshPaymentOptions(recordId);
    modalMount.querySelector('#payment-date').value = localDateValue();
    paymentModal.show();
  }

  function openAdjustModal(record) {
    selectedRecordId = record.id;
    modalMount.querySelector('#dues-adjust-form').reset();
    modalMount.querySelector('[data-adjust-invoice]').textContent = `${record.invoiceNo} · ${record.resident} · Current balance ${formatCurrency(getBalance(record))}`;
    adjustModal.show();
  }

  function renderPeriodOptions() {
    const periods = [...new Set(records.map((record) => record.period))].sort().reverse();
    periodInput.innerHTML = '<option value="All periods">All periods</option>'
      + periods.map((period) => `<option value="${escapeHTML(period)}">${escapeHTML(formatPeriod(period))}</option>`).join('');
    periodInput.value = currentPeriod;
  }

  function addAudit(record, action, reason) {
    record.auditTrail.unshift(makeAudit('Maria Lopez', action, reason));
  }

  function generateMissingBills() {
    const householdsByAccount = new Map();
    records.forEach((record) => {
      const existing = householdsByAccount.get(record.accountCode);
      if (!existing || record.period > existing.period) householdsByAccount.set(record.accountCode, record);
    });
    const missing = [...householdsByAccount.values()].filter((household) => !records.some((record) => (
      record.accountCode === household.accountCode && record.period === cyclePeriod
    )));
    missing.forEach((household) => {
      const periodCode = `${cyclePeriod.slice(2, 4)}${cyclePeriod.slice(5, 7)}`;
      const accountNumber = household.accountCode.slice(3);
      const id = `bill-${accountNumber}-${cyclePeriod.slice(2)}`;
      records.push(makeRecord({
        ...household,
        id,
        invoiceNo: `INV-${periodCode}-${accountNumber}`,
        period: cyclePeriod,
        monthlyDues: billingSettings.monthlyDues,
        paidAmount: 0,
        pendingVerification: false,
        specialAssessment: 0,
        adjustments: [],
        payments: [],
        auditTrail: [makeAudit('Maria Lopez', 'Invoice generated', 'November 2026 billing generated for an active sample household.')],
        dueDate: dueDateForPeriod(cyclePeriod),
        graceDays: billingSettings.graceDays,
        penaltyRate: billingSettings.penaltyRate,
      }));
    });
    return missing.length;
  }

  searchInput.addEventListener('input', () => {
    currentSearch = searchInput.value.trim().toLocaleLowerCase();
    currentPage = 0;
    renderRows();
  });
  statusInput.addEventListener('change', () => {
    currentStatus = statusInput.value;
    currentPage = 0;
    renderRows();
  });
  periodInput.addEventListener('change', () => {
    currentPeriod = periodInput.value;
    currentPage = 0;
    renderRows();
  });
  mount.querySelector('[data-billing-clear]').addEventListener('click', () => {
    currentSearch = '';
    currentStatus = 'All';
    currentPeriod = 'All periods';
    currentPage = 0;
    searchInput.value = '';
    statusInput.value = currentStatus;
    periodInput.value = currentPeriod;
    renderRows();
  });
  mount.querySelectorAll('[data-billing-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.billingSort;
      sortDirection = currentSort === key ? -sortDirection : 1;
      currentSort = key;
      renderRows();
    });
  });
  previous.addEventListener('click', () => {
    if (currentPage > 0) {
      currentPage -= 1;
      renderRows();
    }
  });
  next.addEventListener('click', () => {
    if ((currentPage + 1) * pageSize < visibleRecords().length) {
      currentPage += 1;
      renderRows();
    }
  });

  mount.querySelector('[data-open-setup]').addEventListener('click', openSetupModal);
  mount.querySelector('[data-open-generate]').addEventListener('click', () => generateModal.show());
  mount.querySelector('[data-open-reminders]').addEventListener('click', () => remindersModal.show());
  mount.querySelector('[data-open-payment]').addEventListener('click', () => openPaymentModal());
  mount.querySelector('[data-billing-export]').addEventListener('click', () => {
    const headers = ['Account', 'Resident', 'Invoice no.', 'Billing period', 'Amount due', 'Amount paid', 'Payment status', 'Billed to'];
    const csvRows = visibleRecords().map((record) => [
      record.accountCode, record.resident, record.invoiceNo, formatPeriod(record.period),
      getTotalDue(record).toFixed(2), record.paidAmount.toFixed(2), getStatus(record), record.owner,
    ]);
    const csv = [headers, ...csvRows].map((row) => row.map((value) => {
      const text = String(value);
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replaceAll('"', '""')}"`;
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aster-grove-association-dues.csv';
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.kkToast('Billing records exported from this sample preview.');
  });

  mount.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-bill]');
    if (viewButton) {
      const record = getRecord(viewButton.dataset.viewBill);
      if (record) renderDetail(record);
      return;
    }
    const adjustButton = event.target.closest('[data-adjust-bill]');
    if (adjustButton) {
      const record = getRecord(adjustButton.dataset.adjustBill);
      if (record) openAdjustModal(record);
      return;
    }
    const paymentButton = event.target.closest('[data-record-bill-payment]');
    if (paymentButton) {
      const record = getRecord(paymentButton.dataset.recordBillPayment);
      if (record) openPaymentModal(record.id);
    }
  });

  modalMount.querySelector('[data-payment-account]').addEventListener('change', () => {
    refreshPaymentOptions(modalMount.querySelector('[data-payment-account]').value);
  });
  modalMount.querySelector('#dues-setup-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    billingSettings.monthlyDues = Number(values.get('monthlyDues'));
    billingSettings.dueDay = Number(values.get('dueDay'));
    billingSettings.graceDays = Number(values.get('graceDays'));
    billingSettings.penaltyRate = Number(values.get('penaltyRate'));
    setSetupFields();
    setupModal.hide();
    window.kkToast('Dues setup updated for future billing in this preview.');
  });
  modalMount.querySelector('[data-confirm-generate]').addEventListener('click', () => {
    const count = generateMissingBills();
    generateModal.hide();
    renderPeriodOptions();
    renderRows();
    window.kkToast(count
      ? `November billing generated for ${count} active sample household${count === 1 ? '' : 's'}.`
      : 'November billing already exists for all active sample households.');
  });
  modalMount.querySelector('[data-confirm-reminders]').addEventListener('click', () => {
    const targets = records.filter((record) => getBalance(record) > 0 && !record.pendingVerification);
    const sentAt = nowTimestamp();
    targets.forEach((record) => {
      record.reminders.push(sentAt);
      addAudit(record, 'Payment reminder sent', 'Reminder logged for an outstanding association dues balance.');
    });
    remindersModal.hide();
    if (selectedRecordId && detailElement.classList.contains('show')) {
      const selected = getRecord(selectedRecordId);
      if (selected) renderDetail(selected);
    }
    window.kkToast(`Reminder logged for ${targets.length} outstanding sample accounts.`);
  });

  modalMount.querySelector('#dues-payment-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const record = getRecord(String(values.get('recordId')));
    const amountField = form.elements.namedItem('amount');
    const amount = Number(values.get('amount'));
    amountField.setCustomValidity(record && amount > getBalance(record)
      ? `Payment cannot exceed the remaining balance of ${formatCurrency(getBalance(record))}.`
      : '');
    if (!form.reportValidity()) {
      amountField.setCustomValidity('');
      return;
    }
    if (!record) return;
    record.pendingVerification = false;
    record.paidAmount = Math.round((record.paidAmount + amount) * 100) / 100;
    const payment = {
      date: String(values.get('date')),
      amount,
      method: String(values.get('method')),
      reference: String(values.get('reference')).trim(),
      receivedBy: 'Maria Lopez',
      verification: 'Verified',
    };
    record.payments.unshift(payment);
    addAudit(record, 'Payment recorded', `${formatCurrency(amount)} received via ${payment.method}; reference ${payment.reference}.`);
    paymentModal.hide();
    form.reset();
    renderRows();
    if (selectedRecordId === record.id && detailElement.classList.contains('show')) renderDetail(record);
    window.kkToast('Payment recorded in this frontend preview.');
  });

  modalMount.querySelector('#dues-adjust-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const record = getRecord(selectedRecordId);
    const amountField = form.elements.namedItem('amount');
    const reasonField = form.elements.namedItem('reason');
    const amount = Number(values.get('amount'));
    const reason = String(values.get('reason')).trim();
    const resultingTotal = record ? getTotalDue(record) + amount : 0;
    amountField.setCustomValidity(!Number.isFinite(amount) || amount === 0
      ? 'Enter a non-zero adjustment amount.'
      : record && resultingTotal < record.paidAmount
        ? 'Adjustment cannot reduce the total below the amount already paid.'
        : '');
    reasonField.setCustomValidity(reason ? '' : 'Enter a reason for this adjustment.');
    if (!form.reportValidity()) {
      amountField.setCustomValidity('');
      reasonField.setCustomValidity('');
      return;
    }
    if (!record || amount === 0) return;
    record.adjustments.push({ amount, reason });
    addAudit(record, 'Balance adjusted', reason);
    adjustModal.hide();
    form.reset();
    renderRows();
    renderDetail(record);
    window.kkToast('Balance adjustment recorded with its reason.');
  });

  window.kkFilterCurrentModule = (value) => {
    currentSearch = String(value).trim().toLocaleLowerCase();
    searchInput.value = String(value);
    currentPage = 0;
    renderRows();
  };

  setSetupFields();
  renderPeriodOptions();
  renderRows();
}

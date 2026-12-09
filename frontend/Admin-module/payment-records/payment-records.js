import {
  confirmInvoicePayment,
  getBillingPaymentOptions,
  voidInvoicePayment,
} from '../dues-billing/dues-billing.js';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const pageSize = 5;
const records = [
  {
    id: 'payment-1042', payer: 'Sofia Cruz', accountCode: 'AG-114',
    acknowledgmentNo: 'PA-0001042', invoiceNo: 'INV-2611-114', property: 'Blk 04 · Lot 12',
    amount: 2400, method: 'GCash', dateReceived: '2026-11-10', recordedBy: 'Treasurer',
    reference: 'GC-981142', status: 'Confirmed', supportingNote: 'GCash transaction reference matched.',
    attachmentName: '', confirmedBy: 'Treasurer', confirmedAt: '2026-11-10T10:42:00',
    reviewedBy: 'Auditor', reviewedAt: '2026-11-11T09:10:00', voidReason: '',
    auditTrail: [
      { actor: 'Auditor', action: 'Payment reviewed', reason: 'Transaction reference and amount verified.', occurredAt: '2026-11-11T09:10:00' },
      { actor: 'Treasurer', action: 'Payment confirmed', reason: 'Matched GCash reference GC-981142.', occurredAt: '2026-11-10T10:42:00' },
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'GCash payment received outside KomunidadKo.', occurredAt: '2026-11-10T10:30:00' },
    ],
  },
  {
    id: 'payment-1043', payer: 'Anna Dela Cruz', accountCode: 'AG-119',
    acknowledgmentNo: 'PA-0001043', invoiceNo: 'INV-2611-119', property: 'Blk 09 · Lot 05',
    amount: 2400, method: 'Bank transfer', dateReceived: '2026-12-04', recordedBy: 'Treasurer',
    reference: 'BT-884119', status: 'Pending verification',
    supportingNote: 'Transfer confirmation provided by the payer.', attachmentName: 'BT-884119_confirmation.pdf',
    confirmedBy: '', confirmedAt: '', reviewedBy: '', reviewedAt: '', voidReason: '',
    auditTrail: [
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'Bank transfer BT-884119 is awaiting verification.', occurredAt: '2026-12-04T16:05:00' },
    ],
  },
  {
    id: 'payment-1044', payer: 'Marco Tan', accountCode: 'AG-116',
    acknowledgmentNo: 'PA-0001044', invoiceNo: 'INV-2611-116', property: 'Blk 08 · Lot 03',
    amount: 1200, method: 'Cash', dateReceived: '2026-11-18', recordedBy: 'Treasurer',
    reference: 'CASH-6116', status: 'Confirmed', supportingNote: 'Partial cash payment received at the HOA office.',
    attachmentName: '', confirmedBy: 'Treasurer', confirmedAt: '2026-11-18T14:15:00',
    reviewedBy: '', reviewedAt: '', voidReason: '',
    auditTrail: [
      { actor: 'Treasurer', action: 'Payment confirmed', reason: 'Partial cash payment of ₱1,200.00 recorded.', occurredAt: '2026-11-18T14:15:00' },
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'Cash received at the HOA office.', occurredAt: '2026-11-18T14:12:00' },
    ],
  },
  {
    id: 'payment-1045', payer: 'Rico Tan', accountCode: 'AG-120',
    acknowledgmentNo: 'PA-0001045', invoiceNo: 'INV-2608-120', property: 'Blk 10 · Lot 02',
    amount: 2400, method: 'E-wallet', dateReceived: '2026-08-16', recordedBy: 'Treasurer',
    reference: 'EW-260816-120', status: 'Voided', supportingNote: 'Duplicate entry submitted in error.',
    attachmentName: '', confirmedBy: 'Treasurer', confirmedAt: '2026-08-16T11:24:00',
    reviewedBy: '', reviewedAt: '', voidedBy: 'Treasurer', voidedAt: '2026-08-16T12:05:00',
    voidReason: 'Duplicate entry; the original acknowledgment was retained.',
    auditTrail: [
      { actor: 'Treasurer', action: 'Payment entry voided', reason: 'Duplicate entry; the original acknowledgment was retained.', occurredAt: '2026-08-16T12:05:00' },
      { actor: 'Treasurer', action: 'Payment confirmed', reason: 'E-wallet reference EW-260816-120 matched.', occurredAt: '2026-08-16T11:24:00' },
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'E-wallet payment received outside KomunidadKo.', occurredAt: '2026-08-16T11:18:00' },
    ],
  },
  {
    id: 'payment-1046', payer: 'Grace Lim', accountCode: 'AG-117',
    acknowledgmentNo: 'PA-0001046', invoiceNo: 'INV-2610-117', property: 'Blk 03 · Lot 11',
    amount: 1500, method: 'Bank transfer', dateReceived: '2026-11-28', recordedBy: 'Treasurer',
    reference: 'BT-776117', status: 'Pending verification',
    supportingNote: 'Partial payment; awaiting bank settlement review.', attachmentName: '',
    confirmedBy: '', confirmedAt: '', reviewedBy: '', reviewedAt: '', voidReason: '',
    auditTrail: [
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'Partial bank transfer pending verification.', occurredAt: '2026-11-28T15:40:00' },
    ],
  },
  {
    id: 'payment-1047', payer: 'James Reyes', accountCode: 'AG-115',
    acknowledgmentNo: 'PA-0001047', invoiceNo: 'INV-2611-115', property: 'Blk 12 · Lot 08',
    amount: 1200, method: 'E-wallet', dateReceived: '2026-12-03', recordedBy: 'Treasurer',
    reference: 'EW-1203115', status: 'Pending verification',
    supportingNote: 'Partial e-wallet payment; confirmation is pending.', attachmentName: '',
    confirmedBy: '', confirmedAt: '', reviewedBy: '', reviewedAt: '', voidReason: '',
    auditTrail: [
      { actor: 'Treasurer', action: 'Payment recorded', reason: 'Partial e-wallet payment awaiting verification.', occurredAt: '2026-12-03T13:22:00' },
    ],
  },
];

let nextAcknowledgmentNumber = 1048;

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return 'Not provided';
  const [year, month, day] = String(value).split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function formatDateTime(value) {
  if (!value) return 'Not recorded';
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function nowTimestamp() {
  return new Date().toISOString();
}

function localDateValue(value = new Date()) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

function methodCategory(method) {
  if (method === 'Cash' || method === 'Bank transfer') return method;
  return 'E-wallet';
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, '-');
}

function auditItemHTML(item) {
  return `<li class="payment-audit-item"><div class="payment-audit-copy"><strong>${escapeHTML(item.action)} · ${escapeHTML(item.actor)}</strong><small>${escapeHTML(item.reason)}</small><small>${escapeHTML(formatDateTime(item.occurredAt))}</small></div></li>`;
}

function billingOptionsByInvoice() {
  return new Map(getBillingPaymentOptions().map((option) => [option.invoiceNo, option]));
}

function periodLabel(period) {
  if (!period) return 'Period not available';
  const [year, month] = period.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', { month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, 1));
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  modalMount.querySelectorAll('.payment-records-modal').forEach((modal) => {
    const instance = bootstrap.Modal.getInstance(modal);
    if (modal.classList.contains('show')) instance?.hide();
    instance?.dispose();
    modal.remove();
  });
  const pageModals = [...mount.querySelectorAll('.payment-records-modal')];
  pageModals.forEach((modal) => modalMount.append(modal));
  window.addEventListener('hashchange', () => {
    pageModals.forEach((modal) => {
      if (modal.classList.contains('show')) bootstrap.Modal.getInstance(modal)?.hide();
    });
  }, { once: true });

  const detailElement = mount.querySelector('#payment-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const paymentModalElement = modalMount.querySelector('#record-payment-modal');
  const voidModalElement = modalMount.querySelector('#void-payment-modal');
  const acknowledgmentModalElement = modalMount.querySelector('#payment-ack-modal');
  const paymentModal = bootstrap.Modal.getOrCreateInstance(paymentModalElement);
  const voidModal = bootstrap.Modal.getOrCreateInstance(voidModalElement);
  const acknowledgmentModal = bootstrap.Modal.getOrCreateInstance(acknowledgmentModalElement);
  const rows = mount.querySelector('[data-payment-rows]');
  const resultCount = mount.querySelector('[data-payment-result-count]');
  const pageLabel = mount.querySelector('[data-payment-page]');
  const previous = mount.querySelector('[data-payment-prev]');
  const next = mount.querySelector('[data-payment-next]');
  const searchInput = mount.querySelector('[data-payment-search]');
  const statusInput = mount.querySelector('[data-payment-status]');
  const methodInput = mount.querySelector('[data-payment-method]');
  const periodInput = mount.querySelector('[data-payment-period]');
  const detailHeading = mount.querySelector('[data-payment-detail-heading]');
  const detailBody = mount.querySelector('[data-payment-detail-body]');
  const paymentForm = paymentModalElement.querySelector('#record-payment-form');
  const voidForm = voidModalElement.querySelector('#void-payment-form');
  const accountSelect = paymentModalElement.querySelector('[data-payment-account]');
  const invoiceSelect = paymentModalElement.querySelector('[data-payment-invoice]');
  const paymentMethodInput = paymentModalElement.querySelector('#records-payment-method');
  const confirmImmediatelyWrap = paymentModalElement.querySelector('[data-confirm-immediately-wrap]');
  const selectedRecordLabel = voidModalElement.querySelector('[data-void-payment-label]');
  const acknowledgmentContent = acknowledgmentModalElement.querySelector('[data-payment-acknowledgment]');
  let currentPage = 0;
  let currentSearch = '';
  let currentStatus = 'All';
  let currentMethod = 'All';
  let currentPeriod = 'All periods';
  let currentSort = '';
  let sortDirection = 1;
  let selectedRecordId = '';
  let recordToVoidId = '';
  let recordToPrintId = '';

  function getRecord(id) {
    return records.find((record) => record.id === id);
  }

  function recordPeriod(record, invoiceOptions = billingOptionsByInvoice()) {
    return invoiceOptions.get(record.invoiceNo)?.period || '';
  }

  function updatePeriodOptions() {
    const invoiceOptions = billingOptionsByInvoice();
    const periods = [...new Set(records.map((record) => recordPeriod(record, invoiceOptions)).filter(Boolean))]
      .sort((left, right) => right.localeCompare(left));
    const currentValue = periodInput.value;
    periodInput.innerHTML = '<option value="All periods">All periods</option>'
      + periods.map((period) => `<option value="${escapeHTML(period)}">${escapeHTML(periodLabel(period))}</option>`).join('');
    if (periods.includes(currentValue)) periodInput.value = currentValue;
    else periodInput.value = 'All periods';
  }

  function getFilteredRecords() {
    const invoiceOptions = billingOptionsByInvoice();
    const query = currentSearch.trim().toLowerCase();
    const filtered = records.filter((record) => {
      const period = recordPeriod(record, invoiceOptions);
      const queryMatches = !query || [
        record.payer, record.accountCode, record.acknowledgmentNo,
        record.invoiceNo, record.reference,
      ].some((value) => String(value).toLowerCase().includes(query));
      const statusMatches = currentStatus === 'All' || record.status === currentStatus;
      const methodMatches = currentMethod === 'All' || methodCategory(record.method) === currentMethod;
      const periodMatches = currentPeriod === 'All periods' || period === currentPeriod;
      return queryMatches && statusMatches && methodMatches && periodMatches;
    });

    if (!currentSort) return filtered;
    return filtered.sort((left, right) => {
      let a = left[currentSort] ?? '';
      let b = right[currentSort] ?? '';
      if (currentSort === 'amount') {
        a = Number(a);
        b = Number(b);
      } else {
        a = String(a).toLowerCase();
        b = String(b).toLowerCase();
      }
      if (a < b) return -1 * sortDirection;
      if (a > b) return 1 * sortDirection;
      return 0;
    });
  }

  function renderTable() {
    const filtered = getFilteredRecords();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, pageCount - 1);
    const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    rows.innerHTML = visible.map((record) => `
      <tr>
        <td><div class="payment-payer-cell"><strong>${escapeHTML(record.payer)}</strong><small>${escapeHTML(record.accountCode)}</small></div></td>
        <td>${escapeHTML(record.acknowledgmentNo)}</td>
        <td><div class="payment-invoice-cell"><strong>${escapeHTML(record.invoiceNo)}</strong><small>${escapeHTML(record.property)}</small></div></td>
        <td>${escapeHTML(formatCurrency(record.amount))}</td>
        <td>${escapeHTML(record.method)}</td>
        <td>${escapeHTML(formatDate(record.dateReceived))}</td>
        <td>${escapeHTML(record.recordedBy)}</td>
        <td><span class="payment-status payment-status--${escapeHTML(statusClass(record.status))}">${escapeHTML(record.status)}</span></td>
        <td class="text-end"><button class="btn btn-outline-primary btn-sm payment-view-button" type="button" data-payment-view="${escapeHTML(record.id)}">View</button></td>
      </tr>
    `).join('');
    resultCount.textContent = filtered.length
      ? `Showing ${currentPage * pageSize + 1}-${currentPage * pageSize + visible.length} of ${filtered.length} records`
      : 'Showing 0 of 0 records';
    pageLabel.textContent = `${currentPage + 1} / ${pageCount}`;
    previous.disabled = currentPage === 0;
    next.disabled = currentPage >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
  }

  function renderDetail(record) {
    const canConfirm = record.status === 'Pending verification';
    const canVoid = record.status !== 'Voided';
    const canPrint = record.status === 'Confirmed';
    const reviewLabel = record.reviewedBy ? 'Reviewed' : 'Mark as reviewed';
    detailHeading.innerHTML = `
      <h2 id="payment-detail-title">${escapeHTML(record.acknowledgmentNo)} · ${escapeHTML(record.payer)}</h2>
      <p>Applied to ${escapeHTML(record.invoiceNo)} · ${escapeHTML(record.property)}</p>
      <div class="payment-drawer-actions">
        <button class="btn btn-primary btn-sm" type="button" data-payment-confirm="${escapeHTML(record.id)}" ${canConfirm ? '' : 'disabled'}>Confirm payment</button>
        <button class="btn btn-outline-danger btn-sm" type="button" data-payment-void="${escapeHTML(record.id)}" ${canVoid ? '' : 'disabled'}>Void entry</button>
        <button class="btn btn-outline-secondary btn-sm" type="button" data-payment-print="${escapeHTML(record.id)}" ${canPrint ? '' : 'disabled'}>Print acknowledgment</button>
        <button class="btn btn-outline-secondary btn-sm" type="button" data-payment-review="${escapeHTML(record.id)}" ${record.reviewedBy ? 'disabled' : ''}>${reviewLabel}</button>
      </div>
    `;
    detailBody.innerHTML = `
      <section class="payment-detail-section">
        <h3><i class="bi bi-credit-card-2-front" aria-hidden="true"></i>Payment information</h3>
        <div class="payment-info-grid">
          <div><span>Amount</span><strong>${escapeHTML(formatCurrency(record.amount))}</strong></div>
          <div><span>Date received</span><strong>${escapeHTML(formatDate(record.dateReceived))}</strong></div>
          <div><span>Method</span><strong>${escapeHTML(record.method)}</strong></div>
          <div><span>Reference number</span><strong>${escapeHTML(record.reference || 'Not provided')}</strong></div>
          <div><span>Recorded by</span><strong>${escapeHTML(record.recordedBy)}</strong></div>
          <div><span>Invoice paid</span><strong>${escapeHTML(record.invoiceNo)}</strong></div>
          <div><span>Account</span><strong>${escapeHTML(record.accountCode)}</strong></div>
          <div><span>Payment status</span><strong>${escapeHTML(record.status)}</strong></div>
        </div>
      </section>
      <section class="payment-detail-section">
        <h3><i class="bi bi-paperclip" aria-hidden="true"></i>Supporting reference</h3>
        <p class="payment-reference-copy mb-1">${escapeHTML(record.supportingNote || 'No note or supporting reference was added.')}</p>
        <p class="payment-reference-copy mb-0"><strong>Attachment:</strong> ${escapeHTML(record.attachmentName || 'None')}</p>
      </section>
      <section class="payment-detail-section">
        <h3><i class="bi bi-journal-check" aria-hidden="true"></i>Review and audit trail</h3>
        <div class="payment-info-grid mb-3">
          <div><span>Confirmed by</span><strong>${escapeHTML(record.confirmedBy || 'Pending')}</strong></div>
          <div><span>Confirmed at</span><strong>${escapeHTML(formatDateTime(record.confirmedAt))}</strong></div>
          <div><span>Reviewed by (Auditor)</span><strong>${escapeHTML(record.reviewedBy || 'Not reviewed')}</strong></div>
          <div><span>Reviewed at</span><strong>${escapeHTML(formatDateTime(record.reviewedAt))}</strong></div>
          ${record.voidReason ? `<div class="col-12"><span>Void reason</span><strong>${escapeHTML(record.voidReason)}</strong></div>` : ''}
        </div>
        <ul class="payment-audit-list">${record.auditTrail.map(auditItemHTML).join('')}</ul>
      </section>
    `;
  }

  function openDetail(recordId) {
    const record = getRecord(recordId);
    if (!record) return;
    selectedRecordId = recordId;
    renderDetail(record);
    detailDrawer.show();
  }

  function refreshSelectedDetail() {
    const record = getRecord(selectedRecordId);
    if (record) renderDetail(record);
  }

  function getAvailableInvoices(accountCode) {
    return getBillingPaymentOptions().filter((option) => (
      option.balance > 0 && (!accountCode || option.accountCode === accountCode)
    ));
  }

  function renderAccountOptions(selectedAccount = '') {
    const available = getAvailableInvoices('');
    const accounts = [...new Map(available.map((option) => [option.accountCode, option])).values()];
    accountSelect.innerHTML = '<option value="">Choose account</option>'
      + accounts.map((option) => `<option value="${escapeHTML(option.accountCode)}">${escapeHTML(option.accountCode)} · ${escapeHTML(option.resident)}</option>`).join('');
    if (accounts.some((option) => option.accountCode === selectedAccount)) {
      accountSelect.value = selectedAccount;
    }
    renderInvoiceOptions();
  }

  function renderInvoiceOptions(selectedInvoice = '') {
    const invoiceOptions = getAvailableInvoices(accountSelect.value);
    invoiceSelect.innerHTML = '<option value="">Choose invoice</option>'
      + invoiceOptions.map((option) => `<option value="${escapeHTML(option.invoiceNo)}" data-balance="${escapeHTML(option.balance)}">${escapeHTML(option.invoiceNo)} · ${escapeHTML(option.property)} · balance ${escapeHTML(formatCurrency(option.balance))}</option>`).join('');
    if (invoiceOptions.some((option) => option.invoiceNo === selectedInvoice)) {
      invoiceSelect.value = selectedInvoice;
    }
  }

  function setSelectedInvoiceAmount() {
    const selectedOption = getAvailableInvoices(accountSelect.value)
      .find((option) => option.invoiceNo === invoiceSelect.value);
    const amountInput = paymentForm.querySelector('#records-payment-amount');
    amountInput.max = selectedOption ? String(selectedOption.balance) : '';
    amountInput.placeholder = selectedOption ? `Up to ${formatCurrency(selectedOption.balance)}` : '';
  }

  function openPaymentForm() {
    paymentForm.reset();
    paymentForm.querySelector('#records-payment-date-received').value = localDateValue();
    confirmImmediatelyWrap.hidden = paymentMethodInput.value !== 'Cash';
    renderAccountOptions();
    setSelectedInvoiceAmount();
    paymentModal.show();
  }

  function showAcknowledgment(recordId) {
    const record = getRecord(recordId);
    if (!record || record.status !== 'Confirmed') return;
    recordToPrintId = record.id;
    acknowledgmentContent.innerHTML = `
      <p class="ack-brand">KomunidadKo</p>
      <p class="ack-label">PAYMENT ACKNOWLEDGMENT</p>
      <span class="ack-warning">NOT AN OFFICIAL RECEIPT</span>
      <div class="ack-grid">
        <div><span>Acknowledgment no.</span><strong>${escapeHTML(record.acknowledgmentNo)}</strong></div>
        <div><span>Date received</span><strong>${escapeHTML(formatDate(record.dateReceived))}</strong></div>
        <div><span>Payer</span><strong>${escapeHTML(record.payer)} · ${escapeHTML(record.accountCode)}</strong></div>
        <div><span>Amount received</span><strong>${escapeHTML(formatCurrency(record.amount))}</strong></div>
        <div><span>Applied to invoice</span><strong>${escapeHTML(record.invoiceNo)}</strong></div>
        <div><span>Payment method</span><strong>${escapeHTML(record.method)}</strong></div>
        <div><span>Reference number</span><strong>${escapeHTML(record.reference || 'Not provided')}</strong></div>
        <div><span>Recorded by</span><strong>${escapeHTML(record.recordedBy)}</strong></div>
      </div>
      <p class="ack-disclaimer">This acknowledgment documents a payment received outside KomunidadKo. The application did not process or guarantee the transaction. This document is not an official receipt.</p>
    `;
    acknowledgmentModal.show();
  }

  function confirmRecord(record) {
    if (!record || record.status !== 'Pending verification') return false;
    try {
      confirmInvoicePayment(record.invoiceNo, {
        amount: record.amount,
        method: record.method,
        reference: record.reference,
        date: record.dateReceived,
        recordedBy: record.recordedBy,
        acknowledgmentNo: record.acknowledgmentNo,
        confirmedBy: 'Treasurer',
      });
    } catch (error) {
      window.kkToast(error.message || 'The invoice could not be updated.', 'error');
      return false;
    }
    record.status = 'Confirmed';
    record.confirmedBy = 'Treasurer';
    record.confirmedAt = nowTimestamp();
    record.auditTrail.unshift({
      actor: 'Treasurer',
      action: 'Payment confirmed',
      reason: `Payment applied to ${record.invoiceNo} after verification.`,
      occurredAt: record.confirmedAt,
    });
    renderTable();
    refreshSelectedDetail();
    window.kkToast('Payment confirmed and applied to the invoice preview.', 'success');
    return true;
  }

  function voidRecord(record, reason) {
    if (!record || record.status === 'Voided') return false;
    if (record.status === 'Confirmed') {
      try {
        voidInvoicePayment(record.invoiceNo, {
          amount: record.amount,
          reference: record.reference,
          acknowledgmentNo: record.acknowledgmentNo,
          reason,
          voidedBy: 'Treasurer',
        });
      } catch (error) {
        window.kkToast(error.message || 'The invoice payment could not be reversed.', 'error');
        return false;
      }
    }
    record.status = 'Voided';
    record.voidReason = reason;
    record.voidedBy = 'Treasurer';
    record.voidedAt = nowTimestamp();
    record.auditTrail.unshift({
      actor: 'Treasurer',
      action: 'Payment entry voided',
      reason,
      occurredAt: record.voidedAt,
    });
    renderTable();
    refreshSelectedDetail();
    window.kkToast('Payment entry voided. The record and reason remain in the audit trail.', 'warning');
    return true;
  }

  function downloadCsv() {
    const columns = [
      ['Payer', 'payer'], ['Account code', 'accountCode'], ['Acknowledgment no.', 'acknowledgmentNo'],
      ['Invoice', 'invoiceNo'], ['Amount', 'amount'], ['Method', 'method'], ['Date received', 'dateReceived'],
      ['Reference no.', 'reference'], ['Recorded by', 'recordedBy'], ['Status', 'status'], ['Void reason', 'voidReason'],
    ];
    const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const output = [
      columns.map(([label]) => csvCell(label)).join(','),
      ...getFilteredRecords().map((record) => columns.map(([, key]) => csvCell(record[key])).join(',')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${output}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'komunidadko-payment-records-sample.csv';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    window.kkToast('Payment record sample exported as CSV.', 'success');
  }

  updatePeriodOptions();
  renderTable();

  mount.querySelector('[data-open-payment-form]').addEventListener('click', openPaymentForm);
  mount.querySelector('[data-payment-export]').addEventListener('click', downloadCsv);
  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-payment-view]');
    if (button) openDetail(button.dataset.paymentView);
  });
  searchInput.addEventListener('input', () => {
    currentSearch = searchInput.value;
    currentPage = 0;
    renderTable();
  });
  statusInput.addEventListener('change', () => {
    currentStatus = statusInput.value;
    currentPage = 0;
    renderTable();
  });
  methodInput.addEventListener('change', () => {
    currentMethod = methodInput.value;
    currentPage = 0;
    renderTable();
  });
  periodInput.addEventListener('change', () => {
    currentPeriod = periodInput.value;
    currentPage = 0;
    renderTable();
  });
  mount.querySelector('[data-payment-clear]').addEventListener('click', () => {
    searchInput.value = '';
    statusInput.value = 'All';
    methodInput.value = 'All';
    periodInput.value = 'All periods';
    currentSearch = '';
    currentStatus = 'All';
    currentMethod = 'All';
    currentPeriod = 'All periods';
    currentPage = 0;
    renderTable();
  });
  mount.querySelectorAll('[data-payment-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.paymentSort;
      sortDirection = currentSort === key ? sortDirection * -1 : 1;
      currentSort = key;
      renderTable();
    });
  });
  previous.addEventListener('click', () => {
    if (currentPage > 0) {
      currentPage -= 1;
      renderTable();
    }
  });
  next.addEventListener('click', () => {
    const pageCount = Math.max(1, Math.ceil(getFilteredRecords().length / pageSize));
    if (currentPage < pageCount - 1) {
      currentPage += 1;
      renderTable();
    }
  });
  accountSelect.addEventListener('change', () => {
    renderInvoiceOptions();
    setSelectedInvoiceAmount();
    const option = getAvailableInvoices(accountSelect.value)[0];
    paymentForm.querySelector('#records-payment-payer-name').value = option?.resident || '';
  });
  invoiceSelect.addEventListener('change', setSelectedInvoiceAmount);
  paymentMethodInput.addEventListener('change', () => {
    confirmImmediatelyWrap.hidden = paymentMethodInput.value !== 'Cash';
    if (paymentMethodInput.value !== 'Cash') {
      paymentForm.querySelector('#records-confirm-immediately').checked = false;
    }
  });

  detailHeading.addEventListener('click', (event) => {
    const confirmButton = event.target.closest('[data-payment-confirm]');
    if (confirmButton) {
      confirmRecord(getRecord(confirmButton.dataset.paymentConfirm));
      return;
    }
    const voidButton = event.target.closest('[data-payment-void]');
    if (voidButton) {
      const record = getRecord(voidButton.dataset.paymentVoid);
      if (!record) return;
      recordToVoidId = record.id;
      selectedRecordLabel.textContent = `${record.acknowledgmentNo} · ${record.payer}`;
      voidForm.querySelector('#records-void-payment-reason').value = '';
      voidModal.show();
      return;
    }
    const printButton = event.target.closest('[data-payment-print]');
    if (printButton) {
      showAcknowledgment(printButton.dataset.paymentPrint);
      return;
    }
    const reviewButton = event.target.closest('[data-payment-review]');
    if (reviewButton) {
      const record = getRecord(reviewButton.dataset.paymentReview);
      if (!record || record.reviewedBy) return;
      record.reviewedBy = 'Auditor';
      record.reviewedAt = nowTimestamp();
      record.auditTrail.unshift({
        actor: 'Auditor',
        action: 'Payment reviewed',
        reason: 'Payment details reviewed according to HOA procedure.',
        occurredAt: record.reviewedAt,
      });
      renderTable();
      refreshSelectedDetail();
      window.kkToast('Payment marked as reviewed by the Auditor.', 'success');
    }
  });

  paymentForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const accountCode = String(formData.get('accountCode') || '');
    const invoiceNo = String(formData.get('invoiceNo') || '');
    const invoice = getAvailableInvoices(accountCode).find((option) => option.invoiceNo === invoiceNo);
    const amount = Number(formData.get('amount'));
    const reference = String(formData.get('reference') || '').trim();
    const method = String(formData.get('method') || '');
    const immediately = method === 'Cash' && formData.get('confirmImmediately') === 'on';
    if (!invoice) {
      window.kkToast('Choose an active invoice with an outstanding balance.', 'error');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > invoice.balance) {
      window.kkToast(`Enter an amount between ₱0.01 and ${formatCurrency(invoice.balance)}.`, 'error');
      return;
    }
    if (records.some((record) => record.reference.toLowerCase() === reference.toLowerCase())) {
      window.kkToast('That reference number is already on a payment entry.', 'error');
      return;
    }

    const acknowledgmentNo = `PA-${String(nextAcknowledgmentNumber).padStart(7, '0')}`;
    const occurredAt = nowTimestamp();
    const attachment = paymentForm.querySelector('#records-payment-attachment').files[0];
    const record = {
      id: `payment-${nextAcknowledgmentNumber}`,
      payer: String(formData.get('payer') || '').trim(),
      accountCode,
      acknowledgmentNo,
      invoiceNo,
      property: invoice.property,
      amount,
      method,
      dateReceived: String(formData.get('dateReceived') || ''),
      recordedBy: 'Treasurer',
      reference,
      status: 'Pending verification',
      supportingNote: String(formData.get('notes') || '').trim(),
      attachmentName: attachment?.name || '',
      confirmedBy: '',
      confirmedAt: '',
      reviewedBy: '',
      reviewedAt: '',
      voidReason: '',
      auditTrail: [{
        actor: 'Treasurer',
        action: 'Payment recorded',
        reason: 'Payment received outside KomunidadKo and recorded for verification.',
        occurredAt,
      }],
    };

    if (immediately) {
      try {
        confirmInvoicePayment(invoiceNo, {
          amount,
          method,
          reference,
          date: record.dateReceived,
          recordedBy: record.recordedBy,
          acknowledgmentNo,
          confirmedBy: 'Treasurer',
        });
      } catch (error) {
        window.kkToast(error.message || 'Payment confirmation failed; no record was saved.', 'error');
        return;
      }
      record.status = 'Confirmed';
      record.confirmedBy = 'Treasurer';
      record.confirmedAt = nowTimestamp();
      record.auditTrail.unshift({
        actor: 'Treasurer',
        action: 'Payment confirmed',
        reason: 'Cash received directly by the Treasurer and confirmed immediately.',
        occurredAt: record.confirmedAt,
      });
    }
    nextAcknowledgmentNumber += 1;
    records.unshift(record);
    updatePeriodOptions();
    renderTable();
    paymentModal.hide();
    form.reset();
    window.kkToast(
      immediately ? 'Cash payment recorded, confirmed, and applied to the invoice preview.' : 'Payment recorded as pending verification.',
      'success',
    );
  });

  voidForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const record = getRecord(recordToVoidId);
    const reason = String(new FormData(form).get('reason') || '').trim();
    if (!reason) {
      voidForm.querySelector('#records-void-payment-reason').setCustomValidity('Enter a reason before voiding this entry.');
      voidForm.querySelector('#records-void-payment-reason').reportValidity();
      return;
    }
    voidForm.querySelector('#records-void-payment-reason').setCustomValidity('');
    if (!voidRecord(record, reason)) return;
    voidModal.hide();
    refreshSelectedDetail();
  });

  acknowledgmentModalElement.querySelector('[data-print-acknowledgment]').addEventListener('click', () => {
    const record = getRecord(recordToPrintId);
    if (!record || record.status !== 'Confirmed') return;
    const cleanup = () => {
      document.body.classList.remove('printing-payment-ack');
      window.removeEventListener('afterprint', cleanup);
    };
    document.body.classList.add('printing-payment-ack');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  });
}

import { getBillingPaymentOptions } from '../dues-billing/dues-billing.js';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const pageSize = 5;
const roleNames = {
  'Community Admin': 'Maria Lopez',
  'Authorized officer': 'Ramon Santos',
  Auditor: 'Liza Santos',
};

function makeInvoice(invoiceNo, period, amount = 2400, billingInvoiceNo = '') {
  return {
    invoiceNo,
    period,
    amount,
    balance: amount,
    billingInvoiceNo,
  };
}

function makeAudit(action, actor, role, reason, occurredAt) {
  return { action, actor, role, reason, occurredAt };
}

function makeRecord({
  id, resident, accountCode, property, status, invoices, notices = [],
  decisionHistory = [], auditTrail = [], resolvedAt = '',
}) {
  return {
    id,
    resident,
    accountCode,
    property,
    status,
    invoices,
    notices,
    decisionHistory,
    auditTrail,
    resolvedAt,
    resolvedByPayment: false,
    statusBeforeResolution: '',
    monthsUnpaid: invoices.filter((invoice) => invoice.balance > 0).length,
    balance: invoices.reduce((total, invoice) => total + invoice.balance, 0),
  };
}

const records = [
  makeRecord({
    id: 'AG-117',
    resident: 'Grace Lim',
    accountCode: 'AG-117',
    property: 'Blk 06 · Lot 14',
    status: 'Notice issued',
    invoices: [
      makeInvoice('INV-2608-117', '2026-08'),
      makeInvoice('INV-2609-117', '2026-09'),
      makeInvoice('INV-2610-117', '2026-10', 2400, 'INV-2610-117'),
    ],
    notices: [{
      type: 'Final notice',
      date: '2026-11-26',
      issuedBy: 'Maria Lopez',
      method: 'Email',
      message: 'Final notice sent with the outstanding invoice summary.',
      response: 'Resident requested a copy of the account statement; follow-up pending.',
    }, {
      type: 'Reminder',
      date: '2026-11-12',
      issuedBy: 'Maria Lopez',
      method: 'SMS',
      message: 'Reminder about unpaid association dues.',
      response: 'No response recorded.',
    }],
    auditTrail: [
      makeAudit('Notice issued', 'Maria Lopez', 'Community Admin', 'Final notice sent by email; resident requested a statement copy.', '2026-11-26T10:20:00'),
      makeAudit('Notice issued', 'Maria Lopez', 'Community Admin', 'Reminder sent by SMS.', '2026-11-12T09:10:00'),
      makeAudit('Flagged for review', 'System preview', 'Sample data', 'Unpaid invoices are past the due date and grace period. This is a review flag only.', '2026-11-06T08:30:00'),
    ],
  }),
  makeRecord({
    id: 'AG-115',
    resident: 'James Reyes',
    accountCode: 'AG-115',
    property: 'Blk 12 · Lot 08',
    status: 'For review',
    invoices: [
      makeInvoice('INV-2610-115', '2026-10'),
      makeInvoice('INV-2611-115', '2026-11', 2400, 'INV-2611-115'),
    ],
    auditTrail: [
      makeAudit('Flagged for review', 'System preview', 'Sample data', 'Unpaid invoices are past the due date and grace period. No notice has been recorded.', '2026-12-02T09:00:00'),
    ],
  }),
  makeRecord({
    id: 'AG-120',
    resident: 'Rico Tan',
    accountCode: 'AG-120',
    property: 'Blk 10 · Lot 02',
    status: 'Documented as delinquent',
    invoices: [
      makeInvoice('INV-2606-120', '2026-06'),
      makeInvoice('INV-2607-120', '2026-07'),
      makeInvoice('INV-2608-120', '2026-08', 2400, 'INV-2608-120'),
      makeInvoice('INV-2609-120', '2026-09'),
      makeInvoice('INV-2610-120', '2026-10'),
      makeInvoice('INV-2611-120', '2026-11'),
    ],
    notices: [{
      type: 'Final notice',
      date: '2026-08-24',
      issuedBy: 'Maria Lopez',
      method: 'Personal delivery',
      message: 'Final notice delivered to the owner.',
      response: 'No response recorded.',
    }, {
      type: 'Reminder',
      date: '2026-07-14',
      issuedBy: 'Maria Lopez',
      method: 'Email',
      message: 'Reminder about outstanding monthly dues.',
      response: 'Resident confirmed receipt.',
    }],
    decisionHistory: [{
      decision: 'Documented as delinquent',
      officer: 'Ramon Santos',
      date: '2026-08-27T14:15:00',
      reason: 'Board reviewed the account after notices and recorded the decision for follow-up.',
      boardReference: 'Resolution 2026-18',
    }],
    auditTrail: [
      makeAudit('Officer decision recorded', 'Ramon Santos', 'Authorized officer', 'Documented as delinquent. Board reviewed the account after notices and recorded the decision for follow-up. Reference: Resolution 2026-18.', '2026-08-27T14:15:00'),
      makeAudit('Notice issued', 'Maria Lopez', 'Community Admin', 'Final notice delivered personally.', '2026-08-24T11:00:00'),
      makeAudit('Notice issued', 'Maria Lopez', 'Community Admin', 'Reminder sent by email.', '2026-07-14T09:30:00'),
    ],
  }),
  makeRecord({
    id: 'AG-119',
    resident: 'Anna Dela Cruz',
    accountCode: 'AG-119',
    property: 'Blk 09 · Lot 05',
    status: 'Resolved',
    invoices: [],
    resolvedAt: '2026-12-05T15:40:00',
    auditTrail: [
      makeAudit('Marked as resolved', 'Maria Lopez', 'Community Admin', 'Payment reference PT-119-1205 recorded; the reviewed balance was cleared.', '2026-12-05T15:40:00'),
    ],
  }),
  makeRecord({
    id: 'AG-116',
    resident: 'Marco Tan',
    accountCode: 'AG-116',
    property: 'Blk 08 · Lot 03',
    status: 'For review',
    invoices: [
      makeInvoice('INV-2611-116', '2026-11', 2400, 'INV-2611-116'),
    ],
    auditTrail: [
      makeAudit('Flagged for review', 'System preview', 'Sample data', 'The remaining invoice balance is past the due date and grace period.', '2026-12-02T09:00:00'),
    ],
  }),
  makeRecord({
    id: 'AG-123',
    resident: 'Paolo Dizon',
    accountCode: 'AG-123',
    property: 'Blk 15 · Lot 06',
    status: 'Notice issued',
    invoices: [
      makeInvoice('INV-2607-123', '2026-07'),
      makeInvoice('INV-2608-123', '2026-08'),
      makeInvoice('INV-2609-123', '2026-09'),
      makeInvoice('INV-2610-123', '2026-10'),
    ],
    notices: [{
      type: 'Reminder',
      date: '2026-11-28',
      issuedBy: 'Maria Lopez',
      method: 'SMS',
      message: 'Reminder sent with account reference AG-123.',
      response: 'Resident asked to confirm the invoice periods.',
    }],
    auditTrail: [
      makeAudit('Notice issued', 'Maria Lopez', 'Community Admin', 'Reminder sent by SMS; resident asked to confirm invoice periods.', '2026-11-28T13:40:00'),
    ],
  }),
  makeRecord({
    id: 'AG-124',
    resident: 'Lea Ramos',
    accountCode: 'AG-124',
    property: 'Blk 02 · Lot 17',
    status: 'For review',
    invoices: [
      makeInvoice('INV-2610-124', '2026-10'),
      makeInvoice('INV-2611-124', '2026-11'),
    ],
    auditTrail: [
      makeAudit('Flagged for review', 'System preview', 'Sample data', 'Unpaid invoices are past the due date and grace period. No notice has been recorded.', '2026-12-02T09:00:00'),
    ],
  }),
];

let currentPage = 0;
let currentSearch = '';
let currentStatus = 'All';
let currentMonths = 'Any';
let currentSort = '';
let sortDirection = 1;
let selectedRecordId = '';
let actingRole = 'Community Admin';

function nowTimestamp() {
  return new Date().toISOString();
}

function localDateValue(value = new Date()) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

function formatCurrency(value) {
  const amount = Number(value || 0);
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return 'No notice';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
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

function formatPeriod(value) {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, '-');
}

function getRecord(id) {
  return records.find((record) => record.id === id);
}

function getLastNotice(record) {
  return [...record.notices].sort((left, right) => right.date.localeCompare(left.date))[0] || null;
}

function getUnpaidInvoices(record) {
  return record.invoices.filter((invoice) => invoice.balance > 0);
}

function addAudit(record, action, actor, role, reason) {
  record.auditTrail.unshift({
    action,
    actor,
    role,
    reason,
    occurredAt: nowTimestamp(),
  });
}

function syncConfirmedPayments() {
  const billingByInvoice = new Map(
    getBillingPaymentOptions().map((invoice) => [invoice.invoiceNo, invoice]),
  );

  records.forEach((record) => {
    const previousBalance = record.balance;
    record.invoices.forEach((invoice) => {
      if (!invoice.billingInvoiceNo) return;
      const billingInvoice = billingByInvoice.get(invoice.billingInvoiceNo);
      if (!billingInvoice) return;
      const confirmedAmount = Math.min(invoice.amount, Math.max(0, Number(billingInvoice.amountPaid) || 0));
      invoice.balance = Math.max(0, Math.round((invoice.amount - confirmedAmount) * 100) / 100);
    });

    record.balance = Math.round(record.invoices.reduce((total, invoice) => total + invoice.balance, 0) * 100) / 100;
    record.monthsUnpaid = getUnpaidInvoices(record).length;

    if (previousBalance > 0 && record.balance === 0 && record.status !== 'Resolved') {
      record.statusBeforeResolution = record.status;
      record.status = 'Resolved';
      record.resolvedAt = nowTimestamp();
      record.resolvedByPayment = true;
      addAudit(
        record,
        'Resolved from confirmed payment',
        'Payment Records',
        'System preview',
        'All linked sample invoices show no remaining dues balance after confirmed payments.',
      );
    } else if (record.balance > 0 && record.status === 'Resolved' && record.resolvedByPayment) {
      record.status = record.statusBeforeResolution || 'For review';
      record.resolvedAt = '';
      record.resolvedByPayment = false;
      addAudit(
        record,
        'Balance reinstated',
        'Payment Records',
        'System preview',
        'A linked confirmed payment was reversed; the remaining invoice balance is shown again.',
      );
    }
  });
}

function getFilteredRecords() {
  const query = currentSearch.trim().toLowerCase();
  const filtered = records.filter((record) => {
    const searchMatches = !query || [
      record.resident,
      record.accountCode,
      record.property,
    ].some((value) => String(value).toLowerCase().includes(query));
    const statusMatches = currentStatus === 'All' || record.status === currentStatus;
    const monthsMatches = currentMonths === 'Any'
      || (currentMonths === '4+' ? record.monthsUnpaid >= 4 : record.monthsUnpaid === Number(currentMonths));
    return searchMatches && statusMatches && monthsMatches;
  });

  if (!currentSort) return filtered;
  return filtered.sort((left, right) => {
    let a = left[currentSort] ?? '';
    let b = right[currentSort] ?? '';
    if (currentSort === 'monthsUnpaid' || currentSort === 'balance') {
      a = Number(a);
      b = Number(b);
    } else if (currentSort === 'lastNoticeDate') {
      a = getLastNotice(left)?.date || '';
      b = getLastNotice(right)?.date || '';
    } else {
      a = String(a).toLowerCase();
      b = String(b).toLowerCase();
    }
    if (a < b) return -1 * sortDirection;
    if (a > b) return sortDirection;
    return 0;
  });
}

function renderRows(rowsElement, resultCount, pageLabel, previous, next) {
  const filtered = getFilteredRecords();
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  currentPage = Math.min(currentPage, pageCount - 1);
  const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  rowsElement.innerHTML = visible.map((record) => {
    const lastNotice = getLastNotice(record);
    return `
      <tr>
        <td><div class="delinquency-account-cell"><strong>${escapeHTML(record.resident)}</strong><small>${escapeHTML(record.accountCode)} · ${escapeHTML(record.property)}</small></div></td>
        <td>${record.monthsUnpaid}</td>
        <td>${escapeHTML(formatCurrency(record.balance))}</td>
        <td>${lastNotice
          ? `<div class="delinquency-last-notice"><span>${escapeHTML(formatDate(lastNotice.date))}</span><small>${escapeHTML(lastNotice.type)}</small></div>`
          : '<span class="text-secondary">—</span>'}</td>
        <td><span class="delinquency-status delinquency-status--${escapeHTML(statusClass(record.status))}">${escapeHTML(record.status)}</span></td>
        <td class="text-end"><button class="btn btn-outline-primary btn-sm delinquency-view-button" type="button" data-record-view="${escapeHTML(record.id)}">View</button></td>
      </tr>
    `;
  }).join('');

  const start = filtered.length ? currentPage * pageSize + 1 : 0;
  const end = Math.min((currentPage + 1) * pageSize, filtered.length);
  resultCount.textContent = `Showing ${start}-${end} of ${filtered.length} records`;
  pageLabel.textContent = `${currentPage + 1} / ${pageCount}`;
  previous.disabled = currentPage === 0;
  next.disabled = currentPage >= pageCount - 1;
}

function invoiceItemHTML(invoice) {
  return `
    <li class="delinquency-invoice-item">
      <div class="delinquency-invoice-copy">
        <strong><a href="#financial/dues">${escapeHTML(invoice.invoiceNo)}</a></strong>
        <small>${escapeHTML(formatPeriod(invoice.period))} · Amount due ${escapeHTML(formatCurrency(invoice.amount))}</small>
        <small><a href="#financial/dues">View in Association Dues &amp; Billing</a></small>
      </div>
      <div class="delinquency-invoice-amount">${escapeHTML(formatCurrency(invoice.balance))}<small>Remaining balance</small></div>
    </li>
  `;
}

function noticeItemHTML(notice) {
  return `
    <li class="delinquency-notice-item">
      <div class="delinquency-notice-copy">
        <strong>${escapeHTML(notice.type)} · ${escapeHTML(formatDate(notice.date))}</strong>
        <small>Issued by ${escapeHTML(notice.issuedBy)} · ${escapeHTML(notice.method)}</small>
        <small>${escapeHTML(notice.message)}</small>
        <small>Resident response: ${escapeHTML(notice.response || 'No response recorded.')}</small>
      </div>
    </li>
  `;
}

function auditItemHTML(item) {
  return `
    <li class="delinquency-audit-item">
      <div class="delinquency-audit-copy">
        <strong>${escapeHTML(item.action)} · ${escapeHTML(item.actor)} (${escapeHTML(item.role)})</strong>
        <small>${escapeHTML(item.reason)}</small>
        <small>${escapeHTML(formatDateTime(item.occurredAt))}</small>
      </div>
    </li>
  `;
}

function renderDetail(record, heading, body) {
  const latestDecision = record.decisionHistory[0];
  const unpaidInvoices = getUnpaidInvoices(record);
  const isResolved = record.status === 'Resolved';
  const canIssueNotice = record.balance > 0 && !isResolved;
  const canRecordDecision = record.balance > 0 && !isResolved && actingRole === 'Authorized officer';
  const canResolve = !isResolved;

  heading.innerHTML = `
    <h2 id="delinquency-detail-title">${escapeHTML(record.resident)} · ${escapeHTML(record.accountCode)}</h2>
    <p>${escapeHTML(record.property)} · ${record.monthsUnpaid} ${record.monthsUnpaid === 1 ? 'month' : 'months'} unpaid · ${escapeHTML(formatCurrency(record.balance))}</p>
    <div class="delinquency-drawer-actions">
      <button class="btn btn-primary btn-sm" type="button" data-record-action="issue-notice" ${canIssueNotice ? '' : 'disabled'}>Issue notice</button>
      <button class="btn btn-outline-primary btn-sm" type="button" data-record-action="officer-decision" ${canRecordDecision ? '' : 'disabled'}>Record officer decision</button>
      <button class="btn btn-outline-success btn-sm" type="button" data-record-action="resolve" ${canResolve ? '' : 'disabled'}>Mark as resolved</button>
    </div>
    <div class="delinquency-role-control">
      <label for="delinquency-acting-role">Acting role for this preview</label>
      <select class="form-select" id="delinquency-acting-role" data-acting-role>
        ${Object.entries(roleNames).map(([role, name]) => `<option value="${escapeHTML(role)}" ${actingRole === role ? 'selected' : ''}>${escapeHTML(role)} · ${escapeHTML(name)}</option>`).join('')}
      </select>
    </div>
    ${actingRole !== 'Authorized officer' ? '<p class="delinquency-role-note">Record officer decisions requires an authorized officer.</p>' : ''}
  `;

  body.innerHTML = `
    <section class="delinquency-detail-section" aria-labelledby="unpaid-invoices-title">
      <h3 id="unpaid-invoices-title"><i class="bi bi-receipt" aria-hidden="true"></i>Unpaid invoices</h3>
      ${unpaidInvoices.length
        ? `<ul class="delinquency-invoice-list">${unpaidInvoices.map(invoiceItemHTML).join('')}</ul>`
        : `<p class="delinquency-empty-note">${isResolved ? `No unpaid invoices. Resolved ${escapeHTML(formatDate(record.resolvedAt))}.` : 'No unpaid invoice balances are listed.'}</p>`}
      <p class="delinquency-modal-note mt-3 mb-0">Pending payment verification does not reduce a balance. Only confirmed payments from the linked billing preview are reflected here.</p>
    </section>
    <section class="delinquency-detail-section" aria-labelledby="notice-history-title">
      <h3 id="notice-history-title"><i class="bi bi-envelope-paper" aria-hidden="true"></i>Notice history</h3>
      ${record.notices.length
        ? `<ul class="delinquency-notice-list">${record.notices.map(noticeItemHTML).join('')}</ul>`
        : '<p class="delinquency-empty-note">No notices have been recorded.</p>'}
    </section>
    <section class="delinquency-detail-section" aria-labelledby="officer-decision-history-title">
      <h3 id="officer-decision-history-title"><i class="bi bi-clipboard-check" aria-hidden="true"></i>Officer decision</h3>
      ${latestDecision
        ? `<div class="delinquency-decision-summary"><strong>${escapeHTML(latestDecision.decision)}</strong><span>Authorized officer: ${escapeHTML(latestDecision.officer)} · ${escapeHTML(formatDateTime(latestDecision.date))}</span><span>${escapeHTML(latestDecision.reason)}</span>${latestDecision.boardReference ? `<small>Board resolution: ${escapeHTML(latestDecision.boardReference)}</small>` : ''}</div>`
        : '<p class="delinquency-empty-note mb-3">No officer decision has been recorded.</p>'}
      ${record.resolvedAt ? `<div class="delinquency-decision-summary"><strong>Resolved · ${escapeHTML(formatDateTime(record.resolvedAt))}</strong><span>Resolution note: ${escapeHTML(record.auditTrail.find((item) => item.action.includes('Resolved'))?.reason || 'Payment confirmed.')}</span></div>` : ''}
      <ul class="delinquency-audit-list">${record.decisionHistory.length || record.auditTrail.length
        ? record.auditTrail.map(auditItemHTML).join('')
        : '<li><p class="delinquency-empty-note">No audit entries yet.</p></li>'}</ul>
    </section>
  `;
}

function csvCell(value) {
  const text = String(value ?? '');
  const safe = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv() {
  const header = ['Account', 'Account code', 'Property', 'Months unpaid', 'Balance', 'Last notice', 'Status'];
  const lines = getFilteredRecords().map((record) => {
    const lastNotice = getLastNotice(record);
    return [
      record.resident,
      record.accountCode,
      record.property,
      record.monthsUnpaid,
      record.balance,
      lastNotice ? `${lastNotice.type} · ${lastNotice.date}` : '',
      record.status,
    ];
  });
  const csv = [header, ...lines].map((line) => line.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'komunidadko-delinquency-records.csv';
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  window.kkToast('Delinquency records exported from this sample preview.');
}

export function initModule() {
  currentPage = 0;
  currentSearch = '';
  currentStatus = 'All';
  currentMonths = 'Any';
  currentSort = '';
  sortDirection = 1;
  selectedRecordId = '';
  actingRole = 'Community Admin';

  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  modalMount.querySelectorAll('.delinquency-modal').forEach((modal) => {
    const instance = bootstrap.Modal.getInstance(modal);
    if (modal.classList.contains('show')) instance?.hide();
    instance?.dispose();
    modal.remove();
  });
  const pageModals = [...mount.querySelectorAll('.delinquency-modal')];
  pageModals.forEach((modal) => modalMount.append(modal));
  window.addEventListener('hashchange', () => {
    pageModals.forEach((modal) => {
      if (modal.classList.contains('show')) bootstrap.Modal.getInstance(modal)?.hide();
    });
  }, { once: true });

  syncConfirmedPayments();
  const detailElement = mount.querySelector('#delinquency-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const noticeModalElement = modalMount.querySelector('#delinquency-notice-modal');
  const decisionModalElement = modalMount.querySelector('#officer-decision-modal');
  const resolveModalElement = modalMount.querySelector('#resolve-record-modal');
  const noticeModal = bootstrap.Modal.getOrCreateInstance(noticeModalElement);
  const decisionModal = bootstrap.Modal.getOrCreateInstance(decisionModalElement);
  const resolveModal = bootstrap.Modal.getOrCreateInstance(resolveModalElement);
  const noticeForm = noticeModalElement.querySelector('#delinquency-notice-form');
  const decisionForm = decisionModalElement.querySelector('#officer-decision-form');
  const resolveForm = resolveModalElement.querySelector('#resolve-record-form');
  const rows = mount.querySelector('[data-record-rows]');
  const resultCount = mount.querySelector('[data-record-result-count]');
  const pageLabel = mount.querySelector('[data-record-page]');
  const previous = mount.querySelector('[data-record-prev]');
  const next = mount.querySelector('[data-record-next]');
  const searchInput = mount.querySelector('[data-record-search]');
  const statusInput = mount.querySelector('[data-record-status]');
  const monthsInput = mount.querySelector('[data-record-months]');
  const detailHeading = mount.querySelector('[data-record-detail-heading]');
  const detailBody = mount.querySelector('[data-record-detail-body]');
  const noticeAccountSelect = noticeModalElement.querySelector('[data-notice-account]');
  const noticeMessage = noticeForm.querySelector('#notice-message');
  const decisionError = decisionModalElement.querySelector('[data-decision-error]');
  const resolveError = resolveModalElement.querySelector('[data-resolve-error]');

  function renderTable() {
    renderRows(rows, resultCount, pageLabel, previous, next);
  }

  function renderSelectedDetail() {
    const record = getRecord(selectedRecordId);
    if (record) renderDetail(record, detailHeading, detailBody);
  }

  function populateNoticeAccounts(preferredId = '') {
    const eligible = records.filter((record) => record.balance > 0 && record.status !== 'Resolved');
    noticeAccountSelect.innerHTML = eligible.map((record) => (
      `<option value="${escapeHTML(record.id)}">${escapeHTML(record.resident)} · ${escapeHTML(record.accountCode)} · ${escapeHTML(record.property)}</option>`
    )).join('');
    if (eligible.some((record) => record.id === preferredId)) noticeAccountSelect.value = preferredId;
  }

  function openNoticeForm(preferredId = '') {
    populateNoticeAccounts(preferredId);
    if (!noticeAccountSelect.options.length) {
      window.kkToast('There are no unresolved sample balances for a notice.', 'warning');
      return;
    }
    noticeForm.reset();
    noticeMessage.setCustomValidity('');
    noticeForm.querySelector('#notice-date').value = localDateValue();
    populateNoticeAccounts(preferredId);
    noticeModal.show();
  }

  function openDecisionForm(record) {
    if (actingRole !== 'Authorized officer') {
      window.kkToast('Only an authorized officer can record this decision.', 'warning');
      return;
    }
    decisionForm.reset();
    decisionError.hidden = true;
    decisionError.textContent = '';
    decisionModalElement.querySelector('[data-decision-account-label]').textContent = `${record.resident} · ${record.accountCode} · ${record.property}`;
    decisionModal.show();
  }

  function openResolveForm(record) {
    resolveForm.reset();
    resolveError.hidden = true;
    resolveError.textContent = '';
    resolveModalElement.querySelector('[data-resolve-account-label]').textContent = `${record.resident} · ${record.accountCode}`;
    resolveModalElement.querySelector('[data-resolve-balance-note]').textContent = record.balance > 0
      ? `There is still ${formatCurrency(record.balance)} outstanding. Confirm full payment in Payment Records before resolving this account.`
      : 'Record the payment reference or reason for the resolution.';
    resolveModalElement.querySelector('#resolve-payment-reference').disabled = record.balance > 0;
    resolveModalElement.querySelector('#resolve-reason').disabled = record.balance > 0;
    resolveForm.querySelector('button[type="submit"]').disabled = record.balance > 0;
    resolveModal.show();
  }

  mount.querySelector('[data-open-notice]').addEventListener('click', () => openNoticeForm());
  mount.querySelector('[data-records-export]').addEventListener('click', downloadCsv);
  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-record-view]');
    if (!button) return;
    selectedRecordId = button.dataset.recordView;
    renderSelectedDetail();
    detailDrawer.show();
  });

  detailHeading.addEventListener('change', (event) => {
    if (!event.target.matches('[data-acting-role]')) return;
    actingRole = event.target.value;
    renderSelectedDetail();
  });
  detailHeading.addEventListener('click', (event) => {
    const button = event.target.closest('[data-record-action]');
    if (!button) return;
    const record = getRecord(selectedRecordId);
    if (!record) return;
    if (button.dataset.recordAction === 'issue-notice') openNoticeForm(record.id);
    if (button.dataset.recordAction === 'officer-decision') openDecisionForm(record);
    if (button.dataset.recordAction === 'resolve') openResolveForm(record);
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
  monthsInput.addEventListener('change', () => {
    currentMonths = monthsInput.value;
    currentPage = 0;
    renderTable();
  });
  mount.querySelector('[data-record-clear]').addEventListener('click', () => {
    searchInput.value = '';
    statusInput.value = 'All';
    monthsInput.value = 'Any';
    currentSearch = '';
    currentStatus = 'All';
    currentMonths = 'Any';
    currentPage = 0;
    renderTable();
  });
  mount.querySelectorAll('[data-record-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.recordSort;
      sortDirection = currentSort === key ? sortDirection * -1 : 1;
      currentSort = key;
      renderTable();
    });
  });
  previous.addEventListener('click', () => {
    if (currentPage <= 0) return;
    currentPage -= 1;
    renderTable();
  });
  next.addEventListener('click', () => {
    const pageCount = Math.max(1, Math.ceil(getFilteredRecords().length / pageSize));
    if (currentPage >= pageCount - 1) return;
    currentPage += 1;
    renderTable();
  });

  noticeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!noticeForm.reportValidity()) return;
    const formData = new FormData(noticeForm);
    const record = getRecord(String(formData.get('recordId') || ''));
    const message = String(formData.get('message') || '').trim();
    if (!record || record.balance <= 0 || record.status === 'Resolved') {
      window.kkToast('Choose an account with an outstanding balance.', 'warning');
      return;
    }
    if (!message) {
      noticeMessage.setCustomValidity('Enter a message or notice note.');
      noticeMessage.reportValidity();
      return;
    }
    noticeMessage.setCustomValidity('');
    const notice = {
      type: String(formData.get('type')),
      method: String(formData.get('method')),
      date: String(formData.get('date')),
      message,
      issuedBy: roleNames[actingRole],
      response: 'No response recorded.',
    };
    record.notices.unshift(notice);
    if (record.status === 'For review') record.status = 'Notice issued';
    addAudit(record, 'Notice issued', notice.issuedBy, actingRole, `${notice.type} recorded for ${notice.method} delivery. ${message}`);
    selectedRecordId = record.id;
    renderTable();
    renderSelectedDetail();
    noticeModal.hide();
    window.kkToast('Notice record saved. No message was sent by this preview.');
  });
  noticeMessage.addEventListener('input', () => noticeMessage.setCustomValidity(''));

  decisionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!decisionForm.reportValidity()) return;
    const record = getRecord(selectedRecordId);
    if (!record || actingRole !== 'Authorized officer' || record.balance <= 0) {
      window.kkToast('An authorized officer must decide an unresolved account.', 'warning');
      return;
    }
    const formData = new FormData(decisionForm);
    const reason = String(formData.get('reason') || '').trim();
    if (!reason) {
      decisionError.textContent = 'A reason is required before saving this decision.';
      decisionError.hidden = false;
      return;
    }
    const decision = String(formData.get('decision'));
    const boardReference = String(formData.get('boardReference') || '').trim();
    const officer = roleNames[actingRole];
    const decisionRecord = {
      decision,
      officer,
      date: nowTimestamp(),
      reason,
      boardReference,
    };
    record.decisionHistory.unshift(decisionRecord);
    if (decision === 'Documented as delinquent') record.status = 'Documented as delinquent';
    const auditReason = `${decision}. ${reason}${boardReference ? ` Reference: ${boardReference}.` : ''}`;
    addAudit(record, 'Officer decision recorded', officer, actingRole, auditReason);
    decisionModal.hide();
    renderTable();
    renderSelectedDetail();
    window.kkToast('Officer decision recorded with its reason.');
  });

  resolveForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!resolveForm.reportValidity()) return;
    const record = getRecord(selectedRecordId);
    if (!record || record.balance > 0 || record.status === 'Resolved') {
      resolveError.textContent = 'The full balance must be confirmed as paid in Payment Records before resolving.';
      resolveError.hidden = false;
      return;
    }
    const formData = new FormData(resolveForm);
    const paymentReference = String(formData.get('paymentReference') || '').trim();
    const reason = String(formData.get('reason') || '').trim();
    if (!paymentReference && !reason) {
      resolveError.textContent = 'Enter a payment reference or a reason for resolution.';
      resolveError.hidden = false;
      return;
    }
    record.statusBeforeResolution = record.status;
    record.status = 'Resolved';
    record.resolvedAt = nowTimestamp();
    record.resolvedByPayment = false;
    addAudit(
      record,
      'Marked as resolved',
      roleNames[actingRole],
      actingRole,
      [paymentReference ? `Payment reference: ${paymentReference}.` : '', reason].filter(Boolean).join(' '),
    );
    resolveModal.hide();
    renderTable();
    renderSelectedDetail();
    window.kkToast('Resolution recorded with its reference or reason.');
  });

  renderTable();
  populateNoticeAccounts();
}

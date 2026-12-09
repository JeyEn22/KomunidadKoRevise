const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const pageSize = 5;
const categories = ['Security', 'Maintenance', 'Utilities', 'Garbage', 'Admin'];
const roleNames = {
  Treasurer: 'Maria Lopez',
  'Authorized officer': 'Ramon Santos',
  Auditor: 'Liza Santos',
};
const financialSummaries = {
  '2026-11': {
    collections: 842600,
    expenses: 516300,
    categories: { Security: 210000, Maintenance: 122500, Utilities: 84300, Garbage: 63000, Admin: 36500 },
  },
  '2026-10': {
    collections: 910400,
    expenses: 498700,
    categories: { Security: 205000, Maintenance: 118700, Utilities: 78000, Garbage: 61000, Admin: 36000 },
  },
  '2026-09': {
    collections: 887200,
    expenses: 530100,
    categories: { Security: 212500, Maintenance: 121500, Utilities: 86200, Garbage: 72000, Admin: 37900 },
  },
};
const monthlySummaries = [
  { period: '2026-11', collections: 842600, expenses: 516300 },
  { period: '2026-10', collections: 910400, expenses: 498700 },
  { period: '2026-09', collections: 887200, expenses: 530100 },
];

function makeAudit(actor, role, action, reason, occurredAt) {
  return { actor, role, action, reason, occurredAt };
}

function makeExpense({
  expenseNo, payee, category, description, amount, date, linkedConcern = '',
  status, requestedAt, documents, requestedByName = roleNames.Treasurer,
  approvedByName = '', approvedAt = '', paidAt = '', reviewedByName = '',
  reviewedAt = '', rejectionReason = '', voidReason = '', auditTrail = [],
}) {
  return {
    id: expenseNo.toLowerCase(),
    expenseNo,
    payee,
    category,
    description,
    amount,
    date,
    linkedConcern,
    status,
    requestedByName,
    requestedByRole: 'Treasurer',
    requestedAt,
    approvedByName,
    approvedByRole: approvedByName ? 'Authorized officer' : '',
    approvedAt,
    paidAt,
    recordedPaidByName: paidAt ? roleNames.Treasurer : '',
    reviewedByName,
    reviewedAt,
    rejectionReason,
    voidReason,
    documents,
    auditTrail,
  };
}

const expenses = [
  makeExpense({
    expenseNo: 'EXP-1108', payee: 'Guard agency', category: 'Security',
    description: 'November security personnel service contract', amount: 105000,
    date: '2026-11-28', status: 'Recorded as paid', requestedAt: '2026-11-20T10:15:00',
    approvedByName: 'Ramon Santos', approvedAt: '2026-11-22T14:10:00',
    paidAt: '2026-11-28T11:40:00', reviewedByName: 'Liza Santos', reviewedAt: '2026-11-30T09:30:00',
    documents: [
      { filename: 'GuardAgency_Invoice_Nov2026.pdf', uploadedAt: '2026-11-20T10:12:00', kind: 'Invoice' },
      { filename: 'GuardAgency_ServiceReport.pdf', uploadedAt: '2026-11-20T10:14:00', kind: 'Service report' },
    ],
    auditTrail: [
      makeAudit('Liza Santos', 'Auditor', 'Marked as reviewed', 'Invoice and payment documentation checked.', '2026-11-30T09:30:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Recorded as paid', 'Payment was made outside KomunidadKo; supporting documents retained.', '2026-11-28T11:40:00'),
      makeAudit('Ramon Santos', 'Authorized officer', 'Approved', 'Monthly security service approved.', '2026-11-22T14:10:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted with invoice and service report.', '2026-11-20T10:15:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1112', payee: 'Brightline Electrical', category: 'Maintenance',
    description: 'Streetlight repair', amount: 18500,
    date: '2026-11-11', linkedConcern: 'Damaged streetlight, Blk 04',
    status: 'Pending approval', requestedAt: '2026-11-11T13:25:00',
    documents: [
      { filename: 'Brightline_Quotation_EXP1112.pdf', uploadedAt: '2026-11-11T13:20:00', kind: 'Quotation' },
      { filename: 'Streetlight_Blk04_damage.jpg', uploadedAt: '2026-11-11T13:22:00', kind: 'Photo' },
    ],
    auditTrail: [
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted for authorized officer approval.', '2026-11-11T13:25:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1110', payee: 'Aster Water District', category: 'Utilities',
    description: 'Common-area water service, November billing', amount: 42300,
    date: '2026-11-13', status: 'Approved', requestedAt: '2026-11-13T09:10:00',
    approvedByName: 'Ramon Santos', approvedAt: '2026-11-14T16:05:00',
    documents: [
      { filename: 'AsterWater_Nov2026_Statement.pdf', uploadedAt: '2026-11-13T09:06:00', kind: 'Invoice' },
    ],
    auditTrail: [
      makeAudit('Ramon Santos', 'Authorized officer', 'Approved', 'Utility statement checked and approved.', '2026-11-14T16:05:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted with monthly utility statement.', '2026-11-13T09:10:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1109', payee: 'Paper & Office Depot', category: 'Admin',
    description: 'Printer paper and office supplies', amount: 3200,
    date: '2026-11-09', status: 'Rejected', requestedAt: '2026-11-09T15:40:00',
    rejectionReason: 'The requested items are not included in the approved office supply plan.',
    documents: [
      { filename: 'OfficeDepot_Receipt_1109.jpg', uploadedAt: '2026-11-09T15:37:00', kind: 'Receipt' },
    ],
    auditTrail: [
      makeAudit('Ramon Santos', 'Authorized officer', 'Rejected', 'The requested items are not included in the approved office supply plan.', '2026-11-10T10:25:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted with store receipt.', '2026-11-09T15:40:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1107', payee: 'GreenPath Waste Services', category: 'Garbage',
    description: 'Community waste collection service', amount: 63000,
    date: '2026-11-04', status: 'Recorded as paid', requestedAt: '2026-10-28T11:15:00',
    approvedByName: 'Ramon Santos', approvedAt: '2026-10-30T15:20:00',
    paidAt: '2026-11-04T10:00:00',
    documents: [
      { filename: 'GreenPath_Invoice_November.pdf', uploadedAt: '2026-10-28T11:10:00', kind: 'Invoice' },
      { filename: 'GreenPath_Collection_Schedule.pdf', uploadedAt: '2026-10-28T11:12:00', kind: 'Service schedule' },
    ],
    auditTrail: [
      makeAudit('Maria Lopez', 'Treasurer', 'Recorded as paid', 'Payment documented after an off-system bank transfer.', '2026-11-04T10:00:00'),
      makeAudit('Ramon Santos', 'Authorized officer', 'Approved', 'Monthly waste collection service approved.', '2026-10-30T15:20:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted invoice and collection schedule.', '2026-10-28T11:15:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1111', payee: 'Aster Gate Systems', category: 'Maintenance',
    description: 'Preventive servicing of the vehicle gate motor', amount: 48000,
    date: '2026-11-18', linkedConcern: 'Gate motor maintenance, Main entrance',
    status: 'Approved', requestedAt: '2026-11-18T08:50:00',
    approvedByName: 'Ramon Santos', approvedAt: '2026-11-19T13:15:00',
    documents: [
      { filename: 'AsterGate_Quotation_1111.pdf', uploadedAt: '2026-11-18T08:45:00', kind: 'Quotation' },
      { filename: 'GateMotor_Inspection.jpg', uploadedAt: '2026-11-18T08:47:00', kind: 'Photo' },
    ],
    auditTrail: [
      makeAudit('Ramon Santos', 'Authorized officer', 'Approved', 'Preventive service approved based on quotation.', '2026-11-19T13:15:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted quotation and inspection photo.', '2026-11-18T08:50:00'),
    ],
  }),
  makeExpense({
    expenseNo: 'EXP-1106', payee: 'Northstar Security Tech', category: 'Security',
    description: 'Inspection of common-area camera equipment', amount: 22500,
    date: '2026-10-29', linkedConcern: 'Camera 3 image loss, Blk 02',
    status: 'Voided', requestedAt: '2026-10-29T14:00:00',
    voidReason: 'Incorrect quotation was attached; a corrected expense record was requested.',
    documents: [
      { filename: 'Northstar_Camera_Inspection.pdf', uploadedAt: '2026-10-29T13:55:00', kind: 'Quotation' },
      { filename: 'Camera3_ImageLoss.jpg', uploadedAt: '2026-10-29T13:57:00', kind: 'Photo' },
    ],
    auditTrail: [
      makeAudit('Maria Lopez', 'Treasurer', 'Expense entry voided', 'Incorrect quotation was attached; a corrected expense record was requested.', '2026-10-29T16:35:00'),
      makeAudit('Maria Lopez', 'Treasurer', 'Expense requested', 'Submitted camera inspection quotation and photo.', '2026-10-29T14:00:00'),
    ],
  }),
];

let nextExpenseNumber = 1113;

function formatCurrency(value) {
  const amount = Number(value || 0);
  const options = Number.isInteger(amount)
    ? { maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  return `₱${amount.toLocaleString('en-PH', options)}`;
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

function localDateValue(value = new Date()) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

function periodLabel(period) {
  const [year, month] = period.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', { month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, 1));
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, '-');
}

function auditItemHTML(item) {
  return `<li class="expense-audit-item"><div class="expense-audit-copy"><strong>${escapeHTML(item.action)} · ${escapeHTML(item.actor)} (${escapeHTML(item.role)})</strong><small>${escapeHTML(item.reason)}</small><small>${escapeHTML(formatDateTime(item.occurredAt))}</small></div></li>`;
}

function documentItemHTML(documentItem) {
  return `<li class="expense-document-item"><i class="bi bi-file-earmark-text" aria-hidden="true"></i><div class="expense-doc-copy"><strong>${escapeHTML(documentItem.filename)}</strong><small>${escapeHTML(documentItem.kind)} · Uploaded ${escapeHTML(formatDateTime(documentItem.uploadedAt))}</small></div></li>`;
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  modalMount.querySelectorAll('.expense-page-modal').forEach((modal) => {
    const instance = bootstrap.Modal.getInstance(modal);
    if (modal.classList.contains('show')) instance?.hide();
    instance?.dispose();
    modal.remove();
  });
  const pageModals = [...mount.querySelectorAll('.expense-page-modal')];
  pageModals.forEach((modal) => modalMount.append(modal));
  window.addEventListener('hashchange', () => {
    pageModals.forEach((modal) => {
      if (modal.classList.contains('show')) bootstrap.Modal.getInstance(modal)?.hide();
    });
  }, { once: true });

  const detailElement = mount.querySelector('#expense-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const recordExpenseModal = modalMount.querySelector('#record-expense-modal');
  const decisionModalElement = modalMount.querySelector('#expense-decision-modal');
  const recordExpenseDialog = bootstrap.Modal.getOrCreateInstance(recordExpenseModal);
  const decisionModal = bootstrap.Modal.getOrCreateInstance(decisionModalElement);
  const recordForm = recordExpenseModal.querySelector('#record-expense-form');
  const decisionForm = decisionModalElement.querySelector('#expense-decision-form');
  const rows = mount.querySelector('[data-expense-rows]');
  const resultCount = mount.querySelector('[data-expense-result-count]');
  const pageLabel = mount.querySelector('[data-expense-page]');
  const previous = mount.querySelector('[data-expense-prev]');
  const next = mount.querySelector('[data-expense-next]');
  const searchInput = mount.querySelector('[data-expense-search]');
  const categoryInput = mount.querySelector('[data-expense-category]');
  const statusInput = mount.querySelector('[data-expense-status]');
  const summaryPeriod = mount.querySelector('[data-summary-period]');
  const categoryBars = mount.querySelector('[data-expense-category-bars]');
  const summaryTotal = mount.querySelector('[data-expense-summary-total]');
  const monthlyRows = mount.querySelector('[data-expense-monthly-rows]');
  const detailHeading = mount.querySelector('[data-expense-detail-heading]');
  const detailBody = mount.querySelector('[data-expense-detail-body]');
  const attachmentInput = recordExpenseModal.querySelector('#expense-form-documents');
  const attachmentError = recordExpenseModal.querySelector('[data-expense-attachment-error]');
  const decisionLabel = decisionModalElement.querySelector('[data-expense-decision-label]');
  const decisionDescription = decisionModalElement.querySelector('[data-expense-decision-description]');
  const decisionSubmit = decisionModalElement.querySelector('[data-expense-decision-submit]');
  let currentPage = 0;
  let currentSearch = '';
  let currentCategory = 'All';
  let currentStatus = 'All';
  let currentSort = '';
  let sortDirection = 1;
  let selectedExpenseId = '';
  let actingRole = 'Treasurer';
  let pendingDecision = null;

  function getExpense(id) {
    return expenses.find((expense) => expense.id === id);
  }

  function getFilteredExpenses() {
    const query = currentSearch.trim().toLowerCase();
    const filtered = expenses.filter((expense) => {
      const queryMatches = !query || [
        expense.payee, expense.expenseNo, expense.description,
      ].some((value) => String(value).toLowerCase().includes(query));
      const categoryMatches = currentCategory === 'All' || expense.category === currentCategory;
      const statusMatches = currentStatus === 'All' || expense.status === currentStatus;
      return queryMatches && categoryMatches && statusMatches;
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

  function renderExpenseRows() {
    const filtered = getFilteredExpenses();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, pageCount - 1);
    const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    rows.innerHTML = visible.map((expense) => `
      <tr>
        <td><div class="expense-number-cell"><strong>${escapeHTML(expense.expenseNo)}</strong><small>${escapeHTML(expense.description)}</small></div></td>
        <td>${escapeHTML(expense.payee)}</td>
        <td>${escapeHTML(expense.category)}</td>
        <td>${escapeHTML(formatCurrency(expense.amount))}</td>
        <td>${escapeHTML(formatDate(expense.date))}</td>
        <td><span class="expense-status expense-status--${escapeHTML(statusClass(expense.status))}">${escapeHTML(expense.status)}</span></td>
        <td class="text-end"><button class="btn btn-outline-primary btn-sm expense-view-button" type="button" data-expense-view="${escapeHTML(expense.id)}">View</button></td>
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

  function renderFinancialSummary() {
    const selectedPeriod = summaryPeriod.value;
    const summary = financialSummaries[selectedPeriod];
    const maxCategory = Math.max(...Object.values(summary.categories));
    categoryBars.innerHTML = categories.map((category) => {
      const amount = summary.categories[category];
      const width = Math.max(3, (amount / maxCategory) * 100);
      return `
        <div class="expense-category-row">
          <span class="expense-category-name">${escapeHTML(category)}</span>
          <span class="expense-category-track" role="img" aria-label="${escapeHTML(category)}: ${escapeHTML(formatCurrency(amount))}">
            <span class="expense-category-fill" style="width:${width.toFixed(2)}%"></span>
          </span>
          <strong class="expense-category-amount">${escapeHTML(formatCurrency(amount))}</strong>
        </div>
      `;
    }).join('');
    summaryTotal.textContent = formatCurrency(summary.expenses);
    monthlyRows.innerHTML = monthlySummaries.map((month) => `
      <tr${month.period === selectedPeriod ? ' class="expense-month-highlight"' : ''}>
        <td>${escapeHTML(periodLabel(month.period))}</td>
        <td class="text-end">${escapeHTML(formatCurrency(month.collections))}</td>
        <td class="text-end">${escapeHTML(formatCurrency(month.expenses))}</td>
      </tr>
    `).join('');
  }

  function renderDetail(expense) {
    const isPending = expense.status === 'Pending approval';
    const isApproved = expense.status === 'Approved';
    const isVoided = expense.status === 'Voided';
    const canReview = !expense.reviewedByName;
    const actorName = roleNames[actingRole];
    detailHeading.innerHTML = `
      <h2 id="expense-detail-title">${escapeHTML(expense.expenseNo)} · ${escapeHTML(expense.description)}</h2>
      <p>${escapeHTML(expense.category)} · ${escapeHTML(formatCurrency(expense.amount))} · Requested by ${escapeHTML(expense.requestedByRole)}</p>
      <div class="expense-drawer-actions">
        <button class="btn btn-primary btn-sm" type="button" data-expense-approve="${escapeHTML(expense.id)}" ${isPending ? '' : 'disabled'}>Approve</button>
        <button class="btn btn-outline-danger btn-sm" type="button" data-expense-reject="${escapeHTML(expense.id)}" ${isPending ? '' : 'disabled'}>Reject</button>
        ${isApproved ? `<button class="btn btn-outline-success btn-sm" type="button" data-expense-paid="${escapeHTML(expense.id)}">Mark as recorded as paid</button>` : ''}
        <button class="btn btn-outline-secondary btn-sm" type="button" data-expense-void="${escapeHTML(expense.id)}" ${isVoided ? 'disabled' : ''}>Void entry</button>
        <button class="btn btn-outline-secondary btn-sm" type="button" data-expense-review="${escapeHTML(expense.id)}" ${canReview ? '' : 'disabled'}>${canReview ? 'Mark as reviewed' : 'Reviewed'}</button>
      </div>
      <label class="visually-hidden" for="expense-acting-role">Acting role for this preview</label>
      <select class="form-select expense-acting-role" id="expense-acting-role" data-expense-acting-role>
        <option value="Treasurer" ${actingRole === 'Treasurer' ? 'selected' : ''}>Treasurer · Maria Lopez</option>
        <option value="Authorized officer" ${actingRole === 'Authorized officer' ? 'selected' : ''}>Authorized officer · Ramon Santos</option>
        <option value="Auditor" ${actingRole === 'Auditor' ? 'selected' : ''}>Auditor · Liza Santos</option>
      </select>
      <p class="expense-role-note">Approval requires an authorized officer. Acting as ${escapeHTML(actingRole)} (${escapeHTML(actorName)}).</p>
    `;

    const auditSummary = [
      `<div><span>Requested by</span><strong>${escapeHTML(expense.requestedByRole)} · ${escapeHTML(expense.requestedByName)}</strong><strong>${escapeHTML(formatDateTime(expense.requestedAt))}</strong></div>`,
      `<div><span>Approved by</span><strong>${escapeHTML(expense.approvedByName ? `${expense.approvedByName} · ${expense.approvedByRole}` : 'Not approved')}</strong><strong>${escapeHTML(formatDateTime(expense.approvedAt))}</strong></div>`,
      `<div><span>Recorded as paid</span><strong>${escapeHTML(expense.recordedPaidByName || 'Not recorded')}</strong><strong>${escapeHTML(formatDateTime(expense.paidAt))}</strong></div>`,
      `<div><span>Reviewed by (Auditor)</span><strong>${escapeHTML(expense.reviewedByName || 'Not reviewed')}</strong><strong>${escapeHTML(formatDateTime(expense.reviewedAt))}</strong></div>`,
      expense.rejectionReason ? `<div class="col-12"><span>Rejection reason</span><strong>${escapeHTML(expense.rejectionReason)}</strong></div>` : '',
      expense.voidReason ? `<div class="col-12"><span>Void reason</span><strong>${escapeHTML(expense.voidReason)}</strong></div>` : '',
    ].join('');
    detailBody.innerHTML = `
      <section class="expense-detail-section">
        <h3><i class="bi bi-receipt" aria-hidden="true"></i>Expense information</h3>
        <div class="expense-info-grid">
          <div><span>Payee</span><strong>${escapeHTML(expense.payee)}</strong></div>
          <div><span>Description</span><strong>${escapeHTML(expense.description)}</strong></div>
          <div><span>Category</span><strong>${escapeHTML(expense.category)}</strong></div>
          <div><span>Date</span><strong>${escapeHTML(formatDate(expense.date))}</strong></div>
          <div><span>Amount</span><strong>${escapeHTML(formatCurrency(expense.amount))}</strong></div>
          <div><span>Status</span><strong>${escapeHTML(expense.status)}</strong></div>
          ${expense.linkedConcern ? `<div class="col-12"><span>Linked concern</span><strong>${escapeHTML(expense.linkedConcern)}</strong></div>` : ''}
        </div>
      </section>
      <section class="expense-detail-section">
        <h3><i class="bi bi-paperclip" aria-hidden="true"></i>Supporting documents</h3>
        <ul class="expense-document-list">${expense.documents.length ? expense.documents.map(documentItemHTML).join('') : '<li class="expense-doc-copy"><small>No supporting documents attached.</small></li>'}</ul>
      </section>
      <section class="expense-detail-section">
        <h3><i class="bi bi-journal-check" aria-hidden="true"></i>Approval trail</h3>
        <div class="expense-info-grid mb-3">${auditSummary}</div>
        <ul class="expense-audit-list">${expense.auditTrail.map(auditItemHTML).join('')}</ul>
      </section>
    `;
  }

  function refreshSelectedDetail() {
    const expense = getExpense(selectedExpenseId);
    if (expense) renderDetail(expense);
  }

  function openDetail(id) {
    const expense = getExpense(id);
    if (!expense) return;
    selectedExpenseId = id;
    renderDetail(expense);
    detailDrawer.show();
  }

  function addAudit(expense, action, reason) {
    expense.auditTrail.unshift(makeAudit(
      roleNames[actingRole],
      actingRole,
      action,
      reason,
      new Date().toISOString(),
    ));
  }

  function authorizeOfficerAction(expense) {
    if (actingRole !== 'Authorized officer') {
      window.kkToast('Approval requires an authorized officer.', 'warning');
      return false;
    }
    if (roleNames[actingRole] === expense.requestedByName) {
      window.kkToast('The person who recorded an expense cannot approve it. Approval requires an authorized officer.', 'error');
      return false;
    }
    return true;
  }

  function renderAfterUpdate(expense, message, variant = 'success') {
    renderExpenseRows();
    renderDetail(expense);
    window.kkToast(message, variant);
  }

  function openDecision(expense, type) {
    if (!expense || expense.status === 'Voided') return;
    if (type === 'reject' && (!authorizeOfficerAction(expense) || expense.status !== 'Pending approval')) return;
    if (type === 'void' && expense.status === 'Voided') return;
    pendingDecision = { expenseId: expense.id, type };
    const action = type === 'reject' ? 'Reject expense' : 'Void expense entry';
    const description = type === 'reject'
      ? 'Provide a reason for rejecting this expense. The entry and its documents will remain in the audit trail.'
      : 'Provide a reason for voiding this expense. The entry will remain in the record history.';
    decisionModalElement.querySelector('#expense-decision-title').textContent = action;
    decisionLabel.textContent = `${expense.expenseNo} · ${expense.description}`;
    decisionDescription.textContent = description;
    decisionSubmit.textContent = type === 'reject' ? 'Reject expense' : 'Void entry';
    decisionSubmit.classList.toggle('btn-danger', type === 'void');
    decisionSubmit.classList.toggle('btn-warning', type === 'reject');
    decisionForm.querySelector('#expense-decision-reason').value = '';
    decisionModal.show();
  }

  function exportCsv(filename, header, rowsToExport) {
    const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const output = [
      header.map(csvCell).join(','),
      ...rowsToExport.map((row) => row.map(csvCell).join(',')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${output}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function exportExpenseRecords() {
    const header = [
      'Expense no.', 'Payee', 'Category', 'Description', 'Amount', 'Date', 'Status',
      'Requested by', 'Approved by', 'Recorded as paid', 'Reviewed by',
      'Linked concern', 'Supporting documents', 'Reason',
    ];
    const filtered = getFilteredExpenses();
    exportCsv('komunidadko-expense-records-sample.csv', header, filtered.map((expense) => [
      expense.expenseNo, expense.payee, expense.category, expense.description,
      expense.amount, expense.date, expense.status, expense.requestedByName,
      expense.approvedByName, expense.paidAt, expense.reviewedByName,
      expense.linkedConcern, expense.documents.map((item) => item.filename).join('; '),
      expense.rejectionReason || expense.voidReason,
    ]));
    window.kkToast('Expense record sample exported as CSV.', 'success');
  }

  function exportFinancialSummary() {
    const summary = financialSummaries[summaryPeriod.value];
    const rowsToExport = [
      ['Period', periodLabel(summaryPeriod.value)],
      ['Collections', summary.collections],
      ['Expenses', summary.expenses],
      ['Collections minus expenses', summary.collections - summary.expenses],
      ...categories.map((category) => [category, summary.categories[category]]),
    ];
    exportCsv(
      `komunidadko-financial-summary-${summaryPeriod.value}.csv`,
      ['Summary item', 'Amount'],
      rowsToExport,
    );
    window.kkToast('Financial summary exported from sample data.', 'success');
  }

  function openExpenseForm() {
    recordForm.reset();
    recordForm.querySelector('#expense-form-date').value = localDateValue();
    attachmentError.hidden = true;
    recordExpenseDialog.show();
  }

  renderExpenseRows();
  renderFinancialSummary();

  mount.querySelector('[data-open-expense-form]').addEventListener('click', openExpenseForm);
  mount.querySelector('[data-expense-export]').addEventListener('click', exportExpenseRecords);
  mount.querySelector('[data-summary-export]').addEventListener('click', exportFinancialSummary);
  summaryPeriod.addEventListener('change', renderFinancialSummary);
  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-expense-view]');
    if (button) openDetail(button.dataset.expenseView);
  });
  searchInput.addEventListener('input', () => {
    currentSearch = searchInput.value;
    currentPage = 0;
    renderExpenseRows();
  });
  categoryInput.addEventListener('change', () => {
    currentCategory = categoryInput.value;
    currentPage = 0;
    renderExpenseRows();
  });
  statusInput.addEventListener('change', () => {
    currentStatus = statusInput.value;
    currentPage = 0;
    renderExpenseRows();
  });
  mount.querySelector('[data-expense-clear]').addEventListener('click', () => {
    searchInput.value = '';
    categoryInput.value = 'All';
    statusInput.value = 'All';
    currentSearch = '';
    currentCategory = 'All';
    currentStatus = 'All';
    currentPage = 0;
    renderExpenseRows();
  });
  mount.querySelectorAll('[data-expense-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.expenseSort;
      sortDirection = currentSort === key ? sortDirection * -1 : 1;
      currentSort = key;
      renderExpenseRows();
    });
  });
  previous.addEventListener('click', () => {
    if (currentPage > 0) {
      currentPage -= 1;
      renderExpenseRows();
    }
  });
  next.addEventListener('click', () => {
    const pageCount = Math.max(1, Math.ceil(getFilteredExpenses().length / pageSize));
    if (currentPage < pageCount - 1) {
      currentPage += 1;
      renderExpenseRows();
    }
  });
  detailHeading.addEventListener('change', (event) => {
    if (!event.target.matches('[data-expense-acting-role]')) return;
    actingRole = event.target.value;
    refreshSelectedDetail();
  });
  detailHeading.addEventListener('click', (event) => {
    const approveButton = event.target.closest('[data-expense-approve]');
    if (approveButton) {
      const expense = getExpense(approveButton.dataset.expenseApprove);
      if (!expense || expense.status !== 'Pending approval' || !authorizeOfficerAction(expense)) return;
      expense.status = 'Approved';
      expense.approvedByName = roleNames[actingRole];
      expense.approvedByRole = actingRole;
      expense.approvedAt = new Date().toISOString();
      addAudit(expense, 'Approved', 'Approved by an authorized officer.');
      renderAfterUpdate(expense, 'Expense approved by an authorized officer.');
      return;
    }
    const rejectButton = event.target.closest('[data-expense-reject]');
    if (rejectButton) {
      openDecision(getExpense(rejectButton.dataset.expenseReject), 'reject');
      return;
    }
    const paidButton = event.target.closest('[data-expense-paid]');
    if (paidButton) {
      const expense = getExpense(paidButton.dataset.expensePaid);
      if (!expense || expense.status !== 'Approved') return;
      if (actingRole !== 'Treasurer') {
        window.kkToast('Only the Treasurer can mark an approved expense as recorded as paid.', 'warning');
        return;
      }
      expense.status = 'Recorded as paid';
      expense.paidAt = new Date().toISOString();
      expense.recordedPaidByName = roleNames[actingRole];
      addAudit(expense, 'Recorded as paid', 'Payment was made outside KomunidadKo; this is documentation only.');
      renderAfterUpdate(expense, 'Expense payment documented. No payment was made in KomunidadKo.');
      return;
    }
    const voidButton = event.target.closest('[data-expense-void]');
    if (voidButton) {
      openDecision(getExpense(voidButton.dataset.expenseVoid), 'void');
      return;
    }
    const reviewButton = event.target.closest('[data-expense-review]');
    if (reviewButton) {
      const expense = getExpense(reviewButton.dataset.expenseReview);
      if (!expense || expense.reviewedByName) return;
      if (actingRole !== 'Auditor') {
        window.kkToast('Only an Auditor can mark an expense as reviewed.', 'warning');
        return;
      }
      expense.reviewedByName = roleNames[actingRole];
      expense.reviewedAt = new Date().toISOString();
      addAudit(expense, 'Marked as reviewed', 'Expense record and supporting documents reviewed.');
      renderAfterUpdate(expense, 'Expense marked as reviewed by the Auditor.');
    }
  });

  attachmentInput.addEventListener('change', () => {
    attachmentError.hidden = attachmentInput.files.length > 0;
  });
  recordForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!attachmentInput.files.length) {
      attachmentError.hidden = false;
      attachmentInput.focus();
      return;
    }
    if (!recordForm.reportValidity()) return;
    const formData = new FormData(recordForm);
    const occurredAt = new Date().toISOString();
    const expenseNo = `EXP-${nextExpenseNumber}`;
    const record = makeExpense({
      expenseNo,
      payee: String(formData.get('payee') || '').trim(),
      category: String(formData.get('category') || ''),
      description: String(formData.get('description') || '').trim(),
      amount: Number(formData.get('amount')),
      date: String(formData.get('date') || ''),
      linkedConcern: String(formData.get('linkedConcern') || '').trim(),
      status: 'Pending approval',
      requestedAt: occurredAt,
      documents: [...attachmentInput.files].map((file) => ({
        filename: file.name,
        uploadedAt: occurredAt,
        kind: file.type.startsWith('image/') ? 'Photo' : 'Supporting document',
      })),
      auditTrail: [
        makeAudit(roleNames.Treasurer, 'Treasurer', 'Expense requested', 'Submitted for authorized officer approval.', occurredAt),
      ],
    });
    nextExpenseNumber += 1;
    expenses.unshift(record);
    currentPage = 0;
    renderExpenseRows();
    recordExpenseDialog.hide();
    recordForm.reset();
    attachmentError.hidden = true;
    window.kkToast(`${expenseNo} recorded as pending approval.`, 'success');
  });

  decisionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!decisionForm.reportValidity() || !pendingDecision) return;
    const expense = getExpense(pendingDecision.expenseId);
    const reasonInput = decisionForm.querySelector('#expense-decision-reason');
    const reason = String(new FormData(decisionForm).get('reason') || '').trim();
    if (!reason) {
      reasonInput.setCustomValidity('Enter a reason before submitting this decision.');
      reasonInput.reportValidity();
      return;
    }
    reasonInput.setCustomValidity('');
    if (!expense) return;
    if (pendingDecision.type === 'reject') {
      if (!authorizeOfficerAction(expense) || expense.status !== 'Pending approval') return;
      expense.status = 'Rejected';
      expense.rejectionReason = reason;
      expense.rejectedAt = new Date().toISOString();
      expense.rejectedByName = roleNames[actingRole];
      addAudit(expense, 'Rejected', reason);
    } else {
      expense.status = 'Voided';
      expense.voidReason = reason;
      expense.voidedAt = new Date().toISOString();
      expense.voidedByName = roleNames[actingRole];
      addAudit(expense, 'Expense entry voided', reason);
    }
    decisionModal.hide();
    pendingDecision = null;
    renderAfterUpdate(
      expense,
      expense.status === 'Rejected'
        ? 'Expense rejected. The reason remains in the audit trail.'
        : 'Expense voided. The entry and reason remain in the audit trail.',
      expense.status === 'Rejected' ? 'warning' : 'success',
    );
  });
  decisionForm.querySelector('#expense-decision-reason').addEventListener('input', (event) => {
    event.currentTarget.setCustomValidity('');
  });
}

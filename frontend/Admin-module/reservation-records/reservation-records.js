const pageSize = 5;
const referenceDate = new Date(2026, 11, 8);
const paymentRecords = [
  { paymentId: 'PA-0001055', account: 'AG-122', invoice: 'RR-0133', amount: 1500 },
  { paymentId: 'PA-0001049', account: 'AG-119', invoice: 'RR-0135', amount: 3000 },
  { paymentId: 'PA-0001041', account: 'AG-115', invoice: 'RR-0141', amount: 800 },
  { paymentId: 'PA-0001037', account: 'AG-114', invoice: 'RR-0130', amount: 400 },
  { paymentId: 'PA-0001031', account: 'AG-118', invoice: 'RR-0127', amount: 200 },
  { paymentId: 'PA-0001022', account: 'AG-116', invoice: 'RR-0124', amount: 1500 },
];
const usageByPeriod = {
  'November 2026': [
    { facility: 'Clubhouse', count: 11, charge: 16500 },
    { facility: 'Basketball court', count: 8, charge: 3200 },
    { facility: 'Pavilion', count: 5, charge: 4000 },
    { facility: 'Function hall', count: 2, charge: 6000 },
  ],
  'October 2026': [
    { facility: 'Clubhouse', count: 9, charge: 13500 },
    { facility: 'Basketball court', count: 10, charge: 4000 },
    { facility: 'Pavilion', count: 4, charge: 3200 },
    { facility: 'Function hall', count: 3, charge: 9000 },
  ],
  'September 2026': [
    { facility: 'Clubhouse', count: 7, charge: 10500 },
    { facility: 'Basketball court', count: 6, charge: 2400 },
    { facility: 'Pavilion', count: 6, charge: 4800 },
    { facility: 'Function hall', count: 1, charge: 3000 },
  ],
};
const records = [
  { recordId: 'RR-0141', account: 'AG-115', facility: 'Pavilion', date: '2026-11-28', charge: 800, paymentStatus: 'Recorded', outcome: 'Completed', startTime: '09:00', endTime: '12:00', guests: 20, purpose: 'Community meeting', approvedBy: 'Maria Lopez', paymentReference: 'PA-0001041', usageNote: 'Pavilion swept and returned in good condition.', issueNoticed: false, noteDate: '2026-11-28', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 28, 2026 · 12:10 PM' }] },
  { recordId: 'RR-0135', account: 'AG-119', facility: 'Function hall', date: '2026-11-22', charge: 3000, paymentStatus: 'Recorded', outcome: 'Completed', startTime: '18:00', endTime: '22:00', guests: 75, purpose: 'Family celebration', approvedBy: 'Maria Lopez', paymentReference: 'PA-0001049', usageNote: 'Hall cleaned after the event.', issueNoticed: false, noteDate: '2026-11-22', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 22, 2026 · 10:10 PM' }] },
  { recordId: 'RR-0133', account: 'AG-122', facility: 'Clubhouse', date: '2026-11-21', charge: 1500, paymentStatus: 'Not recorded', outcome: 'Completed', startTime: '13:00', endTime: '17:00', guests: 35, purpose: 'Family gathering', approvedBy: 'Maria Lopez', paymentReference: '', usageNote: 'Hall cleaned and returned in good condition.', issueNoticed: false, noteDate: '2026-11-21', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 21, 2026 · 5:15 PM' }] },
  { recordId: 'RR-0139', account: 'AG-121', facility: 'Swimming pool', date: '2026-11-25', charge: 0, paymentStatus: 'Not applicable', outcome: 'Cancelled', startTime: '14:00', endTime: '16:00', guests: 6, purpose: 'Family swim', approvedBy: 'Maria Lopez', decisionReason: 'Resident schedule changed.', decisionBy: 'Rico Tan · AG-121', paymentReference: '', auditTrail: [{ title: 'Reservation cancelled', by: 'Rico Tan · AG-121', at: 'Nov 20, 2026 · 8:30 AM', reason: 'Resident schedule changed.' }] },
  { recordId: 'RR-0148', account: 'AG-120', facility: 'Clubhouse', date: '2026-12-10', charge: 0, paymentStatus: 'Not applicable', outcome: 'Declined', startTime: '12:00', endTime: '16:00', guests: 35, purpose: 'Family event', approvedBy: 'Maria Lopez', decisionReason: 'The date is not available for bookings.', decisionBy: 'Maria Lopez', paymentReference: '', auditTrail: [{ title: 'Reservation declined', by: 'Maria Lopez', at: 'Dec 5, 2026 · 9:05 AM', reason: 'The date is not available for bookings.' }] },
  { recordId: 'RR-0130', account: 'AG-114', facility: 'Basketball court', date: '2026-11-18', charge: 400, paymentStatus: 'Recorded', outcome: 'Completed', startTime: '16:00', endTime: '18:00', guests: 10, purpose: 'Practice session', approvedBy: 'Maria Lopez', paymentReference: 'PA-0001037', usageNote: 'Court checked and left clear after use.', issueNoticed: false, noteDate: '2026-11-18', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 18, 2026 · 6:10 PM' }] },
  { recordId: 'RR-0127', account: 'AG-118', facility: 'Basketball court', date: '2026-11-15', charge: 200, paymentStatus: 'Recorded', outcome: 'Completed', startTime: '17:00', endTime: '18:00', guests: 8, purpose: 'Basketball practice', approvedBy: 'Maria Lopez', paymentReference: 'PA-0001031', usageNote: 'Court returned in good condition.', issueNoticed: false, noteDate: '2026-11-15', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 15, 2026 · 6:05 PM' }] },
  { recordId: 'RR-0124', account: 'AG-116', facility: 'Clubhouse', date: '2026-11-14', charge: 1500, paymentStatus: 'Recorded', outcome: 'Completed', startTime: '10:00', endTime: '14:00', guests: 30, purpose: 'Family gathering', approvedBy: 'Maria Lopez', paymentReference: 'PA-0001022', usageNote: 'Tables and chairs returned to storage.', issueNoticed: false, noteDate: '2026-11-14', auditTrail: [{ title: 'Reservation completed', by: 'Maria Lopez', at: 'Nov 14, 2026 · 2:10 PM' }] },
];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 2 })}`;
}

function dateValue(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value, includeYear = false) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {}) }).format(dateValue(value));
}

function formatTime(value) {
  const [hour, minute] = value.split(':').map(Number);
  const date = new Date(2026, 0, 1, hour, minute);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

function findRecord(recordId) {
  const record = records.find((item) => item.recordId === recordId);
  if (!record) throw new Error(`Reservation record ${recordId} was not found.`);
  return record;
}

function isResident(role) {
  return role === 'resident';
}

function visibleRecords(role) {
  return isResident(role) ? records.filter((record) => record.account === 'AG-122') : records;
}

function getPeriodRange(period) {
  const currentMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  if (period === 'this-month') return { start: currentMonth, end: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1) };
  if (period === 'last-month') return { start: new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1), end: currentMonth };
  if (period === 'last-3-months') return { start: new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 2, 1), end: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1) };
  return null;
}

function renderUsageSummary(mount, period) {
  const usage = usageByPeriod[period];
  if (!usage) throw new Error(`Usage summary period "${period}" is unavailable.`);
  const maxCount = Math.max(...usage.map((item) => item.count));
  mount.innerHTML = usage.map((item) => `
    <div class="records-usage-row">
      <span class="records-usage-label">${escapeHTML(item.facility)}</span>
      <span class="records-usage-track" role="img" aria-label="${item.count} completed reservations"><span class="records-usage-bar" style="width:${Math.round(item.count / maxCount * 100)}%"></span></span>
      <span class="records-usage-value">${item.count} · ${formatCurrency(item.charge)}</span>
    </div>`).join('');
}

function getFilteredRecords(state) {
  const search = state.search.trim().toLocaleLowerCase();
  const range = getPeriodRange(state.period);
  const filtered = visibleRecords(state.role).filter((record) => {
    const matchesSearch = !search || [record.recordId, record.account, record.facility].some((value) => value.toLocaleLowerCase().includes(search));
    const matchesFacility = state.facility === 'All' || record.facility === state.facility;
    const matchesOutcome = state.outcome === 'All' || record.outcome === state.outcome;
    const matchesPayment = state.payment === 'All' || record.paymentStatus === state.payment;
    const date = dateValue(record.date);
    const matchesPeriod = !range || (date >= range.start && date < range.end);
    return matchesSearch && matchesFacility && matchesOutcome && matchesPayment && matchesPeriod;
  });
  if (!state.sort) return filtered;
  return filtered.sort((first, second) => {
    const a = first[state.sort];
    const b = second[state.sort];
    const comparison = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true });
    return comparison * state.direction;
  });
}

function paymentBadge(status) {
  const badgeClass = {
    Recorded: 'records-payment-badge--recorded',
    'Not recorded': 'records-payment-badge--not-recorded',
    'Not applicable': 'records-payment-badge--not-applicable',
  }[status];
  return `<span class="records-payment-badge ${badgeClass}">${escapeHTML(status)}</span>`;
}

function renderTable(state, rowsMount, countMount, pageMount, previousButton, nextButton) {
  const filtered = getFilteredRecords(state);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  state.page = Math.min(state.page, pageCount - 1);
  const firstIndex = state.page * pageSize;
  const pageRecords = filtered.slice(firstIndex, firstIndex + pageSize);
  if (!pageRecords.length) {
    rowsMount.innerHTML = '<tr><td class="records-empty-state" colspan="8"><i class="bi bi-search" aria-hidden="true"></i><strong>No reservation records found</strong><span>Try changing or clearing the filters.</span></td></tr>';
  } else {
    rowsMount.innerHTML = pageRecords.map((record) => `
      <tr>
        <td><div class="records-main-cell"><strong>${escapeHTML(record.recordId)}</strong></div></td>
        <td><div class="records-main-cell"><strong>${escapeHTML(record.account)}</strong></div></td>
        <td>${escapeHTML(record.facility)}</td>
        <td>${escapeHTML(formatDate(record.date))}</td>
        <td>${formatCurrency(record.charge)}</td>
        <td>${paymentBadge(record.paymentStatus)}</td>
        <td><span class="records-outcome">${escapeHTML(record.outcome)}</span></td>
        <td class="text-end"><button class="btn btn-outline-secondary btn-sm records-view-button" type="button" data-view-record="${escapeHTML(record.recordId)}">View</button></td>
      </tr>`).join('');
  }
  const rangeStart = filtered.length ? firstIndex + 1 : 0;
  const rangeEnd = Math.min(firstIndex + pageSize, filtered.length);
  countMount.textContent = `Showing ${rangeStart}-${rangeEnd} of ${filtered.length} records`;
  pageMount.textContent = `${state.page + 1} / ${pageCount}`;
  previousButton.disabled = state.page === 0;
  nextButton.disabled = state.page >= pageCount - 1;
}

function renderAuditTrail(record) {
  if (!record.auditTrail?.length) return '<li>No audit activity yet.</li>';
  return record.auditTrail.slice().reverse().map((entry) => `
    <li><strong>${escapeHTML(entry.title)}</strong>${escapeHTML(entry.by)} · ${escapeHTML(entry.at)}${entry.reason ? `<br>Reason: ${escapeHTML(entry.reason)}` : ''}</li>`).join('');
}

function renderDetail(record, state, headingMount, bodyMount) {
  const resident = isResident(state.role);
  const paymentAction = !resident && record.paymentStatus === 'Not recorded' && (state.role === 'admin' || state.role === 'treasurer')
    ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-open-payment><i class="bi bi-link-45deg me-1" aria-hidden="true"></i>Link payment</button>'
    : '';
  const staffActions = !resident && state.role === 'admin'
    ? `<button type="button" class="btn btn-outline-secondary btn-sm" data-open-usage><i class="bi bi-journal-plus me-1" aria-hidden="true"></i>Add usage note</button>${paymentAction}<button type="button" class="btn btn-outline-secondary btn-sm" data-open-correction><i class="bi bi-pencil-square me-1" aria-hidden="true"></i>Add correction note</button><button type="button" class="btn btn-outline-secondary btn-sm" data-open-maintenance><i class="bi bi-tools me-1" aria-hidden="true"></i>Create maintenance request</button>`
    : paymentAction;
  const subtitle = `${record.account} · ${formatDate(record.date, true)} · ${formatTime(record.startTime)} to ${formatTime(record.endTime)} · ${record.guests} guests · ${record.outcome}`;
  headingMount.innerHTML = `<div class="reservation-drawer-identity"><p class="eyebrow">RESERVATION RECORD</p><h2 id="record-detail-title">${escapeHTML(record.recordId)} · ${escapeHTML(record.facility)}</h2><p>${escapeHTML(subtitle)}</p></div>`;

  const decisionMarkup = ['Cancelled', 'Declined'].includes(record.outcome)
    ? `<div class="records-warning"><strong>${escapeHTML(record.outcome)} by ${escapeHTML(record.decisionBy || 'Community personnel')}</strong><br>${escapeHTML(record.decisionReason || 'No reason recorded.')}</div>`
    : '';
  const paymentWarning = record.paymentStatus === 'Not recorded'
    ? '<p class="records-warning mt-3">No payment recorded yet. The Treasurer can record it in <a href="#financial/payments">Payment Records</a>.</p>'
    : '';
  const usageSection = resident ? '' : `
    <section class="reservation-detail-section">
      <h3><i class="bi bi-journal-text" aria-hidden="true"></i>Usage note</h3>
      <dl class="reservation-detail-meta">
        <div class="reservation-meta-wide"><dt>Staff note</dt><dd>${escapeHTML(record.usageNote || 'No usage note recorded yet.')}</dd></div>
        <div><dt>Issue noticed</dt><dd>${record.issueNoticed ? 'Yes' : 'No'}</dd></div>
        <div><dt>Note date</dt><dd>${record.noteDate ? escapeHTML(formatDate(record.noteDate, true)) : '—'}</dd></div>
        <div class="reservation-meta-wide"><dt>Maintenance request</dt><dd>${record.maintenanceRequest ? `<a href="#concerns/maintenance">View ${escapeHTML(record.maintenanceRequest)}</a>` : 'None recorded'}</dd></div>
      </dl>
      <p class="reservation-charge-note">Usage notes are staff-entered observations. No sensor, attendance tracking, or automatic usage monitoring is used.</p>
      <h3 class="records-audit-heading"><i class="bi bi-clock-history" aria-hidden="true"></i>Audit trail</h3>
      <ul class="reservation-history">${renderAuditTrail(record)}</ul>
    </section>`;

  bodyMount.innerHTML = `
    ${staffActions ? `<div class="records-detail-actions">${staffActions}</div>` : ''}
    ${decisionMarkup}
    <section class="reservation-detail-section">
      <h3><i class="bi bi-calendar2-event" aria-hidden="true"></i>Reservation summary</h3>
      <dl class="reservation-detail-meta">
        <div><dt>Facility</dt><dd>${escapeHTML(record.facility)}</dd></div>
        <div><dt>Date</dt><dd>${escapeHTML(formatDate(record.date, true))}</dd></div>
        <div><dt>Time</dt><dd>${escapeHTML(formatTime(record.startTime))} to ${escapeHTML(formatTime(record.endTime))}</dd></div>
        <div><dt>Number of guests</dt><dd>${record.guests}</dd></div>
        <div><dt>Purpose</dt><dd>${escapeHTML(record.purpose)}</dd></div>
        <div><dt>Approved by</dt><dd>${escapeHTML(record.approvedBy || 'Not applicable')}</dd></div>
        <div class="reservation-meta-wide"><dt>Original request</dt><dd><a href="#reservations/requests">View request ${escapeHTML(record.recordId)}</a></dd></div>
      </dl>
    </section>
    <section class="reservation-detail-section">
      <h3><i class="bi bi-receipt" aria-hidden="true"></i>Charge and payment</h3>
      <dl class="reservation-detail-meta">
        <div><dt>Charge</dt><dd>${formatCurrency(record.charge)}</dd></div>
        <div><dt>Deposit</dt><dd>${record.deposit ? formatCurrency(record.deposit) : 'None'}</dd></div>
        <div><dt>Payment status</dt><dd>${paymentBadge(record.paymentStatus)}</dd></div>
        <div><dt>Payment reference</dt><dd>${record.paymentReference ? `<a href="#financial/payments">${escapeHTML(record.paymentReference)}</a>` : 'None yet'}</dd></div>
        <div class="reservation-meta-wide"><dt>Payment records</dt><dd><a href="#financial/payments">Open Payment Records</a></dd></div>
      </dl>
      <p class="reservation-charge-note">Charges are recorded for reference only. No payment gateway is connected.</p>
      ${paymentWarning}
    </section>
    ${usageSection}`;
}

function showLinkedToast(paymentReference) {
  if (typeof window.kkToast === 'function') window.kkToast(`Payment ${paymentReference} linked. Payment status is now Recorded.`, 'success');
}

function showMaintenanceToast(record) {
  const container = document.getElementById('toast-container');
  if (!container) throw new Error('The shared toast container is unavailable.');
  const toast = document.createElement('div');
  toast.className = 'toast fade align-items-center border-0 text-bg-success';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<div class="d-flex"><div class="toast-body">Request created in <a class="link-light text-decoration-underline fw-semibold" href="#concerns/maintenance">Maintenance Requests</a>.</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
  container.append(toast);
  const instance = bootstrap.Toast.getOrCreateInstance(toast, { delay: 5000 });
  toast.addEventListener('hidden.bs.toast', () => toast.remove(), { once: true });
  instance.show();
  if (record) record.auditTrail.push({ title: 'Maintenance request created', by: 'Maria Lopez', at: 'Dec 8, 2026 · 9:00 AM' });
}

function exportRecords(state) {
  const data = getFilteredRecords(state);
  const columns = ['recordId', 'account', 'facility', 'date', 'charge', 'paymentStatus', 'outcome'];
  const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [columns.join(','), ...data.map((record) => columns.map((column) => escapeCsv(record[column])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'reservation-records.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export async function initModule() {
  const mount = document.querySelector('[data-module-view]');
  if (!mount) throw new Error('Reservation records view mount is missing.');
  const state = { role: 'admin', search: '', facility: 'All', outcome: 'All', payment: 'All', period: 'any', sort: '', direction: 1, page: 0, selectedRecordId: '' };
  const rowsMount = mount.querySelector('[data-record-rows]');
  const countMount = mount.querySelector('[data-record-count]');
  const pageMount = mount.querySelector('[data-record-page]');
  const previousButton = mount.querySelector('[data-record-prev]');
  const nextButton = mount.querySelector('[data-record-next]');
  const detailHeading = mount.querySelector('[data-record-detail-heading]');
  const detailBody = mount.querySelector('[data-record-detail-body]');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(mount.querySelector('#reservation-record-detail'));
  const usageModal = bootstrap.Modal.getOrCreateInstance(mount.querySelector('#record-usage-modal'));
  const correctionModal = bootstrap.Modal.getOrCreateInstance(mount.querySelector('#record-correction-modal'));
  const paymentModal = bootstrap.Modal.getOrCreateInstance(mount.querySelector('#record-payment-modal'));
  const maintenanceModal = bootstrap.Modal.getOrCreateInstance(mount.querySelector('#record-maintenance-modal'));

  function showFormModal(element, instance) {
    if (element.parentElement !== document.body) document.body.append(element);
    element.addEventListener('hidden.bs.modal', () => {
      if (mount.isConnected) mount.append(element);
    }, { once: true });
    instance.show();
  }

  function refresh() {
    renderTable(state, rowsMount, countMount, pageMount, previousButton, nextButton);
  }

  function refreshDetail() {
    if (!state.selectedRecordId) return;
    renderDetail(findRecord(state.selectedRecordId), state, detailHeading, detailBody);
  }

  function openRecord(recordId) {
    const record = findRecord(recordId);
    if (isResident(state.role) && record.account !== 'AG-122') throw new Error('Residents may only view their own reservation records.');
    state.selectedRecordId = recordId;
    renderDetail(record, state, detailHeading, detailBody);
    detailDrawer.show();
  }

  renderUsageSummary(mount.querySelector('[data-usage-bars]'), mount.querySelector('[data-usage-period]').value);
  refresh();

  mount.querySelector('[data-record-role]').addEventListener('change', (event) => {
    state.role = event.target.value;
    state.page = 0;
    mount.querySelector('[data-usage-summary]').hidden = isResident(state.role);
    refresh();
    if (state.selectedRecordId) {
      const selectedRecord = findRecord(state.selectedRecordId);
      if (isResident(state.role) && selectedRecord.account !== 'AG-122') {
        state.selectedRecordId = '';
        detailDrawer.hide();
      } else refreshDetail();
    }
  });
  mount.querySelector('[data-usage-period]').addEventListener('change', (event) => renderUsageSummary(mount.querySelector('[data-usage-bars]'), event.target.value));
  mount.querySelector('[data-record-search]').addEventListener('input', (event) => { state.search = event.target.value; state.page = 0; refresh(); });
  mount.querySelector('[data-record-facility]').addEventListener('change', (event) => { state.facility = event.target.value; state.page = 0; refresh(); });
  mount.querySelector('[data-record-outcome]').addEventListener('change', (event) => { state.outcome = event.target.value; state.page = 0; refresh(); });
  mount.querySelector('[data-record-payment]').addEventListener('change', (event) => { state.payment = event.target.value; state.page = 0; refresh(); });
  mount.querySelector('[data-record-period]').addEventListener('change', (event) => { state.period = event.target.value; state.page = 0; refresh(); });
  mount.querySelector('[data-record-clear]').addEventListener('click', () => {
    state.search = ''; state.facility = 'All'; state.outcome = 'All'; state.payment = 'All'; state.period = 'any'; state.page = 0;
    mount.querySelector('[data-record-search]').value = '';
    mount.querySelector('[data-record-facility]').value = 'All';
    mount.querySelector('[data-record-outcome]').value = 'All';
    mount.querySelector('[data-record-payment]').value = 'All';
    mount.querySelector('[data-record-period]').value = 'any';
    refresh();
  });
  mount.querySelectorAll('[data-record-sort]').forEach((button) => button.addEventListener('click', () => {
    const field = button.dataset.recordSort;
    state.direction = state.sort === field ? state.direction * -1 : 1;
    state.sort = field;
    state.page = 0;
    refresh();
  }));
  previousButton.addEventListener('click', () => { state.page = Math.max(0, state.page - 1); refresh(); });
  nextButton.addEventListener('click', () => { state.page += 1; refresh(); });
  rowsMount.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-record]');
    if (viewButton) openRecord(viewButton.dataset.viewRecord);
  });
  mount.querySelector('[data-record-export]').addEventListener('click', () => exportRecords(state));

  detailBody.addEventListener('click', (event) => {
    const record = state.selectedRecordId ? findRecord(state.selectedRecordId) : null;
    if (!record) return;
    if (event.target.closest('[data-open-usage]')) {
      const form = mount.querySelector('[data-usage-form]');
      form.reset();
      form.elements.recordId.value = record.recordId;
      form.elements.date.value = record.date;
      showFormModal(mount.querySelector('#record-usage-modal'), usageModal);
    } else if (event.target.closest('[data-open-correction]')) {
      const form = mount.querySelector('[data-correction-form]');
      form.reset();
      form.elements.recordId.value = record.recordId;
      showFormModal(mount.querySelector('#record-correction-modal'), correctionModal);
    } else if (event.target.closest('[data-open-payment]')) {
      const form = mount.querySelector('[data-payment-form]');
      const matches = paymentRecords.filter((payment) => payment.account === record.account && payment.invoice === record.recordId);
      const select = form.elements.paymentId;
      select.innerHTML = matches.map((payment) => `<option value="${escapeHTML(payment.paymentId)}">${escapeHTML(payment.paymentId)} · ${escapeHTML(payment.account)} · ${formatCurrency(payment.amount)}</option>`).join('');
      form.elements.recordId.value = record.recordId;
      showFormModal(mount.querySelector('#record-payment-modal'), paymentModal);
    } else if (event.target.closest('[data-open-maintenance]')) {
      mount.querySelector('[data-maintenance-confirmation]').textContent = `Create a maintenance request related to ${record.recordId} · ${record.facility}?`;
      showFormModal(mount.querySelector('#record-maintenance-modal'), maintenanceModal);
    }
  });

  mount.querySelector('[data-usage-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const record = findRecord(form.elements.recordId.value);
    const note = form.elements.note.value.trim();
    if (!note) { form.elements.note.setCustomValidity('Enter a usage note before saving.'); form.reportValidity(); form.elements.note.setCustomValidity(''); return; }
    const noteDate = form.elements.date.value;
    record.usageNote = note;
    record.issueNoticed = form.elements.issueNoticed.checked;
    record.noteDate = noteDate;
    record.auditTrail.push({ title: record.issueNoticed ? 'Usage note added · issue noticed' : 'Usage note added', by: 'Maria Lopez', at: `${formatDate(noteDate, true)} · 5:00 PM` });
    usageModal.hide();
    refreshDetail();
  });
  mount.querySelector('[data-correction-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const reason = form.elements.reason.value.trim();
    if (!reason) { form.elements.reason.setCustomValidity('Enter a reason for this correction note.'); form.reportValidity(); form.elements.reason.setCustomValidity(''); return; }
    findRecord(form.elements.recordId.value).auditTrail.push({ title: 'Correction note added', by: 'Maria Lopez', at: 'Dec 8, 2026 · 9:00 AM', reason });
    correctionModal.hide();
    refreshDetail();
  });
  mount.querySelector('[data-payment-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const record = findRecord(form.elements.recordId.value);
    const payment = paymentRecords.find((item) => item.paymentId === form.elements.paymentId.value && item.account === record.account && item.invoice === record.recordId);
    if (!payment) throw new Error('The selected payment does not match this record account and invoice.');
    record.paymentReference = payment.paymentId;
    record.paymentStatus = 'Recorded';
    record.auditTrail.push({ title: `Payment linked · ${payment.paymentId}`, by: state.role === 'treasurer' ? 'Treasurer' : 'Maria Lopez', at: 'Dec 8, 2026 · 9:00 AM' });
    paymentModal.hide();
    refresh();
    refreshDetail();
    showLinkedToast(payment.paymentId);
  });
  mount.querySelector('[data-confirm-maintenance]').addEventListener('click', () => {
    const record = findRecord(state.selectedRecordId);
    record.maintenanceRequest = `MR-${String(200 + records.indexOf(record)).padStart(4, '0')}`;
    maintenanceModal.hide();
    refreshDetail();
    showMaintenanceToast(record);
  });
}

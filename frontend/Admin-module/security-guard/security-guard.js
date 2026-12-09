const pageSize = 5;
const referenceDate = '2026-12-08';
const guards = [
  { id: 'GU-001', label: 'R. Santos' },
  { id: 'GU-002', label: 'L. Cabrera' },
  { id: 'GU-003', label: 'J. Aquino' },
  { id: 'GU-004', label: 'M. Dizon' },
  { id: 'GU-005', label: 'E. Ramos' },
  { id: 'GU-006', label: 'P. Garcia' },
];
const duties = [
  { recordId: 'GD-0208', post: 'Main gate', startTime: '06:00', endTime: '14:00', guardId: 'GU-001', date: '2026-12-08', status: 'On duty', notes: '', history: [{ action: 'Assigned to Main gate', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0209', post: 'Main gate', startTime: '14:00', endTime: '22:00', guardId: 'GU-002', date: '2026-12-08', status: 'Scheduled', notes: '', history: [{ action: 'Shift scheduled', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0210', post: 'Main gate', startTime: '22:00', endTime: '06:00', guardId: 'GU-003', date: '2026-12-08', status: 'Scheduled', notes: '', history: [{ action: 'Shift scheduled', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0211', post: 'Back gate', startTime: '06:00', endTime: '14:00', guardId: 'GU-004', date: '2026-12-08', status: 'On duty', notes: '', history: [{ action: 'Assigned to Back gate', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0212', post: 'Back gate', startTime: '14:00', endTime: '22:00', guardId: 'GU-005', date: '2026-12-08', status: 'Scheduled', notes: '', history: [{ action: 'Shift scheduled', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0213', post: 'Roving patrol', startTime: '22:00', endTime: '06:00', guardId: '', date: '2026-12-08', status: 'Needs guard', notes: '', history: [{ action: 'Shift created · no guard assigned', by: 'Maria Lopez', at: 'Dec 1, 2026' }] },
  { recordId: 'GD-0207', post: 'Roving patrol', startTime: '06:00', endTime: '14:00', guardId: 'GU-006', date: '2026-12-07', status: 'Completed', notes: '', history: [{ action: 'Shift completed', by: 'Maria Lopez', at: 'Dec 7, 2026' }] },
];
const accounts = ['AG-098', 'AG-103', 'AG-114', 'AG-115', 'AG-116', 'AG-118', 'AG-120', 'AG-122'];
const stickers = [
  { stickerNo: 'VS-0114', account: 'AG-114', vehicle: 'Toyota Vios', plateNumber: 'NBC 4821', issueDate: '2026-01-08', expiryDate: '2027-01-08', status: 'Active', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Jan 8, 2026' }] },
  { stickerNo: 'VS-0115', account: 'AG-115', vehicle: 'Honda Click', plateNumber: '123 ABC', issueDate: '2026-02-14', expiryDate: '2027-02-14', status: 'Active', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Feb 14, 2026' }] },
  { stickerNo: 'VS-0098', account: 'AG-098', vehicle: 'Mitsubishi Mirage', plateNumber: 'DEF 5567', issueDate: '2025-08-02', expiryDate: '2026-08-02', status: 'Expired', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Aug 2, 2025' }, { action: 'Sticker expired', by: 'System sample', at: 'Aug 2, 2026' }] },
  { stickerNo: 'VS-0103', account: 'AG-103', vehicle: 'Toyota Innova', plateNumber: 'GHI 2301', issueDate: '2025-11-18', expiryDate: '2026-11-18', status: 'Revoked', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Nov 18, 2025' }, { action: 'Sticker revoked', by: 'Maria Lopez', at: 'Jun 12, 2026', reason: 'Vehicle ownership record updated.' }] },
  { stickerNo: 'VS-0120', account: 'AG-120', vehicle: 'Suzuki Ertiga', plateNumber: 'JKL 8890', issueDate: '2026-10-01', expiryDate: '2027-10-01', status: 'Active', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Oct 1, 2026' }] },
  { stickerNo: 'VS-0122', account: 'AG-122', vehicle: 'Yamaha NMAX', plateNumber: 'MNO 7744', issueDate: '2026-11-06', expiryDate: '2027-11-06', status: 'Active', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: 'Nov 6, 2026' }] },
];
const serviceVehicles = [
  { plateNumber: 'NCR-4821', vehicleType: 'Compactor truck', owner: 'GreenHaul', purpose: 'Garbage collection', status: 'Authorized', history: [{ action: 'Added from Garbage Collection Schedules', by: 'Maria Lopez', at: 'Jan 5, 2026' }] },
  { plateNumber: 'NCR-5187', vehicleType: 'Collection van', owner: 'GreenHaul', purpose: 'Garbage collection', status: 'Authorized', history: [{ action: 'Added from Garbage Collection Schedules', by: 'Maria Lopez', at: 'Jan 5, 2026' }] },
  { plateNumber: 'NCR-9072', vehicleType: 'Dump truck', owner: 'CleanRoute', purpose: 'Garbage collection', status: 'Authorized', history: [{ action: 'Added from Garbage Collection Schedules', by: 'Maria Lopez', at: 'Feb 3, 2026' }] },
  { plateNumber: 'NCR-3264', vehicleType: 'Recycling truck', owner: 'CleanRoute', purpose: 'Garbage collection', status: 'Inactive', statusReason: 'Vehicle maintenance reported by contractor.', history: [{ action: 'Set to Inactive', by: 'Maria Lopez', at: 'Oct 9, 2026', reason: 'Vehicle maintenance reported by contractor.' }] },
  { plateNumber: 'KK-204', vehicleType: 'Maintenance pickup', owner: 'HOA', purpose: 'Maintenance', status: 'Authorized', history: [{ action: 'Added to service vehicle references', by: 'Maria Lopez', at: 'Mar 4, 2026' }] },
  { plateNumber: 'KK-018', vehicleType: 'Security patrol motorcycle', owner: 'HOA', purpose: 'Security patrol', status: 'Authorized', history: [{ action: 'Added to service vehicle references', by: 'Maria Lopez', at: 'Mar 4, 2026' }] },
  { plateNumber: 'WTR-110', vehicleType: 'Water delivery truck', owner: 'AquaPure', purpose: 'Water delivery', status: 'Authorized', history: [{ action: 'Added to service vehicle references', by: 'Maria Lopez', at: 'Apr 12, 2026' }] },
];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function formatDate(value, includeYear = false) {
  if (!value) return '—';
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {}) }).format(date);
}

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date(2026, 0, 1, hours, minutes);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

function formatShift(startTime, endTime) {
  return `${formatTime(startTime)} to ${formatTime(endTime)}`;
}

function normalizePlate(value) {
  return String(value ?? '').trim().toLocaleUpperCase().replace(/\s+/g, ' ');
}

function statusClass(status) {
  return `security-status--${status.toLocaleLowerCase().replace(/\s+/g, '-')}`;
}

function statusBadge(status) {
  return `<span class="security-status ${statusClass(status)}">${escapeHTML(status)}</span>`;
}

function formatHistory(history) {
  return history.slice().reverse().map((entry) => `
    <li><strong>${escapeHTML(entry.action)}</strong>${escapeHTML(entry.by)} · ${escapeHTML(entry.at)}${entry.reason ? `<br>Reason: ${escapeHTML(entry.reason)}` : ''}</li>`).join('');
}

function getGuard(recordId) {
  const record = duties.find((item) => item.recordId === recordId);
  if (!record) throw new Error(`Guard duty record ${recordId} was not found.`);
  return record;
}

function getSticker(stickerNo) {
  const record = stickers.find((item) => item.stickerNo === stickerNo);
  if (!record) throw new Error(`Vehicle sticker ${stickerNo} was not found.`);
  return record;
}

function getGuardName(guardId) {
  return guards.find((guard) => guard.id === guardId)?.label || 'Unassigned';
}

function getVisibleRecords(records, state, fields) {
  const search = state.search.trim().toLocaleLowerCase();
  return records.filter((record) => (!search || fields(record).toLocaleLowerCase().includes(search))
    && (!state.status || state.status === 'All' || record.status === state.status))
    .sort((left, right) => {
      if (!state.sort) return 0;
      const first = state.sortValue ? state.sortValue(left, state.sort) : left[state.sort];
      const second = state.sortValue ? state.sortValue(right, state.sort) : right[state.sort];
      return String(first ?? '').localeCompare(String(second ?? ''), undefined, { numeric: true }) * state.direction;
    });
}

function sortRows(state, field, refresh) {
  state.direction = state.sort === field ? state.direction * -1 : 1;
  state.sort = field;
  state.page = 0;
  refresh();
}

function renderPaginatedRows({ records, state, rows, count, pageLabel, previous, next, rowTemplate, emptyMessage, columnCount }) {
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  state.page = Math.min(state.page, pageCount - 1);
  const visible = records.slice(state.page * pageSize, (state.page + 1) * pageSize);
  rows.innerHTML = visible.length
    ? visible.map(rowTemplate).join('')
    : `<tr><td class="security-empty-state" colspan="${columnCount}"><i class="bi bi-search" aria-hidden="true"></i><strong>${escapeHTML(emptyMessage)}</strong><span>Adjust your search or filters and try again.</span></td></tr>`;
  count.textContent = `Showing ${visible.length ? state.page * pageSize + 1 : 0}-${Math.min((state.page + 1) * pageSize, records.length)} of ${records.length} records`;
  pageLabel.textContent = `${state.page + 1} / ${pageCount}`;
  previous.disabled = state.page === 0;
  next.disabled = state.page >= pageCount - 1;
  previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
  next.closest('.page-item').classList.toggle('disabled', next.disabled);
}

function shiftMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function shiftIntervalsOverlap(firstStart, firstEnd, secondStart, secondEnd) {
  const first = [shiftMinutes(firstStart), shiftMinutes(firstEnd)];
  const second = [shiftMinutes(secondStart), shiftMinutes(secondEnd)];
  if (first[1] <= first[0]) first[1] += 1440;
  if (second[1] <= second[0]) second[1] += 1440;
  return [-1440, 0, 1440].some((offset) => first[0] < second[1] + offset && first[1] > second[0] + offset);
}

function createToast(message, variant = 'success') {
  if (typeof window.kkToast === 'function') window.kkToast(message, variant);
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  if (!mount || !modalMount) throw new Error('Security and guard module mounts are missing.');

  const modalElements = [...mount.querySelectorAll('.security-guard-modal')];
  modalMount.querySelectorAll('.security-guard-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const getModal = (id) => {
    const element = modalMount.querySelector(`#${id}`);
    if (!element) throw new Error(`Security modal ${id} is missing.`);
    return { element, instance: bootstrap.Modal.getOrCreateInstance(element), form: element.querySelector('form') };
  };
  const guardModal = getModal('guard-assignment-modal');
  const stickerModal = getModal('vehicle-sticker-modal');
  const revokeModal = getModal('sticker-revoke-modal');
  const renewModal = getModal('sticker-renew-modal');
  const serviceVehicleModal = getModal('service-vehicle-modal');
  const detailDrawerElement = mount.querySelector('#security-record-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailDrawerElement);

  const guardRows = mount.querySelector('[data-guard-rows]');
  const stickerRows = mount.querySelector('[data-sticker-rows]');
  const serviceVehicleRows = mount.querySelector('[data-service-vehicle-rows]');
  const detailHeading = mount.querySelector('[data-security-detail-heading]');
  const detailBody = mount.querySelector('[data-security-detail-body]');
  const guardForm = guardModal.form;
  const stickerForm = stickerModal.form;
  const revokeForm = revokeModal.form;
  const renewForm = renewModal.form;
  const serviceVehicleForm = serviceVehicleModal.form;

  const guardState = { search: '', post: 'All', date: '', status: 'All', sort: '', direction: 1, page: 0 };
  const stickerState = { search: '', status: 'All', sort: '', direction: 1, page: 0 };
  const vehicleState = { sort: '', direction: 1 };
  let selectedDetail = { type: '', id: '' };
  let guardIdCounter = 214;
  let stickerIdCounter = 123;
  let role = 'hoa';

  guards.forEach((guard) => guardForm.elements.guardId.add(new Option(`${guard.label} · ${guard.id}`, guard.id)));
  accounts.forEach((account) => stickerForm.elements.account.add(new Option(account, account)));

  function canEdit() {
    return role === 'hoa';
  }

  function refreshGuards() {
    const search = guardState.search.trim().toLocaleLowerCase();
    const visible = duties.filter((record) => {
      const status = record.guardId ? record.status : 'Needs guard';
      const matchesSearch = !search || `${record.post} ${getGuardName(record.guardId)}`.toLocaleLowerCase().includes(search);
      const matchesPost = guardState.post === 'All' || record.post === guardState.post;
      const matchesDate = !guardState.date || record.date === guardState.date;
      const matchesStatus = guardState.status === 'All' || status === guardState.status;
      return matchesSearch && matchesPost && matchesDate && matchesStatus;
    }).sort((left, right) => {
      if (!guardState.sort) return 0;
      let first = left[guardState.sort];
      let second = right[guardState.sort];
      if (guardState.sort === 'guard') {
        first = getGuardName(left.guardId);
        second = getGuardName(right.guardId);
      }
      return String(first ?? '').localeCompare(String(second ?? ''), undefined, { numeric: true }) * guardState.direction;
    });
    renderPaginatedRows({
      records: visible, state: guardState, rows: guardRows,
      count: mount.querySelector('[data-guard-count]'), pageLabel: mount.querySelector('[data-guard-page]'),
      previous: mount.querySelector('[data-guard-prev]'), next: mount.querySelector('[data-guard-next]'),
      emptyMessage: 'No guard duty assignments found', columnCount: 6,
      rowTemplate: (record) => {
        const status = record.guardId ? record.status : 'Needs guard';
        const action = canEdit()
          ? `<button type="button" class="btn btn-outline-secondary btn-sm security-action-button" data-edit-guard="${escapeHTML(record.recordId)}">Edit</button>`
          : `<button type="button" class="btn btn-outline-secondary btn-sm security-action-button" data-view-guard="${escapeHTML(record.recordId)}">View</button>`;
        return `<tr>
          <td><div class="security-primary-cell"><strong>${escapeHTML(record.post)}</strong></div></td>
          <td>${escapeHTML(formatShift(record.startTime, record.endTime))}</td>
          <td>${escapeHTML(getGuardName(record.guardId))}</td>
          <td>${escapeHTML(formatDate(record.date))}</td>
          <td>${statusBadge(status)}</td>
          <td class="text-end">${action}</td>
        </tr>`;
      },
    });
  }

  function refreshStickers() {
    const visible = getVisibleRecords(stickers, stickerState, (record) => `${record.stickerNo} ${record.account} ${record.plateNumber}`);
    renderPaginatedRows({
      records: visible, state: stickerState, rows: stickerRows,
      count: mount.querySelector('[data-sticker-count]'), pageLabel: mount.querySelector('[data-sticker-page]'),
      previous: mount.querySelector('[data-sticker-prev]'), next: mount.querySelector('[data-sticker-next]'),
      emptyMessage: 'No vehicle sticker records found', columnCount: 7,
      rowTemplate: (record) => `<tr>
        <td><div class="security-primary-cell"><strong>${escapeHTML(record.stickerNo)}</strong></div></td>
        <td>${escapeHTML(record.account)}</td>
        <td>${escapeHTML(record.vehicle)}</td>
        <td>${escapeHTML(record.plateNumber)}</td>
        <td>${escapeHTML(formatDate(record.issueDate))}</td>
        <td>${statusBadge(record.status)}</td>
        <td class="text-end"><button type="button" class="btn btn-outline-secondary btn-sm security-action-button" data-view-sticker="${escapeHTML(record.stickerNo)}">View</button></td>
      </tr>`,
    });
  }

  function refreshServiceVehicles() {
    const visible = serviceVehicles.slice().sort((left, right) => {
      if (!vehicleState.sort) return 0;
      return String(left[vehicleState.sort] ?? '').localeCompare(String(right[vehicleState.sort] ?? ''), undefined, { numeric: true }) * vehicleState.direction;
    });
    serviceVehicleRows.innerHTML = visible.map((record) => `<tr>
      <td><div class="security-primary-cell"><strong>${escapeHTML(record.plateNumber)}</strong></div></td>
      <td>${escapeHTML(record.vehicleType)}</td>
      <td>${escapeHTML(record.owner)}</td>
      <td>${escapeHTML(record.purpose)}</td>
      <td>${statusBadge(record.status)}</td>
      <td class="text-end">${canEdit()
        ? `<button type="button" class="btn btn-outline-secondary btn-sm security-action-button" data-edit-service-vehicle="${escapeHTML(record.plateNumber)}">Edit</button>`
        : `<button type="button" class="btn btn-outline-secondary btn-sm security-action-button" data-view-service-vehicle="${escapeHTML(record.plateNumber)}">View</button>`}</td>
    </tr>`).join('');
  }

  function refreshAll() {
    refreshGuards();
    refreshStickers();
    refreshServiceVehicles();
  }

  function renderHistorySection(title, history) {
    return `<section class="security-detail-section"><h3><i class="bi bi-clock-history" aria-hidden="true"></i>${escapeHTML(title)}</h3><ul class="security-detail-history">${formatHistory(history)}</ul></section>`;
  }

  function openGuardDetail(recordId) {
    const record = getGuard(recordId);
    selectedDetail = { type: 'guard', id: recordId };
    const status = record.guardId ? record.status : 'Needs guard';
    detailHeading.innerHTML = `<div class="reservation-drawer-identity"><p class="eyebrow">GUARD DUTY ASSIGNMENT</p><h2 id="security-detail-title">${escapeHTML(record.post)} · ${escapeHTML(formatDate(record.date, true))}</h2><p>${escapeHTML(formatShift(record.startTime, record.endTime))} · ${escapeHTML(getGuardName(record.guardId))} · ${escapeHTML(status)}</p></div>`;
    detailBody.innerHTML = `${canEdit() ? `<div class="security-detail-actions"><button type="button" class="btn btn-outline-secondary btn-sm" data-detail-edit-guard="${escapeHTML(record.recordId)}">Edit assignment</button></div>` : ''}
      <section class="security-detail-section"><h3><i class="bi bi-shield-check" aria-hidden="true"></i>Assignment record</h3><dl class="security-detail-meta">
        <div><dt>Post</dt><dd>${escapeHTML(record.post)}</dd></div><div><dt>Guard</dt><dd>${escapeHTML(getGuardName(record.guardId))}</dd></div>
        <div><dt>Shift</dt><dd>${escapeHTML(formatShift(record.startTime, record.endTime))}</dd></div><div><dt>Date</dt><dd>${escapeHTML(formatDate(record.date, true))}</dd></div>
        <div><dt>Status</dt><dd>${statusBadge(status)}</dd></div><div class="security-detail-wide"><dt>Notes</dt><dd>${escapeHTML(record.notes || 'None')}</dd></div>
      </dl></section>${renderHistorySection('Assignment history', record.history)}
      <p class="security-detail-note">Duty records do not represent payroll, biometric attendance, or real-time guard location.</p>`;
    detailDrawer.show();
  }

  function openStickerDetail(stickerNo) {
    const record = getSticker(stickerNo);
    selectedDetail = { type: 'sticker', id: stickerNo };
    const actions = canEdit()
      ? `<div class="security-detail-actions">${record.status !== 'Revoked' ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-renew-sticker>Renew</button>' : ''}${record.status === 'Active' ? '<button type="button" class="btn btn-outline-danger btn-sm" data-revoke-sticker>Revoke</button>' : ''}<button type="button" class="btn btn-outline-secondary btn-sm" data-edit-sticker>Edit</button></div>`
      : '';
    detailHeading.innerHTML = `<div class="reservation-drawer-identity"><p class="eyebrow">VEHICLE STICKER</p><h2 id="security-detail-title">${escapeHTML(record.stickerNo)} · ${escapeHTML(record.account)}</h2><p>${escapeHTML(record.vehicle)} · ${escapeHTML(record.plateNumber)} · ${escapeHTML(record.status)}</p></div>`;
    detailBody.innerHTML = `${actions}
      <section class="security-detail-section"><h3><i class="bi bi-card-checklist" aria-hidden="true"></i>Sticker record</h3><dl class="security-detail-meta">
        <div><dt>Sticker no.</dt><dd>${escapeHTML(record.stickerNo)}</dd></div><div><dt>Account</dt><dd>${escapeHTML(record.account)}</dd></div>
        <div><dt>Vehicle</dt><dd>${escapeHTML(record.vehicle)}</dd></div><div><dt>Plate number</dt><dd>${escapeHTML(record.plateNumber)}</dd></div>
        <div><dt>Issued date</dt><dd>${escapeHTML(formatDate(record.issueDate, true))}</dd></div><div><dt>Expiry date</dt><dd>${escapeHTML(formatDate(record.expiryDate, true))}</dd></div>
        <div><dt>Status</dt><dd>${statusBadge(record.status)}</dd></div>
      </dl><p class="security-detail-note">A sticker is a record only. It does not grant automatic entry.</p></section>
      ${renderHistorySection('Change history', record.history)}`;
    detailDrawer.show();
  }

  function openServiceVehicleDetail(plateNumber) {
    const record = serviceVehicles.find((item) => item.plateNumber === plateNumber);
    if (!record) throw new Error(`Service vehicle ${plateNumber} was not found.`);
    selectedDetail = { type: 'vehicle', id: plateNumber };
    detailHeading.innerHTML = `<div class="reservation-drawer-identity"><p class="eyebrow">SERVICE VEHICLE REFERENCE</p><h2 id="security-detail-title">${escapeHTML(record.plateNumber)}</h2><p>${escapeHTML(record.vehicleType)} · ${escapeHTML(record.owner)} · ${escapeHTML(record.status)}</p></div>`;
    detailBody.innerHTML = `${canEdit() ? `<div class="security-detail-actions"><button type="button" class="btn btn-outline-secondary btn-sm" data-detail-edit-service-vehicle>Edit vehicle</button></div>` : ''}
      <section class="security-detail-section"><h3><i class="bi bi-truck" aria-hidden="true"></i>Service vehicle record</h3><dl class="security-detail-meta">
        <div><dt>Plate number</dt><dd>${escapeHTML(record.plateNumber)}</dd></div><div><dt>Vehicle type</dt><dd>${escapeHTML(record.vehicleType)}</dd></div>
        <div><dt>Owner</dt><dd>${escapeHTML(record.owner)}</dd></div><div><dt>Purpose</dt><dd>${escapeHTML(record.purpose)}</dd></div>
        <div><dt>Status</dt><dd>${statusBadge(record.status)}</dd></div>
      </dl><p class="security-detail-note">Used as reference for security personnel. No real-time vehicle location is available.</p></section>
      ${renderHistorySection('Change history', record.history)}`;
    detailDrawer.show();
  }

  function showGuardForm(record = null) {
    guardForm.reset();
    guardForm.elements.recordId.value = record?.recordId || '';
    guardForm.elements.post.value = record?.post || '';
    guardForm.elements.guardId.value = record?.guardId || '';
    guardForm.elements.startTime.value = record?.startTime || '';
    guardForm.elements.endTime.value = record?.endTime || '';
    guardForm.elements.date.value = record?.date || referenceDate;
    guardForm.elements.notes.value = record?.notes || '';
    modalMount.querySelector('[data-guard-error]').hidden = true;
    modalMount.querySelector('[data-guard-cancel-error]').hidden = true;
    modalMount.querySelector('[data-guard-cancel-wrap]').hidden = true;
    guardForm.elements.cancelReason.required = false;
    modalMount.querySelector('[data-guard-cancel]').hidden = !record || record.status === 'Cancelled';
    modalMount.querySelector('[data-guard-save]').textContent = 'Save assignment';
    modalMount.querySelector('[data-guard-history]').hidden = !record;
    modalMount.querySelector('[data-guard-history]').innerHTML = record
      ? `<strong>Assignment history</strong><ul>${record.history.slice().reverse().map((entry) => `<li>${escapeHTML(entry.action)} · ${escapeHTML(entry.by)} · ${escapeHTML(entry.at)}${entry.reason ? ` · Reason: ${escapeHTML(entry.reason)}` : ''}</li>`).join('')}</ul>`
      : '';
    modalMount.querySelector('#guard-assignment-title').textContent = record ? 'Edit guard assignment' : 'Assign guard';
    guardModal.instance.show();
  }

  function showStickerForm(record = null) {
    stickerForm.reset();
    stickerForm.elements.stickerId.value = record?.stickerNo || '';
    stickerForm.elements.account.value = record?.account || '';
    stickerForm.elements.vehicle.value = record?.vehicle || '';
    stickerForm.elements.plateNumber.value = record?.plateNumber || '';
    stickerForm.elements.issueDate.value = record?.issueDate || referenceDate;
    stickerForm.elements.expiryDate.value = record?.expiryDate || '';
    modalMount.querySelector('[data-sticker-error]').hidden = true;
    modalMount.querySelector('#vehicle-sticker-title').textContent = record ? `Edit ${record.stickerNo}` : 'Add sticker';
    modalMount.querySelector('[data-sticker-save]').textContent = record ? 'Save changes' : 'Save sticker';
    stickerModal.instance.show();
  }

  function showServiceVehicleForm(record = null) {
    serviceVehicleForm.reset();
    serviceVehicleForm.elements.vehicleId.value = record?.plateNumber || '';
    serviceVehicleForm.elements.plateNumber.value = record?.plateNumber || '';
    serviceVehicleForm.elements.vehicleType.value = record?.vehicleType || '';
    serviceVehicleForm.elements.owner.value = record?.owner || '';
    serviceVehicleForm.elements.purpose.value = record?.purpose || '';
    serviceVehicleForm.elements.status.value = record?.status || 'Authorized';
    serviceVehicleForm.elements.reason.value = record?.statusReason || '';
    modalMount.querySelector('[data-service-vehicle-error]').hidden = true;
    modalMount.querySelector('[data-service-reason-wrap]').hidden = serviceVehicleForm.elements.status.value !== 'Inactive';
    serviceVehicleForm.elements.reason.required = serviceVehicleForm.elements.status.value === 'Inactive';
    modalMount.querySelector('#service-vehicle-title').textContent = record ? `Edit ${record.plateNumber}` : 'Add service vehicle';
    modalMount.querySelector('[data-service-vehicle-save]').textContent = record ? 'Save changes' : 'Save vehicle';
    serviceVehicleModal.instance.show();
  }

  function showFormError(element, message) {
    element.textContent = message;
    element.hidden = false;
  }

  function validateGuardOverlap(data, recordId = '') {
    if (data.endTime === data.startTime) return 'The shift end time must be different from its start time.';
    const conflict = duties.find((record) => record.recordId !== recordId
      && record.post === data.post && record.date === data.date && record.status !== 'Cancelled'
      && shiftIntervalsOverlap(data.startTime, data.endTime, record.startTime, record.endTime));
    if (conflict) return `This shift overlaps ${formatShift(conflict.startTime, conflict.endTime)} at ${conflict.post} (${getGuardName(conflict.guardId)}).`;
    return '';
  }

  function saveGuardAssignment(event) {
    event.preventDefault();
    if (!canEdit() || !guardForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(guardForm).entries());
    const recordId = data.recordId;
    const existing = recordId ? getGuard(recordId) : null;
    const cancelWrap = modalMount.querySelector('[data-guard-cancel-wrap]');
    if (cancelWrap.hidden) {
      const conflict = validateGuardOverlap(data, recordId);
      if (conflict) {
        showFormError(modalMount.querySelector('[data-guard-error]'), conflict);
        return;
      }
      const nextStatus = data.guardId ? (existing?.status === 'On duty' && existing.date === data.date ? 'On duty' : existing?.status === 'Completed' ? 'Completed' : 'Scheduled') : 'Needs guard';
      if (existing) {
        Object.assign(existing, { post: data.post, guardId: data.guardId, startTime: data.startTime, endTime: data.endTime, date: data.date, notes: data.notes, status: nextStatus });
        existing.history.push({ action: 'Assignment updated', by: 'Maria Lopez', at: formatDate(referenceDate, true) });
      } else {
        duties.unshift({ recordId: `GD-${String(guardIdCounter++).padStart(4, '0')}`, post: data.post, guardId: data.guardId, startTime: data.startTime, endTime: data.endTime, date: data.date, notes: data.notes, status: nextStatus, history: [{ action: 'Guard assigned', by: 'Maria Lopez', at: formatDate(referenceDate, true) }] });
      }
      guardModal.instance.hide();
      refreshGuards();
      createToast(existing ? 'Guard assignment updated in this preview.' : 'Guard assignment added in this preview.');
      return;
    }

    const reason = String(data.cancelReason || '').trim();
    if (!reason) {
      showFormError(modalMount.querySelector('[data-guard-cancel-error]'), 'Enter a reason to cancel this assignment.');
      return;
    }
    if (!existing) throw new Error('A guard assignment is required to record a cancellation.');
    existing.status = 'Cancelled';
    existing.history.push({ action: 'Assignment cancelled', by: 'Maria Lopez', at: formatDate(referenceDate, true), reason });
    guardModal.instance.hide();
    refreshGuards();
    createToast('Guard assignment cancelled. The history record was retained.');
  }

  function saveSticker(event) {
    event.preventDefault();
    if (!canEdit() || !stickerForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(stickerForm).entries());
    const existing = data.stickerId ? getSticker(data.stickerId) : null;
    const normalizedPlate = normalizePlate(data.plateNumber);
    if (new Date(`${data.expiryDate}T00:00:00`) <= new Date(`${data.issueDate}T00:00:00`)) {
      showFormError(modalMount.querySelector('[data-sticker-error]'), 'Expiry date must be after the issue date.');
      return;
    }
    const duplicate = stickers.find((record) => record.stickerNo !== data.stickerId
      && record.status === 'Active' && normalizePlate(record.plateNumber) === normalizedPlate);
    if (duplicate) {
      showFormError(modalMount.querySelector('[data-sticker-error]'), `This plate number already has an active sticker (${duplicate.stickerNo}).`);
      return;
    }
    const fields = { account: data.account, vehicle: data.vehicle.trim(), plateNumber: normalizedPlate, issueDate: data.issueDate, expiryDate: data.expiryDate };
    if (existing) {
      Object.assign(existing, fields);
      existing.history.push({ action: 'Sticker details updated', by: 'Maria Lopez', at: formatDate(referenceDate, true) });
    } else {
      stickers.unshift({ stickerNo: `VS-${String(stickerIdCounter++).padStart(4, '0')}`, ...fields, status: 'Active', history: [{ action: 'Sticker issued', by: 'Maria Lopez', at: formatDate(referenceDate, true) }] });
    }
    stickerModal.instance.hide();
    refreshStickers();
    if (selectedDetail.type === 'sticker') openStickerDetail(selectedDetail.id);
    createToast(existing ? 'Vehicle sticker updated in this preview.' : 'Vehicle sticker added in this preview.');
  }

  function saveRevoke(event) {
    event.preventDefault();
    if (!canEdit() || !revokeForm.reportValidity()) return;
    const record = getSticker(revokeForm.elements.stickerId.value);
    const reason = revokeForm.elements.reason.value.trim();
    if (!reason) {
      showFormError(modalMount.querySelector('[data-revoke-error]'), 'Enter a reason to revoke this sticker.');
      return;
    }
    record.status = 'Revoked';
    record.history.push({ action: 'Sticker revoked', by: 'Maria Lopez', at: formatDate(referenceDate, true), reason });
    revokeModal.instance.hide();
    refreshStickers();
    openStickerDetail(record.stickerNo);
    createToast('Sticker revoked. Its history was retained.');
  }

  function saveRenewal(event) {
    event.preventDefault();
    if (!canEdit() || !renewForm.reportValidity()) return;
    const record = getSticker(renewForm.elements.stickerId.value);
    const expiryDate = renewForm.elements.expiryDate.value;
    if (expiryDate <= referenceDate) {
      showFormError(modalMount.querySelector('[data-renew-error]'), 'The new expiry date must be after December 8, 2026.');
      return;
    }
    record.expiryDate = expiryDate;
    record.status = 'Active';
    record.history.push({ action: 'Sticker renewed', by: 'Maria Lopez', at: formatDate(referenceDate, true), reason: `New expiry date: ${formatDate(expiryDate, true)}.` });
    renewModal.instance.hide();
    refreshStickers();
    openStickerDetail(record.stickerNo);
    createToast('Sticker renewed in this preview.');
  }

  function saveServiceVehicle(event) {
    event.preventDefault();
    if (!canEdit() || !serviceVehicleForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(serviceVehicleForm).entries());
    const existing = data.vehicleId
      ? serviceVehicles.find((record) => record.plateNumber === data.vehicleId)
      : null;
    const plateNumber = normalizePlate(data.plateNumber);
    const duplicate = serviceVehicles.find((record) => record.plateNumber !== data.vehicleId && normalizePlate(record.plateNumber) === plateNumber);
    if (duplicate) {
      showFormError(modalMount.querySelector('[data-service-vehicle-error]'), `This plate number is already recorded for ${duplicate.owner}.`);
      return;
    }
    const reason = String(data.reason || '').trim();
    if (data.status === 'Inactive' && !reason) {
      showFormError(modalMount.querySelector('[data-service-vehicle-error]'), 'Enter a reason for setting this vehicle inactive.');
      return;
    }
    const fields = { plateNumber, vehicleType: data.vehicleType.trim(), owner: data.owner.trim(), purpose: data.purpose.trim(), status: data.status, statusReason: data.status === 'Inactive' ? reason : '' };
    if (existing) {
      Object.assign(existing, fields);
      existing.history.push({ action: data.status === 'Inactive' ? 'Set to Inactive' : 'Vehicle details updated', by: 'Maria Lopez', at: formatDate(referenceDate, true), ...(data.status === 'Inactive' ? { reason } : {}) });
    } else {
      serviceVehicles.push({ ...fields, history: [{ action: data.status === 'Inactive' ? 'Added as Inactive' : 'Vehicle authorized', by: 'Maria Lopez', at: formatDate(referenceDate, true), ...(data.status === 'Inactive' ? { reason } : {}) }] });
    }
    serviceVehicleModal.instance.hide();
    refreshServiceVehicles();
    if (selectedDetail.type === 'vehicle') openServiceVehicleDetail(plateNumber);
    createToast(existing ? 'Service vehicle updated in this preview.' : 'Service vehicle added in this preview.');
  }

  mount.querySelectorAll('[data-security-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      mount.querySelectorAll('[data-security-tab]').forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      mount.querySelectorAll('[data-security-panel]').forEach((panel) => {
        const active = panel.dataset.securityPanel === button.dataset.securityTab;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...mount.querySelectorAll('[data-security-tab]')];
      const current = tabs.indexOf(button);
      const next = tabs[(current + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      next.click();
    });
  });

  mount.querySelector('[data-security-role]').addEventListener('change', (event) => {
    role = event.target.value;
    mount.querySelectorAll('[data-add-guard], [data-add-sticker], [data-add-service-vehicle]').forEach((button) => { button.hidden = !canEdit(); });
    refreshAll();
    if (selectedDetail.type === 'guard') openGuardDetail(selectedDetail.id);
    if (selectedDetail.type === 'sticker') openStickerDetail(selectedDetail.id);
    if (selectedDetail.type === 'vehicle') openServiceVehicleDetail(selectedDetail.id);
  });

  mount.querySelector('[data-guard-search]').addEventListener('input', (event) => { guardState.search = event.target.value; guardState.page = 0; refreshGuards(); });
  mount.querySelector('[data-guard-post]').addEventListener('change', (event) => { guardState.post = event.target.value; guardState.page = 0; refreshGuards(); });
  mount.querySelector('[data-guard-date]').addEventListener('change', (event) => { guardState.date = event.target.value; guardState.page = 0; refreshGuards(); });
  mount.querySelector('[data-guard-status]').addEventListener('change', (event) => { guardState.status = event.target.value; guardState.page = 0; refreshGuards(); });
  mount.querySelector('[data-guard-clear]').addEventListener('click', () => {
    guardState.search = ''; guardState.post = 'All'; guardState.date = ''; guardState.status = 'All'; guardState.page = 0;
    mount.querySelector('[data-guard-search]').value = '';
    mount.querySelector('[data-guard-post]').value = 'All';
    mount.querySelector('[data-guard-date]').value = '';
    mount.querySelector('[data-guard-status]').value = 'All';
    refreshGuards();
  });
  mount.querySelectorAll('[data-guard-sort]').forEach((button) => button.addEventListener('click', () => sortRows(guardState, button.dataset.guardSort, refreshGuards)));
  mount.querySelector('[data-guard-prev]').addEventListener('click', () => { guardState.page = Math.max(0, guardState.page - 1); refreshGuards(); });
  mount.querySelector('[data-guard-next]').addEventListener('click', () => { guardState.page += 1; refreshGuards(); });

  mount.querySelector('[data-sticker-search]').addEventListener('input', (event) => { stickerState.search = event.target.value; stickerState.page = 0; refreshStickers(); });
  mount.querySelector('[data-sticker-status]').addEventListener('change', (event) => { stickerState.status = event.target.value; stickerState.page = 0; refreshStickers(); });
  mount.querySelector('[data-sticker-clear]').addEventListener('click', () => {
    stickerState.search = ''; stickerState.status = 'All'; stickerState.page = 0;
    mount.querySelector('[data-sticker-search]').value = '';
    mount.querySelector('[data-sticker-status]').value = 'All';
    refreshStickers();
  });
  mount.querySelectorAll('[data-sticker-sort]').forEach((button) => button.addEventListener('click', () => sortRows(stickerState, button.dataset.stickerSort, refreshStickers)));
  mount.querySelector('[data-sticker-prev]').addEventListener('click', () => { stickerState.page = Math.max(0, stickerState.page - 1); refreshStickers(); });
  mount.querySelector('[data-sticker-next]').addEventListener('click', () => { stickerState.page += 1; refreshStickers(); });

  mount.querySelector('[data-add-guard]').addEventListener('click', () => showGuardForm());
  mount.querySelector('[data-add-sticker]').addEventListener('click', () => showStickerForm());
  mount.querySelector('[data-add-service-vehicle]').addEventListener('click', () => showServiceVehicleForm());
  guardRows.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit-guard]');
    const view = event.target.closest('[data-view-guard]');
    if (edit && canEdit()) showGuardForm(getGuard(edit.dataset.editGuard));
    else if (view) openGuardDetail(view.dataset.viewGuard);
  });
  stickerRows.addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-sticker]');
    if (view) openStickerDetail(view.dataset.viewSticker);
  });
  serviceVehicleRows.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit-service-vehicle]');
    const view = event.target.closest('[data-view-service-vehicle]');
    if (edit && canEdit()) showServiceVehicleForm(serviceVehicles.find((record) => record.plateNumber === edit.dataset.editServiceVehicle));
    else if (view) openServiceVehicleDetail(view.dataset.viewServiceVehicle);
  });
  mount.querySelectorAll('[data-vehicle-sort]').forEach((button) => button.addEventListener('click', () => {
    vehicleState.direction = vehicleState.sort === button.dataset.vehicleSort ? vehicleState.direction * -1 : 1;
    vehicleState.sort = button.dataset.vehicleSort;
    refreshServiceVehicles();
  }));
  detailBody.addEventListener('click', (event) => {
    const record = selectedDetail.type === 'sticker' ? getSticker(selectedDetail.id) : null;
    if (event.target.closest('[data-detail-edit-guard]')) showGuardForm(getGuard(selectedDetail.id));
    if (event.target.closest('[data-detail-edit-service-vehicle]')) showServiceVehicleForm(serviceVehicles.find((item) => item.plateNumber === selectedDetail.id));
    if (event.target.closest('[data-edit-sticker]') && record) showStickerForm(record);
    if (event.target.closest('[data-renew-sticker]') && record) {
      renewForm.reset();
      renewForm.elements.stickerId.value = record.stickerNo;
      renewForm.elements.expiryDate.value = record.expiryDate;
      modalMount.querySelector('[data-renew-error]').hidden = true;
      renewModal.instance.show();
    }
    if (event.target.closest('[data-revoke-sticker]') && record) {
      revokeForm.reset();
      revokeForm.elements.stickerId.value = record.stickerNo;
      modalMount.querySelector('[data-revoke-error]').hidden = true;
      revokeModal.instance.show();
    }
  });
  detailDrawerElement.addEventListener('hidden.bs.offcanvas', () => { selectedDetail = { type: '', id: '' }; });

  modalMount.querySelector('[data-guard-cancel]').addEventListener('click', () => {
    const wrap = modalMount.querySelector('[data-guard-cancel-wrap]');
    wrap.hidden = false;
    guardForm.elements.cancelReason.required = true;
    modalMount.querySelector('[data-guard-save]').textContent = 'Confirm cancellation';
    modalMount.querySelector('[data-guard-cancel]').hidden = true;
    guardForm.elements.cancelReason.focus();
  });
  guardForm.addEventListener('submit', saveGuardAssignment);
  stickerForm.addEventListener('submit', saveSticker);
  revokeForm.addEventListener('submit', saveRevoke);
  renewForm.addEventListener('submit', saveRenewal);
  serviceVehicleForm.addEventListener('submit', saveServiceVehicle);
  serviceVehicleForm.elements.status.addEventListener('change', (event) => {
    const inactive = event.target.value === 'Inactive';
    modalMount.querySelector('[data-service-reason-wrap]').hidden = !inactive;
    serviceVehicleForm.elements.reason.required = inactive;
    modalMount.querySelector('[data-service-vehicle-error]').hidden = true;
  });
  stickerForm.elements.issueDate.addEventListener('change', () => { modalMount.querySelector('[data-sticker-error]').hidden = true; });
  stickerForm.elements.expiryDate.addEventListener('change', () => { modalMount.querySelector('[data-sticker-error]').hidden = true; });
  stickerForm.elements.plateNumber.addEventListener('input', () => { modalMount.querySelector('[data-sticker-error]').hidden = true; });

  mount.querySelector('[data-sticker-export]').addEventListener('click', () => {
    const records = getVisibleRecords(stickers, stickerState, (record) => `${record.stickerNo} ${record.account} ${record.plateNumber}`);
    const columns = ['stickerNo', 'account', 'vehicle', 'plateNumber', 'issueDate', 'expiryDate', 'status'];
    const csvValue = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [columns.join(','), ...records.map((record) => columns.map((column) => csvValue(record[column])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vehicle-sticker-records.csv';
    link.click();
    URL.revokeObjectURL(url);
  });

  refreshAll();
  mount.querySelectorAll('[data-add-guard], [data-add-sticker], [data-add-service-vehicle]').forEach((button) => { button.hidden = !canEdit(); });
}

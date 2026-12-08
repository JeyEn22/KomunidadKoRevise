const pageSize = 5;
const referenceDate = '2026-12-08';
const staffOptions = ['R. Mendoza', 'L. Cabrera', 'Grounds team', 'Facilities team'];
const vehicles = [
  {
    vehicleId: 'SV-0001', name: 'Maintenance pickup', plateNumber: 'HOA 0001', type: 'Pickup',
    makeModel: 'Toyota Hilux', year: 2022, acquiredDate: '2022-04-15',
    registrationValidUntil: '2027-04-15', insuranceValidUntil: '2027-04-15',
    assignedStaff: 'R. Mendoza', assignmentStartDate: '2025-08-01', assignmentNote: 'Facilities maintenance use.',
    status: 'In service', documents: ['HOA-0001 OR-CR.pdf', 'HOA-0001 Insurance.pdf'],
    assignmentHistory: [{ staff: 'J. Bautista', startDate: '2024-01-15', endDate: '2025-07-31', note: 'Previous facilities assignment.' }],
    maintenance: [
      { maintenanceId: 'MT-1001', task: 'Oil change', dueDate: '2026-12-20', lastDone: '2026-06-20', expenseRef: 'EXP-1042', note: 'Routine engine oil service.', status: 'Scheduled', repeatMonths: 6 },
      { maintenanceId: 'MT-1002', task: 'Tire rotation', dueDate: '2026-06-20', lastDone: '2026-06-20', expenseRef: 'EXP-1042', note: 'Tires rotated during scheduled service.', status: 'Done' },
    ],
    history: [{ action: 'Vehicle registered', by: 'Maria Lopez', at: 'Apr 15, 2022' }],
  },
  {
    vehicleId: 'SV-0002', name: 'Security patrol motorcycle', plateNumber: 'HOA 0002', type: 'Motorcycle',
    makeModel: 'Honda Click 160', year: 2024, acquiredDate: '2024-02-10',
    registrationValidUntil: '2027-01-15', insuranceValidUntil: '2027-02-10',
    assignedStaff: 'L. Cabrera', assignmentStartDate: '2026-01-05', assignmentNote: 'Community patrol duty reference.',
    status: 'In service', documents: ['HOA-0002 OR-CR.pdf', 'HOA-0002 Insurance.pdf'],
    assignmentHistory: [{ staff: 'M. Dizon', startDate: '2024-02-10', endDate: '2026-01-04', note: 'Previous security assignment.' }],
    maintenance: [
      { maintenanceId: 'MT-2001', task: 'Registration renewal', dueDate: '2027-01-15', lastDone: '2026-01-15', expenseRef: '', note: 'Renewal reminder; no payment is recorded here.', status: 'Scheduled', dueSoonSample: true },
      { maintenanceId: 'MT-2002', task: 'Oil change', dueDate: '2026-07-15', lastDone: '2026-07-15', expenseRef: 'EXP-0918', note: 'Routine oil service completed.', status: 'Done' },
    ],
    history: [{ action: 'Vehicle registered', by: 'Maria Lopez', at: 'Feb 10, 2024' }],
  },
  {
    vehicleId: 'SV-0003', name: 'Community shuttle', plateNumber: 'HOA 0003', type: 'Van',
    makeModel: 'Toyota HiAce', year: 2021, acquiredDate: '2021-09-20',
    registrationValidUntil: '2027-09-20', insuranceValidUntil: '2027-09-20',
    assignedStaff: '', assignmentStartDate: '', assignmentNote: '',
    status: 'Under maintenance', statusReason: 'Transmission repair is in progress.',
    expectedReturnDate: '2026-12-18', documents: ['HOA-0003 OR-CR.pdf', 'HOA-0003 Insurance.pdf'],
    assignmentHistory: [{ staff: 'Facilities team', startDate: '2024-02-01', endDate: '2026-10-31', note: 'Shared community transport assignment.' }],
    maintenance: [
      { maintenanceId: 'MT-3001', task: 'Repair', dueDate: '2026-12-18', lastDone: '', expenseRef: '', note: 'Transmission repair; return date is an estimate.', status: 'Scheduled' },
      { maintenanceId: 'MT-3002', task: 'Insurance renewal', dueDate: '2027-09-20', lastDone: '2026-09-20', expenseRef: '', note: 'Annual renewal reminder.', status: 'Scheduled' },
    ],
    history: [{ action: 'Set under maintenance', by: 'Maria Lopez', at: 'Nov 28, 2026', reason: 'Transmission repair is in progress.' }],
  },
  {
    vehicleId: 'SV-0004', name: 'Utility cart', plateNumber: 'HOA 0004', type: 'Electric cart',
    makeModel: 'Club Car Carryall', year: 2023, acquiredDate: '2023-07-12',
    registrationValidUntil: '', insuranceValidUntil: '2027-07-12',
    assignedStaff: 'Grounds team', assignmentStartDate: '2025-03-01', assignmentNote: 'Grounds and common-area upkeep.',
    status: 'In service', documents: ['HOA-0004 Insurance.pdf'],
    assignmentHistory: [],
    maintenance: [
      { maintenanceId: 'MT-4001', task: 'Battery check', dueDate: '2027-02-10', lastDone: '2026-08-10', expenseRef: '', note: 'Check battery condition and charging.', status: 'Scheduled', repeatMonths: 6 },
    ],
    history: [{ action: 'Vehicle registered', by: 'Maria Lopez', at: 'Jul 12, 2023' }],
  },
  {
    vehicleId: 'SV-0005', name: 'Old service pickup', plateNumber: 'HOA 0005', type: 'Pickup',
    makeModel: 'Nissan Frontier', year: 2011, acquiredDate: '2011-06-01',
    registrationValidUntil: '2025-06-01', insuranceValidUntil: '2025-06-01',
    assignedStaff: '', assignmentStartDate: '', assignmentNote: '',
    status: 'Out of service', statusReason: 'Vehicle retired pending board review.',
    expectedReturnDate: '', documents: ['HOA-0005 OR-CR.pdf'],
    assignmentHistory: [{ staff: 'R. Mendoza', startDate: '2023-01-01', endDate: '2025-05-31', note: 'Facilities assignment.' }],
    maintenance: [],
    history: [{ action: 'Set out of service', by: 'Maria Lopez', at: 'Jun 1, 2025', reason: 'Vehicle retired pending board review.' }],
  },
];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function formatDate(value, includeYear = false) {
  if (!value) return '—';
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(new Date(year, month - 1, day));
}

function normalizePlate(value) {
  return String(value ?? '').trim().toLocaleUpperCase().replace(/\s+/g, ' ');
}

function vehicleStatusClass(status) {
  return `service-vehicle-status--${status.toLocaleLowerCase().replace(/\s+/g, '-')}`;
}

function vehicleStatusBadge(status) {
  return `<span class="service-vehicle-status ${vehicleStatusClass(status)}">${escapeHTML(status)}</span>`;
}

function maintenanceStatus(record) {
  if (record.status === 'Done') return 'Done';
  if (record.dueDate < referenceDate) return 'Overdue';
  const daysUntilDue = Math.ceil((new Date(`${record.dueDate}T00:00:00`) - new Date(`${referenceDate}T00:00:00`)) / 86400000);
  return record.dueSoonSample || daysUntilDue <= 30 ? 'Due soon' : 'Scheduled';
}

function maintenanceStatusBadge(status) {
  const className = `service-maintenance-status--${status.toLocaleLowerCase().replace(/\s+/g, '-')}`;
  return `<span class="service-maintenance-status ${className}">${escapeHTML(status)}</span>`;
}

function nextMaintenance(vehicle) {
  return vehicle.maintenance
    .filter((record) => record.status !== 'Done')
    .slice()
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate))[0] || null;
}

function addMonths(dateString, months) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  date.setMonth(date.getMonth() + months);
  const finalDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, finalDay));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createToast(message, variant = 'success') {
  if (typeof window.kkToast === 'function') window.kkToast(message, variant);
}

function getVehicle(id) {
  const vehicle = vehicles.find((record) => record.vehicleId === id);
  if (!vehicle) throw new Error(`Community vehicle ${id} was not found.`);
  return vehicle;
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  if (!mount || !modalMount) throw new Error('Service vehicle page mounts are missing.');

  modalMount.querySelectorAll('.service-vehicle-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  [...mount.querySelectorAll('.service-vehicle-modal')].forEach((modal) => modalMount.append(modal));

  const getModal = (id) => {
    const element = modalMount.querySelector(`#${id}`);
    if (!element) throw new Error(`Service vehicle modal ${id} is missing.`);
    return { element, instance: bootstrap.Modal.getOrCreateInstance(element), form: element.querySelector('form') };
  };
  const vehicleModal = getModal('service-vehicle-edit-modal');
  const assignmentModal = getModal('service-vehicle-assignment-modal');
  const maintenanceModal = getModal('service-vehicle-maintenance-modal');
  const doneModal = getModal('service-vehicle-done-modal');
  const outModal = getModal('service-vehicle-out-modal');
  const detailDrawerElement = mount.querySelector('#service-vehicle-detail');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailDrawerElement);
  const vehicleRows = mount.querySelector('[data-vehicle-rows]');
  const detailHeading = mount.querySelector('[data-vehicle-detail-heading]');
  const detailBody = mount.querySelector('[data-vehicle-detail-body]');
  const vehicleForm = vehicleModal.form;
  const assignmentForm = assignmentModal.form;
  const maintenanceForm = maintenanceModal.form;
  const doneForm = doneModal.form;
  const outForm = outModal.form;
  const state = { search: '', type: 'All', status: 'All', sort: '', direction: 1, page: 0 };
  let currentRole = 'admin';
  let currentStaff = '';
  let selectedVehicleId = '';
  let vehicleIdCounter = 6;
  let maintenanceIdCounter = 5001;

  function isAdmin() {
    return currentRole === 'admin';
  }

  function visibleVehicles() {
    const search = state.search.trim().toLocaleLowerCase();
    const records = vehicles.filter((vehicle) => {
      const matchesStaff = isAdmin() || vehicle.assignedStaff === currentStaff;
      const matchesSearch = !search || `${vehicle.name} ${vehicle.plateNumber} ${vehicle.assignedStaff || 'Unassigned'}`.toLocaleLowerCase().includes(search);
      return matchesStaff && matchesSearch
        && (state.type === 'All' || vehicle.type === state.type)
        && (state.status === 'All' || vehicle.status === state.status);
    });
    return records.sort((left, right) => {
      if (!state.sort) return 0;
      const leftValue = state.sort === 'nextMaintenanceDate' ? nextMaintenance(left)?.dueDate || '' : left[state.sort] || '';
      const rightValue = state.sort === 'nextMaintenanceDate' ? nextMaintenance(right)?.dueDate || '' : right[state.sort] || '';
      return String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true }) * state.direction;
    });
  }

  function refreshSummary(records = vehicles) {
    const dueSoon = records.reduce((count, vehicle) => count + (vehicle.status === 'Under maintenance'
      ? 0
      : vehicle.maintenance.filter((item) => maintenanceStatus(item) === 'Due soon').length), 0);
    const values = {
      'vehicle-count': records.length,
      'in-service': records.filter((vehicle) => vehicle.status === 'In service').length,
      'under-maintenance': records.filter((vehicle) => vehicle.status === 'Under maintenance').length,
      'maintenance-due': dueSoon,
    };
    Object.entries(values).forEach(([key, value]) => {
      const element = mount.querySelector(`[data-summary-${key}]`);
      if (element) element.textContent = String(value);
    });
  }

  function renderRows() {
    const records = visibleVehicles();
    const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
    state.page = Math.min(state.page, pageCount - 1);
    const pageRecords = records.slice(state.page * pageSize, (state.page + 1) * pageSize);
    vehicleRows.innerHTML = pageRecords.length ? pageRecords.map((vehicle) => {
      const maintenance = nextMaintenance(vehicle);
      const dueStatus = maintenance ? maintenanceStatus(maintenance) : '';
      const maintenanceCell = vehicle.status === 'Under maintenance'
        ? '<div class="service-vehicle-maintenance-cell"><strong>In repair</strong></div>'
        : maintenance
          ? `<div class="service-vehicle-maintenance-cell"><strong>${escapeHTML(formatDate(maintenance.dueDate))} · ${escapeHTML(maintenance.task)}</strong><small>${maintenanceStatusBadge(dueStatus)}</small></div>`
          : '<span class="service-vehicle-assignee">—</span>';
      return `<tr>
        <td><div class="service-vehicle-main-cell"><strong>${escapeHTML(vehicle.name)}</strong><small>${escapeHTML(vehicle.plateNumber)}</small></div></td>
        <td>${escapeHTML(vehicle.type)}</td>
        <td><span class="service-vehicle-assignee">${escapeHTML(vehicle.assignedStaff || 'Unassigned')}</span></td>
        <td>${maintenanceCell}</td>
        <td>${vehicleStatusBadge(vehicle.status)}</td>
        <td class="text-end"><button type="button" class="btn btn-outline-secondary btn-sm service-vehicle-action-button" data-view-vehicle="${escapeHTML(vehicle.vehicleId)}">View</button></td>
      </tr>`;
    }).join('') : '<tr><td class="service-vehicle-empty-state" colspan="6"><i class="bi bi-search" aria-hidden="true"></i><strong>No community vehicles found</strong><span>Adjust your search or filters and try again.</span></td></tr>';

    mount.querySelector('[data-vehicle-count]').textContent = `Showing ${pageRecords.length ? state.page * pageSize + 1 : 0}-${Math.min((state.page + 1) * pageSize, records.length)} of ${records.length} records`;
    mount.querySelector('[data-vehicle-page]').textContent = `${state.page + 1} / ${pageCount}`;
    const previous = mount.querySelector('[data-vehicle-prev]');
    const next = mount.querySelector('[data-vehicle-next]');
    previous.disabled = state.page === 0;
    next.disabled = state.page >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
    refreshSummary(isAdmin() ? vehicles : vehicles.filter((vehicle) => vehicle.assignedStaff === currentStaff));
  }

  function historyMarkup(entries) {
    if (!entries.length) return '<li>No previous assignment history.</li>';
    return entries.slice().reverse().map((entry) => {
      const start = entry.startDate ? formatDate(entry.startDate, true) : entry.at || '';
      return `<li><strong>${escapeHTML(entry.action || `Assigned to ${entry.staff}`)}</strong>${escapeHTML(entry.staff || entry.by || '')} · ${escapeHTML(start)}${entry.endDate ? ` to ${escapeHTML(formatDate(entry.endDate, true))}` : ''}${entry.note || entry.reason ? `<br>${escapeHTML(entry.note || entry.reason)}` : ''}</li>`;
    }).join('');
  }

  function renderMaintenanceRows(vehicle) {
    if (!vehicle.maintenance.length) return `<tr><td colspan="${isAdmin() ? 6 : 5}" class="text-center text-secondary py-4">No maintenance reminders recorded.</td></tr>`;
    return vehicle.maintenance.slice().sort((left, right) => left.dueDate.localeCompare(right.dueDate)).map((item) => {
      const status = maintenanceStatus(item);
      const expenseCell = isAdmin()
        ? `<td>${item.expenseRef ? `<a href="#financial/expenses">${escapeHTML(item.expenseRef)}</a>` : '—'}</td>`
        : '';
      const action = status !== 'Done'
        ? `<button type="button" class="btn btn-outline-secondary service-vehicle-maintenance-action" data-mark-maintenance="${escapeHTML(item.maintenanceId)}">Mark as done</button>`
        : '—';
      return `<tr>
        <td><span class="service-maintenance-task">${escapeHTML(item.task)}</span>${item.note ? `<span class="service-maintenance-note">${escapeHTML(item.note)}</span>` : ''}</td>
        <td>${escapeHTML(formatDate(item.dueDate, true))}</td>
        <td>${escapeHTML(formatDate(item.lastDone, true))}</td>
        ${expenseCell}
        <td>${maintenanceStatusBadge(status)}</td>
        <td class="text-end">${action}</td>
      </tr>`;
    }).join('');
  }

  function openVehicleDetail(vehicleId) {
    const vehicle = getVehicle(vehicleId);
    if (!isAdmin() && vehicle.assignedStaff !== currentStaff) {
      detailDrawer.hide();
      return;
    }
    selectedVehicleId = vehicleId;
    const assignment = vehicle.assignedStaff || 'Unassigned';
    const adminActions = isAdmin()
      ? `<div class="service-vehicle-detail-actions mb-3">
          <button type="button" class="btn btn-outline-secondary btn-sm" data-assign-staff>Assign staff</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-schedule-maintenance>Schedule maintenance</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-edit-vehicle>Edit vehicle</button>
          ${vehicle.status !== 'Out of service' ? '<button type="button" class="btn btn-outline-danger btn-sm" data-set-out-of-service>Set out of service</button>' : ''}
        </div>`
      : '';
    detailHeading.innerHTML = `<div class="reservation-drawer-identity">
      <p class="eyebrow">COMMUNITY VEHICLE</p>
      <h2 id="service-vehicle-detail-title">${escapeHTML(vehicle.name)} · ${escapeHTML(vehicle.plateNumber)}</h2>
      <p>${escapeHTML(vehicle.type)} · Assigned to ${escapeHTML(assignment)}</p>
      <div class="mt-2">${vehicleStatusBadge(vehicle.status)}</div>
    </div>`;
    const maintenanceExpenseHeader = isAdmin() ? '<th>Expense</th>' : '';
    const documents = isAdmin()
      ? `<div class="service-vehicle-detail-wide"><dt>Documents</dt><dd><ul class="service-vehicle-documents">${vehicle.documents.length ? vehicle.documents.map((filename) => `<li><i class="bi bi-file-earmark-text" aria-hidden="true"></i>${escapeHTML(filename)}</li>`).join('') : '<li>No documents on file.</li>'}</ul></dd></div>`
      : '';
    const maintenanceHeader = `<tr><th>Task</th><th>Due date</th><th>Last done</th>${maintenanceExpenseHeader}<th>Status</th><th class="text-end">Action</th></tr>`;
    detailBody.innerHTML = `${adminActions}
      ${vehicle.status === 'Under maintenance' ? `<p class="service-vehicle-warning"><strong>Under maintenance:</strong> ${escapeHTML(vehicle.statusReason || 'Reason not recorded.')} Expected return: ${escapeHTML(formatDate(vehicle.expectedReturnDate, true))}.</p>` : ''}
      ${vehicle.status === 'Out of service' ? `<p class="service-vehicle-warning"><strong>Out of service:</strong> ${escapeHTML(vehicle.statusReason || 'Reason not recorded.')}</p>` : ''}
      <section class="service-vehicle-detail-section"><h3><i class="bi bi-truck" aria-hidden="true"></i>Vehicle information</h3>
        <dl class="service-vehicle-detail-meta">
          <div><dt>Plate number</dt><dd>${escapeHTML(vehicle.plateNumber)}</dd></div><div><dt>Type</dt><dd>${escapeHTML(vehicle.type)}</dd></div>
          <div><dt>Make and model</dt><dd>${escapeHTML(vehicle.makeModel || 'Not recorded')}</dd></div><div><dt>Year</dt><dd>${escapeHTML(vehicle.year || 'Not recorded')}</dd></div>
          <div><dt>Acquired date</dt><dd>${escapeHTML(formatDate(vehicle.acquiredDate, true))}</dd></div><div><dt>Registration valid until</dt><dd>${escapeHTML(formatDate(vehicle.registrationValidUntil, true))}</dd></div>
          <div><dt>Insurance valid until</dt><dd>${escapeHTML(formatDate(vehicle.insuranceValidUntil, true))}</dd></div>${documents}
        </dl>
        <h4 class="service-vehicle-history-heading">Vehicle history</h4><ul class="service-vehicle-history">${historyMarkup(vehicle.history)}</ul>
      </section>
      <section class="service-vehicle-detail-section"><h3><i class="bi bi-person-check" aria-hidden="true"></i>Staff assignment</h3>
        <dl class="service-vehicle-detail-meta">
          <div><dt>Currently assigned</dt><dd>${escapeHTML(assignment)}</dd></div><div><dt>Start date</dt><dd>${escapeHTML(formatDate(vehicle.assignmentStartDate, true))}</dd></div>
          <div class="service-vehicle-detail-wide"><dt>Assignment note</dt><dd>${escapeHTML(vehicle.assignmentNote || 'None')}</dd></div>
        </dl>
        <ul class="service-vehicle-history">${historyMarkup(vehicle.assignmentHistory)}</ul>
      </section>
      <section class="service-vehicle-detail-section"><h3><i class="bi bi-wrench-adjustable" aria-hidden="true"></i>Maintenance schedule</h3>
        <div class="service-vehicle-maintenance-wrap"><table class="table table-sm align-middle mb-0 service-vehicle-maintenance-table"><thead>${maintenanceHeader}</thead><tbody>${renderMaintenanceRows(vehicle)}</tbody></table></div>
        <p class="service-vehicle-detail-note">Schedules are reminders and staff-entered records. Work and equipment remain outside this system.</p>
      </section>`;
    detailDrawer.show();
  }

  function showFormError(element, message) {
    element.textContent = message;
    element.hidden = false;
  }

  function showVehicleForm(vehicle = null) {
    vehicleForm.reset();
    vehicleForm.elements.vehicleId.value = vehicle?.vehicleId || '';
    vehicleForm.elements.name.value = vehicle?.name || '';
    vehicleForm.elements.plateNumber.value = vehicle?.plateNumber || '';
    vehicleForm.elements.type.value = vehicle?.type || '';
    vehicleForm.elements.makeModel.value = vehicle?.makeModel || '';
    vehicleForm.elements.year.value = vehicle?.year || '';
    vehicleForm.elements.acquiredDate.value = vehicle?.acquiredDate || '';
    vehicleForm.elements.registrationValidUntil.value = vehicle?.registrationValidUntil || '';
    vehicleForm.elements.insuranceValidUntil.value = vehicle?.insuranceValidUntil || '';
    vehicleForm.elements.assignedStaff.value = vehicle?.assignedStaff || '';
    vehicleForm.elements.status.value = vehicle?.status || 'In service';
    vehicleForm.elements.statusReason.value = vehicle?.statusReason || '';
    vehicleForm.elements.expectedReturnDate.value = vehicle?.expectedReturnDate || '';
    modalMount.querySelector('[data-vehicle-form-error]').hidden = true;
    modalMount.querySelector('#service-vehicle-edit-title').textContent = vehicle ? `Edit ${vehicle.name}` : 'Add vehicle';
    modalMount.querySelector('[data-vehicle-save]').textContent = vehicle ? 'Save changes' : 'Save vehicle';
    updateStatusFields();
    vehicleModal.instance.show();
  }

  function updateStatusFields() {
    const status = vehicleForm.elements.status.value;
    const reasonWrap = modalMount.querySelector('[data-vehicle-reason-wrap]');
    const returnWrap = modalMount.querySelector('[data-vehicle-return-wrap]');
    const requiresReason = status === 'Under maintenance' || status === 'Out of service';
    reasonWrap.hidden = !requiresReason;
    returnWrap.hidden = status !== 'Under maintenance';
    vehicleForm.elements.statusReason.required = requiresReason;
    vehicleForm.elements.expectedReturnDate.required = status === 'Under maintenance';
    modalMount.querySelector('#community-vehicle-status-reason').previousElementSibling.textContent = status === 'Out of service' ? 'Reason for setting out of service (required)' : 'Status reason (required)';
  }

  function saveVehicle(event) {
    event.preventDefault();
    if (!isAdmin() || !vehicleForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(vehicleForm).entries());
    const existing = data.vehicleId ? getVehicle(data.vehicleId) : null;
    const normalizedPlate = normalizePlate(data.plateNumber);
    const duplicate = vehicles.find((vehicle) => vehicle.vehicleId !== data.vehicleId && normalizePlate(vehicle.plateNumber) === normalizedPlate);
    if (duplicate) {
      showFormError(modalMount.querySelector('[data-vehicle-form-error]'), `This plate number is already recorded for ${duplicate.name}.`);
      return;
    }
    const acquiredDate = data.acquiredDate;
    if (acquiredDate && data.registrationValidUntil && data.registrationValidUntil < acquiredDate) {
      showFormError(modalMount.querySelector('[data-vehicle-form-error]'), 'Registration validity cannot be before the acquired date.');
      return;
    }
    if (acquiredDate && data.insuranceValidUntil && data.insuranceValidUntil < acquiredDate) {
      showFormError(modalMount.querySelector('[data-vehicle-form-error]'), 'Insurance validity cannot be before the acquired date.');
      return;
    }
    const status = data.status;
    const statusReason = String(data.statusReason || '').trim();
    const expectedReturnDate = data.expectedReturnDate;
    if (status === 'Under maintenance' && !expectedReturnDate) {
      showFormError(modalMount.querySelector('[data-vehicle-form-error]'), 'Enter an expected return date while the vehicle is under maintenance.');
      return;
    }
    const fields = {
      name: data.name.trim(),
      plateNumber: normalizedPlate,
      type: data.type,
      makeModel: data.makeModel.trim(),
      year: data.year ? Number(data.year) : '',
      acquiredDate,
      registrationValidUntil: data.registrationValidUntil,
      insuranceValidUntil: data.insuranceValidUntil,
      status,
      statusReason: status === 'In service' ? '' : statusReason,
      expectedReturnDate: status === 'Under maintenance' ? expectedReturnDate : '',
    };
    if (existing) {
      const previousStatus = existing.status;
      const previousAssignee = existing.assignedStaff;
      Object.assign(existing, fields);
      if (previousAssignee !== data.assignedStaff) {
        if (previousAssignee) existing.assignmentHistory.push({ staff: previousAssignee, startDate: existing.assignmentStartDate, endDate: referenceDate, note: existing.assignmentNote || 'Assignment closed during vehicle record update.' });
        existing.assignedStaff = data.assignedStaff;
        existing.assignmentStartDate = data.assignedStaff ? referenceDate : '';
        existing.assignmentNote = data.assignedStaff ? 'Assignment updated with vehicle record.' : '';
      }
      if (previousStatus !== status) existing.history.push({ action: `Status changed to ${status}`, by: 'Maria Lopez', at: formatDate(referenceDate, true), ...(statusReason ? { reason: statusReason } : {}) });
      else existing.history.push({ action: 'Vehicle details updated', by: 'Maria Lopez', at: formatDate(referenceDate, true) });
    } else {
      const vehicle = {
        vehicleId: `SV-${String(vehicleIdCounter++).padStart(4, '0')}`,
        ...fields,
        assignedStaff: data.assignedStaff,
        assignmentStartDate: data.assignedStaff ? referenceDate : '',
        assignmentNote: '',
        documents: [],
        assignmentHistory: [],
        maintenance: [],
        history: [{ action: 'Vehicle registered', by: 'Maria Lopez', at: formatDate(referenceDate, true) }],
      };
      vehicles.push(vehicle);
    }
    vehicleModal.instance.hide();
    renderRows();
    if (selectedVehicleId) openVehicleDetail(selectedVehicleId);
    createToast(existing ? 'Vehicle record updated in this preview.' : 'Vehicle added in this preview.');
  }

  function showAssignmentForm(vehicle) {
    assignmentForm.reset();
    assignmentForm.elements.vehicleId.value = vehicle.vehicleId;
    assignmentForm.elements.startDate.value = referenceDate;
    modalMount.querySelector('[data-assignment-error]').hidden = true;
    modalMount.querySelector('#service-vehicle-assignment-title').textContent = `Assign staff · ${vehicle.name}`;
    assignmentModal.instance.show();
  }

  function saveAssignment(event) {
    event.preventDefault();
    if (!isAdmin() || !assignmentForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(assignmentForm).entries());
    const vehicle = getVehicle(data.vehicleId);
    const staff = data.staff.trim();
    if (!staffOptions.includes(staff)) {
      showFormError(modalMount.querySelector('[data-assignment-error]'), 'Choose a staff member from the list.');
      return;
    }
    if (vehicle.assignedStaff) {
      vehicle.assignmentHistory.push({
        staff: vehicle.assignedStaff,
        startDate: vehicle.assignmentStartDate,
        endDate: data.startDate,
        note: vehicle.assignmentNote || 'Previous vehicle assignment.',
      });
    }
    vehicle.assignedStaff = staff;
    vehicle.assignmentStartDate = data.startDate;
    vehicle.assignmentNote = data.note.trim();
    vehicle.history.push({ action: `Assigned to ${staff}`, by: 'Maria Lopez', at: formatDate(data.startDate, true) });
    assignmentModal.instance.hide();
    renderRows();
    openVehicleDetail(vehicle.vehicleId);
    createToast('Staff assignment recorded in this preview.');
  }

  function showMaintenanceForm(vehicle) {
    maintenanceForm.reset();
    maintenanceForm.elements.vehicleId.value = vehicle.vehicleId;
    modalMount.querySelector('[data-maintenance-error]').hidden = true;
    modalMount.querySelector('[data-maintenance-other-wrap]').hidden = true;
    maintenanceForm.elements.otherTask.required = false;
    modalMount.querySelector('#service-vehicle-maintenance-title').textContent = `Schedule maintenance · ${vehicle.name}`;
    maintenanceModal.instance.show();
  }

  function saveMaintenance(event) {
    event.preventDefault();
    if (!isAdmin() || !maintenanceForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(maintenanceForm).entries());
    const task = data.task === 'Other' ? data.otherTask.trim() : data.task;
    if (!task) {
      showFormError(modalMount.querySelector('[data-maintenance-error]'), 'Enter a task name.');
      return;
    }
    const vehicle = getVehicle(data.vehicleId);
    vehicle.maintenance.push({
      maintenanceId: `MT-${maintenanceIdCounter++}`,
      task,
      dueDate: data.dueDate,
      lastDone: '',
      expenseRef: '',
      note: data.note.trim(),
      status: 'Scheduled',
    });
    vehicle.history.push({ action: `Maintenance scheduled: ${task}`, by: 'Maria Lopez', at: formatDate(referenceDate, true) });
    maintenanceModal.instance.hide();
    renderRows();
    openVehicleDetail(vehicle.vehicleId);
    createToast('Maintenance reminder added in this preview.');
  }

  function showDoneForm(vehicle, maintenance) {
    doneForm.reset();
    doneForm.elements.vehicleId.value = vehicle.vehicleId;
    doneForm.elements.maintenanceId.value = maintenance.maintenanceId;
    doneForm.elements.completedDate.value = referenceDate;
    modalMount.querySelector('[data-done-error]').hidden = true;
    modalMount.querySelector('[data-done-admin-fields]').hidden = !isAdmin();
    doneModal.instance.show();
  }

  function saveDone(event) {
    event.preventDefault();
    if (!doneForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(doneForm).entries());
    const vehicle = getVehicle(data.vehicleId);
    const maintenance = vehicle.maintenance.find((item) => item.maintenanceId === data.maintenanceId);
    if (!maintenance) throw new Error(`Maintenance item ${data.maintenanceId} was not found.`);
    if (!isAdmin() && vehicle.assignedStaff !== currentStaff) return;
    if (!isAdmin() && (data.expenseRef || data.repeatMonths)) {
      showFormError(modalMount.querySelector('[data-done-error]'), 'Staff previews cannot add expense references or schedule intervals.');
      return;
    }
    maintenance.status = 'Done';
    maintenance.lastDone = data.completedDate;
    maintenance.completedNote = data.workNote.trim();
    if (isAdmin()) maintenance.expenseRef = data.expenseRef.trim();
    const repeatMonths = isAdmin() ? Number(data.repeatMonths) : 0;
    if (repeatMonths > 0) {
      vehicle.maintenance.push({
        maintenanceId: `MT-${maintenanceIdCounter++}`,
        task: maintenance.task,
        dueDate: addMonths(data.completedDate, repeatMonths),
        lastDone: data.completedDate,
        expenseRef: '',
        note: `Suggested repeat every ${repeatMonths} months.`,
        status: 'Scheduled',
        repeatMonths,
      });
    }
    vehicle.history.push({ action: `Maintenance completed: ${maintenance.task}`, by: isAdmin() ? 'Maria Lopez' : currentStaff, at: formatDate(data.completedDate, true) });
    if (vehicle.status === 'Under maintenance' && maintenance.task === 'Repair') {
      vehicle.status = 'In service';
      vehicle.statusReason = '';
      vehicle.expectedReturnDate = '';
      vehicle.history.push({ action: 'Returned to service', by: isAdmin() ? 'Maria Lopez' : currentStaff, at: formatDate(data.completedDate, true) });
    }
    doneModal.instance.hide();
    renderRows();
    openVehicleDetail(vehicle.vehicleId);
    createToast('Maintenance completion recorded in this preview.');
  }

  function showOutOfServiceForm(vehicle) {
    outForm.reset();
    outForm.elements.vehicleId.value = vehicle.vehicleId;
    modalMount.querySelector('[data-out-error]').hidden = true;
    modalMount.querySelector('#service-vehicle-out-title').textContent = `Set ${vehicle.name} out of service`;
    outModal.instance.show();
  }

  function saveOutOfService(event) {
    event.preventDefault();
    if (!isAdmin() || !outForm.reportValidity()) return;
    const vehicle = getVehicle(outForm.elements.vehicleId.value);
    const reason = outForm.elements.reason.value.trim();
    if (!reason) {
      showFormError(modalMount.querySelector('[data-out-error]'), 'Enter a reason before changing the vehicle status.');
      return;
    }
    vehicle.status = 'Out of service';
    vehicle.statusReason = reason;
    vehicle.expectedReturnDate = '';
    vehicle.history.push({ action: 'Set out of service', by: 'Maria Lopez', at: formatDate(referenceDate, true), reason });
    outModal.instance.hide();
    renderRows();
    openVehicleDetail(vehicle.vehicleId);
    createToast('Vehicle set out of service. The history record was retained.');
  }

  mount.querySelector('[data-vehicle-role]').addEventListener('change', (event) => {
    const [role, staff] = event.target.value.split(':');
    currentRole = role;
    currentStaff = staff || '';
    mount.querySelector('[data-add-vehicle]').hidden = !isAdmin();
    mount.querySelector('[data-vehicle-export]').hidden = !isAdmin();
    state.page = 0;
    renderRows();
    if (selectedVehicleId) {
      const selected = vehicles.find((vehicle) => vehicle.vehicleId === selectedVehicleId);
      if (isAdmin() || selected?.assignedStaff === currentStaff) openVehicleDetail(selectedVehicleId);
      else detailDrawer.hide();
    }
  });
  mount.querySelector('[data-add-vehicle]').addEventListener('click', () => showVehicleForm());
  mount.querySelector('[data-vehicle-search]').addEventListener('input', (event) => { state.search = event.target.value; state.page = 0; renderRows(); });
  mount.querySelector('[data-vehicle-type-filter]').addEventListener('change', (event) => { state.type = event.target.value; state.page = 0; renderRows(); });
  mount.querySelector('[data-vehicle-status-filter]').addEventListener('change', (event) => { state.status = event.target.value; state.page = 0; renderRows(); });
  mount.querySelector('[data-vehicle-clear]').addEventListener('click', () => {
    state.search = ''; state.type = 'All'; state.status = 'All'; state.page = 0;
    mount.querySelector('[data-vehicle-search]').value = '';
    mount.querySelector('[data-vehicle-type-filter]').value = 'All';
    mount.querySelector('[data-vehicle-status-filter]').value = 'All';
    renderRows();
  });
  mount.querySelectorAll('[data-vehicle-sort]').forEach((button) => button.addEventListener('click', () => {
    state.direction = state.sort === button.dataset.vehicleSort ? state.direction * -1 : 1;
    state.sort = button.dataset.vehicleSort;
    state.page = 0;
    renderRows();
  }));
  mount.querySelector('[data-vehicle-prev]').addEventListener('click', () => { state.page = Math.max(0, state.page - 1); renderRows(); });
  mount.querySelector('[data-vehicle-next]').addEventListener('click', () => { state.page += 1; renderRows(); });
  vehicleRows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view-vehicle]');
    if (button) openVehicleDetail(button.dataset.viewVehicle);
  });
  detailBody.addEventListener('click', (event) => {
    const vehicle = vehicles.find((item) => item.vehicleId === selectedVehicleId);
    if (!vehicle) return;
    if (event.target.closest('[data-assign-staff]') && isAdmin()) showAssignmentForm(vehicle);
    if (event.target.closest('[data-schedule-maintenance]') && isAdmin()) showMaintenanceForm(vehicle);
    if (event.target.closest('[data-edit-vehicle]') && isAdmin()) showVehicleForm(vehicle);
    if (event.target.closest('[data-set-out-of-service]') && isAdmin()) showOutOfServiceForm(vehicle);
    const doneButton = event.target.closest('[data-mark-maintenance]');
    if (doneButton) {
      const maintenance = vehicle.maintenance.find((item) => item.maintenanceId === doneButton.dataset.markMaintenance);
      if (maintenance && maintenance.status !== 'Done') showDoneForm(vehicle, maintenance);
    }
  });
  detailDrawerElement.addEventListener('hidden.bs.offcanvas', () => { selectedVehicleId = ''; });

  vehicleForm.addEventListener('submit', saveVehicle);
  assignmentForm.addEventListener('submit', saveAssignment);
  maintenanceForm.addEventListener('submit', saveMaintenance);
  doneForm.addEventListener('submit', saveDone);
  outForm.addEventListener('submit', saveOutOfService);
  vehicleForm.elements.status.addEventListener('change', updateStatusFields);
  maintenanceForm.elements.task.addEventListener('change', (event) => {
    const showOther = event.target.value === 'Other';
    modalMount.querySelector('[data-maintenance-other-wrap]').hidden = !showOther;
    maintenanceForm.elements.otherTask.required = showOther;
    modalMount.querySelector('[data-maintenance-error]').hidden = true;
  });
  vehicleForm.querySelectorAll('input, select, textarea').forEach((field) => field.addEventListener('input', () => {
    modalMount.querySelector('[data-vehicle-form-error]').hidden = true;
  }));

  mount.querySelector('[data-vehicle-export]').addEventListener('click', () => {
    const records = visibleVehicles();
    const columns = ['vehicleId', 'name', 'plateNumber', 'type', 'makeModel', 'year', 'assignedStaff', 'status', 'nextMaintenanceTask', 'nextMaintenanceDate'];
    const csvValue = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [
      columns.join(','),
      ...records.map((vehicle) => {
        const maintenance = nextMaintenance(vehicle);
        const record = { ...vehicle, nextMaintenanceTask: maintenance?.task || '', nextMaintenanceDate: maintenance?.dueDate || '' };
        return columns.map((column) => csvValue(record[column])).join(',');
      }),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'community-vehicles.csv';
    link.click();
    URL.revokeObjectURL(url);
  });

  mount.querySelector('[data-add-vehicle]').hidden = !isAdmin();
  mount.querySelector('[data-vehicle-export]').hidden = !isAdmin();
  renderRows();
}

import { getSelectedCommunityId } from '../shared/community-state.js';

const pageSize = 5;
const areas = ['Blocks 01 to 04', 'Blocks 05 to 08', 'Blocks 09 to 12', 'Clubhouse and common areas'];
const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const wasteTypes = ['Biodegradable', 'Non-biodegradable', 'Recyclables', 'Hazardous', 'Mixed'];
const currentOfficer = 'Maria Lopez';

const contractors = [
  {
    id: 'contractor-greenhaul', name: 'GreenHaul', contactPerson: 'Elena Santos', contactNumber: '(02) 8555-0182',
    areas: ['Blocks 01 to 04', 'Clubhouse and common areas'], contractStart: '2026-01-01', contractEnd: '2026-12-31',
    status: 'Active', collectors: [{ name: 'Joel Ramos', role: 'Collector' }, { name: 'Ben Cruz', role: 'Driver' }],
  },
  {
    id: 'contractor-cleanroute', name: 'CleanRoute', contactPerson: 'Paolo Garcia', contactNumber: '(02) 8555-0294',
    areas: ['Blocks 05 to 08', 'Blocks 09 to 12'], contractStart: '2026-02-01', contractEnd: '2027-01-31',
    status: 'Active', collectors: [{ name: 'Mark Dizon', role: 'Collector' }, { name: 'Lito Reyes', role: 'Driver' }],
  },
  {
    id: 'contractor-townclean', name: 'TownClean Services', contactPerson: 'Mila Ramos', contactNumber: '(02) 8555-0110',
    areas: ['Blocks 09 to 12'], contractStart: '2025-01-01', contractEnd: '2025-12-31',
    status: 'Ended', endReason: 'Contract period completed.', collectors: [{ name: 'Rene Flores', role: 'Collector' }],
  },
];

const schedules = [
  { id: 'schedule-001', area: areas[0], days: ['Mon', 'Thu'], timeStart: '06:00', timeEnd: '09:00', wasteType: 'Biodegradable', contractorId: 'contractor-greenhaul', status: 'Active' },
  { id: 'schedule-002', area: areas[0], days: ['Wed'], timeStart: '06:00', timeEnd: '09:00', wasteType: 'Non-biodegradable', contractorId: 'contractor-greenhaul', status: 'Active' },
  { id: 'schedule-003', area: areas[1], days: ['Tue', 'Fri'], timeStart: '06:00', timeEnd: '09:00', wasteType: 'Biodegradable', contractorId: 'contractor-cleanroute', status: 'Holiday change' },
  { id: 'schedule-004', area: areas[1], days: ['Thu'], timeStart: '06:00', timeEnd: '09:00', wasteType: 'Non-biodegradable', contractorId: 'contractor-cleanroute', status: 'Active' },
  { id: 'schedule-005', area: areas[2], days: ['Sat'], timeStart: '07:00', timeEnd: '10:00', wasteType: 'Recyclables', contractorId: 'contractor-cleanroute', status: 'Paused' },
  { id: 'schedule-006', area: areas[3], days: ['Mon'], timeStart: '05:30', timeEnd: '07:00', wasteType: 'Mixed', contractorId: 'contractor-greenhaul', status: 'Active' },
];

const vehicles = [
  { id: 'vehicle-001', plateNumber: 'NCR-4821', vehicleType: 'Compactor truck', contractorId: 'contractor-greenhaul', area: areas[0], status: 'Authorized' },
  { id: 'vehicle-002', plateNumber: 'NCR-5187', vehicleType: 'Collection van', contractorId: 'contractor-greenhaul', area: areas[3], status: 'Authorized' },
  { id: 'vehicle-003', plateNumber: 'NCR-9072', vehicleType: 'Dump truck', contractorId: 'contractor-cleanroute', area: areas[1], status: 'Authorized' },
  { id: 'vehicle-004', plateNumber: 'NCR-3264', vehicleType: 'Recycling truck', contractorId: 'contractor-cleanroute', area: areas[2], status: 'Inactive' },
];

const changes = [
  { id: 'change-001', date: '2026-12-24', area: areas[0], change: 'Moved from Thu to Wed', reason: 'Holiday collection adjustment', announcement: 'Holiday collection notice', recordedBy: currentOfficer },
  { id: 'change-002', date: '2026-11-18', area: areas[1], change: 'Moved from Tue to Wed', reason: 'Temporary heavy rain advisory', announcement: 'Not announced', recordedBy: 'Daniel Reyes' },
  { id: 'change-003', date: '2026-10-09', area: areas[2], change: 'Collection paused for one week', reason: 'Vehicle maintenance reported by contractor', announcement: 'Not announced', recordedBy: currentOfficer },
  { id: 'change-004', date: '2026-09-02', area: areas[3], change: 'Time changed to 5:30 AM', reason: 'Common area access coordination', announcement: 'Common area schedule update', recordedBy: 'Daniel Reyes' },
];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function formatTime(value) {
  if (!value) return '—';
  const [hours, minutes] = value.split(':').map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return value;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

function statusClass(status) {
  return `garbage-status--${status.toLocaleLowerCase().replace(/\s+/g, '-')}`;
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElements = [...mount.querySelectorAll('.garbage-modal')];
  modalMount.querySelectorAll('.garbage-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const detailElement = mount.querySelector('#garbage-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const modalIds = ['schedule', 'pause', 'announce', 'contractor', 'end-contractor', 'vehicle', 'change'];
  const modals = Object.fromEntries(modalIds.map((id) => {
    const element = modalMount.querySelector(`#garbage-${id}-modal`);
    return [id, { element, instance: bootstrap.Modal.getOrCreateInstance(element), form: element.querySelector('form') }];
  }));
  const summaryElements = Object.fromEntries([...mount.querySelectorAll('[data-garbage-summary]')].map((element) => [element.dataset.garbageSummary, element]));
  const scheduleRows = mount.querySelector('[data-garbage-schedule-rows]');
  const scheduleCount = mount.querySelector('[data-garbage-schedule-count]');
  const schedulePageLabel = mount.querySelector('[data-garbage-page]');
  const schedulePrevious = mount.querySelector('[data-garbage-prev]');
  const scheduleNext = mount.querySelector('[data-garbage-next]');
  const searchInput = mount.querySelector('[data-garbage-search]');
  const wasteFilter = mount.querySelector('[data-garbage-waste-filter]');
  const statusFilter = mount.querySelector('[data-garbage-status-filter]');
  const listView = mount.querySelector('[data-garbage-list-view]');
  const weekView = mount.querySelector('[data-garbage-week-view]');
  const scheduleForm = modals.schedule.form;
  const pauseForm = modals.pause.form;
  const announceForm = modals.announce.form;
  const contractorForm = modals.contractor.form;
  const endContractorForm = modals['end-contractor'].form;
  const vehicleForm = modals.vehicle.form;
  const changeForm = modals.change.form;

  let communityId = getSelectedCommunityId();
  let search = '';
  let selectedWaste = 'All';
  let selectedStatus = 'All';
  let page = 0;
  let sortKey = '';
  let sortDirection = 1;
  let selectedScheduleId = '';
  let areaSummary = 6;
  let collectionOffset = 0;
  let nextScheduleNumber = 7;
  let nextChangeNumber = 5;

  function getContractor(id) {
    return contractors.find((contractor) => contractor.id === id);
  }

  function updateSummary() {
    summaryElements.areas.textContent = String(areaSummary);
    summaryElements.collections.textContent = String(14 + collectionOffset);
    summaryElements.contractors.textContent = String(contractors.filter((contractor) => contractor.status === 'Active').length);
  }

  function scheduleMatches(schedule) {
    const contractor = getContractor(schedule.contractorId);
    const searchText = `${schedule.area} ${schedule.days.join(' ')} ${schedule.wasteType} ${contractor?.name || ''}`.toLocaleLowerCase();
    return searchText.includes(search.toLocaleLowerCase())
      && (selectedWaste === 'All' || schedule.wasteType === selectedWaste)
      && (selectedStatus === 'All' || schedule.status === selectedStatus);
  }

  function getFilteredSchedules() {
    let filtered = schedules.filter(scheduleMatches);
    if (sortKey) {
      filtered = filtered.slice().sort((left, right) => {
        const leftValue = sortKey === 'contractorName' ? getContractor(left.contractorId)?.name : left[sortKey];
        const rightValue = sortKey === 'contractorName' ? getContractor(right.contractorId)?.name : right[sortKey];
        const leftSort = Array.isArray(leftValue) ? dayOrder.indexOf(leftValue[0]) : leftValue;
        const rightSort = Array.isArray(rightValue) ? dayOrder.indexOf(rightValue[0]) : rightValue;
        return String(leftSort || '').localeCompare(String(rightSort || ''), undefined, { numeric: true }) * sortDirection;
      });
    }
    return filtered;
  }

  function renderSchedules() {
    const filtered = getFilteredSchedules();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    scheduleRows.innerHTML = visible.length
      ? visible.map((schedule) => {
        const contractor = getContractor(schedule.contractorId);
        return `<tr>
          <td><span class="garbage-schedule-area"><strong>${escapeHTML(schedule.area)}</strong><small>${escapeHTML(schedule.id.slice(-3).toUpperCase())}</small></span></td>
          <td>${escapeHTML(schedule.days.join(', '))}</td>
          <td>${escapeHTML(formatTime(schedule.timeStart))} to ${escapeHTML(formatTime(schedule.timeEnd))}</td>
          <td>${escapeHTML(schedule.wasteType)}</td>
          <td>${escapeHTML(contractor?.name || 'Not assigned')}</td>
          <td><span class="garbage-status ${statusClass(schedule.status)}">${escapeHTML(schedule.status)}</span></td>
          <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-schedule="${escapeHTML(schedule.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`;
      }).join('')
      : '<tr><td class="empty-table-state" colspan="7"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching schedules</strong><span>Adjust your search or filters and try again.</span></td></tr>';
    scheduleCount.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    schedulePageLabel.textContent = `${page + 1} / ${pageCount}`;
    schedulePrevious.disabled = page === 0;
    scheduleNext.disabled = page >= pageCount - 1;
    schedulePrevious.closest('.page-item').classList.toggle('disabled', schedulePrevious.disabled);
    scheduleNext.closest('.page-item').classList.toggle('disabled', scheduleNext.disabled);
    renderWeekView(filtered);
  }

  function renderWeekView(filtered = schedules.filter(scheduleMatches)) {
    weekView.innerHTML = `<div class="table-responsive"><div class="garbage-week-grid">${dayOrder.map((day) => {
      const entries = filtered.filter((schedule) => schedule.status !== 'Paused' && schedule.days.includes(day));
      return `<section class="garbage-week-day"><h3>${day}</h3>${entries.length
        ? entries.map((schedule) => `<article class="garbage-week-item"><strong>${escapeHTML(schedule.area)}</strong><span>${escapeHTML(schedule.wasteType)}</span><span>${escapeHTML(formatTime(schedule.timeStart))}–${escapeHTML(formatTime(schedule.timeEnd))}</span></article>`).join('')
        : '<span class="garbage-week-empty">No scheduled collection</span>'}</section>`;
    }).join('')}</div></div>`;
  }

  function renderContractors() {
    const rows = mount.querySelector('[data-contractor-rows]');
    rows.innerHTML = contractors.map((contractor) => `<tr>
      <td><span class="garbage-contractor-cell"><strong>${escapeHTML(contractor.name)}</strong><small>${contractor.collectors.length} listed personnel</small></span></td>
      <td>${escapeHTML(contractor.contactPerson)}</td>
      <td>${escapeHTML(contractor.contactNumber)}</td>
      <td>${escapeHTML(contractor.areas.join(', '))}</td>
      <td>${escapeHTML(formatDate(contractor.contractStart))} – ${escapeHTML(formatDate(contractor.contractEnd))}</td>
      <td><span class="garbage-status ${statusClass(contractor.status)}">${escapeHTML(contractor.status)}</span></td>
      <td class="text-end"><div class="d-inline-flex gap-1">
        <button type="button" class="btn btn-sm btn-light border" data-view-contractor="${escapeHTML(contractor.id)}">View</button>
        ${contractor.status === 'Active' ? `<button type="button" class="btn btn-sm btn-outline-secondary" data-end-contractor="${escapeHTML(contractor.id)}">End</button>` : ''}
      </div></td>
    </tr>`).join('');
  }

  function renderVehicles() {
    const rows = mount.querySelector('[data-vehicle-rows]');
    rows.innerHTML = vehicles.map((vehicle) => `<tr>
      <td><strong>${escapeHTML(vehicle.plateNumber)}</strong></td>
      <td>${escapeHTML(vehicle.vehicleType)}</td>
      <td>${escapeHTML(getContractor(vehicle.contractorId)?.name || 'Not assigned')}</td>
      <td>${escapeHTML(vehicle.area)}</td>
      <td><span class="garbage-status ${statusClass(vehicle.status)}">${escapeHTML(vehicle.status)}</span></td>
      <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-vehicle="${escapeHTML(vehicle.id)}">View</button></td>
    </tr>`).join('');
  }

  function renderChanges() {
    const rows = mount.querySelector('[data-change-rows]');
    rows.innerHTML = changes.slice().sort((left, right) => right.date.localeCompare(left.date)).map((change) => `<tr>
      <td>${escapeHTML(formatDate(change.date))}</td>
      <td>${escapeHTML(change.area)}</td>
      <td>${escapeHTML(change.change)}</td>
      <td>${escapeHTML(change.reason)}</td>
      <td>${change.announcement === 'Not announced'
        ? '<span class="text-secondary">Not announced</span>'
        : `<a class="garbage-announcement-link" href="#announcements/notices">${escapeHTML(change.announcement)}</a>`}</td>
      <td>${escapeHTML(change.recordedBy)}</td>
    </tr>`).join('');
  }

  function refreshViews() {
    renderSchedules();
    renderContractors();
    renderVehicles();
    renderChanges();
    updateSummary();
  }

  function openScheduleDetail(id) {
    const schedule = schedules.find((item) => item.id === id);
    if (!schedule) return;
    selectedScheduleId = id;
    const contractor = getContractor(schedule.contractorId);
    const matchingVehicles = vehicles.filter((vehicle) => vehicle.contractorId === schedule.contractorId);
    const relatedChanges = changes.filter((change) => change.area === schedule.area);
    mount.querySelector('[data-garbage-detail-heading]').innerHTML = `
      <span class="garbage-detail-kicker">Collection schedule · ${escapeHTML(schedule.status)}</span>
      <h2 id="garbage-detail-title">${escapeHTML(schedule.area)} · ${escapeHTML(schedule.wasteType)}</h2>
      <p>${escapeHTML(schedule.days.join(', '))} · ${escapeHTML(formatTime(schedule.timeStart))} to ${escapeHTML(formatTime(schedule.timeEnd))} · ${escapeHTML(contractor?.name || 'No contractor')}</p>`;
    mount.querySelector('[data-garbage-detail-body]').innerHTML = `
      <div class="garbage-detail-actions">
        <button type="button" class="btn btn-outline-primary btn-sm" data-schedule-action="edit"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit schedule</button>
        <button type="button" class="btn btn-outline-secondary btn-sm" data-schedule-action="announce"><i class="bi bi-megaphone me-1" aria-hidden="true"></i>Announce change</button>
        ${schedule.status !== 'Paused' ? '<button type="button" class="btn btn-outline-warning btn-sm" data-schedule-action="pause"><i class="bi bi-pause-circle me-1" aria-hidden="true"></i>Pause schedule</button>' : '<button type="button" class="btn btn-outline-success btn-sm" data-schedule-action="activate"><i class="bi bi-play-circle me-1" aria-hidden="true"></i>Reactivate</button>'}
      </div>
      <section class="garbage-detail-section"><h3><i class="bi bi-building" aria-hidden="true"></i> Contractor and personnel</h3>
        <dl class="garbage-detail-meta">
          <div><dt>Contractor</dt><dd>${escapeHTML(contractor?.name || 'Not assigned')}</dd></div>
          <div><dt>Contact person</dt><dd>${escapeHTML(contractor?.contactPerson || '—')}</dd></div>
          <div><dt>Contact number</dt><dd>${escapeHTML(contractor?.contactNumber || '—')}</dd></div>
          <div><dt>Contract period</dt><dd>${contractor ? `${escapeHTML(formatDate(contractor.contractStart))} – ${escapeHTML(formatDate(contractor.contractEnd))}` : '—'}</dd></div>
        </dl>
        <h4 class="mt-3 mb-2 small fw-semibold">Collectors (record only)</h4>
        ${contractor?.collectors.length
          ? `<ul class="garbage-collector-list">${contractor.collectors.map((collector) => `<li><span>${escapeHTML(collector.name)}</span><small>${escapeHTML(collector.role)}</small></li>`).join('')}</ul>`
          : '<p class="small text-secondary mb-0">No personnel are listed.</p>'}
      </section>
      <section class="garbage-detail-section"><h3><i class="bi bi-truck" aria-hidden="true"></i> Service vehicles</h3>
        ${matchingVehicles.length ? `<dl class="garbage-detail-meta">${matchingVehicles.map((vehicle) => `<div><dt>${escapeHTML(vehicle.plateNumber)}</dt><dd>${escapeHTML(vehicle.vehicleType)} · ${escapeHTML(vehicle.status)}</dd></div>`).join('')}</dl>` : '<p class="small text-secondary mb-0">No vehicle records are listed.</p>'}
        <p class="small text-secondary mt-3 mb-0">Vehicle records are references for gate security only. No real-time location is available.</p>
      </section>
      <section class="garbage-detail-section"><h3><i class="bi bi-clock-history" aria-hidden="true"></i> Schedule changes</h3>
        ${relatedChanges.length ? `<ul class="garbage-change-list">${relatedChanges.map((change) => `<li><span><strong>${escapeHTML(change.change)}</strong><br><small>${escapeHTML(formatDate(change.date))} · ${escapeHTML(change.reason)}</small></span>${change.announcement === 'Not announced' ? '<small>Not announced</small>' : `<a class="garbage-announcement-link" href="#announcements/notices">Announcement</a>`}</li>`).join('')}</ul>` : '<p class="small text-secondary mb-0">No changes have been recorded for this area.</p>'}
      </section>`;
    detailDrawer.show();
  }

  function openContractorDetail(id) {
    const contractor = getContractor(id);
    if (!contractor) return;
    selectedScheduleId = '';
    mount.querySelector('[data-garbage-detail-heading]').innerHTML = `
      <span class="garbage-detail-kicker">Contractor record · ${escapeHTML(contractor.status)}</span>
      <h2 id="garbage-detail-title">${escapeHTML(contractor.name)}</h2>
      <p>${escapeHTML(contractor.contactPerson)} · ${escapeHTML(contractor.contactNumber)}</p>`;
    mount.querySelector('[data-garbage-detail-body]').innerHTML = `
      <div class="garbage-detail-actions">${contractor.status === 'Active' ? `<button type="button" class="btn btn-outline-secondary btn-sm" data-contractor-detail-end="${escapeHTML(contractor.id)}">End contract</button>` : ''}</div>
      <section class="garbage-detail-section"><h3><i class="bi bi-card-list" aria-hidden="true"></i> Contract details</h3><dl class="garbage-detail-meta">
        <div><dt>Areas served</dt><dd>${escapeHTML(contractor.areas.join(', '))}</dd></div><div><dt>Contract period</dt><dd>${escapeHTML(formatDate(contractor.contractStart))} – ${escapeHTML(formatDate(contractor.contractEnd))}</dd></div>
        <div><dt>Status</dt><dd>${escapeHTML(contractor.status)}</dd></div>${contractor.endReason ? `<div class="garbage-meta-wide"><dt>End reason</dt><dd>${escapeHTML(contractor.endReason)}</dd></div>` : ''}
      </dl></section>
      <section class="garbage-detail-section"><h3><i class="bi bi-people" aria-hidden="true"></i> Collectors and personnel</h3>
        <ul class="garbage-collector-list">${contractor.collectors.map((collector) => `<li><span>${escapeHTML(collector.name)}</span><small>${escapeHTML(collector.role)}</small></li>`).join('')}</ul>
        <p class="small text-secondary mt-3 mb-0">Names and roles are administrative records only. Payroll is not managed here.</p>
      </section>`;
    detailDrawer.show();
  }

  function openVehicleDetail(id) {
    const vehicle = vehicles.find((item) => item.id === id);
    if (!vehicle) return;
    selectedScheduleId = '';
    mount.querySelector('[data-garbage-detail-heading]').innerHTML = `
      <span class="garbage-detail-kicker">Service vehicle · ${escapeHTML(vehicle.status)}</span>
      <h2 id="garbage-detail-title">${escapeHTML(vehicle.plateNumber)}</h2>
      <p>${escapeHTML(vehicle.vehicleType)} · ${escapeHTML(getContractor(vehicle.contractorId)?.name || 'Not assigned')}</p>`;
    mount.querySelector('[data-garbage-detail-body]').innerHTML = `
      <section class="garbage-detail-section"><h3><i class="bi bi-truck" aria-hidden="true"></i> Vehicle record</h3><dl class="garbage-detail-meta">
        <div><dt>Plate number</dt><dd>${escapeHTML(vehicle.plateNumber)}</dd></div><div><dt>Vehicle type</dt><dd>${escapeHTML(vehicle.vehicleType)}</dd></div>
        <div><dt>Contractor</dt><dd>${escapeHTML(getContractor(vehicle.contractorId)?.name || 'Not assigned')}</dd></div><div><dt>Areas</dt><dd>${escapeHTML(vehicle.area)}</dd></div><div><dt>Status</dt><dd>${escapeHTML(vehicle.status)}</dd></div>
      </dl><p class="small text-secondary mt-3 mb-0">Used as reference for security at the gate. This page does not track the vehicle's location.</p></section>`;
    detailDrawer.show();
  }

  function clearScheduleErrors() {
    scheduleForm.querySelectorAll('[data-schedule-error]').forEach((error) => { error.textContent = ''; error.hidden = false; });
    scheduleForm.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
    scheduleForm.querySelector('[data-schedule-overlap-error]').hidden = true;
    scheduleForm.querySelector('[data-schedule-overlap-error]').textContent = '';
  }

  function setScheduleError(field, message) {
    const error = scheduleForm.querySelector(`[data-schedule-error="${field}"]`);
    if (error) error.textContent = message;
    const control = scheduleForm.querySelector(`[data-schedule-field="${field}"]`);
    if (control) control.classList.add('is-invalid');
  }

  function populateSelect(select, items, placeholder, selectedValue = '') {
    select.innerHTML = `<option value="">${escapeHTML(placeholder)}</option>${items.map((item) => `<option value="${escapeHTML(item.value)}"${item.value === selectedValue ? ' selected' : ''}>${escapeHTML(item.label)}</option>`).join('')}`;
  }

  function populateFormSelects() {
    const areaOptions = areas.map((area) => ({ value: area, label: area }));
    populateSelect(scheduleForm.elements.area, areaOptions, 'Choose area');
    populateSelect(scheduleForm.elements.contractorId, contractors.filter((item) => item.status === 'Active').map((item) => ({ value: item.id, label: item.name })), 'Choose contractor');
    populateSelect(scheduleForm.elements.wasteType, wasteTypes.map((value) => ({ value, label: value })), 'Choose waste type');
    const activeContractors = contractors.filter((item) => item.status === 'Active').map((item) => ({ value: item.id, label: item.name }));
    populateSelect(vehicleForm.elements.contractorId, activeContractors, 'Choose contractor');
    populateSelect(vehicleForm.elements.area, areaOptions, 'Choose area');
    populateSelect(changeForm.elements.area, areaOptions, 'Choose area');
  }

  function openScheduleForm(schedule = null) {
    clearScheduleErrors();
    scheduleForm.reset();
    populateFormSelects();
    scheduleForm.elements.scheduleId.value = schedule?.id || '';
    scheduleForm.querySelector('#garbage-schedule-modal-title').textContent = schedule ? 'Edit schedule' : 'Add schedule';
    scheduleForm.querySelector('[data-schedule-edit-reason-wrap]').hidden = !schedule;
    scheduleForm.elements.area.value = schedule?.area || '';
    if (schedule && ![...scheduleForm.elements.contractorId.options].some((option) => option.value === schedule.contractorId)) {
      const previousContractor = getContractor(schedule.contractorId);
      if (previousContractor) scheduleForm.elements.contractorId.add(new Option(`${previousContractor.name} (Ended)`, previousContractor.id));
    }
    scheduleForm.elements.contractorId.value = schedule?.contractorId || '';
    scheduleForm.elements.timeStart.value = schedule?.timeStart || '';
    scheduleForm.elements.timeEnd.value = schedule?.timeEnd || '';
    scheduleForm.elements.wasteType.value = schedule?.wasteType || '';
    scheduleForm.elements.status.value = schedule?.status || 'Active';
    scheduleForm.querySelectorAll('[name="days"]').forEach((checkbox) => { checkbox.checked = Boolean(schedule?.days.includes(checkbox.value)); });
    modals.schedule.instance.show();
  }

  function selectedDays(form) {
    return [...form.querySelectorAll('[name="days"]:checked')].map((checkbox) => checkbox.value).sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b));
  }

  function hasScheduleOverlap(values, ignoreId = '') {
    if (values.status === 'Paused') return false;
    const start = values.timeStart;
    const end = values.timeEnd;
    return schedules.some((schedule) => {
      if (schedule.id === ignoreId || schedule.status === 'Paused') return false;
      return schedule.area === values.area
        && schedule.wasteType === values.wasteType
        && schedule.days.some((day) => values.days.includes(day))
        && start < schedule.timeEnd
        && schedule.timeStart < end;
    });
  }

  function saveSchedule(event) {
    event.preventDefault();
    clearScheduleErrors();
    let valid = true;
    const values = {
      area: scheduleForm.elements.area.value,
      contractorId: scheduleForm.elements.contractorId.value,
      days: selectedDays(scheduleForm),
      timeStart: scheduleForm.elements.timeStart.value,
      timeEnd: scheduleForm.elements.timeEnd.value,
      wasteType: scheduleForm.elements.wasteType.value,
      status: scheduleForm.elements.status.value,
    };
    for (const [field, label] of [['area', 'Choose an area.'], ['contractorId', 'Choose a contractor.'], ['timeStart', 'Choose a start time.'], ['timeEnd', 'Choose an end time.'], ['wasteType', 'Choose a waste type.']]) {
      if (!values[field]) { setScheduleError(field, label); valid = false; }
    }
    if (values.days.length < 1) {
      scheduleForm.querySelector('[data-schedule-error="days"]').textContent = 'Select at least one collection day.';
      valid = false;
    }
    if (values.timeStart && values.timeEnd && values.timeStart >= values.timeEnd) {
      setScheduleError('timeEnd', 'End time must be later than start time.');
      valid = false;
    }
    const editingId = scheduleForm.elements.scheduleId.value;
    const existing = schedules.find((item) => item.id === editingId);
    if (existing && !scheduleForm.elements.reason.value.trim()) {
      setScheduleError('reason', 'Enter a reason for this schedule change.');
      valid = false;
    }
    if (valid && hasScheduleOverlap(values, editingId)) {
      const error = scheduleForm.querySelector('[data-schedule-overlap-error]');
      error.textContent = 'This area already has an overlapping schedule for the same waste type and day.';
      error.hidden = false;
      valid = false;
    }
    if (!valid) {
      scheduleForm.querySelector('.is-invalid')?.focus();
      return;
    }
    if (existing) {
      const old = `${existing.area} · ${existing.wasteType} · ${existing.days.join(', ')} · ${formatTime(existing.timeStart)} to ${formatTime(existing.timeEnd)} · ${getContractor(existing.contractorId)?.name || 'No contractor'} · ${existing.status}`;
      const newDescription = `${values.area} · ${values.wasteType} · ${values.days.join(', ')} · ${formatTime(values.timeStart)} to ${formatTime(values.timeEnd)} · ${getContractor(values.contractorId)?.name || 'No contractor'} · ${values.status}`;
      const previousDays = existing.status === 'Paused' ? 0 : existing.days.length;
      const nextDays = values.status === 'Paused' ? 0 : values.days.length;
      collectionOffset += nextDays - previousDays;
      Object.assign(existing, values);
      if (old !== newDescription) {
        changes.unshift({
          id: `change-${String(nextChangeNumber++).padStart(3, '0')}`,
          date: new Date().toISOString().slice(0, 10), area: values.area,
          change: `Updated schedule from ${old} to ${newDescription}`,
          reason: scheduleForm.elements.reason.value.trim(), announcement: 'Not announced', recordedBy: currentOfficer,
        });
      }
      window.kkToast('Schedule updated and recorded in Schedule changes.');
    } else {
      schedules.push({ id: `schedule-${String(nextScheduleNumber++).padStart(3, '0')}`, ...values });
      collectionOffset += values.status === 'Paused' ? 0 : values.days.length;
      window.kkToast('Schedule added in this preview.');
    }
    refreshViews();
    modals.schedule.instance.hide();
  }

  function openPauseForm(id) {
    const schedule = schedules.find((item) => item.id === id);
    if (!schedule) return;
    pauseForm.reset();
    pauseForm.elements.scheduleId.value = id;
    pauseForm.querySelector('[data-pause-schedule-summary]').textContent = `${schedule.area} · ${schedule.wasteType} · ${schedule.days.join(', ')}`;
    pauseForm.querySelector('[data-pause-error]').textContent = '';
    modals.pause.instance.show();
  }

  function savePause(event) {
    event.preventDefault();
    const schedule = schedules.find((item) => item.id === pauseForm.elements.scheduleId.value);
    const reason = pauseForm.elements.reason.value.trim();
    const error = pauseForm.querySelector('[data-pause-error]');
    const reasonInput = pauseForm.elements.reason;
    reasonInput.classList.toggle('is-invalid', !reason);
    error.textContent = reason ? '' : 'Enter a reason for pausing this schedule.';
    if (!schedule || !reason) return;
    collectionOffset -= schedule.status === 'Paused' ? 0 : schedule.days.length;
    schedule.status = 'Paused';
    changes.unshift({
      id: `change-${String(nextChangeNumber++).padStart(3, '0')}`, date: new Date().toISOString().slice(0, 10),
      area: schedule.area, change: 'Schedule paused', reason, announcement: 'Not announced', recordedBy: currentOfficer,
    });
    refreshViews();
    renderSelectedDetail();
    modals.pause.instance.hide();
    window.kkToast('Schedule paused. The reason is recorded in Schedule changes.');
  }

  function renderSelectedDetail() {
    if (selectedScheduleId) openScheduleDetail(selectedScheduleId);
  }

  function openAnnounceForm(id) {
    const schedule = schedules.find((item) => item.id === id);
    if (!schedule) return;
    announceForm.reset();
    announceForm.elements.scheduleId.value = id;
    announceForm.elements.title.value = `Collection schedule change · ${schedule.area}`;
    announceForm.elements.audienceLabel.value = schedule.area.startsWith('Blocks ')
      ? `Residents of ${schedule.area}`
      : 'All residents';
    announceForm.elements.message.value = `Please note the collection schedule update for ${schedule.area}. ${schedule.wasteType} collection is scheduled on ${schedule.days.join(', ')} from ${formatTime(schedule.timeStart)} to ${formatTime(schedule.timeEnd)}. Please follow this updated administrative schedule.`;
    modals.announce.instance.show();
  }

  function setPendingAnnouncementDraft(payload) {
    window.kkPendingAnnouncementDraft = { ...payload, communityId, createdBy: currentOfficer };
  }

  function saveAnnouncementDraft(event) {
    event.preventDefault();
    if (!announceForm.reportValidity()) return;
    const schedule = schedules.find((item) => item.id === announceForm.elements.scheduleId.value);
    if (!schedule) return;
    const title = announceForm.elements.title.value.trim();
    const message = announceForm.elements.message.value.trim();
    const hasBlockAudience = schedule.area.startsWith('Blocks ');
    setPendingAnnouncementDraft({
      title,
      audience: hasBlockAudience ? 'Specific block' : 'All residents',
      block: hasBlockAudience ? schedule.area : '',
      message,
      category: 'Community update',
    });
    changes.unshift({
      id: `change-${String(nextChangeNumber++).padStart(3, '0')}`, date: new Date().toISOString().slice(0, 10),
      area: schedule.area, change: 'Announcement draft created', reason: 'Schedule change notice prepared',
      announcement: title, recordedBy: currentOfficer,
    });
    refreshViews();
    modals.announce.instance.hide();
    window.location.hash = '#announcements/notices';
  }

  function openAddContractor() {
    contractorForm.reset();
    contractorForm.querySelector('[data-contractor-form-error]').hidden = true;
    contractorForm.querySelector('[data-contractor-form-error]').textContent = '';
    contractorForm.querySelector('[data-contractor-areas-error]').textContent = '';
    modals.contractor.instance.show();
  }

  function saveContractor(event) {
    event.preventDefault();
    const data = new FormData(contractorForm);
    const selectedAreas = data.getAll('areas');
    const start = String(data.get('contractStart') || '');
    const end = String(data.get('contractEnd') || '');
    const error = contractorForm.querySelector('[data-contractor-form-error]');
    const areasError = contractorForm.querySelector('[data-contractor-areas-error]');
    error.hidden = true;
    error.textContent = '';
    areasError.textContent = selectedAreas.length ? '' : 'Select at least one area served.';
    if (!contractorForm.reportValidity()) return;
    if (!selectedAreas.length) return;
    if (end < start) {
      error.textContent = 'Contract end date must be on or after the start date.';
      error.hidden = false;
      return;
    }
    contractors.push({
      id: `contractor-${Date.now()}`, name: String(data.get('name')).trim(),
      contactPerson: String(data.get('contactPerson')).trim(), contactNumber: String(data.get('contactNumber')).trim(),
      contractStart: start, contractEnd: end, areas: selectedAreas, status: 'Active', collectors: [],
    });
    populateFormSelects();
    refreshViews();
    modals.contractor.instance.hide();
    window.kkToast('Contractor record added in this preview.');
  }

  function openEndContractor(id) {
    const contractor = getContractor(id);
    if (!contractor) return;
    endContractorForm.reset();
    endContractorForm.elements.contractorId.value = id;
    endContractorForm.querySelector('[data-end-contractor-summary]').textContent = `This will end the ${contractor.name} contract record. Existing schedules and history will remain.`;
    endContractorForm.querySelector('[data-end-contractor-error]').textContent = '';
    modals['end-contractor'].instance.show();
  }

  function saveEndContractor(event) {
    event.preventDefault();
    const contractor = getContractor(endContractorForm.elements.contractorId.value);
    const reason = endContractorForm.elements.reason.value.trim();
    const reasonInput = endContractorForm.elements.reason;
    const error = endContractorForm.querySelector('[data-end-contractor-error]');
    reasonInput.classList.toggle('is-invalid', !reason);
    error.textContent = reason ? '' : 'Enter a reason before ending the contract.';
    if (!contractor || !reason) return;
    contractor.status = 'Ended';
    contractor.endReason = reason;
    contractor.contractEnd = new Date().toISOString().slice(0, 10);
    refreshViews();
    modals['end-contractor'].instance.hide();
    window.kkToast('Contract ended. The record and history were retained.');
  }

  function openAddVehicle() {
    vehicleForm.reset();
    populateFormSelects();
    vehicleForm.elements.status.value = 'Authorized';
    modals.vehicle.instance.show();
  }

  function saveVehicle(event) {
    event.preventDefault();
    if (!vehicleForm.reportValidity()) return;
    const data = new FormData(vehicleForm);
    const plateNumber = String(data.get('plateNumber')).trim().toLocaleUpperCase();
    if (vehicles.some((vehicle) => vehicle.plateNumber.toLocaleLowerCase() === plateNumber.toLocaleLowerCase())) {
      vehicleForm.elements.plateNumber.setCustomValidity('A vehicle with this plate number is already recorded.');
      vehicleForm.reportValidity();
      vehicleForm.elements.plateNumber.setCustomValidity('');
      return;
    }
    vehicles.push({
      id: `vehicle-${Date.now()}`, plateNumber, vehicleType: String(data.get('vehicleType')),
      contractorId: String(data.get('contractorId')), area: String(data.get('area')), status: String(data.get('status')),
    });
    refreshViews();
    modals.vehicle.instance.hide();
    window.kkToast('Service vehicle record added in this preview.');
  }

  function openAddChange() {
    changeForm.reset();
    changeForm.elements.date.value = new Date().toISOString().slice(0, 10);
    modals.change.instance.show();
  }

  function saveChange(event) {
    event.preventDefault();
    if (!changeForm.reportValidity()) return;
    const data = new FormData(changeForm);
    const change = {
      id: `change-${String(nextChangeNumber++).padStart(3, '0')}`,
      date: String(data.get('date')), area: String(data.get('area')),
      change: String(data.get('newSchedule')).trim(), reason: String(data.get('reason')).trim(),
      announcement: data.get('createAnnouncement') ? `Draft: ${String(data.get('newSchedule')).trim()}` : 'Not announced',
      recordedBy: currentOfficer,
    };
    changes.unshift(change);
    refreshViews();
    modals.change.instance.hide();
    if (data.get('createAnnouncement')) {
      const hasBlockAudience = change.area.startsWith('Blocks ');
      setPendingAnnouncementDraft({
        title: `Collection schedule change · ${change.area}`,
        audience: hasBlockAudience ? 'Specific block' : 'All residents',
        block: hasBlockAudience ? change.area : '',
        message: `${change.change}. Reason: ${change.reason}`,
        category: 'Community update',
      });
      window.location.hash = '#announcements/notices';
    } else {
      window.kkToast('Schedule change recorded in this preview.');
    }
  }

  function exportSchedules() {
    const rows = getFilteredSchedules();
    const csvRows = [
      ['Area', 'Collection days', 'Time window', 'Waste type', 'Contractor', 'Status'],
      ...rows.map((schedule) => [
        schedule.area, schedule.days.join(', '), `${formatTime(schedule.timeStart)} to ${formatTime(schedule.timeEnd)}`,
        schedule.wasteType, getContractor(schedule.contractorId)?.name || '', schedule.status,
      ]),
    ];
    const csv = csvRows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'garbage-collection-schedules.csv';
    link.click();
    URL.revokeObjectURL(url);
    window.kkToast('Schedule export downloaded.');
  }

  function setActiveTab(tabId, focus = false) {
    mount.querySelectorAll('[data-garbage-tab]').forEach((tab) => {
      const active = tab.dataset.garbageTab === tabId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    mount.querySelectorAll('[data-garbage-panel]').forEach((panel) => {
      const active = panel.dataset.garbagePanel === tabId;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    const labels = { schedules: 'Add schedule', contractors: 'Add contractor', vehicles: 'Add vehicle', changes: 'Record change' };
    mount.querySelector('[data-garbage-primary-label]').textContent = labels[tabId];
    mount.querySelector('[data-garbage-primary]').dataset.garbagePrimary = tabId;
  }

  function setView(view) {
    listView.hidden = view !== 'list';
    weekView.hidden = view !== 'week';
    mount.querySelectorAll('[data-garbage-view]').forEach((button) => {
      const active = button.dataset.garbageView === view;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('btn-primary', active);
      button.classList.toggle('btn-outline-secondary', !active);
    });
  }

  function resetFilters() {
    search = '';
    selectedWaste = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    wasteFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderSchedules();
  }

  function showPauseForSelected() {
    if (!selectedScheduleId) return;
    detailDrawer.hide();
    openPauseForm(selectedScheduleId);
  }

  function handleDetailAction(event) {
    const action = event.target.closest('[data-schedule-action]');
    if (action) {
      const schedule = schedules.find((item) => item.id === selectedScheduleId);
      if (!schedule) return;
      if (action.dataset.scheduleAction === 'edit') {
        detailElement.addEventListener('hidden.bs.offcanvas', () => openScheduleForm(schedule), { once: true });
        detailDrawer.hide();
      } else if (action.dataset.scheduleAction === 'announce') {
        detailElement.addEventListener('hidden.bs.offcanvas', () => openAnnounceForm(schedule.id), { once: true });
        detailDrawer.hide();
      } else if (action.dataset.scheduleAction === 'pause') {
        detailElement.addEventListener('hidden.bs.offcanvas', () => openPauseForm(schedule.id), { once: true });
        detailDrawer.hide();
      } else if (action.dataset.scheduleAction === 'activate') {
        if (hasScheduleOverlap({ ...schedule, status: 'Active' }, schedule.id)) {
          window.kkToast('This schedule overlaps another collection schedule and cannot be reactivated yet.', 'error');
          return;
        }
        schedule.status = 'Active';
        collectionOffset += schedule.days.length;
        changes.unshift({
          id: `change-${String(nextChangeNumber++).padStart(3, '0')}`, date: new Date().toISOString().slice(0, 10),
          area: schedule.area, change: 'Schedule reactivated', reason: 'Reactivated by authorized personnel',
          announcement: 'Not announced', recordedBy: currentOfficer,
        });
        refreshViews();
        openScheduleDetail(schedule.id);
        window.kkToast('Schedule reactivated and recorded in Schedule changes.');
      }
    }
    const endButton = event.target.closest('[data-contractor-detail-end]');
    if (endButton) {
      const id = endButton.dataset.contractorDetailEnd;
      detailElement.addEventListener('hidden.bs.offcanvas', () => openEndContractor(id), { once: true });
      detailDrawer.hide();
    }
  }

  mount.querySelectorAll('[data-garbage-tab]').forEach((tab) => {
    tab.addEventListener('click', () => setActiveTab(tab.dataset.garbageTab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...mount.querySelectorAll('[data-garbage-tab]')];
      const currentIndex = tabs.indexOf(tab);
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      setActiveTab(tabs[nextIndex].dataset.garbageTab, true);
    });
  });
  mount.querySelector('[data-garbage-primary]').addEventListener('click', () => {
    const active = mount.querySelector('[data-garbage-tab].is-active')?.dataset.garbageTab;
    if (active === 'schedules') openScheduleForm();
    if (active === 'contractors') openAddContractor();
    if (active === 'vehicles') openAddVehicle();
    if (active === 'changes') openAddChange();
  });
  mount.querySelector('[data-garbage-view="list"]').addEventListener('click', () => setView('list'));
  mount.querySelector('[data-garbage-view="week"]').addEventListener('click', () => setView('week'));
  mount.querySelector('[data-garbage-clear]').addEventListener('click', resetFilters);
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderSchedules(); });
  wasteFilter.addEventListener('change', () => { selectedWaste = wasteFilter.value; page = 0; renderSchedules(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderSchedules(); });
  schedulePrevious.addEventListener('click', () => { if (page > 0) { page -= 1; renderSchedules(); } });
  scheduleNext.addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredSchedules().length) { page += 1; renderSchedules(); } });
  mount.querySelectorAll('[data-garbage-sort]').forEach((button) => button.addEventListener('click', () => {
    sortDirection = sortKey === button.dataset.garbageSort ? -sortDirection : 1;
    sortKey = button.dataset.garbageSort;
    renderSchedules();
  }));
  mount.querySelector('[data-garbage-export]').addEventListener('click', exportSchedules);
  scheduleRows.addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-schedule]');
    if (view) openScheduleDetail(view.dataset.viewSchedule);
  });
  mount.querySelector('[data-contractor-rows]').addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-contractor]');
    const end = event.target.closest('[data-end-contractor]');
    if (view) openContractorDetail(view.dataset.viewContractor);
    if (end) openEndContractor(end.dataset.endContractor);
  });
  mount.querySelector('[data-vehicle-rows]').addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-vehicle]');
    if (view) openVehicleDetail(view.dataset.viewVehicle);
  });
  mount.querySelector('[data-garbage-detail-body]').addEventListener('click', handleDetailAction);
  mount.querySelector('[data-add-contractor]').addEventListener('click', openAddContractor);
  mount.querySelector('[data-add-vehicle]').addEventListener('click', openAddVehicle);
  mount.querySelector('[data-add-change]').addEventListener('click', openAddChange);
  scheduleForm.addEventListener('submit', saveSchedule);
  pauseForm.addEventListener('submit', savePause);
  announceForm.addEventListener('submit', saveAnnouncementDraft);
  contractorForm.addEventListener('submit', saveContractor);
  endContractorForm.addEventListener('submit', saveEndContractor);
  vehicleForm.addEventListener('submit', saveVehicle);
  changeForm.addEventListener('submit', saveChange);
  scheduleForm.addEventListener('input', (event) => {
    const field = event.target.dataset.scheduleField;
    if (field) {
      const error = scheduleForm.querySelector(`[data-schedule-error="${field}"]`);
      if (error) error.textContent = '';
      event.target.classList.remove('is-invalid');
    }
  });
  scheduleForm.addEventListener('change', (event) => {
    if (event.target.name === 'days') scheduleForm.querySelector('[data-schedule-error="days"]').textContent = '';
    if (event.target.dataset.scheduleField) {
      const error = scheduleForm.querySelector(`[data-schedule-error="${event.target.dataset.scheduleField}"]`);
      if (error) error.textContent = '';
      event.target.classList.remove('is-invalid');
    }
    scheduleForm.querySelector('[data-schedule-overlap-error]').hidden = true;
  });

  populateFormSelects();
  setActiveTab('schedules');
  setView('list');
  refreshViews();
  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderSchedules();
  };
}

export { initModule };

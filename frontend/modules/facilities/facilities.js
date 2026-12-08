import { getSelectedCommunityId } from '../shared/community-state.js';
import { addReservationEntry, dateForReservationWeek, getReservationEntries } from '../reservations/reservation-data.js';

const pageSize = 5;
const timeSlots = [
  { start: '08:00', end: '12:00', label: '8:00 AM' },
  { start: '12:00', end: '17:00', label: '12:00 PM' },
  { start: '17:00', end: '22:00', label: '5:00 PM' },
];
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const facilitiesByCommunity = new Map();
const currentOfficer = 'Maria Lopez';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateFromValue(value) {
  return new Date(`${value}T00:00:00`);
}

function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = dateFromValue(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-US', options).format(date);
}

function formatTime(value) {
  if (!value) return '—';
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function facilityStatusClass(status) {
  return `facility-status--${status.toLocaleLowerCase().replace(/\s+/g, '-')}`;
}

function getWeekDate(dayOffset, weekOffset) {
  return dateForReservationWeek(dayOffset, weekOffset);
}

function makeDefaultFacilities() {
  const weekSunday = getWeekDate(6, 0);
  const audit = (action, date) => [{ action, date, by: currentOfficer }];
  return [
    {
      id: 'facility-clubhouse', name: 'Clubhouse', description: 'Community gathering space for resident events and approved meetings.',
      capacity: 80, capacityUnit: 'guests', operatingStart: '08:00', operatingEnd: '22:00',
      rateAmount: 1500, rateUnit: 'per 4 hours', deposit: 1000, maxBookingLength: 8, advanceNotice: 3,
      roles: ['Homeowners', 'Tenants'], requiresApproval: true, status: 'Available', statusReason: '',
      maintenanceRequestId: '', blocks: [{ id: 'block-clubhouse-01', startDate: weekSunday, endDate: weekSunday, startTime: '17:00', endTime: '22:00', reason: 'HOA community event' }],
      auditTrail: audit('Facility setup recorded', localDateValue()),
    },
    {
      id: 'facility-pool', name: 'Swimming pool', description: 'Shared pool area; follow posted community use rules.',
      capacity: 30, capacityUnit: 'guests', operatingStart: '09:00', operatingEnd: '19:00',
      rateAmount: 500, rateUnit: 'per 2 hours', deposit: 300, maxBookingLength: 4, advanceNotice: 3,
      roles: ['Homeowners', 'Tenants'], requiresApproval: true, status: 'Under maintenance',
      statusReason: 'Routine pool cleaning and inspection.', maintenanceRequestId: 'MR-0229', blocks: [],
      auditTrail: audit('Maintenance status recorded', localDateValue()),
    },
    {
      id: 'facility-court', name: 'Basketball court', description: 'Outdoor court for approved resident bookings.',
      capacity: 20, capacityUnit: 'players', operatingStart: '06:00', operatingEnd: '21:00',
      rateAmount: 200, rateUnit: 'per hour', deposit: 0, maxBookingLength: 3, advanceNotice: 1,
      roles: ['Homeowners', 'Tenants'], requiresApproval: true, status: 'Available', statusReason: '',
      maintenanceRequestId: '', blocks: [], auditTrail: audit('Facility setup recorded', localDateValue()),
    },
    {
      id: 'facility-function-hall', name: 'Function hall', description: 'Large indoor venue for scheduled community and resident events.',
      capacity: 120, capacityUnit: 'guests', operatingStart: '08:00', operatingEnd: '22:00',
      rateAmount: 3000, rateUnit: 'per 4 hours', deposit: 2000, maxBookingLength: 12, advanceNotice: 7,
      roles: ['Homeowners'], requiresApproval: true, status: 'Closed for booking',
      statusReason: 'Closed for a scheduled facility review.', maintenanceRequestId: '', blocks: [],
      auditTrail: audit('Closed for booking', localDateValue()),
    },
    {
      id: 'facility-pavilion', name: 'Multi-purpose pavilion', description: 'Covered open-air space for community activities.',
      capacity: 50, capacityUnit: 'guests', operatingStart: '08:00', operatingEnd: '20:00',
      rateAmount: 800, rateUnit: 'per 3 hours', deposit: 500, maxBookingLength: 6, advanceNotice: 2,
      roles: ['Homeowners', 'Tenants'], requiresApproval: true, status: 'Available', statusReason: '',
      maintenanceRequestId: '', blocks: [], auditTrail: audit('Facility setup recorded', localDateValue()),
    },
  ];
}

function getFacilitiesForCommunity(communityId) {
  if (!communityId) throw new Error('A community must be selected to load facility records.');
  if (!facilitiesByCommunity.has(communityId)) facilitiesByCommunity.set(communityId, makeDefaultFacilities());
  return facilitiesByCommunity.get(communityId);
}

export function getFacilityRecordsForCommunity(communityId) {
  return getFacilitiesForCommunity(communityId);
}

function getApprovedBookings(communityId, facilityName) {
  return getReservationEntries(communityId).filter((entry) => entry.facility === facilityName && entry.status === 'Approved');
}

function bookingCountThisWeek(communityId) {
  const monday = getWeekDate(0, 0);
  const sunday = getWeekDate(6, 0);
  return getReservationEntries(communityId).filter((entry) => entry.status === 'Approved' && entry.date >= monday && entry.date <= sunday).length;
}

function getApprovedBookingsNeedingReview(communityId, facility) {
  const today = localDateValue();
  return getApprovedBookings(communityId, facility.name).filter((booking) => booking.date >= today);
}

function blockOverlaps(block, date, slot) {
  return date >= block.startDate && date <= block.endDate
    && block.startTime < slot.end
    && block.endTime > slot.start;
}

function slotBooking(communityId, facility, date, slot) {
  return getApprovedBookings(communityId, facility.name).find((booking) => booking.date === date
    && booking.startTime < slot.end
    && booking.endTime > slot.start);
}

function slotBlock(facility, date, slot) {
  return facility.blocks.find((block) => blockOverlaps(block, date, slot));
}

function isWithinHours(facility, slot) {
  return slot.start >= facility.operatingStart && slot.end <= facility.operatingEnd;
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElements = [...mount.querySelectorAll('.facility-modal')];
  modalMount.querySelectorAll('.facility-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const detailElement = mount.querySelector('#facility-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const modalIds = ['edit', 'block', 'status'];
  const modals = Object.fromEntries(modalIds.map((id) => {
    const element = modalMount.querySelector(`#facility-${id}-modal`);
    return [id, { element, instance: bootstrap.Modal.getOrCreateInstance(element), form: element.querySelector('form') }];
  }));
  const facilityForm = modals.edit.form;
  const blockForm = modals.block.form;
  const statusForm = modals.status.form;
  const rows = mount.querySelector('[data-facility-rows]');
  const count = mount.querySelector('[data-facility-count]');
  const pageLabel = mount.querySelector('[data-facility-page]');
  const previous = mount.querySelector('[data-facility-prev]');
  const next = mount.querySelector('[data-facility-next]');
  const searchInput = mount.querySelector('[data-facility-search]');
  const statusFilter = mount.querySelector('[data-facility-status-filter]');
  const summary = Object.fromEntries([...mount.querySelectorAll('[data-facility-summary]')].map((element) => [element.dataset.facilitySummary, element]));

  let communityId = getSelectedCommunityId();
  let page = 0;
  let search = '';
  let selectedStatus = 'All';
  let sortKey = '';
  let sortDirection = 1;
  let detailFacilityId = '';
  let weekOffset = 0;
  let nextFacilityNumber = 6;
  let nextBlockNumber = 2;

  function getCurrentFacilities() {
    return getFacilitiesForCommunity(communityId);
  }

  function getFacility(id) {
    return getCurrentFacilities().find((facility) => facility.id === id);
  }

  function updateSummary() {
    const facilities = getCurrentFacilities();
    summary.total.textContent = String(facilities.length);
    summary.available.textContent = String(facilities.filter((facility) => facility.status !== 'Under maintenance').length);
    summary.maintenance.textContent = String(facilities.filter((facility) => facility.status === 'Under maintenance').length);
    summary.bookings.textContent = String(bookingCountThisWeek(communityId));
  }

  function getFilteredFacilities() {
    let filtered = getCurrentFacilities().filter((facility) => {
      const matchesSearch = `${facility.name} ${facility.description}`.toLocaleLowerCase().includes(search.toLocaleLowerCase());
      const matchesStatus = selectedStatus === 'All' || facility.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
    if (sortKey) {
      filtered = filtered.slice().sort((left, right) => {
        const leftValue = sortKey === 'rateAmount' ? Number(left.rateAmount) : left[sortKey];
        const rightValue = sortKey === 'rateAmount' ? Number(right.rateAmount) : right[sortKey];
        return String(leftValue ?? '').localeCompare(String(rightValue ?? ''), undefined, { numeric: true }) * sortDirection;
      });
    }
    return filtered;
  }

  function renderRows() {
    const filtered = getFilteredFacilities();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.length
      ? visible.map((facility) => `<tr>
          <td><span class="facility-name-cell"><strong>${escapeHTML(facility.name)}</strong><small>${escapeHTML(facility.description)}</small></span></td>
          <td>${escapeHTML(facility.capacity)} ${escapeHTML(facility.capacityUnit)}</td>
          <td>${escapeHTML(formatTime(facility.operatingStart))} to ${escapeHTML(formatTime(facility.operatingEnd))}</td>
          <td><span class="facility-rate-cell"><strong>${escapeHTML(formatCurrency(facility.rateAmount))}</strong><small>${escapeHTML(facility.rateUnit)}</small></span></td>
          <td><span class="facility-status ${facilityStatusClass(facility.status)}">${escapeHTML(facility.status)}</span></td>
          <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-facility="${escapeHTML(facility.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`).join('')
      : '<tr><td class="empty-table-state" colspan="6"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching facilities</strong><span>Adjust your search or filters and try again.</span></td></tr>';
    count.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.disabled = page === 0;
    next.disabled = page >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
    updateSummary();
  }

  function renderAvailabilityGrid(facility) {
    const grid = mount.querySelector('[data-facility-availability-grid]');
    const weekLabel = mount.querySelector('[data-facility-week-label]');
    const dates = weekdays.map((_, dayIndex) => getWeekDate(dayIndex, weekOffset));
    weekLabel.textContent = `${formatDate(dates[0], { month: 'short', day: 'numeric' })} – ${formatDate(dates[6], { month: 'short', day: 'numeric', year: 'numeric' })}`;
    grid.innerHTML = `<div class="facility-grid-heading">Time</div>${weekdays.map((day, index) => `<div class="facility-grid-heading">${day}<small>${formatDate(dates[index], { month: 'short', day: 'numeric' })}</small></div>`).join('')}${timeSlots.map((slot) => `
      <div class="facility-grid-time">${slot.label}</div>${dates.map((date) => {
        if (facility.status !== 'Available') {
          const reason = facility.statusReason || facility.status;
          return `<div class="facility-grid-cell"><button type="button" class="facility-slot facility-slot--blocked" data-slot-reason="${escapeHTML(reason)}">Blocked</button></div>`;
        }
        if (!isWithinHours(facility, slot)) {
          return '<div class="facility-grid-cell"><span class="facility-slot facility-slot--outside" title="Outside operating hours">—</span></div>';
        }
        const blocked = slotBlock(facility, date, slot);
        if (blocked) return `<div class="facility-grid-cell"><button type="button" class="facility-slot facility-slot--blocked" data-slot-reason="${escapeHTML(blocked.reason)}">Blocked</button></div>`;
        const booking = slotBooking(communityId, facility, date, slot);
        if (booking) return `<div class="facility-grid-cell"><button type="button" class="facility-slot facility-slot--booked" data-slot-booking="${escapeHTML(booking.id)}">Booked</button></div>`;
        return '<div class="facility-grid-cell"><span class="facility-slot facility-slot--open">Open</span></div>';
      }).join('')}`).join('')}`;
  }

  function renderHistory(facility) {
    const reservations = getReservationEntries(communityId)
      .filter((entry) => entry.facility === facility.name)
      .slice()
      .sort((left, right) => right.date.localeCompare(left.date));
    const reservationRows = reservations.length
      ? reservations.map((entry) => `<tr>
          <td>${escapeHTML(formatDate(entry.date))} · ${escapeHTML(formatTime(entry.startTime))}</td>
          <td>${escapeHTML(entry.accountId)}</td>
          <td><span class="facility-history-status">${escapeHTML(entry.status)}</span></td>
          <td>${entry.chargeAmount ? escapeHTML(formatCurrency(entry.chargeAmount)) : '<span class="text-secondary">Not recorded</span>'}</td>
          <td>${escapeHTML(entry.chargeStatus || 'Not recorded')}</td>
        </tr>`).join('')
      : '<tr><td colspan="5" class="facility-history-empty">No reservation history is recorded.</td></tr>';
    const blockedRows = facility.blocks.length
      ? facility.blocks.slice().sort((left, right) => right.startDate.localeCompare(left.startDate)).map((block) => `<li><span><strong>${escapeHTML(formatDate(block.startDate))}${block.endDate !== block.startDate ? ` – ${escapeHTML(formatDate(block.endDate))}` : ''}</strong><br><small>${escapeHTML(formatTime(block.startTime))}–${escapeHTML(formatTime(block.endTime))} · ${escapeHTML(block.reason)}</small></span></li>`).join('')
      : '<li><span>No blocked dates are recorded.</span></li>';
    const auditRows = facility.auditTrail.slice().reverse().map((entry) => `<li><strong>${escapeHTML(entry.action)}</strong><small>${escapeHTML(entry.by)} · ${escapeHTML(formatDate(entry.date))}${entry.reason ? ` · ${escapeHTML(entry.reason)}` : ''}</small></li>`).join('');
    return `<section class="facility-detail-section">
        <h3><i class="bi bi-clock-history" aria-hidden="true"></i> Usage history</h3>
        <p class="facility-history-empty">Reservation and charge entries are administrative records only; they do not track actual facility use.</p>
        <div class="table-responsive"><table class="table table-sm facility-history-table mb-2">
          <thead><tr><th>Date and time</th><th>Account</th><th>Status</th><th>Charge</th><th>Charge record</th></tr></thead>
          <tbody>${reservationRows}</tbody>
        </table></div>
        <p class="small mb-0"><a class="facility-history-link" href="#financial/payments">Payments are recorded in Payment Records</a>. No payment gateway is connected.</p>
      </section>
      <section class="facility-detail-section"><h3><i class="bi bi-calendar-x" aria-hidden="true"></i> Blocked dates</h3><ul class="facility-audit-list">${blockedRows}</ul></section>
      <section class="facility-detail-section"><h3><i class="bi bi-journal-check" aria-hidden="true"></i> Change history</h3><ul class="facility-audit-list">${auditRows || '<li><span>No changes recorded.</span></li>'}</ul></section>`;
  }

  function renderDetail(facility) {
    if (!facility) return;
    detailFacilityId = facility.id;
    weekOffset = 0;
    mount.querySelector('[data-facility-detail-heading]').innerHTML = `
      <span class="facility-detail-kicker">Community facility</span>
      <h2 id="facility-detail-title">${escapeHTML(facility.name)}</h2>
      <p class="facility-detail-subtitle">${escapeHTML(facility.capacity)} ${escapeHTML(facility.capacityUnit)} · ${escapeHTML(formatCurrency(facility.rateAmount))} ${escapeHTML(facility.rateUnit)} · ${facility.requiresApproval ? 'Reservation needs approval' : 'No approval required'} · <span class="facility-status ${facilityStatusClass(facility.status)}">${escapeHTML(facility.status)}</span></p>`;
    mount.querySelector('[data-facility-detail-body]').innerHTML = `
      <div class="facility-detail-actions">
        <button type="button" class="btn btn-outline-primary btn-sm" data-facility-action="edit"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit facility</button>
        <button type="button" class="btn btn-outline-secondary btn-sm" data-facility-action="block"><i class="bi bi-calendar-x me-1" aria-hidden="true"></i>Block dates</button>
        <button type="button" class="btn btn-outline-warning btn-sm" data-facility-action="status"><i class="bi bi-tools me-1" aria-hidden="true"></i>Set maintenance status</button>
      </div>
      <section class="facility-detail-section">
        <div class="facility-availability-heading">
          <h3><i class="bi bi-calendar-week" aria-hidden="true"></i> Availability</h3>
          <div class="facility-week-navigation">
            <button type="button" class="btn btn-outline-secondary btn-sm" data-facility-week="previous"><i class="bi bi-chevron-left me-1" aria-hidden="true"></i>Previous week</button>
            <span class="facility-week-label" data-facility-week-label></span>
            <button type="button" class="btn btn-outline-secondary btn-sm" data-facility-week="next">Next week<i class="bi bi-chevron-right ms-1" aria-hidden="true"></i></button>
          </div>
        </div>
        <div class="facility-grid-wrap"><div class="facility-availability-grid" data-facility-availability-grid role="grid" aria-label="Weekly facility availability"></div></div>
        <div class="facility-availability-legend">
          <span class="facility-legend-item"><span class="facility-legend-swatch facility-legend-swatch--open"></span>Open</span>
          <span class="facility-legend-item"><span class="facility-legend-swatch facility-legend-swatch--booked"></span>Booked = approved reservation</span>
          <span class="facility-legend-item"><span class="facility-legend-swatch facility-legend-swatch--blocked"></span>Blocked = maintenance or HOA event</span>
        </div>
        <p class="small text-secondary mt-2 mb-0">Approved reservations from <a class="facility-history-link" href="#reservations/requests">Reservation Requests</a> appear as Booked.</p>
      </section>
      <section class="facility-detail-section">
        <h3><i class="bi bi-building" aria-hidden="true"></i> Facility info</h3>
        <dl class="facility-detail-meta">
          <div><dt>Facility</dt><dd>${escapeHTML(facility.name)}</dd></div>
          <div><dt>Capacity</dt><dd>${escapeHTML(facility.capacity)} ${escapeHTML(facility.capacityUnit)}</dd></div>
          <div><dt>Operating hours</dt><dd>${escapeHTML(formatTime(facility.operatingStart))} to ${escapeHTML(formatTime(facility.operatingEnd))}</dd></div>
          <div><dt>Maintenance status</dt><dd>${escapeHTML(facility.status)}${facility.statusReason ? ` · ${escapeHTML(facility.statusReason)}` : ''}</dd></div>
          <div class="facility-meta-wide"><dt>Description</dt><dd>${escapeHTML(facility.description || 'No description provided.')}</dd></div>
        </dl>
        ${facility.maintenanceRequestId ? `<a class="facility-maintenance-link" href="#concerns/maintenance"><i class="bi bi-link-45deg" aria-hidden="true"></i>Linked request: ${escapeHTML(facility.maintenanceRequestId)} · View in Maintenance Requests</a>` : ''}
      </section>
      <section class="facility-detail-section">
        <h3><i class="bi bi-card-checklist" aria-hidden="true"></i> Rates and booking rules</h3>
        <dl class="facility-detail-meta">
          <div><dt>Rate</dt><dd>${escapeHTML(formatCurrency(facility.rateAmount))} ${escapeHTML(facility.rateUnit)}</dd></div>
          <div><dt>Deposit</dt><dd>${facility.deposit > 0 ? escapeHTML(formatCurrency(facility.deposit)) : 'None recorded'}</dd></div>
          <div><dt>Maximum booking length</dt><dd>${facility.maxBookingLength ? `${escapeHTML(facility.maxBookingLength)} hours` : 'Not set'}</dd></div>
          <div><dt>Advance notice</dt><dd>${escapeHTML(facility.advanceNotice)} day${facility.advanceNotice === 1 ? '' : 's'}</dd></div>
          <div><dt>Who can book</dt><dd>${escapeHTML(facility.roles.join(', ') || 'No eligible account types set')}</dd></div>
          <div><dt>Approval</dt><dd>${facility.requiresApproval ? 'Required before a booking is confirmed' : 'Not required'}</dd></div>
        </dl>
        <p class="small text-secondary mt-3 mb-0">Reservation charges are recorded only. A payment must be entered separately in Payment Records.</p>
      </section>
      ${renderHistory(facility)}`;
    renderAvailabilityGrid(facility);
    detailDrawer.show();
  }

  function openFacility(id) {
    const facility = getFacility(id);
    if (facility) renderDetail(facility);
  }

  function clearFacilityErrors() {
    facilityForm.querySelectorAll('[data-facility-error]').forEach((error) => { error.textContent = ''; });
    facilityForm.querySelectorAll('.is-invalid').forEach((input) => input.classList.remove('is-invalid'));
  }

  function setFacilityError(field, message) {
    const error = facilityForm.querySelector(`[data-facility-error="${field}"]`);
    if (error) error.textContent = message;
    const control = facilityForm.querySelector(`[data-facility-field="${field}"]`);
    if (control) control.classList.add('is-invalid');
  }

  function openFacilityForm(facility = null) {
    clearFacilityErrors();
    facilityForm.reset();
    facilityForm.elements.facilityId.value = facility?.id || '';
    facilityForm.querySelector('#facility-edit-title').textContent = facility ? 'Edit facility' : 'Add facility';
    facilityForm.querySelector('[data-facility-status-reason-wrap]').hidden = !facility;
    facilityForm.elements.name.value = facility?.name || '';
    facilityForm.elements.description.value = facility?.description || '';
    facilityForm.elements.capacity.value = facility?.capacity ?? '';
    facilityForm.elements.operatingStart.value = facility?.operatingStart || '';
    facilityForm.elements.operatingEnd.value = facility?.operatingEnd || '';
    facilityForm.elements.rateAmount.value = facility?.rateAmount ?? '';
    facilityForm.elements.rateUnit.value = facility?.rateUnit || 'per hour';
    facilityForm.elements.deposit.value = facility?.deposit ?? '';
    facilityForm.elements.maxBookingLength.value = facility?.maxBookingLength ?? '';
    facilityForm.elements.advanceNotice.value = facility?.advanceNotice ?? '';
    facilityForm.elements.status.value = facility?.status || '';
    facilityForm.elements.requiresApproval.checked = facility ? Boolean(facility.requiresApproval) : true;
    facilityForm.querySelectorAll('[name="roles"]').forEach((input) => { input.checked = Boolean(facility?.roles.includes(input.value)); });
    modals.edit.instance.show();
  }

  function saveFacility(event) {
    event.preventDefault();
    clearFacilityErrors();
    const data = new FormData(facilityForm);
    const facilityId = String(data.get('facilityId') || '');
    const existing = facilityId ? getFacility(facilityId) : null;
    const name = String(data.get('name') || '').trim();
    const capacity = Number(data.get('capacity'));
    const rateAmount = Number(data.get('rateAmount'));
    const operatingStart = String(data.get('operatingStart') || '');
    const operatingEnd = String(data.get('operatingEnd') || '');
    const status = String(data.get('status') || '');
    let valid = true;
    if (!name) { setFacilityError('name', 'Enter a facility name.'); valid = false; }
    if (!Number.isInteger(capacity) || capacity < 1) { setFacilityError('capacity', 'Enter a capacity of at least one.'); valid = false; }
    if (!operatingStart) { setFacilityError('operatingStart', 'Choose an opening time.'); valid = false; }
    if (!operatingEnd) { setFacilityError('operatingEnd', 'Choose a closing time.'); valid = false; }
    else if (operatingStart && operatingEnd <= operatingStart) { setFacilityError('operatingEnd', 'Closing time must be later than opening time.'); valid = false; }
    if (!Number.isFinite(rateAmount) || rateAmount < 0 || data.get('rateAmount') === '') { setFacilityError('rateAmount', 'Enter a valid rate amount.'); valid = false; }
    if (!status) { setFacilityError('status', 'Choose a facility status.'); valid = false; }
    const duplicate = getCurrentFacilities().some((facility) => facility.id !== facilityId && facility.name.toLocaleLowerCase() === name.toLocaleLowerCase());
    if (duplicate) { setFacilityError('name', 'A facility with this name already exists in this community.'); valid = false; }
    const statusReason = String(data.get('statusReason') || '').trim();
    if (existing && status !== existing.status && !statusReason) {
      setFacilityError('statusReason', 'Enter a reason for changing facility status.');
      valid = false;
    }
    if (!existing && status !== 'Available' && !statusReason) {
      setFacilityError('statusReason', 'Enter a reason for the initial facility status.');
      valid = false;
    }
    if (!valid) {
      facilityForm.querySelector('.is-invalid')?.focus();
      return;
    }
    const updated = {
      name, description: String(data.get('description') || '').trim(), capacity, capacityUnit: existing?.capacityUnit || 'guests',
      operatingStart, operatingEnd, rateAmount, rateUnit: String(data.get('rateUnit') || 'per hour'),
      deposit: Number(data.get('deposit') || 0), maxBookingLength: Number(data.get('maxBookingLength') || 0),
      advanceNotice: Number(data.get('advanceNotice') || 0), roles: data.getAll('roles').map(String),
      requiresApproval: data.get('requiresApproval') === 'on', status,
    };
    if (existing) {
      const oldStatus = existing.status;
      Object.assign(existing, updated);
      if (oldStatus !== status) {
        existing.statusReason = statusReason;
        if (status === 'Available') existing.maintenanceRequestId = '';
        existing.auditTrail.push({ action: `Status changed to ${status}`, date: localDateValue(), by: currentOfficer, reason: statusReason });
      } else {
        existing.auditTrail.push({ action: 'Facility details and booking rules updated', date: localDateValue(), by: currentOfficer });
      }
      if (detailFacilityId === existing.id) renderDetail(existing);
      window.kkToast('Facility details updated for this community.');
    } else {
      const added = {
        id: `facility-${nextFacilityNumber++}`,
        ...updated,
        statusReason: status === 'Available' ? '' : statusReason,
        maintenanceRequestId: '',
        blocks: [],
        auditTrail: [{ action: `Facility added as ${status}`, date: localDateValue(), by: currentOfficer, reason: statusReason }],
      };
      getCurrentFacilities().push(added);
      window.kkToast('Facility added for this community.');
    }
    search = '';
    selectedStatus = 'All';
    searchInput.value = '';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
    modals.edit.instance.hide();
  }

  function countBookingsInBlockRange(facility, values) {
    return getApprovedBookings(communityId, facility.name).filter((booking) => booking.date >= values.startDate && booking.date <= values.endDate
      && booking.startTime < values.endTime && booking.endTime > values.startTime).length;
  }

  function updateBlockImpact() {
    const facility = getFacility(blockForm.elements.facilityId.value);
    const impact = blockForm.querySelector('[data-block-impact]');
    if (!facility || !blockForm.elements.startDate.value || !blockForm.elements.endDate.value || !blockForm.elements.startTime.value || !blockForm.elements.endTime.value) {
      impact.hidden = true;
      return;
    }
    const affected = countBookingsInBlockRange(facility, {
      startDate: blockForm.elements.startDate.value, endDate: blockForm.elements.endDate.value,
      startTime: blockForm.elements.startTime.value, endTime: blockForm.elements.endTime.value,
    });
    impact.textContent = affected ? `${affected} existing approved booking${affected === 1 ? '' : 's'} in this period need review.` : 'No approved bookings in this period need review.';
    impact.hidden = false;
  }

  function openBlockForm(facility) {
    blockForm.reset();
    blockForm.elements.facilityId.value = facility.id;
    blockForm.querySelector('[data-block-facility-label]').textContent = facility.name;
    blockForm.elements.startDate.value = localDateValue();
    blockForm.elements.endDate.value = localDateValue();
    blockForm.elements.startTime.value = '08:00';
    blockForm.elements.endTime.value = '22:00';
    blockForm.querySelector('[data-block-error]').textContent = '';
    blockForm.querySelector('[data-block-impact]').hidden = true;
    modals.block.instance.show();
  }

  function saveBlock(event) {
    event.preventDefault();
    if (!blockForm.reportValidity()) return;
    const data = new FormData(blockForm);
    const facility = getFacility(String(data.get('facilityId')));
    const values = {
      startDate: String(data.get('startDate')), endDate: String(data.get('endDate')),
      startTime: String(data.get('startTime')), endTime: String(data.get('endTime')),
      reason: String(data.get('reason') || '').trim(),
    };
    const error = blockForm.querySelector('[data-block-error]');
    if (values.endDate < values.startDate || values.endTime <= values.startTime) {
      error.textContent = 'Enter a valid date range and an end time later than the start time.';
      blockForm.elements.endTime.classList.add('is-invalid');
      return;
    }
    if (!values.reason) {
      error.textContent = 'Enter a reason for blocking these dates.';
      blockForm.elements.reason.classList.add('is-invalid');
      return;
    }
    if (!facility) return;
    facility.blocks.push({ id: `block-${nextBlockNumber++}`, ...values });
    facility.auditTrail.push({ action: 'Dates blocked', date: localDateValue(), by: currentOfficer, reason: values.reason });
    renderRows();
    renderDetail(facility);
    modals.block.instance.hide();
    window.kkToast('Blocked dates recorded. Review any approved bookings shown in the notice.');
  }

  function updateStatusImpact() {
    const impact = statusForm.querySelector('[data-status-impact]');
    const facility = getFacility(statusForm.elements.facilityId.value);
    const status = statusForm.elements.status.value;
    if (!facility || status === 'Available') {
      impact.hidden = true;
      impact.textContent = '';
      return;
    }
    const count = getApprovedBookingsNeedingReview(communityId, facility).length;
    impact.textContent = `Existing approved bookings in this period need review (${count}).`;
    impact.hidden = false;
  }

  function openStatusForm(facility) {
    statusForm.reset();
    statusForm.elements.facilityId.value = facility.id;
    statusForm.elements.status.value = facility.status;
    statusForm.querySelector('[data-status-facility-label]').textContent = facility.name;
    statusForm.querySelector('[data-status-error]').textContent = '';
    updateStatusImpact();
    modals.status.instance.show();
  }

  function saveStatus(event) {
    event.preventDefault();
    if (!statusForm.reportValidity()) return;
    const facility = getFacility(statusForm.elements.facilityId.value);
    const status = statusForm.elements.status.value;
    const reason = statusForm.elements.reason.value.trim();
    const error = statusForm.querySelector('[data-status-error]');
    statusForm.elements.reason.classList.toggle('is-invalid', !reason);
    error.textContent = reason ? '' : 'Enter a reason for this status update.';
    if (!facility || !reason) return;
    facility.status = status;
    facility.statusReason = status === 'Available' ? '' : reason;
    if (status === 'Available') facility.maintenanceRequestId = '';
    facility.auditTrail.push({ action: `Status set to ${status}`, date: localDateValue(), by: currentOfficer, reason });
    renderRows();
    renderDetail(facility);
    modals.status.instance.hide();
    window.kkToast(`Facility status recorded as ${status}.`);
  }

  function exportFacilities() {
    const exportRows = getFilteredFacilities();
    const csvRows = [
      ['Facility', 'Capacity', 'Operating hours', 'Rate', 'Status'],
      ...exportRows.map((facility) => [
        facility.name, `${facility.capacity} ${facility.capacityUnit}`,
        `${formatTime(facility.operatingStart)} to ${formatTime(facility.operatingEnd)}`,
        `${formatCurrency(facility.rateAmount)} ${facility.rateUnit}`, facility.status,
      ]),
    ];
    const csv = csvRows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'community-facilities.csv';
    link.click();
    URL.revokeObjectURL(url);
    window.kkToast('Facility export downloaded.');
  }

  function renderSelectedDetail() {
    const facility = getFacility(detailFacilityId);
    if (facility) renderDetail(facility);
  }

  function handleDetailAction(event) {
    const action = event.target.closest('[data-facility-action]');
    if (!action) return;
    const facility = getFacility(detailFacilityId);
    if (!facility) return;
    if (action.dataset.facilityAction === 'edit') {
      detailElement.addEventListener('hidden.bs.offcanvas', () => openFacilityForm(facility), { once: true });
      detailDrawer.hide();
    }
    if (action.dataset.facilityAction === 'block') {
      detailElement.addEventListener('hidden.bs.offcanvas', () => openBlockForm(facility), { once: true });
      detailDrawer.hide();
    }
    if (action.dataset.facilityAction === 'status') {
      detailElement.addEventListener('hidden.bs.offcanvas', () => openStatusForm(facility), { once: true });
      detailDrawer.hide();
    }
  }

  mount.querySelector('[data-facilities-add]').addEventListener('click', () => openFacilityForm());
  mount.querySelector('[data-facility-rows]').addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-facility]');
    if (view) openFacility(view.dataset.viewFacility);
  });
  mount.querySelector('[data-facilities-export]').addEventListener('click', exportFacilities);
  mount.querySelector('[data-facility-clear]').addEventListener('click', () => {
    search = '';
    selectedStatus = 'All';
    page = 0;
    searchInput.value = '';
    statusFilter.value = 'All';
    renderRows();
  });
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  previous.addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  next.addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredFacilities().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-facility-sort]').forEach((button) => button.addEventListener('click', () => {
    sortDirection = sortKey === button.dataset.facilitySort ? -sortDirection : 1;
    sortKey = button.dataset.facilitySort;
    renderRows();
  }));
  mount.querySelector('[data-facility-detail-body]').addEventListener('click', (event) => {
    const weekButton = event.target.closest('[data-facility-week]');
    if (weekButton) {
      weekOffset += weekButton.dataset.facilityWeek === 'next' ? 1 : -1;
      const facility = getFacility(detailFacilityId);
      if (facility) renderAvailabilityGrid(facility);
      return;
    }
    const bookingButton = event.target.closest('[data-slot-booking]');
    if (bookingButton) {
      const booking = getReservationEntries(communityId).find((entry) => entry.id === bookingButton.dataset.slotBooking);
      if (booking) window.kkToast(`Booked · ${booking.accountId} · ${formatDate(booking.date)} · ${formatTime(booking.startTime)} to ${formatTime(booking.endTime)}.`);
      return;
    }
    const blockedButton = event.target.closest('[data-slot-reason]');
    if (blockedButton) window.kkToast(`Blocked · ${blockedButton.dataset.slotReason}`);
    handleDetailAction(event);
  });
  facilityForm.addEventListener('submit', saveFacility);
  blockForm.addEventListener('submit', saveBlock);
  statusForm.addEventListener('submit', saveStatus);
  ['startDate', 'endDate', 'startTime', 'endTime'].forEach((field) => {
    blockForm.elements[field].addEventListener('change', updateBlockImpact);
  });
  statusForm.elements.status.addEventListener('change', updateStatusImpact);
  facilityForm.elements.status.addEventListener('change', () => {
    const facility = getFacility(facilityForm.elements.facilityId.value);
    const reasonWrap = facilityForm.querySelector('[data-facility-status-reason-wrap]');
    const status = facilityForm.elements.status.value;
    reasonWrap.hidden = facility
      ? facility.status === status
      : status === 'Available';
  });
  facilityForm.addEventListener('input', (event) => {
    const field = event.target.dataset.facilityField;
    if (!field) return;
    const error = facilityForm.querySelector(`[data-facility-error="${field}"]`);
    if (error) error.textContent = '';
    event.target.classList.remove('is-invalid');
  });

  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };
  window.removeEventListener('kkcommunitychange', window.kkFacilitiesCommunityChange);
  window.kkFacilitiesCommunityChange = () => {
    communityId = getSelectedCommunityId();
    detailFacilityId = '';
    page = 0;
    search = '';
    selectedStatus = 'All';
    searchInput.value = '';
    statusFilter.value = 'All';
    if (detailElement.classList.contains('show')) detailDrawer.hide();
    updateSummary();
    renderRows();
  };
  window.addEventListener('kkcommunitychange', window.kkFacilitiesCommunityChange);
  renderRows();
}

export { initModule };

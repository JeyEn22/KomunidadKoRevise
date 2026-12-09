import { getSelectedCommunityId } from '../shared/community-state.js';
import { getFacilityRecordsForCommunity } from '../facilities/facilities.js';
import { addReservationEntry, getReservationEntries } from '../reservations/reservation-data.js';

const pageSize = 5;
const accountNames = {
  'AG-110': 'Resident', 'AG-114': 'Sofia Cruz', 'AG-115': 'James Reyes', 'AG-117': 'Grace Lim',
  'AG-118': 'Marco Tan', 'AG-119': 'Anna Dela Cruz', 'AG-120': 'Ana Villanueva', 'AG-121': 'Rico Tan',
};
const facilityAliases = { Pavilion: 'Multi-purpose pavilion' };
const requestsByCommunity = new Map();
const summariesByCommunity = new Map();
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function asDate(value) {
  return new Date(`${value}T00:00:00`);
}

function formatDate(value, year = false) {
  const date = asDate(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) }).format(date);
}

function formatTime(value) {
  if (!value) return '';
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 2 })}`;
}

function displayFacility(name) {
  return name === 'Multi-purpose pavilion' ? 'Pavilion' : name;
}

function seedRequests() {
  return [
    { id: 'RR-0152', accountId: 'AG-114', facility: 'Clubhouse', date: '2026-12-20', startTime: '13:00', endTime: '17:00', guests: 40, purpose: 'Birthday party', notes: 'Please arrange tables near the windows.', chargeAmount: 1500, status: 'Pending', paymentStatus: 'Not yet recorded', requestedAt: '2026-12-07 10:12', history: [{ title: 'Request submitted', by: 'Sofia Cruz · AG-114', at: 'Dec 7, 2026 · 10:12 AM' }] },
    { id: 'RR-0150', accountId: 'AG-118', facility: 'Basketball court', date: '2026-12-14', startTime: '16:00', endTime: '18:00', guests: 10, purpose: 'Basketball', notes: '', chargeAmount: 400, status: 'Approved', paymentStatus: 'Recorded in Payment Records', requestedAt: '2026-12-06 09:20', reviewer: 'Maria Lopez', decisionAt: 'Dec 6, 2026 · 2:10 PM', decisionReason: 'No conflict; capacity and hours verified.', history: [{ title: 'Request submitted', by: 'Marco Tan · AG-118', at: 'Dec 6, 2026 · 9:20 AM' }, { title: 'Approved', by: 'Maria Lopez', at: 'Dec 6, 2026 · 2:10 PM', reason: 'No conflict; capacity and hours verified.' }] },
    { id: 'RR-0148', accountId: 'AG-120', facility: 'Clubhouse', date: '2026-12-10', startTime: '12:00', endTime: '16:00', guests: 35, purpose: 'Family event', notes: '', chargeAmount: 1500, status: 'Declined', paymentStatus: 'Not yet recorded', requestedAt: '2026-12-04 11:00', reviewer: 'Maria Lopez', decisionAt: 'Dec 5, 2026 · 9:05 AM', decisionReason: 'The date is not available for bookings.', history: [{ title: 'Request submitted', by: 'Ana Villanueva · AG-120', at: 'Dec 4, 2026 · 11:00 AM' }, { title: 'Declined', by: 'Maria Lopez', at: 'Dec 5, 2026 · 9:05 AM', reason: 'The date is not available for bookings.' }] },
    { id: 'RR-0146', accountId: 'AG-117', facility: 'Multi-purpose pavilion', date: '2026-12-12', startTime: '09:00', endTime: '12:00', guests: 25, purpose: 'Meeting', notes: 'Monthly block meeting.', chargeAmount: 800, status: 'Pending', paymentStatus: 'Not yet recorded', requestedAt: '2026-12-03 14:31', history: [{ title: 'Request submitted', by: 'Grace Lim · AG-117', at: 'Dec 3, 2026 · 2:31 PM' }] },
    { id: 'RR-0141', accountId: 'AG-115', facility: 'Multi-purpose pavilion', date: '2026-11-28', startTime: '09:00', endTime: '12:00', guests: 20, purpose: 'Meeting', notes: '', chargeAmount: 800, status: 'Completed', paymentStatus: 'Recorded in Payment Records', requestedAt: '2026-11-20 08:40', reviewer: 'Maria Lopez', decisionAt: 'Nov 21, 2026 · 10:00 AM', history: [{ title: 'Request submitted', by: 'James Reyes · AG-115', at: 'Nov 20, 2026 · 8:40 AM' }, { title: 'Approved', by: 'Maria Lopez', at: 'Nov 21, 2026 · 10:00 AM' }, { title: 'Marked completed', by: 'Maria Lopez', at: 'Nov 28, 2026 · 12:10 PM' }] },
    { id: 'RR-0139', accountId: 'AG-121', facility: 'Swimming pool', date: '2026-11-25', startTime: '14:00', endTime: '16:00', guests: 6, purpose: 'Swimming', notes: '', chargeAmount: 500, status: 'Cancelled', paymentStatus: 'Not yet recorded', requestedAt: '2026-11-18 17:05', reviewer: 'Maria Lopez', decisionAt: 'Nov 20, 2026 · 8:30 AM', decisionReason: 'Resident schedule changed.', history: [{ title: 'Request submitted', by: 'Rico Tan · AG-121', at: 'Nov 18, 2026 · 5:05 PM' }, { title: 'Cancelled', by: 'Rico Tan · AG-121', at: 'Nov 20, 2026 · 8:30 AM', reason: 'Resident schedule changed.' }] },
    { id: 'RR-0135', accountId: 'AG-119', facility: 'Function hall', date: '2026-11-22', startTime: '18:00', endTime: '22:00', guests: 75, purpose: 'Party', notes: '', chargeAmount: 3000, status: 'Completed', paymentStatus: 'Recorded in Payment Records', requestedAt: '2026-11-10 10:15', reviewer: 'Maria Lopez', decisionAt: 'Nov 11, 2026 · 3:10 PM', history: [{ title: 'Request submitted', by: 'Anna Dela Cruz · AG-119', at: 'Nov 10, 2026 · 10:15 AM' }, { title: 'Approved', by: 'Maria Lopez', at: 'Nov 11, 2026 · 3:10 PM' }, { title: 'Marked completed', by: 'Maria Lopez', at: 'Nov 22, 2026 · 10:10 PM' }] },
  ];
}

function periodHours(rateUnit) {
  const match = String(rateUnit).match(/(\d+(?:\.\d+)?)\s*hours?/i);
  if (/day/i.test(rateUnit)) return 24;
  return match ? Number(match[1]) : 1;
}

function estimateCharge(facility, startTime, endTime) {
  if (!facility || !startTime || !endTime || endTime <= startTime) return 0;
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  const duration = ((endHour * 60 + endMinute) - (startHour * 60 + startMinute)) / 60;
  return Math.round(Number(facility.rateAmount) * duration / periodHours(facility.rateUnit));
}

function overlappingBooking(request, bookings) {
  return bookings.find((booking) => booking.status === 'Approved'
    && booking.id !== request.linkedBookingId
    && booking.requestId !== request.id
    && booking.facility === request.facility
    && booking.date === request.date
    && booking.startTime < request.endTime
    && booking.endTime > request.startTime);
}

function getConflicts(request, facility, bookings) {
  const errors = [];
  if (!facility) return ['Facility settings are unavailable.'];
  const overlapping = overlappingBooking(request, bookings);
  if (overlapping) {
    const conflictingRecord = overlapping.requestId || `an approved booking for ${overlapping.accountId}`;
    errors.push(`Conflicts with ${conflictingRecord} on ${formatDate(overlapping.date)}, ${formatTime(overlapping.startTime)} to ${formatTime(overlapping.endTime)}.`);
  }
  if (facility.blocks.some((block) => request.date >= block.startDate && request.date <= block.endDate
      && block.startTime < request.endTime && block.endTime > request.startTime)) {
    const block = facility.blocks.find((item) => request.date >= item.startDate && request.date <= item.endDate
      && item.startTime < request.endTime && item.endTime > request.startTime);
    errors.push(`Date is blocked: ${block.reason}.`);
  }
  if (request.startTime < facility.operatingStart || request.endTime > facility.operatingEnd) {
    errors.push(`Outside operating hours (${formatTime(facility.operatingStart)} to ${formatTime(facility.operatingEnd)}).`);
  }
  if (Number(request.guests) > Number(facility.capacity)) errors.push(`Guest count exceeds the ${facility.capacity}-guest capacity.`);
  if (facility.status !== 'Available') errors.push(`Facility is ${facility.status.toLocaleLowerCase()}.`);
  const daysUntil = (asDate(request.date) - asDate(localDateValue())) / 86400000;
  if (daysUntil < Number(facility.advanceNotice || 0)) errors.push(`This facility requires ${facility.advanceNotice} days' advance notice.`);
  return errors;
}

function syncApprovedEntry(request, communityId) {
  const entries = getReservationEntries(communityId);
  let booking = request.linkedBookingId ? entries.find((entry) => entry.id === request.linkedBookingId) : null;
  if (request.status === 'Approved') {
    const payload = {
      requestId: request.id, facility: request.facility, accountId: request.accountId, date: request.date,
      startTime: request.startTime, endTime: request.endTime, guests: request.guests, purpose: request.purpose,
      status: 'Approved', chargeAmount: request.chargeAmount, chargeStatus: request.paymentStatus,
    };
    if (booking) Object.assign(booking, payload);
    else {
      booking = addReservationEntry(payload, communityId);
      request.linkedBookingId = booking.id;
    }
  } else if (booking) booking.status = request.status;
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const communityId = getSelectedCommunityId();
  const facilities = getFacilityRecordsForCommunity(communityId);
  const bookings = getReservationEntries(communityId);
  if (!requestsByCommunity.has(communityId)) requestsByCommunity.set(communityId, seedRequests());
  if (!summariesByCommunity.has(communityId)) summariesByCommunity.set(communityId, { pending: 6, approved: 9, declined: 2 });
  const requests = requestsByCommunity.get(communityId);
  const aggregateSummary = summariesByCommunity.get(communityId);
  const approvedFixture = requests.find((request) => request.id === 'RR-0150');
  const sharedApproved = bookings.find((booking) => booking.requestId === approvedFixture.id);
  if (sharedApproved) approvedFixture.linkedBookingId = sharedApproved.id;
  else syncApprovedEntry(approvedFixture, communityId);

  const detailElement = mount.querySelector('#reservation-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const modalMount = document.getElementById('modal-mount');
  const logModalElement = mount.querySelector('#request-log-modal');
  const decisionModalElement = mount.querySelector('#request-decision-modal');
  modalMount.querySelectorAll('.reservation-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalMount.append(logModalElement, decisionModalElement);
  const logModal = bootstrap.Modal.getOrCreateInstance(logModalElement);
  const decisionModal = bootstrap.Modal.getOrCreateInstance(decisionModalElement);
  const logForm = logModalElement.querySelector('#request-log-form');
  const decisionForm = decisionModalElement.querySelector('#request-decision-form');
  const rows = mount.querySelector('[data-request-rows]');
  const searchInput = mount.querySelector('[data-request-search]');
  const facilityFilter = mount.querySelector('[data-request-facility]');
  const statusFilter = mount.querySelector('[data-request-status]');
  const dateFilter = mount.querySelector('[data-request-date]');
  const count = mount.querySelector('[data-request-count]');
  const pageLabel = mount.querySelector('[data-request-page]');
  const roleFilter = mount.querySelector('[data-preview-role]');
  const detailHeading = mount.querySelector('[data-request-detail-heading]');
  const detailBody = mount.querySelector('[data-request-detail-body]');
  const summaryElements = Object.fromEntries([...mount.querySelectorAll('[data-request-summary]')].map((element) => [element.dataset.requestSummary, element]));
  let role = 'admin';
  let selectedRequestId = '';
  let page = 0;
  let search = '';
  let selectedFacility = 'All';
  let selectedStatus = 'All';
  let selectedDate = '';
  let sortKey = '';
  let sortDirection = 1;
  let requestNumber = Math.max(...requests.map((request) => Number(request.id.slice(3)))) + 1;
  let nextAction = '';

  function getRequest(id) {
    return requests.find((request) => request.id === id);
  }

  function getFacility(name) {
    return facilities.find((facility) => facility.name === (facilityAliases[name] || name));
  }

  function filteredRequests() {
    return requests.filter((request) => (role !== 'resident' || request.accountId === 'AG-114')
      && (!search || `${request.id} ${accountNames[request.accountId]} ${request.accountId} ${request.facility} ${request.purpose}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()))
      && (selectedFacility === 'All' || request.facility === selectedFacility || facilityAliases[selectedFacility] === request.facility)
      && (selectedStatus === 'All' || request.status === selectedStatus)
      && (!selectedDate || request.date === selectedDate))
      .sort((left, right) => sortKey
        ? String(left[sortKey] ?? '').localeCompare(String(right[sortKey] ?? ''), undefined, { numeric: true }) * sortDirection
        : right.id.localeCompare(left.id, undefined, { numeric: true }));
  }

  function statusBadge(status) {
    return `<span class="reservation-status reservation-status--${escapeHTML(status.toLocaleLowerCase())}">${escapeHTML(status)}</span>`;
  }

  function renderRows() {
    const filtered = filteredRequests();
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.length ? visible.map((request) => `<tr>
      <td><span class="reservation-primary-cell"><strong>${escapeHTML(request.id)}</strong><small>Facility booking request</small></span></td>
      <td><span class="reservation-requester-cell"><strong>${escapeHTML(accountNames[request.accountId] || 'Resident')}</strong><small>${escapeHTML(request.accountId)} · ${escapeHTML(request.purpose)}</small></span></td>
      <td>${escapeHTML(displayFacility(request.facility))}</td>
      <td>${escapeHTML(formatDate(request.date))} · ${escapeHTML(formatTime(request.startTime))} to ${escapeHTML(formatTime(request.endTime))}</td>
      <td>${escapeHTML(formatCurrency(request.chargeAmount))}</td><td>${statusBadge(request.status)}</td>
      <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-request="${escapeHTML(request.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
    </tr>`).join('') : `<tr><td class="empty-table-state" colspan="7"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching requests</strong><span>Adjust your search or filters and try again.</span></td></tr>`;
    count.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pages}`;
    mount.querySelector('[data-request-prev]').disabled = page === 0;
    mount.querySelector('[data-request-next]').disabled = page >= pages - 1;
  }

  function renderSummary() {
    Object.entries(aggregateSummary).forEach(([key, value]) => { summaryElements[key].textContent = String(value); });
  }

  function conflictMarkup(request) {
    const conflicts = getConflicts(request, getFacility(request.facility), bookings);
    return conflicts.length
      ? `<div class="reservation-conflict reservation-conflict--error" role="alert"><strong>Conflict detected.</strong> ${conflicts.map(escapeHTML).join(' ')}</div>`
      : `<div class="reservation-conflict" role="status"><strong>No conflict.</strong> The slot is open and within operating hours. Guest count is within the ${escapeHTML(getFacility(request.facility)?.capacity || 0)}-guest capacity.</div>`;
  }

  function renderDetail(request) {
    selectedRequestId = request.id;
    const facility = getFacility(request.facility);
    detailHeading.innerHTML = `<div class="reservation-drawer-identity"><p class="eyebrow">Reservation request</p><h2 id="reservation-detail-title">${escapeHTML(request.id)} · ${escapeHTML(displayFacility(request.facility))}</h2><p>${escapeHTML(accountNames[request.accountId] || 'Resident')} · ${escapeHTML(request.accountId)} · ${escapeHTML(formatDate(request.date, true))} · ${escapeHTML(formatTime(request.startTime))} to ${escapeHTML(formatTime(request.endTime))} · ${escapeHTML(request.guests)} guests</p><div class="mt-2">${statusBadge(request.status)}</div></div>`;
    const actions = role === 'resident'
      ? (request.accountId === 'AG-114' && ['Pending', 'Approved'].includes(request.status) ? `<button class="btn btn-outline-danger btn-sm" type="button" data-request-action="cancel">Cancel my request</button>` : '')
      : request.status === 'Pending'
        ? `<button class="btn btn-primary btn-sm" type="button" data-request-action="approve">Approve</button><button class="btn btn-outline-danger btn-sm" type="button" data-request-action="decline">Decline</button>`
        : request.status === 'Approved'
          ? `<button class="btn btn-outline-danger btn-sm" type="button" data-request-action="cancel">Cancel reservation</button><button class="btn btn-outline-secondary btn-sm" type="button" data-request-action="complete">Mark as completed</button>`
          : '';
    const history = request.history.map((item) => `<li><strong>${escapeHTML(item.title)}</strong>${escapeHTML(item.by)} · ${escapeHTML(item.at)}${item.reason ? `<br>Reason: ${escapeHTML(item.reason)}` : ''}</li>`).join('');
    detailBody.innerHTML = `<div class="reservation-detail-actions">${actions}</div>${role === 'resident' ? '' : conflictMarkup(request)}
      <section class="reservation-detail-section"><h3><i class="bi bi-card-text" aria-hidden="true"></i>Request details</h3><dl class="reservation-detail-meta">
        <div><dt>Facility</dt><dd>${escapeHTML(displayFacility(request.facility))}</dd></div><div><dt>Date</dt><dd>${escapeHTML(formatDate(request.date, true))}</dd></div>
        <div><dt>Time</dt><dd>${escapeHTML(formatTime(request.startTime))} to ${escapeHTML(formatTime(request.endTime))}</dd></div><div><dt>Guests</dt><dd>${escapeHTML(request.guests)}</dd></div>
        <div><dt>Purpose</dt><dd>${escapeHTML(request.purpose)}</dd></div><div><dt>Requested by</dt><dd>${escapeHTML(accountNames[request.accountId])} · ${escapeHTML(request.accountId)}</dd></div>
        <div class="reservation-meta-wide"><dt>Resident notes</dt><dd>${escapeHTML(request.notes || 'No notes provided.')}</dd></div>
      </dl></section>
      <section class="reservation-detail-section"><h3><i class="bi bi-receipt" aria-hidden="true"></i>Charges</h3><dl class="reservation-detail-meta">
        <div><dt>Rate</dt><dd>${escapeHTML(formatCurrency(facility?.rateAmount))} ${escapeHTML(facility?.rateUnit || '')}</dd></div><div><dt>Deposit</dt><dd>${facility?.deposit ? escapeHTML(formatCurrency(facility.deposit)) : 'None recorded'}</dd></div>
        <div><dt>Total charge</dt><dd>${escapeHTML(formatCurrency(request.chargeAmount))}</dd></div><div><dt>Payment status</dt><dd>${escapeHTML(request.paymentStatus)}</dd></div>
      </dl><p class="reservation-charge-note">Payment is recorded in <a href="#financial/payments">Payment Records</a>. Charges here are documentation only.</p></section>
      <section class="reservation-detail-section"><h3><i class="bi bi-clock-history" aria-hidden="true"></i>Decision and history</h3><ul class="reservation-history">${history}</ul></section>`;
    detailDrawer.show();
  }

  function updateLiveCheck() {
    const facility = getFacility(logForm.elements.facility.value);
    const request = { facility: facility?.name || logForm.elements.facility.value, date: logForm.elements.date.value, startTime: logForm.elements.startTime.value, endTime: logForm.elements.endTime.value, guests: Number(logForm.elements.guests.value) };
    const check = logForm.querySelector('[data-log-live-check]');
    const charge = logForm.querySelector('[data-log-live-charge]');
    if (!facility || !request.date || !request.startTime || !request.endTime || !request.guests) {
      check.textContent = 'Choose a facility and booking time, then enter guest count to check availability.';
      check.classList.remove('is-conflict');
      charge.textContent = 'Total charge: —';
      return;
    }
    const errors = getConflicts(request, facility, bookings);
    check.textContent = errors.length ? `Conflict detected. ${errors.join(' ')}` : `No conflict. Slot is open; capacity is ${facility.capacity} guests.`;
    check.classList.toggle('is-conflict', errors.length > 0);
    charge.textContent = `Estimated total charge: ${formatCurrency(estimateCharge(facility, request.startTime, request.endTime))}. Payment is recorded separately in Payment Records.`;
  }

  function clearLogErrors() {
    logForm.querySelectorAll('[data-log-error]').forEach((error) => { error.textContent = ''; });
    logForm.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
  }

  function setLogError(field, message) {
    const control = logForm.elements[field];
    control?.classList.add('is-invalid');
    const error = logForm.querySelector(`[data-log-error="${field}"]`);
    if (error) error.textContent = message;
  }

  function openLogForm() {
    logForm.reset();
    clearLogErrors();
    logForm.querySelector('#request-log-title').textContent = role === 'resident' ? 'Request reservation' : 'Log reservation';
    logForm.querySelector('[data-log-resident-wrap]').hidden = role === 'resident';
    logForm.elements.accountId.value = role === 'resident' ? 'AG-114' : '';
    logModalElement.querySelector('.modal-header p').textContent = role === 'resident' ? 'Submit a request for review by designated personnel.' : 'Encode a resident’s facility booking request.';
    logForm.querySelector('button[type="submit"]').textContent = role === 'resident' ? 'Submit request' : 'Save request';
    updateLiveCheck();
    logModal.show();
  }

  function saveRequest(event) {
    event.preventDefault();
    clearLogErrors();
    const data = new FormData(logForm);
    const accountId = role === 'resident' ? 'AG-114' : String(data.get('resident') || '');
    const facility = getFacility(String(data.get('facility') || ''));
    const date = String(data.get('date') || '');
    const startTime = String(data.get('startTime') || '');
    const endTime = String(data.get('endTime') || '');
    const guests = Number(data.get('guests'));
    const purpose = String(data.get('purpose') || '').trim();
    let valid = true;
    if (!accountId) { setLogError('resident', 'Choose a resident account.'); valid = false; }
    if (!facility) { setLogError('facility', 'Choose a facility.'); valid = false; }
    if (!date) { setLogError('date', 'Choose a reservation date.'); valid = false; }
    else if (date < localDateValue()) { setLogError('date', 'Reservation date cannot be in the past.'); valid = false; }
    if (!startTime) { setLogError('startTime', 'Choose a start time.'); valid = false; }
    if (!endTime) { setLogError('endTime', 'Choose an end time.'); valid = false; }
    else if (startTime && endTime <= startTime) { setLogError('endTime', 'End time must be later than start time.'); valid = false; }
    if (!Number.isInteger(guests) || guests < 1) { setLogError('guests', 'Enter at least one guest.'); valid = false; }
    if (!purpose) { setLogError('purpose', 'Enter the reservation purpose.'); valid = false; }
    if (!valid) return;
    const reservation = {
      id: `RR-${String(requestNumber++).padStart(4, '0')}`, accountId, facility: facility.name, date, startTime, endTime, guests,
      purpose, notes: String(data.get('notes') || '').trim(), chargeAmount: estimateCharge(facility, startTime, endTime),
      status: facility.requiresApproval || getConflicts({ facility: facility.name, date, startTime, endTime, guests }, facility, bookings).length ? 'Pending' : 'Approved',
      paymentStatus: 'Not yet recorded',
      requestedAt: new Date().toLocaleString(), history: [{ title: 'Request submitted', by: `${accountNames[accountId] || 'Resident'} · ${accountId}`, at: new Date().toLocaleString() }],
    };
    requests.unshift(reservation);
    if (reservation.status === 'Pending') aggregateSummary.pending += 1;
    else aggregateSummary.approved += 1;
    syncApprovedEntry(reservation, communityId);
    logModal.hide();
    renderSummary();
    renderRows();
    window.kkToast(reservation.status === 'Approved' ? 'Reservation recorded. Slot now shown as Booked in Facilities & Availability.' : 'Reservation request submitted for review.');
  }

  function openDecision(request, action) {
    nextAction = action;
    decisionForm.reset();
    decisionForm.querySelector('[data-decision-error]').textContent = '';
    decisionForm.elements.reason.classList.remove('is-invalid');
    decisionForm.elements.requestId.value = request.id;
    decisionForm.elements.action.value = action;
    const isApproval = action === 'approve';
    decisionModalElement.querySelector('#request-decision-title').textContent = isApproval ? 'Approve reservation' : action === 'decline' ? 'Decline request' : 'Cancel reservation';
    decisionModalElement.querySelector('[data-decision-description]').textContent = isApproval ? `Confirm approval for ${request.id} · ${request.facility}.` : `A reason is required to ${action === 'decline' ? 'decline' : 'cancel'} ${request.id}.`;
    decisionModalElement.querySelector('[data-decision-conflict]').hidden = isApproval;
    const reason = decisionForm.elements.reason;
    reason.required = !isApproval;
    reason.hidden = isApproval;
    decisionModalElement.querySelector('[data-decision-reason-label]').hidden = isApproval;
    decisionModalElement.querySelector('[data-decision-submit]').textContent = isApproval ? 'Approve reservation' : action === 'decline' ? 'Decline request' : 'Cancel reservation';
    if (isApproval) {
      const conflicts = getConflicts(request, getFacility(request.facility), bookings);
      if (conflicts.length) {
        const banner = decisionModalElement.querySelector('[data-decision-conflict]');
        banner.textContent = `Approval is blocked. ${conflicts.join(' ')}`;
        banner.hidden = false;
        decisionModalElement.querySelector('[data-decision-submit]').disabled = true;
      } else decisionModalElement.querySelector('[data-decision-submit]').disabled = false;
    } else decisionModalElement.querySelector('[data-decision-submit]').disabled = false;
    decisionModal.show();
  }

  function saveDecision(event) {
    event.preventDefault();
    const request = getRequest(decisionForm.elements.requestId.value);
    if (!request) return;
    const action = nextAction;
    const reason = String(decisionForm.elements.reason.value || '').trim();
    const error = decisionForm.querySelector('[data-decision-error]');
    if (action !== 'approve' && !reason) {
      decisionForm.elements.reason.classList.add('is-invalid');
      error.textContent = 'Enter a reason to continue.';
      return;
    }
    if (action === 'approve' && getConflicts(request, getFacility(request.facility), bookings).length) return;
    const previousStatus = request.status;
    request.status = action === 'approve' ? 'Approved' : action === 'decline' ? 'Declined' : 'Cancelled';
    if (action === 'approve') { aggregateSummary.pending = Math.max(0, aggregateSummary.pending - 1); aggregateSummary.approved += 1; }
    if (action === 'decline') { aggregateSummary.pending = Math.max(0, aggregateSummary.pending - 1); aggregateSummary.declined += 1; }
    if (action === 'cancel' && previousStatus === 'Pending') aggregateSummary.pending = Math.max(0, aggregateSummary.pending - 1);
    if (action === 'cancel' && previousStatus === 'Approved') aggregateSummary.approved = Math.max(0, aggregateSummary.approved - 1);
    request.reviewer = role === 'resident' ? `${accountNames[request.accountId]} · ${request.accountId}` : 'Maria Lopez';
    request.decisionAt = new Date().toLocaleString();
    request.decisionReason = reason;
    request.history.push({ title: action === 'approve' ? 'Approved' : action === 'decline' ? 'Declined' : 'Cancelled', by: request.reviewer, at: request.decisionAt, reason });
    syncApprovedEntry(request, communityId);
    decisionModal.hide();
    renderSummary();
    renderRows();
    renderDetail(request);
    window.kkToast(action === 'approve' ? 'Slot now shown as Booked in Facilities & Availability.' : `${request.id} ${action === 'decline' ? 'declined' : 'cancelled'} with reason recorded.`);
  }

  mount.querySelector('[data-request-add]').addEventListener('click', openLogForm);
  mount.querySelector('[data-request-rows]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-view-request]');
    if (button) renderDetail(getRequest(button.dataset.viewRequest));
  });
  detailBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-request-action]');
    if (!button) return;
    const request = getRequest(selectedRequestId);
    const action = button.dataset.requestAction;
    if (action === 'complete') {
      request.status = 'Completed';
      aggregateSummary.approved = Math.max(0, aggregateSummary.approved - 1);
      request.history.push({ title: 'Marked as completed', by: 'Maria Lopez', at: new Date().toLocaleString() });
      syncApprovedEntry(request, communityId);
      renderSummary();
      renderRows();
      renderDetail(request);
      window.kkToast(`${request.id} marked as completed.`);
    } else openDecision(request, action);
  });
  roleFilter.addEventListener('change', () => {
    role = roleFilter.value;
    mount.querySelector('[data-request-add-label]').textContent = role === 'resident' ? 'Request reservation' : 'Log reservation';
    page = 0;
    renderRows();
    if (detailElement.classList.contains('show')) detailDrawer.hide();
  });
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  facilityFilter.addEventListener('change', () => { selectedFacility = facilityFilter.value; page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  dateFilter.addEventListener('change', () => { selectedDate = dateFilter.value; page = 0; renderRows(); });
  mount.querySelector('[data-request-clear]').addEventListener('click', () => {
    search = ''; selectedFacility = 'All'; selectedStatus = 'All'; selectedDate = ''; page = 0;
    searchInput.value = ''; facilityFilter.value = 'All'; statusFilter.value = 'All'; dateFilter.value = '';
    renderRows();
  });
  mount.querySelector('[data-request-prev]').addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  mount.querySelector('[data-request-next]').addEventListener('click', () => { if ((page + 1) * pageSize < filteredRequests().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-request-sort]').forEach((button) => button.addEventListener('click', () => {
    sortDirection = sortKey === button.dataset.requestSort ? -sortDirection : 1;
    sortKey = button.dataset.requestSort;
    renderRows();
  }));
  mount.querySelector('[data-request-export]').addEventListener('click', () => {
    const lines = [['Request', 'Account', 'Facility', 'Date', 'Start', 'End', 'Charge', 'Status'], ...filteredRequests().map((request) => [request.id, request.accountId, request.facility, request.date, request.startTime, request.endTime, request.chargeAmount, request.status])];
    const csv = lines.map((line) => line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'reservation-requests.csv'; link.click(); URL.revokeObjectURL(url);
    window.kkToast('Reservation request export downloaded.');
  });
  logForm.addEventListener('submit', saveRequest);
  logForm.addEventListener('input', (event) => {
    const name = event.target.name;
    if (name && logForm.querySelector(`[data-log-error="${name}"]`)) {
      logForm.querySelector(`[data-log-error="${name}"]`).textContent = '';
      event.target.classList.remove('is-invalid');
    }
    updateLiveCheck();
  });
  logForm.addEventListener('change', updateLiveCheck);
  decisionForm.addEventListener('submit', saveDecision);
  renderSummary();
  renderRows();
}

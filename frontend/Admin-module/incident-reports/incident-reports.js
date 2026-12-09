import { getSelectedCommunityId } from '../shared/community-state.js';

const pageSize = 5;
const currentOfficer = 'Maria Lopez';
const reporterNames = {
  'security-carlos': 'Security',
  'resident-sofia': 'Sofia Cruz',
  'resident-james': 'James Reyes',
  'resident-marco': 'Marco Tan',
  'resident-grace': 'Grace Lim',
  'resident-anna': 'Anna Dela Cruz',
};
let nextIncidentNumber = 48;
function historyEntry(status, action, actor, at, note = '') {
  return { status, action, actor, at, note };
}

function accessEntry(user, action, at) {
  return { user, action, at };
}

function makeIncident({
  incidentNo, title, type, location, occurredAt, severity, status, reporterId,
  description, personInvolved = '', attachments = [], actionsTaken = [],
  history = [], accessLog = [], assignedTo = '', assignmentNote = '',
  relatedVisitor = '', cameraArea = '', vehicleSticker = '', maintenanceReferral = null,
}) {
  return {
    id: incidentNo.toLowerCase(),
    incidentNo,
    title,
    type,
    location,
    occurredAt,
    severity,
    status,
    reporterId,
    reporterName: reporterNames[reporterId] || 'Security',
    description,
    personInvolved,
    attachments,
    actionsTaken,
    history,
    accessLog,
    assignedTo,
    assignmentNote,
    relatedVisitor,
    cameraArea,
    vehicleSticker,
    maintenanceReferral,
    communityId: 'aster-grove',
  };
}

const incidents = [
  makeIncident({
    incidentNo: 'IR-0047', title: 'Suspicious person near gate', type: 'Suspicious activity',
    location: 'Main gate', occurredAt: '2026-12-07T21:40', severity: 'High', status: 'Under review',
    reporterId: 'security-carlos',
    description: 'Security personnel documented an unfamiliar person waiting near the main gate. No access decision was made from this report; the on-duty team recorded the observation for officer review.',
    personInvolved: 'Description recorded by reporting personnel; identity not verified.',
    attachments: [{ filename: 'main-gate-area-reference.jpg', at: '2026-12-07T21:40' }],
    assignedTo: 'Carlos Mendoza',
    relatedVisitor: 'VL-2112', cameraArea: 'Main gate camera', vehicleSticker: 'VEH-042',
    actionsTaken: [
      { action: 'Observation recorded and forwarded to the duty officer', respondedBy: 'Carlos Mendoza', at: '2026-12-07T22:05', note: 'Follow-up is assigned to authorized security personnel.' },
    ],
    history: [
      historyEntry('Reported', 'Report logged', 'Security personnel', '2026-12-07T21:40'),
      historyEntry('Under review', 'Review assigned', 'Maria Lopez', '2026-12-08T07:15', 'Officer review is in progress.'),
    ],
    accessLog: [
      accessEntry('Maria Lopez', 'Updated status', '2026-12-08T07:15'),
      accessEntry('Carlos Mendoza', 'Viewed report', '2026-12-07T22:05'),
    ],
  }),
  makeIncident({
    incidentNo: 'IR-0045', title: 'Vandalism on perimeter wall', type: 'Vandalism',
    location: 'Blk 10 · Wall', occurredAt: '2026-12-05T06:15', severity: 'Medium', status: 'Action recorded',
    reporterId: 'resident-james',
    description: 'A resident reported fresh markings on a section of the perimeter wall near Block 10.',
    personInvolved: 'No person identified in the report.',
    attachments: [{ filename: 'wall-blk10-report.jpg', at: '2026-12-05T06:15' }],
    assignedTo: 'Rogelio Cruz', cameraArea: 'North perimeter camera',
    actionsTaken: [
      { action: 'Area condition documented and maintenance referral requested', respondedBy: 'Rogelio Cruz', at: '2026-12-05T08:10', note: 'No footage was accessed or stored in this preview.' },
    ],
    history: [
      historyEntry('Reported', 'Report logged', 'James Reyes', '2026-12-05T06:15'),
      historyEntry('Under review', 'Review started', 'Rogelio Cruz', '2026-12-05T07:00'),
      historyEntry('Action recorded', 'Action documented', 'Rogelio Cruz', '2026-12-05T08:10', 'Area condition documented.'),
    ],
    accessLog: [accessEntry('Rogelio Cruz', 'Recorded action', '2026-12-05T08:10')],
  }),
  makeIncident({
    incidentNo: 'IR-0041', title: 'Noise complaint after hours', type: 'Noise',
    location: 'Blk 03 · Lot 08', occurredAt: '2026-12-01T23:30', severity: 'Low', status: 'Closed',
    reporterId: 'resident-sofia',
    description: 'A resident reported loud noise near the listed location after quiet hours.',
    personInvolved: 'Not recorded.',
    history: [
      historyEntry('Reported', 'Report logged', 'Sofia Cruz', '2026-12-01T23:30'),
      historyEntry('Under review', 'Report reviewed', 'Maria Lopez', '2026-12-02T08:00'),
      historyEntry('Closed', 'Closed with reason', 'Maria Lopez', '2026-12-02T08:30', 'Officer follow-up was documented and no further action was requested.'),
    ],
    accessLog: [accessEntry('Maria Lopez', 'Closed report', '2026-12-02T08:30')],
  }),
  makeIncident({
    incidentNo: 'IR-0039', title: 'Illegally parked vehicle', type: 'Parking violation',
    location: 'Blk 07 · Road 1', occurredAt: '2026-11-28T15:10', severity: 'Low', status: 'Closed',
    reporterId: 'security-carlos',
    description: 'Security personnel recorded a vehicle blocking part of the shared road near Block 07.',
    personInvolved: 'Vehicle details recorded in the related parking note.',
    history: [
      historyEntry('Reported', 'Report logged', 'Security personnel', '2026-11-28T15:10'),
      historyEntry('Action recorded', 'Action documented', 'Carlos Mendoza', '2026-11-28T15:40', 'Parking concern was noted for the vehicle record.'),
      historyEntry('Closed', 'Closed with reason', 'Maria Lopez', '2026-11-28T16:05', 'The report and officer follow-up were documented.'),
    ],
    accessLog: [accessEntry('Maria Lopez', 'Closed report', '2026-11-28T16:05')],
    vehicleSticker: 'VEH-038',
  }),
  makeIncident({
    incidentNo: 'IR-0036', title: 'Attempted entry at back gate', type: 'Trespassing',
    location: 'Back gate', occurredAt: '2026-11-24T02:20', severity: 'High', status: 'Reported',
    reporterId: 'security-carlos',
    description: 'Security personnel recorded an attempted entry at the back gate for authorized officer review.',
    personInvolved: 'Person involved details were not confirmed by the reporter.',
    cameraArea: 'Back gate camera',
    history: [historyEntry('Reported', 'Report logged', 'Security personnel', '2026-11-24T02:20')],
    accessLog: [accessEntry('Carlos Mendoza', 'Viewed report', '2026-11-24T02:35')],
  }),
  makeIncident({
    incidentNo: 'IR-0033', title: 'Small fire near garbage area', type: 'Fire or hazard',
    location: 'Blk 05', occurredAt: '2026-11-20T16:50', severity: 'High', status: 'Action recorded',
    reporterId: 'security-carlos',
    description: 'Security personnel documented a small fire near the garbage area and recorded the follow-up reported by the authorized responder.',
    personInvolved: 'Not recorded.',
    attachments: [{ filename: 'blk05-area-condition.jpg', at: '2026-11-20T16:50' }],
    actionsTaken: [
      { action: 'Area condition and follow-up were documented', respondedBy: 'Carlos Mendoza', at: '2026-11-20T17:10', note: 'This entry records reported actions only; the system did not respond to or control the incident.' },
    ],
    history: [
      historyEntry('Reported', 'Report logged', 'Security personnel', '2026-11-20T16:50'),
      historyEntry('Action recorded', 'Follow-up documented', 'Carlos Mendoza', '2026-11-20T17:10'),
    ],
    accessLog: [accessEntry('Carlos Mendoza', 'Recorded action', '2026-11-20T17:10')],
  }),
  makeIncident({
    incidentNo: 'IR-0030', title: 'Missing package report', type: 'Theft',
    location: 'Blk 02 · Lot 06', occurredAt: '2026-11-17T13:05', severity: 'Medium', status: 'Under review',
    reporterId: 'resident-sofia',
    description: 'A resident reported a package that could not be located after a delivery notification.',
    personInvolved: 'No person identified in the report.',
    relatedVisitor: 'VL-2094',
    history: [
      historyEntry('Reported', 'Report logged', 'Sofia Cruz', '2026-11-17T13:05'),
      historyEntry('Under review', 'Review assigned', 'Maria Lopez', '2026-11-17T14:00', 'Related delivery entry is being reviewed by authorized personnel.'),
    ],
    accessLog: [accessEntry('Maria Lopez', 'Viewed report', '2026-11-17T14:00')],
  }),
];

const statsByCommunity = new Map([
  ['aster-grove', { reported: 14, review: 4, action: 6, closed: 4 }],
]);

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function localDateTimeValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function formatDateTime(value, includeYear = true) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {}),
    hour: 'numeric', minute: '2-digit',
  }).format(date);
}

function getStats(communityId) {
  if (!statsByCommunity.has(communityId)) {
    statsByCommunity.set(communityId, { reported: 0, review: 0, action: 0, closed: 0 });
  }
  return statsByCommunity.get(communityId);
}

function statusKey(status) {
  return {
    'Under review': 'review',
    'Action recorded': 'action',
    Closed: 'closed',
  }[status] || '';
}

function renderSeverity(severity) {
  return `<span class="incident-severity incident-severity--${severity.toLocaleLowerCase()}">${escapeHTML(severity)}</span>`;
}

function renderStatus(status) {
  const slug = status.toLocaleLowerCase().replace(/\s+/g, '-');
  return `<span class="incident-status incident-status--${slug}">${escapeHTML(status)}</span>`;
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElements = [...mount.querySelectorAll('.incident-modal')];
  modalMount.querySelectorAll('.incident-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const detailElement = mount.querySelector('#incident-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const logModalElement = modalMount.querySelector('#incident-log-modal');
  const actionModalElement = modalMount.querySelector('#incident-action-modal');
  const statusModalElement = modalMount.querySelector('#incident-status-modal');
  const assignModalElement = modalMount.querySelector('#incident-assign-modal');
  const maintenanceModalElement = modalMount.querySelector('#incident-maintenance-modal');
  const logModal = bootstrap.Modal.getOrCreateInstance(logModalElement);
  const actionModal = bootstrap.Modal.getOrCreateInstance(actionModalElement);
  const statusModal = bootstrap.Modal.getOrCreateInstance(statusModalElement);
  const assignModal = bootstrap.Modal.getOrCreateInstance(assignModalElement);
  const maintenanceModal = bootstrap.Modal.getOrCreateInstance(maintenanceModalElement);
  const logForm = logModalElement.querySelector('#incident-log-form');
  const actionForm = actionModalElement.querySelector('#incident-action-form');
  const statusForm = statusModalElement.querySelector('#incident-status-form');
  const assignForm = assignModalElement.querySelector('#incident-assign-form');
  const maintenanceForm = maintenanceModalElement.querySelector('#incident-maintenance-form');
  const roleFilter = mount.querySelector('[data-incident-role]');
  const rows = mount.querySelector('[data-incident-rows]');
  const resultCount = mount.querySelector('[data-incident-result-count]');
  const pageLabel = mount.querySelector('[data-incident-page]');
  const previous = mount.querySelector('[data-incident-prev]');
  const next = mount.querySelector('[data-incident-next]');
  const searchInput = mount.querySelector('[data-incident-search]');
  const typeFilter = mount.querySelector('[data-incident-type]');
  const severityFilter = mount.querySelector('[data-incident-severity]');
  const statusFilter = mount.querySelector('[data-incident-status]');
  const reporterSelect = logForm.querySelector('[name="reporterId"]');
  const reporterField = logForm.querySelector('[data-reporter-field]');
  const personField = logForm.querySelector('[data-person-field]');
  const summaryFields = Object.fromEntries([...mount.querySelectorAll('[data-incident-summary]')].map((element) => [element.dataset.incidentSummary, element]));

  let communityId = getSelectedCommunityId();
  let role = 'admin';
  let page = 0;
  let search = '';
  let selectedType = 'All';
  let selectedSeverity = 'All';
  let selectedStatus = 'All';
  let sortKey = '';
  let sortDirection = 1;
  let detailId = '';

  function getCurrentIncident(id = detailId) {
    return incidents.find((incident) => incident.id === id && incident.communityId === communityId);
  }

  function currentActor() {
    return role === 'resident' ? 'Sofia Cruz' : role === 'security' ? 'Carlos Mendoza' : currentOfficer;
  }

  function updateSummary() {
    const stats = getStats(communityId);
    Object.entries(stats).forEach(([key, value]) => {
      if (summaryFields[key]) summaryFields[key].textContent = String(value);
    });
  }

  function changeStatus(incident, nextStatus, actor, at, note = '') {
    const previousKey = statusKey(incident.status);
    const nextKey = statusKey(nextStatus);
    const stats = getStats(incident.communityId);
    if (previousKey && previousKey !== nextKey) stats[previousKey] = Math.max(0, stats[previousKey] - 1);
    if (nextKey && previousKey !== nextKey) stats[nextKey] += 1;
    incident.status = nextStatus;
    incident.history.push(historyEntry(nextStatus, 'Status updated', actor, at, note));
  }

  function recordAccess(incident, action, actor = currentActor(), at = localDateTimeValue()) {
    incident.accessLog.unshift(accessEntry(actor, action, at));
  }

  function visibleIncidents() {
    return incidents.filter((incident) => {
      if (incident.communityId !== communityId) return false;
      if (role === 'resident' && incident.reporterId !== 'resident-sofia') return false;
      return true;
    });
  }

  function filteredIncidents() {
    const query = search.toLocaleLowerCase();
    const filtered = visibleIncidents().filter((incident) => {
      const matchesSearch = !query || [
        incident.incidentNo, incident.title, incident.type, incident.location, incident.reporterName,
      ].some((value) => value.toLocaleLowerCase().includes(query));
      return matchesSearch
        && (selectedType === 'All' || incident.type === selectedType)
        && (selectedSeverity === 'All' || incident.severity === selectedSeverity)
        && (selectedStatus === 'All' || incident.status === selectedStatus);
    });
    if (sortKey) {
      filtered.sort((left, right) => {
        const leftValue = left[sortKey] || '';
        const rightValue = right[sortKey] || '';
        return String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true }) * sortDirection;
      });
    } else {
      filtered.sort((left, right) => right.occurredAt.localeCompare(left.occurredAt));
    }
    return filtered;
  }

  function renderRows() {
    const filtered = filteredIncidents();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.map((incident) => `<tr>
      <td><span class="incident-report-code">${escapeHTML(incident.incidentNo)}</span></td>
      <td><strong>${escapeHTML(incident.title)}</strong><small>${escapeHTML(incident.type)}</small></td>
      <td>${escapeHTML(incident.location)}</td>
      <td>${escapeHTML(formatDateTime(incident.occurredAt))}</td>
      <td>${renderSeverity(incident.severity)}</td>
      <td>${renderStatus(incident.status)}</td>
      <td class="text-end"><button class="btn btn-outline-primary btn-sm" type="button" data-view-incident="${escapeHTML(incident.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
    </tr>`).join('');
    const start = filtered.length ? page * pageSize + 1 : 0;
    const end = Math.min((page + 1) * pageSize, filtered.length);
    resultCount.textContent = `Showing ${start}-${end} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.disabled = page === 0;
    next.disabled = page >= pageCount - 1;
  }

  function renderReportDetails(incident) {
    const person = role === 'resident' ? '' : `<div><dt>Person involved</dt><dd>${escapeHTML(incident.personInvolved || 'Not recorded')}</dd></div>`;
    const assigned = role === 'resident' ? '' : `<div><dt>Assigned to</dt><dd>${escapeHTML(incident.assignedTo || 'Not assigned')}</dd></div>`;
    const photos = incident.attachments.length
      ? incident.attachments.map((file) => `<div class="incident-photo-placeholder"><i class="bi bi-image" aria-hidden="true"></i><span>${escapeHTML(file.filename)}</span><small>${escapeHTML(formatDateTime(file.at))}</small></div>`).join('')
      : '<p class="small text-secondary mb-0">No image attachments recorded.</p>';
    return `<section class="incident-detail-section">
      <h3><i class="bi bi-file-earmark-text" aria-hidden="true"></i>Report details</h3>
      <p class="incident-detail-description">${escapeHTML(incident.description)}</p>
      <dl class="incident-detail-meta">
        <div><dt>Location</dt><dd>${escapeHTML(incident.location)}</dd></div>
        <div><dt>Date and time</dt><dd>${escapeHTML(formatDateTime(incident.occurredAt))}</dd></div>
        <div><dt>Reported by</dt><dd>${escapeHTML(incident.reporterName)}</dd></div>
        <div><dt>Type</dt><dd>${escapeHTML(incident.type)}</dd></div>
        <div><dt>Severity</dt><dd>${renderSeverity(incident.severity)}</dd></div>
        ${assigned}${person}
        ${role === 'resident' || !incident.assignmentNote ? '' : `<div class="incident-meta-wide"><dt>Assignment note</dt><dd>${escapeHTML(incident.assignmentNote)}</dd></div>`}
      </dl>
      <h4 class="incident-subheading mt-3">Attachments</h4>
      <div class="incident-photo-grid">${photos}</div>
    </section>`;
  }

  function renderActions(incident) {
    const actions = incident.actionsTaken.length
      ? incident.actionsTaken.map((entry) => `<li>
          <span class="incident-timeline-marker" aria-hidden="true"></span>
          <div class="incident-timeline-content"><strong>${escapeHTML(entry.action)}</strong><small>${escapeHTML(formatDateTime(entry.at))} · ${escapeHTML(entry.respondedBy)}</small><p class="incident-action-note">${escapeHTML(entry.note)}</p></div>
        </li>`).join('')
      : '<p class="small text-secondary mb-0">No actions have been recorded.</p>';
    const history = incident.history.map((entry) => `<li class="${entry.status === incident.status ? 'is-current' : ''}">
        <span class="incident-timeline-marker" aria-hidden="true"></span>
        <div class="incident-timeline-content"><strong>${escapeHTML(entry.status)}</strong><small>${escapeHTML(entry.action)} · ${escapeHTML(entry.actor)} · ${escapeHTML(formatDateTime(entry.at))}</small>${entry.note ? `<p class="incident-action-note">${escapeHTML(entry.note)}</p>` : ''}</div>
      </li>`).join('');
    return `<section class="incident-detail-section">
      <h3><i class="bi bi-journal-text" aria-hidden="true"></i>Actions taken</h3>
      <ul class="incident-timeline">${actions}</ul>
      <h4 class="incident-subheading mt-3">Status timeline</h4>
      <ul class="incident-timeline">${history}</ul>
    </section>`;
  }

  function renderResidentTimeline(incident) {
    return `<section class="incident-detail-section">
      <h3><i class="bi bi-clock-history" aria-hidden="true"></i>Status timeline</h3>
      <ul class="incident-timeline">${incident.history.map((entry) => `<li class="${entry.status === incident.status ? 'is-current' : ''}">
        <span class="incident-timeline-marker" aria-hidden="true"></span>
        <div class="incident-timeline-content"><strong>${escapeHTML(entry.status)}</strong><small>${escapeHTML(formatDateTime(entry.at))}</small></div>
      </li>`).join('')}</ul>
    </section>`;
  }

  function renderRelatedRecords(incident) {
    const items = [];
    if (incident.relatedVisitor) items.push(`<li><i class="bi bi-person-lines-fill me-2" aria-hidden="true"></i>Visitor or delivery log: <a href="#visitors">${escapeHTML(incident.relatedVisitor)}</a></li>`);
    if (incident.cameraArea) items.push(`<li><i class="bi bi-camera me-2" aria-hidden="true"></i>Camera area: ${escapeHTML(incident.cameraArea)} <span class="text-secondary">(reference only)</span></li>`);
    if (incident.vehicleSticker) items.push(`<li><i class="bi bi-car-front me-2" aria-hidden="true"></i>Vehicle sticker record: ${escapeHTML(incident.vehicleSticker)}</li>`);
    if (incident.maintenanceReferral) {
      items.push(`<li><i class="bi bi-wrench-adjustable me-2" aria-hidden="true"></i><a href="#concerns/maintenance">Referred to Maintenance Requests</a><small class="d-block ms-4">${escapeHTML(incident.maintenanceReferral.reason)}</small></li>`);
    }
    if (!items.length) items.push('<li class="text-secondary">No related records listed.</li>');
    return `<section class="incident-detail-section">
      <h3><i class="bi bi-link-45deg" aria-hidden="true"></i>Related records</h3>
      <ul class="incident-related-list">${items.join('')}</ul>
    </section>`;
  }

  function renderAccessLog(incident) {
    const entries = incident.accessLog.length
      ? incident.accessLog.map((entry) => `<li><span><strong>${escapeHTML(entry.user)}</strong> · ${escapeHTML(entry.action)}</span><time>${escapeHTML(formatDateTime(entry.at))}</time></li>`).join('')
      : '<li>No access events recorded.</li>';
    return `<section class="incident-detail-section">
      <h3><i class="bi bi-shield-lock" aria-hidden="true"></i>Access log</h3>
      <ul class="incident-access-log">${entries}</ul>
    </section>`;
  }

  function renderDetail(incident) {
    const heading = mount.querySelector('[data-incident-detail-heading]');
    const body = mount.querySelector('[data-incident-detail-body]');
    const reportedBy = incident.reporterId === 'security-carlos' ? 'Security' : incident.reporterName;
    heading.innerHTML = `<span class="incident-detail-kicker">Incident report</span>
      <h2 id="incident-detail-title">${escapeHTML(incident.incidentNo)} · ${escapeHTML(incident.title)}</h2>
      <p>${renderStatus(incident.status)}<span>${escapeHTML(formatDateTime(incident.occurredAt))} · ${escapeHTML(incident.location)} · Reported by ${escapeHTML(reportedBy)}</span></p>`;
    const actions = [];
    if (role === 'admin' || role === 'security') {
      actions.push('<button class="btn btn-outline-primary btn-sm" type="button" data-incident-action="add"><i class="bi bi-journal-plus me-1" aria-hidden="true"></i>Add action</button>');
      actions.push('<button class="btn btn-outline-primary btn-sm" type="button" data-incident-action="status"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Update status</button>');
    }
    if (role === 'admin') {
      actions.push('<button class="btn btn-outline-secondary btn-sm" type="button" data-incident-action="assign"><i class="bi bi-person-plus me-1" aria-hidden="true"></i>Assign</button>');
      actions.push('<button class="btn btn-outline-danger btn-sm" type="button" data-incident-action="maintenance"><i class="bi bi-wrench-adjustable me-1" aria-hidden="true"></i>Move to maintenance request</button>');
    }
    body.innerHTML = `${actions.length ? `<div class="incident-detail-actions">${actions.join('')}</div>` : ''}
      ${renderReportDetails(incident)}
      ${role === 'resident' ? renderResidentTimeline(incident) : `${renderActions(incident)}${renderRelatedRecords(incident)}${renderAccessLog(incident)}`}
      <p class="incident-disclaimer"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>This record documents reported information and actions taken. The system does not respond to incidents.</p>`;
  }

  function openDetail(id) {
    const incident = incidents.find((item) => item.id === id && item.communityId === communityId);
    if (!incident) return;
    if (role === 'resident' && incident.reporterId !== 'resident-sofia') return;
    detailId = id;
    recordAccess(incident, 'Viewed report');
    renderDetail(incident);
    detailDrawer.show();
  }

  function clearLogErrors() {
    logForm.querySelectorAll('[data-incident-error]').forEach((error) => {
      error.textContent = '';
      error.hidden = true;
    });
    logForm.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
  }

  function validateLogForm() {
    clearLogErrors();
    const requiredFields = [
      ['title', 'Enter an incident title.'],
      ['type', 'Choose an incident type.'],
      ['severity', 'Choose a severity.'],
      ['location', 'Enter the incident location.'],
      ['occurredAt', 'Enter the date and time.'],
      ['description', 'Describe what was reported.'],
      ...(role === 'resident' ? [] : [['reporterId', 'Choose who reported the incident.']]),
    ];
    let firstInvalid = null;
    requiredFields.forEach(([name, message]) => {
      const field = logForm.elements.namedItem(name);
      if (String(field.value || '').trim()) return;
      const error = logForm.querySelector(`[data-incident-error="${name}"]`);
      error.textContent = message;
      error.hidden = false;
      field.classList.add('is-invalid');
      if (!firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function openLogForm() {
    logForm.reset();
    clearLogErrors();
    logForm.elements.namedItem('occurredAt').value = localDateTimeValue();
    logForm.querySelector('#incident-log-title').textContent = role === 'resident' ? 'Submit report' : 'Log incident';
    logForm.querySelector('[data-incident-form-intro]').textContent = role === 'resident'
      ? 'Submit a report for authorized personnel to review.'
      : 'Record a security-related report and documented details.';
    logForm.querySelector('[data-incident-save]').textContent = role === 'resident' ? 'Submit report' : 'Save report';
    reporterField.hidden = role === 'resident';
    personField.hidden = role === 'resident';
    reporterSelect.required = role !== 'resident';
    reporterSelect.value = role === 'resident' ? 'resident-sofia' : 'security-carlos';
    logModal.show();
  }

  function createIncident(event) {
    event.preventDefault();
    if (!validateLogForm()) return;
    const formData = new FormData(logForm);
    const reporterId = role === 'resident' ? 'resident-sofia' : String(formData.get('reporterId'));
    const now = localDateTimeValue();
    const number = `IR-${String(nextIncidentNumber++).padStart(4, '0')}`;
    const attachments = [...logForm.elements.namedItem('attachments').files].map((file) => ({
      filename: file.name,
      at: String(formData.get('occurredAt')),
    }));
    const incident = makeIncident({
      incidentNo: number,
      title: String(formData.get('title')).trim(),
      type: String(formData.get('type')),
      location: String(formData.get('location')).trim(),
      occurredAt: String(formData.get('occurredAt')),
      severity: String(formData.get('severity')),
      status: 'Reported',
      reporterId,
      description: String(formData.get('description')).trim(),
      personInvolved: role === 'resident' ? '' : String(formData.get('personInvolved') || '').trim(),
      attachments,
      history: [historyEntry('Reported', 'Report logged', reporterNames[reporterId], now)],
      accessLog: [accessEntry(currentActor(), 'Created report', now)],
    });
    incident.communityId = communityId;
    incidents.unshift(incident);
    getStats(communityId).reported += 1;
    updateSummary();
    search = '';
    searchInput.value = '';
    selectedType = 'All';
    selectedSeverity = 'All';
    selectedStatus = 'All';
    typeFilter.value = 'All';
    severityFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
    logModal.hide();
    window.kkToast(`${incident.incidentNo} report recorded.`);
  }

  function openActionForm(incident) {
    actionForm.reset();
    actionForm.elements.namedItem('incidentId').value = incident.id;
    actionForm.elements.namedItem('respondedBy').value = role === 'security' ? 'Carlos Mendoza' : '';
    actionForm.elements.namedItem('at').value = localDateTimeValue();
    actionModal.show();
  }

  function addAction(event) {
    event.preventDefault();
    if (!actionForm.reportValidity()) return;
    const incident = getCurrentIncident(actionForm.elements.namedItem('incidentId').value);
    if (!incident) return;
    const formData = new FormData(actionForm);
    const at = String(formData.get('at'));
    const action = String(formData.get('action')).trim();
    const respondedBy = String(formData.get('respondedBy'));
    const note = String(formData.get('note')).trim();
    incident.actionsTaken.unshift({ action, respondedBy, at, note });
    changeStatus(incident, 'Action recorded', respondedBy, at, action);
    recordAccess(incident, 'Recorded action', currentActor());
    updateSummary();
    renderRows();
    renderDetail(incident);
    actionModal.hide();
    window.kkToast(`${incident.incidentNo} action recorded.`);
  }

  function openStatusForm(incident) {
    statusForm.reset();
    statusForm.elements.namedItem('incidentId').value = incident.id;
    statusForm.elements.namedItem('status').value = incident.status;
    statusForm.querySelector('[data-status-error]').textContent = '';
    statusForm.querySelector('[data-status-error]').hidden = true;
    statusForm.elements.namedItem('reason').classList.remove('is-invalid');
    statusModal.show();
  }

  function updateStatus(event) {
    event.preventDefault();
    const incident = getCurrentIncident(statusForm.elements.namedItem('incidentId').value);
    if (!incident) return;
    const nextStatus = statusForm.elements.namedItem('status').value;
    const reasonField = statusForm.elements.namedItem('reason');
    const reason = reasonField.value.trim();
    const error = statusForm.querySelector('[data-status-error]');
    error.hidden = true;
    error.textContent = '';
    reasonField.classList.remove('is-invalid');
    if (nextStatus === 'Closed' && !reason) {
      error.textContent = 'Enter a reason or resolution summary before closing this report.';
      error.hidden = false;
      reasonField.classList.add('is-invalid');
      reasonField.focus();
      return;
    }
    const now = localDateTimeValue();
    changeStatus(incident, nextStatus, currentActor(), now, reason);
    recordAccess(incident, `Updated status to ${nextStatus}`);
    updateSummary();
    renderRows();
    renderDetail(incident);
    statusModal.hide();
    window.kkToast(`${incident.incidentNo} status updated to ${nextStatus}.`);
  }

  function openAssignForm(incident) {
    assignForm.reset();
    assignForm.elements.namedItem('incidentId').value = incident.id;
    assignForm.elements.namedItem('assignedTo').value = incident.assignedTo || '';
    assignForm.elements.namedItem('note').value = incident.assignmentNote || '';
    assignModal.show();
  }

  function saveAssignment(event) {
    event.preventDefault();
    if (!assignForm.reportValidity()) return;
    const incident = getCurrentIncident(assignForm.elements.namedItem('incidentId').value);
    if (!incident) return;
    incident.assignedTo = assignForm.elements.namedItem('assignedTo').value;
    incident.assignmentNote = assignForm.elements.namedItem('note').value.trim();
    recordAccess(incident, `Assigned to ${incident.assignedTo}`);
    renderDetail(incident);
    assignModal.hide();
    window.kkToast(`${incident.incidentNo} assignment updated.`);
  }

  function openMaintenanceForm(incident) {
    maintenanceForm.reset();
    maintenanceForm.elements.namedItem('incidentId').value = incident.id;
    maintenanceForm.querySelector('[data-maintenance-summary-text]').textContent = `${incident.incidentNo} · ${incident.title} · ${incident.location}`;
    const error = maintenanceForm.querySelector('[data-maintenance-error]');
    error.hidden = true;
    error.textContent = '';
    maintenanceForm.elements.namedItem('reason').classList.remove('is-invalid');
    maintenanceModal.show();
  }

  function moveToMaintenance(event) {
    event.preventDefault();
    const incident = getCurrentIncident(maintenanceForm.elements.namedItem('incidentId').value);
    if (!incident) return;
    const reasonField = maintenanceForm.elements.namedItem('reason');
    const reason = reasonField.value.trim();
    const error = maintenanceForm.querySelector('[data-maintenance-error]');
    if (!reason) {
      error.textContent = 'Enter a reason for referring this report to Maintenance Requests.';
      error.hidden = false;
      reasonField.classList.add('is-invalid');
      reasonField.focus();
      return;
    }
    const now = localDateTimeValue();
    incident.maintenanceReferral = { reason, at: now };
    changeStatus(incident, 'Closed', currentActor(), now, `Referred to Maintenance Requests: ${reason}`);
    recordAccess(incident, 'Referred report to Maintenance Requests');
    updateSummary();
    renderRows();
    renderDetail(incident);
    maintenanceModal.hide();
    window.kkToast(`${incident.incidentNo} was referred to Maintenance Requests and closed with a reason.`);
  }

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function exportIncidents() {
    const exportRecords = filteredIncidents();
    exportRecords.forEach((incident) => recordAccess(incident, 'Exported report'));
    const csvRows = [
      ['Report', 'Incident', 'Type', 'Location', 'Date and time', 'Severity', 'Status'],
      ...exportRecords.map((incident) => [
        incident.incidentNo, incident.title, incident.type, incident.location,
        formatDateTime(incident.occurredAt), incident.severity, incident.status,
      ]),
    ];
    const blob = new Blob([`\uFEFF${csvRows.map((row) => row.map(csvEscape).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'incident-reports.csv';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    window.kkToast(`${exportRecords.length} incident reports exported.`);
  }

  function updateRoleView() {
    role = roleFilter.value;
    mount.querySelector('[data-incident-primary-label]').textContent = role === 'resident' ? 'Submit report' : 'Log incident';
    mount.querySelector('[data-incident-list-title]').textContent = role === 'resident' ? 'My incident reports' : 'Incident reports';
    mount.querySelector('[data-incident-list-description]').textContent = role === 'resident'
      ? 'View the status of reports you submitted.'
      : 'Review and document security-related reports.';
    if (detailElement.classList.contains('show')) detailDrawer.hide();
    [logModal, actionModal, statusModal, assignModal, maintenanceModal].forEach((modal) => modal.hide());
    detailId = '';
    search = '';
    selectedType = 'All';
    selectedSeverity = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    typeFilter.value = 'All';
    severityFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
  }

  function clearFilters() {
    search = '';
    selectedType = 'All';
    selectedSeverity = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    typeFilter.value = 'All';
    severityFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
  }

  mount.querySelector('[data-incident-primary]').addEventListener('click', openLogForm);
  mount.querySelector('[data-incident-export]').addEventListener('click', exportIncidents);
  mount.querySelector('[data-incident-clear]').addEventListener('click', clearFilters);
  roleFilter.addEventListener('change', updateRoleView);
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  typeFilter.addEventListener('change', () => { selectedType = typeFilter.value; page = 0; renderRows(); });
  severityFilter.addEventListener('change', () => { selectedSeverity = severityFilter.value; page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  previous.addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  next.addEventListener('click', () => { if ((page + 1) * pageSize < filteredIncidents().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-incident-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      if (sortKey === button.dataset.incidentSort) sortDirection *= -1;
      else { sortKey = button.dataset.incidentSort; sortDirection = 1; }
      renderRows();
    });
  });
  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view-incident]');
    if (button) openDetail(button.dataset.viewIncident);
  });
  logForm.addEventListener('input', clearLogErrors);
  logForm.addEventListener('change', clearLogErrors);
  logForm.addEventListener('submit', createIncident);
  actionForm.addEventListener('submit', addAction);
  statusForm.addEventListener('submit', updateStatus);
  assignForm.addEventListener('submit', saveAssignment);
  maintenanceForm.addEventListener('submit', moveToMaintenance);
  mount.querySelector('[data-incident-detail-body]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-incident-action]');
    if (!button) return;
    const incident = getCurrentIncident();
    if (!incident) return;
    if (button.dataset.incidentAction === 'add' && role !== 'resident') openActionForm(incident);
    else if (button.dataset.incidentAction === 'status' && role !== 'resident') openStatusForm(incident);
    else if (button.dataset.incidentAction === 'assign' && role === 'admin') openAssignForm(incident);
    else if (button.dataset.incidentAction === 'maintenance' && role === 'admin') openMaintenanceForm(incident);
  });
  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };
  window.removeEventListener('kkcommunitychange', window.kkIncidentCommunityChange);
  window.kkIncidentCommunityChange = () => {
    const nextCommunityId = getSelectedCommunityId();
    if (nextCommunityId !== communityId) {
      if (detailElement.classList.contains('show')) detailDrawer.hide();
      [logModal, actionModal, statusModal, assignModal, maintenanceModal].forEach((modal) => modal.hide());
    }
    communityId = nextCommunityId;
    detailId = '';
    clearFilters();
    updateSummary();
  };
  window.addEventListener('kkcommunitychange', window.kkIncidentCommunityChange);
  updateSummary();
  renderRows();
}

export { initModule };

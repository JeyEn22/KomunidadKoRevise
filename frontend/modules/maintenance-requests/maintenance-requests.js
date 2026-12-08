import { getSelectedCommunityId } from '../shared/community-state.js';

const pageSize = 5;
const currentOfficer = 'Maria Lopez';
const reporterNames = {
  'resident-sofia': 'Sofia Cruz',
  'resident-james': 'James Reyes',
  'resident-marco': 'Marco Tan',
  'resident-grace': 'Grace Lim',
  'resident-anna': 'Anna Dela Cruz',
};
const categories = ['Streetlights', 'Water', 'Roads', 'Drainage', 'Garbage collection', 'Animals', 'Trees', 'Vacant lots', 'Other'];

function historyEntry(status, action, actor, at, note = '') {
  return { status, action, actor, at, note };
}

function makeRequest({
  requestNo, title, category, location, priority, assignedTo, status, reporterId, reportedAt,
  description, targetDate = '', internalNote = '', beforePhotos = [], afterPhotos = [],
  linkedExpense = '', history = [],
}) {
  return {
    id: requestNo.toLowerCase(),
    requestNo,
    title,
    category,
    location,
    priority,
    assignedTo,
    status,
    reporterId,
    reporterName: reporterNames[reporterId] || 'Resident',
    reportedAt,
    description,
    targetDate,
    internalNote,
    beforePhotos,
    afterPhotos,
    linkedExpense,
    history,
    communityId: 'aster-grove',
  };
}

const requests = [
  makeRequest({
    requestNo: 'MR-0231', title: 'Damaged streetlight', category: 'Streetlights',
    location: 'Blk 04 · Lot 19', priority: 'High', assignedTo: '', status: 'New',
    reporterId: 'resident-sofia', reportedAt: '2026-12-07T18:20:00',
    description: 'The streetlight beside the sidewalk has been off for two nights. The dark area makes it difficult for residents to see the walkway after sunset.',
    targetDate: '2026-12-11',
    internalNote: 'Check the fixture and wiring during the next maintenance review.',
    beforePhotos: [{ filename: 'streetlight-blk04-evening.jpg', uploadedAt: '2026-12-07T18:20:00' }],
    linkedExpense: 'EXP-1112',
    history: [historyEntry('New', 'Request logged', 'Sofia Cruz', '2026-12-07T18:20:00', 'Submitted through the resident portal.')],
  }),
  makeRequest({
    requestNo: 'MR-0229', title: 'Leaking water line', category: 'Water',
    location: 'Blk 08 · Road 3', priority: 'High', assignedTo: 'R. Mendoza', status: 'In progress',
    reporterId: 'resident-james', reportedAt: '2026-12-05T08:40:00',
    description: 'Water is collecting beside the curb near the road connection. The source has not yet been confirmed.',
    targetDate: '2026-12-10', internalNote: 'Please inspect the visible leak and record findings.',
    beforePhotos: [{ filename: 'water-line-road3.jpg', uploadedAt: '2026-12-05T08:40:00' }],
    history: [
      historyEntry('New', 'Request logged', 'James Reyes', '2026-12-05T08:40:00'),
      historyEntry('Assigned', 'Assigned to R. Mendoza', currentOfficer, '2026-12-05T10:15:00'),
      historyEntry('In progress', 'Progress update', 'R. Mendoza', '2026-12-06T09:30:00', 'Inspection is underway; source confirmation is pending.'),
    ],
  }),
  makeRequest({
    requestNo: 'MR-0226', title: 'Tree needs pruning', category: 'Trees',
    location: 'Blk 02 · Lot 11', priority: 'Medium', assignedTo: 'Grounds team', status: 'Assigned',
    reporterId: 'resident-marco', reportedAt: '2026-12-03T14:10:00',
    description: 'Branches are extending over the footpath and need assessment by the grounds team.',
    targetDate: '2026-12-12', internalNote: 'Coordinate a site review with the grounds team.',
    beforePhotos: [{ filename: 'tree-blk02.jpg', uploadedAt: '2026-12-03T14:10:00' }],
    history: [
      historyEntry('New', 'Request logged', 'Marco Tan', '2026-12-03T14:10:00'),
      historyEntry('Assigned', 'Assigned to Grounds team', currentOfficer, '2026-12-03T16:00:00'),
    ],
  }),
  makeRequest({
    requestNo: 'MR-0220', title: 'Clogged drainage', category: 'Drainage',
    location: 'Blk 12 · Road 5', priority: 'Medium', assignedTo: 'R. Mendoza', status: 'Resolved',
    reporterId: 'resident-sofia', reportedAt: '2026-11-28T07:50:00',
    description: 'Water was draining slowly from the roadside grate after rainfall.',
    targetDate: '2026-12-02', internalNote: 'Record observations and any follow-up required.',
    beforePhotos: [{ filename: 'drain-road5-before.jpg', uploadedAt: '2026-11-28T07:50:00' }],
    afterPhotos: [{ filename: 'drain-road5-followup.jpg', uploadedAt: '2026-12-01T11:20:00' }],
    history: [
      historyEntry('New', 'Request logged', 'Sofia Cruz', '2026-11-28T07:50:00'),
      historyEntry('Assigned', 'Assigned to R. Mendoza', currentOfficer, '2026-11-28T09:00:00'),
      historyEntry('In progress', 'Progress update', 'R. Mendoza', '2026-11-30T10:45:00', 'Drainage grate inspected and debris cleared for follow-up.'),
      historyEntry('Resolved', 'Status recorded as resolved', 'R. Mendoza', '2026-12-01T11:20:00', 'Flow was observed after the reported blockage was cleared.'),
    ],
  }),
  makeRequest({
    requestNo: 'MR-0218', title: 'Missed garbage collection', category: 'Garbage collection',
    location: 'Blk 06 · Road 2', priority: 'Low', assignedTo: '', status: 'New',
    reporterId: 'resident-grace', reportedAt: '2026-11-25T13:05:00',
    description: 'Household bags remained at the collection point after the scheduled pickup. This request is for a missed pickup, not the collection schedule.',
    beforePhotos: [{ filename: 'collection-point-road2.jpg', uploadedAt: '2026-11-25T13:05:00' }],
    history: [historyEntry('New', 'Request logged', 'Grace Lim', '2026-11-25T13:05:00')],
  }),
  makeRequest({
    requestNo: 'MR-0215', title: 'Stray dog near clubhouse', category: 'Animals',
    location: 'Clubhouse', priority: 'Low', assignedTo: 'Admin office', status: 'Assigned',
    reporterId: 'resident-anna', reportedAt: '2026-11-22T16:30:00',
    description: 'A stray dog was seen near the clubhouse entrance. Please assess the concern and coordinate appropriate follow-up.',
    targetDate: '2026-11-27', internalNote: 'If this develops into an immediate safety incident, use Community Incident Reports.',
    beforePhotos: [{ filename: 'clubhouse-dog-area.jpg', uploadedAt: '2026-11-22T16:30:00' }],
    history: [
      historyEntry('New', 'Request logged', 'Anna Dela Cruz', '2026-11-22T16:30:00'),
      historyEntry('Assigned', 'Assigned to Admin office', currentOfficer, '2026-11-22T17:00:00'),
    ],
  }),
  makeRequest({
    requestNo: 'MR-0210', title: 'Overgrown vacant lot', category: 'Vacant lots',
    location: 'Blk 10 · Lot 07', priority: 'Medium', assignedTo: 'Grounds team', status: 'In progress',
    reporterId: 'resident-james', reportedAt: '2026-11-18T09:15:00',
    description: 'Grass and vegetation in the vacant lot have grown over the sidewalk edge.',
    targetDate: '2026-11-29', internalNote: 'Grounds team to document the site condition and follow up.',
    beforePhotos: [{ filename: 'vacant-lot-blk10.jpg', uploadedAt: '2026-11-18T09:15:00' }],
    history: [
      historyEntry('New', 'Request logged', 'James Reyes', '2026-11-18T09:15:00'),
      historyEntry('Assigned', 'Assigned to Grounds team', currentOfficer, '2026-11-18T10:30:00'),
      historyEntry('In progress', 'Progress update', 'Grounds team', '2026-11-20T08:40:00', 'Site review has been recorded.'),
    ],
  }),
];

const statsByCommunity = new Map([
  ['aster-grove', { open: 8, unassigned: 3, inProgress: 4, resolvedThisMonth: 19 }],
]);

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function localDateValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function localDateTimeValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
}

function renderPriority(priority) {
  const label = priority || 'Not set';
  const level = priority ? priority.toLocaleLowerCase() : 'unset';
  return `<span class="maintenance-priority maintenance-priority--${level}">${escapeHTML(label)}</span>`;
}

function getStats(communityId) {
  if (!statsByCommunity.has(communityId)) statsByCommunity.set(communityId, { open: 0, unassigned: 0, inProgress: 0, resolvedThisMonth: 0 });
  return statsByCommunity.get(communityId);
}

function isOpenStatus(status) {
  return status === 'New' || status === 'Assigned' || status === 'In progress';
}

function getAssignmentCountable(record) {
  return isOpenStatus(record.status) && !record.assignedTo;
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElements = [...mount.querySelectorAll('.maintenance-modal')];
  modalMount.querySelectorAll('.maintenance-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const detailElement = mount.querySelector('#maintenance-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const requestModalElement = modalMount.querySelector('#maintenance-request-modal');
  const assignModalElement = modalMount.querySelector('#maintenance-assign-modal');
  const statusModalElement = modalMount.querySelector('#maintenance-status-modal');
  const progressModalElement = modalMount.querySelector('#maintenance-progress-modal');
  const incidentModalElement = modalMount.querySelector('#maintenance-incident-modal');
  const requestModal = bootstrap.Modal.getOrCreateInstance(requestModalElement);
  const assignModal = bootstrap.Modal.getOrCreateInstance(assignModalElement);
  const statusModal = bootstrap.Modal.getOrCreateInstance(statusModalElement);
  const progressModal = bootstrap.Modal.getOrCreateInstance(progressModalElement);
  const incidentModal = bootstrap.Modal.getOrCreateInstance(incidentModalElement);
  const requestForm = requestModalElement.querySelector('#maintenance-request-form');
  const assignForm = assignModalElement.querySelector('#maintenance-assign-form');
  const statusForm = statusModalElement.querySelector('#maintenance-status-form');
  const progressForm = progressModalElement.querySelector('#maintenance-progress-form');
  const incidentForm = incidentModalElement.querySelector('#maintenance-incident-form');
  const rows = mount.querySelector('[data-maintenance-rows]');
  const resultCount = mount.querySelector('[data-maintenance-result-count]');
  const pageLabel = mount.querySelector('[data-maintenance-page]');
  const previous = mount.querySelector('[data-maintenance-prev]');
  const next = mount.querySelector('[data-maintenance-next]');
  const searchInput = mount.querySelector('[data-maintenance-search]');
  const categoryFilter = mount.querySelector('[data-maintenance-category]');
  const priorityFilter = mount.querySelector('[data-maintenance-priority]');
  const statusFilter = mount.querySelector('[data-maintenance-status]');
  const roleFilter = mount.querySelector('[data-maintenance-role]');
  const reporterSelect = requestForm.querySelector('[name="reporterId"]');
  const reporterField = requestForm.querySelector('[data-reporter-field]');
  const categoryField = requestForm.querySelector('[data-category-field]');
  const categorySelect = requestForm.querySelector('[name="category"]');
  const priorityField = requestForm.querySelector('[data-priority-field]');
  const requestPhotoInput = requestForm.querySelector('[name="photos"]');
  const summaryFields = Object.fromEntries([...mount.querySelectorAll('[data-maintenance-summary]')].map((element) => [element.dataset.maintenanceSummary, element]));
  const sidebarCount = document.querySelector('[data-maintenance-open-count]');
  let communityId = getSelectedCommunityId();
  let role = 'admin';
  let page = 0;
  let search = '';
  let selectedCategory = 'All';
  let selectedPriority = 'All';
  let selectedStatus = 'All';
  let sortKey = '';
  let sortDirection = 1;
  let detailId = '';
  let incidentRequestId = '';
  let nextRequestNumber = 232;

  function updateSummary() {
    const stats = getStats(communityId);
    summaryFields.open.textContent = String(stats.open);
    summaryFields.unassigned.textContent = String(stats.unassigned);
    summaryFields.inProgress.textContent = String(stats.inProgress);
    summaryFields.resolved.textContent = String(stats.resolvedThisMonth);
    sidebarCount.textContent = String(stats.open);
  }

  function adjustStats(before, after) {
    const stats = getStats(after.communityId);
    if (isOpenStatus(before.status) !== isOpenStatus(after.status)) stats.open += isOpenStatus(after.status) ? 1 : -1;
    if (getAssignmentCountable(before) !== getAssignmentCountable(after)) stats.unassigned += getAssignmentCountable(after) ? 1 : -1;
    if ((before.status === 'In progress') !== (after.status === 'In progress')) stats.inProgress += after.status === 'In progress' ? 1 : -1;
    if (before.status !== 'Resolved' && after.status === 'Resolved') stats.resolvedThisMonth += 1;
    updateSummary();
  }

  function currentActor() {
    return role === 'staff' ? 'R. Mendoza' : currentOfficer;
  }

  function getCurrentRecord(id = detailId) {
    return requests.find((record) => record.id === id && record.communityId === communityId);
  }

  function getFilteredRequests() {
    let filtered = requests.filter((record) => {
      if (record.communityId !== communityId) return false;
      if (role === 'staff' && record.assignedTo !== 'R. Mendoza') return false;
      if (role === 'resident' && record.reporterId !== 'resident-sofia') return false;
      const searchFields = `${record.requestNo} ${record.title} ${record.category} ${record.location} ${record.reporterName} ${record.assignedTo}`;
      const matchesSearch = searchFields.toLocaleLowerCase().includes(search.toLocaleLowerCase());
      const matchesCategory = selectedCategory === 'All' || record.category === selectedCategory;
      const matchesPriority = selectedPriority === 'All' || record.priority === selectedPriority;
      const matchesStatus = selectedStatus === 'All' || record.status === selectedStatus;
      return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
    });
    if (sortKey) {
      filtered = filtered.slice().sort((left, right) => (
        String(left[sortKey] ?? '').localeCompare(String(right[sortKey] ?? ''), undefined, { numeric: true }) * sortDirection
      ));
    }
    return filtered;
  }

  function renderRows() {
    const filtered = getFilteredRequests();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.length
      ? visible.map((record) => `<tr>
          <td><span class="maintenance-request-code">${escapeHTML(record.requestNo)}</span></td>
          <td><span class="module-primary-cell"><strong>${escapeHTML(record.title)}</strong><small>${escapeHTML(record.category || 'Not categorized')}</small></span></td>
          <td>${escapeHTML(record.location)}</td>
          <td>${renderPriority(record.priority)}</td>
          <td>${escapeHTML(record.assignedTo || 'Unassigned')}</td>
          <td><span class="maintenance-status maintenance-status--${record.status.toLocaleLowerCase().replace(/\s+/g, '-')}">${escapeHTML(record.status)}</span></td>
          <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-maintenance="${escapeHTML(record.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`).join('')
      : '<tr><td class="empty-table-state" colspan="7"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching requests</strong><span>Adjust your search or filters and try again.</span></td></tr>';
    resultCount.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.disabled = page === 0;
    next.disabled = page >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
  }

  function renderPhotoPlaceholders(photos, emptyMessage) {
    if (!photos?.length) return `<p class="small text-secondary mb-0">${escapeHTML(emptyMessage)}</p>`;
    return `<div class="maintenance-photo-grid">${photos.map((photo) => `<div class="maintenance-photo-placeholder">
      <i class="bi bi-image" aria-hidden="true"></i><span>${escapeHTML(photo.filename)}</span><span>${escapeHTML(formatDateTime(photo.uploadedAt))}</span>
    </div>`).join('')}</div>`;
  }

  function renderReportDetails(record) {
    return `<section class="maintenance-detail-section">
      <h3><i class="bi bi-card-text" aria-hidden="true"></i> Report details</h3>
      <p class="maintenance-detail-description">${escapeHTML(record.description)}</p>
      <dl class="maintenance-detail-meta mt-3">
        <div><dt>Exact location</dt><dd>${escapeHTML(record.location)}</dd></div>
        <div><dt>Reported by</dt><dd>${escapeHTML(record.reporterName)}</dd></div>
        <div><dt>Reported</dt><dd>${escapeHTML(formatDateTime(record.reportedAt))}</dd></div>
        <div><dt>Category</dt><dd>${escapeHTML(record.category || 'Not categorized')}</dd></div>
      </dl>
      <div class="mt-3"><h4 class="maintenance-subheading">Resident photos</h4>${renderPhotoPlaceholders(record.beforePhotos, 'No resident photos attached.')}</div>
    </section>`;
  }

  function renderAssessment(record) {
    return `<section class="maintenance-detail-section">
      <h3><i class="bi bi-clipboard2-check" aria-hidden="true"></i> Assessment and assignment</h3>
      <dl class="maintenance-detail-meta">
        <div><dt>Category</dt><dd>${escapeHTML(record.category || 'Not categorized')}</dd></div>
        <div><dt>Priority</dt><dd>${renderPriority(record.priority)}</dd></div>
        <div><dt>Assigned to</dt><dd>${escapeHTML(record.assignedTo || 'Unassigned')}</dd></div>
        <div><dt>Target date</dt><dd>${escapeHTML(formatDate(record.targetDate))}</dd></div>
        ${role === 'admin' ? `<div class="maintenance-meta-wide"><dt>Internal note</dt><dd>${escapeHTML(record.internalNote || 'No internal note recorded.')}</dd></div>` : ''}
      </dl>
    </section>`;
  }

  function renderHistory(record) {
    const visibleHistory = role === 'resident'
      ? record.history.filter((entry) => entry.status)
      : record.history;
    return `<section class="maintenance-detail-section">
      <h3><i class="bi bi-clock-history" aria-hidden="true"></i> Progress and history</h3>
      <h4 class="maintenance-subheading">Status timeline</h4>
      ${visibleHistory.length ? `<ol class="maintenance-timeline">${visibleHistory.map((entry) => `<li class="is-complete">
        <span class="maintenance-timeline-marker" aria-hidden="true"></span>
        <div class="maintenance-timeline-content">
          <strong>${escapeHTML(entry.status || entry.action)}</strong>
          ${role !== 'resident' ? `<span>${escapeHTML(entry.action)}${entry.actor ? ` · ${escapeHTML(entry.actor)}` : ''}</span>${entry.note ? `<p>${escapeHTML(entry.note)}</p>` : ''}` : ''}
          <time datetime="${escapeHTML(entry.at)}">${escapeHTML(formatDateTime(entry.at))}</time>
        </div>
      </li>`).join('')}</ol>` : '<p class="small text-secondary mb-0">No status updates recorded.</p>'}
      <div class="mt-3"><h4 class="maintenance-subheading">After-work photos</h4>${renderPhotoPlaceholders(record.afterPhotos, 'No after-work photos recorded.')}</div>
      ${role === 'admin' && record.linkedExpense ? `<div class="maintenance-expense-link-wrap mt-3"><span class="maintenance-subheading">Linked expense</span><a class="maintenance-linked-expense" href="#financial/expenses"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>${escapeHTML(record.linkedExpense)} · View in Expenses &amp; Financial Summaries</a></div>` : ''}
      ${record.incidentMoved ? `<p class="maintenance-incident-link mt-3 mb-0"><a href="#security/incidents">Moved to Community Incident Reports</a>${record.incidentReason ? ` · ${escapeHTML(record.incidentReason)}` : ''}</p>` : ''}
    </section>`;
  }

  function renderDetail(record) {
    const heading = mount.querySelector('[data-maintenance-detail-heading]');
    const body = mount.querySelector('[data-maintenance-detail-body]');
    heading.innerHTML = `<span class="maintenance-detail-kicker">Maintenance request</span>
      <h2 id="maintenance-detail-title">${escapeHTML(record.requestNo)} · ${escapeHTML(record.title)}</h2>
      <p><span class="maintenance-status maintenance-status--${record.status.toLocaleLowerCase().replace(/\s+/g, '-')}">${escapeHTML(record.status)}</span><span>Reported ${escapeHTML(formatDate(record.reportedAt))} by ${escapeHTML(record.reporterName)} · ${escapeHTML(record.location)}</span></p>`;

    const actions = [];
    if (role === 'admin') {
      actions.push('<button class="btn btn-outline-primary btn-sm" type="button" data-maintenance-action="assign"><i class="bi bi-person-plus me-1" aria-hidden="true"></i>Assign</button>');
      actions.push('<button class="btn btn-outline-primary btn-sm" type="button" data-maintenance-action="status"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Update status</button>');
      actions.push('<button class="btn btn-outline-secondary btn-sm" type="button" data-maintenance-action="progress"><i class="bi bi-chat-left-text me-1" aria-hidden="true"></i>Add progress note</button>');
      actions.push('<button class="btn btn-outline-danger btn-sm" type="button" data-maintenance-action="incident"><i class="bi bi-shield-exclamation me-1" aria-hidden="true"></i>Move to incident report</button>');
    } else if (role === 'staff') {
      actions.push('<button class="btn btn-outline-primary btn-sm" type="button" data-maintenance-action="status"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Update status</button>');
      actions.push('<button class="btn btn-outline-secondary btn-sm" type="button" data-maintenance-action="progress"><i class="bi bi-chat-left-text me-1" aria-hidden="true"></i>Add progress note</button>');
    }
    body.innerHTML = `${actions.length ? `<div class="maintenance-detail-actions">${actions.join('')}</div>` : ''}
      ${renderReportDetails(record)}
      ${role === 'resident' ? '' : renderAssessment(record)}
      ${renderHistory(record)}
      <p class="maintenance-resolution-note"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>Resolved is a recorded status update and does not guarantee the concern has been repaired.</p>`;
  }

  function openDetail(id) {
    const record = requests.find((item) => item.id === id && item.communityId === communityId);
    if (!record) return;
    if (role === 'staff' && record.assignedTo !== 'R. Mendoza') return;
    if (role === 'resident' && record.reporterId !== 'resident-sofia') return;
    detailId = id;
    renderDetail(record);
    detailDrawer.show();
  }

  function updateRoleView() {
    role = roleFilter.value;
    const primaryButton = mount.querySelector('[data-maintenance-primary]');
    const primaryLabel = mount.querySelector('[data-maintenance-primary-label]');
    primaryButton.hidden = role === 'staff';
    primaryLabel.textContent = role === 'resident' ? 'Submit concern' : 'Log request';
    mount.querySelector('[data-maintenance-list-title]').textContent = role === 'resident' ? 'My maintenance requests' : 'Maintenance requests';
    mount.querySelector('[data-maintenance-list-description]').textContent = role === 'resident'
      ? 'View status updates for concerns you submitted.'
      : 'Review, assign, and track concerns reported by residents.';
    if (detailElement.classList.contains('show')) detailDrawer.hide();
    [requestModal, assignModal, statusModal, progressModal, incidentModal].forEach((modal) => modal.hide());
    detailId = '';
    page = 0;
    search = '';
    selectedCategory = 'All';
    selectedPriority = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    categoryFilter.value = 'All';
    priorityFilter.value = 'All';
    statusFilter.value = 'All';
    renderRows();
  }

  function clearRequestErrors() {
    requestForm.querySelectorAll('[data-maintenance-error]').forEach((error) => {
      error.textContent = '';
      error.hidden = true;
    });
    requestForm.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
  }

  function showRequestError(name, message) {
    const error = requestForm.querySelector(`[data-maintenance-error="${name}"]`);
    const field = requestForm.elements.namedItem(name);
    error.textContent = message;
    error.hidden = false;
    if (field && 'classList' in field) field.classList.add('is-invalid');
  }

  function openRequestForm() {
    requestForm.reset();
    clearRequestErrors();
    const isResident = role === 'resident';
    reporterField.hidden = isResident;
    categoryField.hidden = isResident;
    priorityField.hidden = isResident;
    requestForm.querySelector('#maintenance-request-title').textContent = isResident ? 'Submit concern' : 'Log request';
    requestForm.querySelector('[data-maintenance-request-intro]').textContent = isResident
      ? 'Report a concern in your community. You will be able to view its status here.'
      : 'Record a concern reported in person or by phone.';
    requestForm.querySelector('[data-maintenance-save-request]').textContent = isResident ? 'Submit concern' : 'Save request';
    reporterSelect.required = !isResident;
    categorySelect.required = !isResident;
    reporterSelect.value = isResident ? 'resident-sofia' : '';
    categorySelect.value = '';
    requestForm.querySelector('#maintenance-form-priority').value = 'Medium';
    requestPhotoInput.value = '';
    requestModal.show();
  }

  function validateRequestForm() {
    clearRequestErrors();
    let valid = true;
    const values = {
      reporterId: reporterSelect.value,
      title: requestForm.elements.namedItem('title').value.trim(),
      category: categorySelect.value,
      description: requestForm.elements.namedItem('description').value.trim(),
      location: requestForm.elements.namedItem('location').value.trim(),
    };
    if (role !== 'resident' && !values.reporterId) { showRequestError('reporterId', 'Choose the resident who reported this concern.'); valid = false; }
    if (!values.title) { showRequestError('title', 'Enter a concern title.'); valid = false; }
    if (role !== 'resident' && !categories.includes(values.category)) { showRequestError('category', 'Choose a category.'); valid = false; }
    if (!values.description) { showRequestError('description', 'Enter a description.'); valid = false; }
    if (!values.location) { showRequestError('location', 'Enter a block, lot, or road location.'); valid = false; }
    if (!valid) requestForm.querySelector('.is-invalid')?.focus();
    return valid;
  }

  function createRequest(event) {
    event.preventDefault();
    if (!validateRequestForm()) return;
    const reporterId = role === 'resident' ? 'resident-sofia' : reporterSelect.value;
    const reportedAt = localDateTimeValue();
    const photos = [...requestPhotoInput.files].map((file) => ({ filename: file.name, uploadedAt: reportedAt }));
    const requestNo = `MR-${String(nextRequestNumber).padStart(4, '0')}`;
    nextRequestNumber += 1;
    const record = makeRequest({
      requestNo,
      title: requestForm.elements.namedItem('title').value.trim(),
      category: role === 'resident' ? '' : categorySelect.value,
      location: requestForm.elements.namedItem('location').value.trim(),
      priority: role === 'resident' ? '' : requestForm.elements.namedItem('priority').value,
      assignedTo: '',
      status: 'New',
      reporterId,
      reportedAt,
      description: requestForm.elements.namedItem('description').value.trim(),
      beforePhotos: photos,
      history: [historyEntry('New', 'Request logged', role === 'resident' ? reporterNames[reporterId] : currentOfficer, reportedAt)],
    });
    requests.unshift(record);
    const stats = getStats(communityId);
    stats.open += 1;
    stats.unassigned += 1;
    updateSummary();
    page = 0;
    search = '';
    selectedCategory = 'All';
    selectedPriority = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    categoryFilter.value = 'All';
    priorityFilter.value = 'All';
    statusFilter.value = 'All';
    renderRows();
    requestModal.hide();
    requestForm.reset();
    window.kkToast(role === 'resident' ? 'Your concern was submitted in this preview.' : 'Maintenance request recorded in this preview.');
  }

  function openAssignForm(record) {
    assignForm.reset();
    assignForm.elements.namedItem('requestId').value = record.id;
    assignForm.elements.namedItem('assignedTo').value = record.assignedTo || '';
    assignForm.elements.namedItem('category').value = record.category || '';
    assignForm.elements.namedItem('priority').value = record.priority || 'Medium';
    assignForm.elements.namedItem('targetDate').value = record.targetDate || '';
    assignForm.elements.namedItem('internalNote').value = record.internalNote || '';
    assignModal.show();
  }

  function saveAssignment(event) {
    event.preventDefault();
    const record = getCurrentRecord(assignForm.elements.namedItem('requestId').value);
    if (!record || !assignForm.reportValidity()) return;
    const before = { ...record };
    const assignedTo = assignForm.elements.namedItem('assignedTo').value;
    const category = assignForm.elements.namedItem('category').value;
    const priority = assignForm.elements.namedItem('priority').value;
    const targetDate = assignForm.elements.namedItem('targetDate').value;
    const internalNote = assignForm.elements.namedItem('internalNote').value.trim();
    record.assignedTo = assignedTo;
    record.category = category;
    record.priority = priority;
    record.targetDate = targetDate;
    record.internalNote = internalNote;
    if (record.status === 'New') record.status = 'Assigned';
    record.history.push(historyEntry(record.status, `Assigned to ${assignedTo}`, currentOfficer, localDateTimeValue(), internalNote));
    adjustStats(before, record);
    renderRows();
    renderDetail(record);
    assignModal.hide();
    window.kkToast(`${record.requestNo} assignment updated.`);
  }

  function openStatusForm(record) {
    statusForm.reset();
    statusForm.elements.namedItem('requestId').value = record.id;
    statusForm.elements.namedItem('status').value = record.status;
    const note = statusForm.querySelector('[name="note"]');
    note.value = '';
    statusForm.querySelector('[data-status-note-error]').hidden = true;
    note.classList.remove('is-invalid');
    statusModal.show();
  }

  function saveStatus(event) {
    event.preventDefault();
    const record = getCurrentRecord(statusForm.elements.namedItem('requestId').value);
    if (!record) return;
    const nextStatus = statusForm.elements.namedItem('status').value;
    const noteField = statusForm.elements.namedItem('note');
    const note = noteField.value.trim();
    const error = statusForm.querySelector('[data-status-note-error]');
    error.hidden = true;
    error.textContent = '';
    noteField.classList.remove('is-invalid');
    if ((nextStatus === 'Resolved' || nextStatus === 'Closed') && !note) {
      error.textContent = nextStatus === 'Resolved'
        ? 'Add a note describing the action taken before marking this Resolved.'
        : 'Add a reason before closing this request.';
      error.hidden = false;
      noteField.classList.add('is-invalid');
      noteField.focus();
      return;
    }
    const before = { ...record };
    record.status = nextStatus;
    record.history.push(historyEntry(nextStatus, 'Status updated', currentActor(), localDateTimeValue(), note));
    adjustStats(before, record);
    renderRows();
    renderDetail(record);
    statusModal.hide();
    window.kkToast(`${record.requestNo} status updated to ${nextStatus}.`);
  }

  function openProgressForm(record) {
    progressForm.reset();
    progressForm.elements.namedItem('requestId').value = record.id;
    progressModal.show();
  }

  function saveProgress(event) {
    event.preventDefault();
    if (!progressForm.reportValidity()) return;
    const record = getCurrentRecord(progressForm.elements.namedItem('requestId').value);
    if (!record) return;
    const note = progressForm.elements.namedItem('note').value.trim();
    const occurredAt = localDateTimeValue();
    const newPhotos = [...progressForm.elements.namedItem('photos').files].map((file) => ({ filename: file.name, uploadedAt: occurredAt }));
    record.afterPhotos.push(...newPhotos);
    record.history.push(historyEntry('', 'Progress note', currentActor(), occurredAt, note));
    renderDetail(record);
    progressModal.hide();
    window.kkToast(`${record.requestNo} progress note added.`);
  }

  function openIncidentForm(record) {
    incidentForm.reset();
    incidentRequestId = record.id;
    incidentForm.elements.namedItem('requestId').value = record.id;
    incidentModalElement.querySelector('[data-incident-request-summary]').textContent = `${record.requestNo} · ${record.title} · ${record.location}`;
    incidentForm.querySelector('[data-incident-reason-error]').hidden = true;
    incidentForm.elements.namedItem('reason').classList.remove('is-invalid');
    incidentModal.show();
  }

  function moveToIncident(event) {
    event.preventDefault();
    const reasonField = incidentForm.elements.namedItem('reason');
    const reasonError = incidentForm.querySelector('[data-incident-reason-error]');
    const reason = reasonField.value.trim();
    reasonError.hidden = true;
    reasonError.textContent = '';
    reasonField.classList.remove('is-invalid');
    if (!reason) {
      reasonError.textContent = 'Enter a reason for moving this concern to an incident report.';
      reasonError.hidden = false;
      reasonField.classList.add('is-invalid');
      reasonField.focus();
      return;
    }
    const record = getCurrentRecord(incidentRequestId);
    if (!record) return;
    const before = { ...record };
    record.incidentMoved = true;
    record.incidentReason = reason;
    record.status = 'Closed';
    record.history.push(historyEntry('Closed', 'Moved to Community Incident Reports', currentOfficer, localDateTimeValue(), reason));
    adjustStats(before, record);
    renderRows();
    renderDetail(record);
    incidentModal.hide();
    window.kkToast(`${record.requestNo} was marked closed and linked to the incident report workflow.`);
  }

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function exportRequests() {
    const filtered = getFilteredRequests();
    const csvRows = [
      ['Request', 'Concern', 'Category', 'Location', 'Priority', 'Assigned to', 'Status'],
      ...filtered.map((record) => [record.requestNo, record.title, record.category, record.location, record.priority, record.assignedTo || 'Unassigned', record.status]),
    ];
    const blob = new Blob([`\uFEFF${csvRows.map((row) => row.map(csvEscape).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'maintenance-requests.csv';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    window.kkToast(`${filtered.length} maintenance request records exported.`);
  }

  mount.querySelector('[data-maintenance-primary]').addEventListener('click', openRequestForm);
  mount.querySelector('[data-maintenance-export]').addEventListener('click', exportRequests);
  mount.querySelector('[data-maintenance-clear]').addEventListener('click', () => {
    search = '';
    selectedCategory = 'All';
    selectedPriority = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    categoryFilter.value = 'All';
    priorityFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
  });
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  categoryFilter.addEventListener('change', () => { selectedCategory = categoryFilter.value; page = 0; renderRows(); });
  priorityFilter.addEventListener('change', () => { selectedPriority = priorityFilter.value; page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  roleFilter.addEventListener('change', updateRoleView);
  previous.addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  next.addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredRequests().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-maintenance-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      sortDirection = sortKey === button.dataset.maintenanceSort ? -sortDirection : 1;
      sortKey = button.dataset.maintenanceSort;
      renderRows();
    });
  });
  rows.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-maintenance]');
    if (viewButton) openDetail(viewButton.dataset.viewMaintenance);
  });
  requestForm.addEventListener('submit', createRequest);
  requestForm.addEventListener('input', (event) => {
    const name = event.target.name;
    const error = name ? requestForm.querySelector(`[data-maintenance-error="${name}"]`) : null;
    if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
  });
  requestForm.addEventListener('change', (event) => {
    const error = event.target.name && requestForm.querySelector(`[data-maintenance-error="${event.target.name}"]`);
    if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
  });
  assignForm.addEventListener('submit', saveAssignment);
  statusForm.addEventListener('submit', saveStatus);
  progressForm.addEventListener('submit', saveProgress);
  incidentForm.addEventListener('submit', moveToIncident);
  mount.querySelector('[data-maintenance-detail-body]').addEventListener('click', (event) => {
    const action = event.target.closest('[data-maintenance-action]');
    if (!action) return;
    const record = getCurrentRecord();
    if (!record) return;
    if (action.dataset.maintenanceAction === 'assign' && role === 'admin') openAssignForm(record);
    else if (action.dataset.maintenanceAction === 'status' && role !== 'resident') openStatusForm(record);
    else if (action.dataset.maintenanceAction === 'progress' && role !== 'resident') openProgressForm(record);
    else if (action.dataset.maintenanceAction === 'incident' && role === 'admin') openIncidentForm(record);
  });
  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };
  window.removeEventListener('kkcommunitychange', window.kkMaintenanceCommunityChange);
  window.kkMaintenanceCommunityChange = () => {
    const nextCommunityId = getSelectedCommunityId();
    if (nextCommunityId !== communityId) {
      if (detailElement.classList.contains('show')) detailDrawer.hide();
      [requestModal, assignModal, statusModal, progressModal, incidentModal].forEach((modal) => modal.hide());
    }
    communityId = nextCommunityId;
    detailId = '';
    page = 0;
    search = '';
    selectedCategory = 'All';
    selectedPriority = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    categoryFilter.value = 'All';
    priorityFilter.value = 'All';
    statusFilter.value = 'All';
    updateSummary();
    renderRows();
  };
  window.addEventListener('kkcommunitychange', window.kkMaintenanceCommunityChange);
  updateSummary();
  renderRows();
}

export { initModule };

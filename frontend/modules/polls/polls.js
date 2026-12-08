import { getSelectedCommunityId } from '../shared/community-state.js';

const pageSize = 5;
const currentOfficer = 'Maria Lopez';
const polls = [
  {
    id: 'poll-assembly-date', communityId: 'aster-grove',
    question: 'Preferred date for the general assembly', audience: 'All residents', closingDate: '2026-12-15',
    eligible: 640, status: 'Open', residentAccountResponded: false,
    options: ['Weekday evening', 'Saturday morning', 'Sunday afternoon'],
    results: { 'Weekday evening': 120, 'Saturday morning': 140, 'Sunday afternoon': 52 },
    createdBy: currentOfficer, createdAt: '2026-11-20T09:30:00', publishedBy: currentOfficer, publishedAt: '2026-11-20T10:00:00',
    audit: [
      { action: 'Created', actor: currentOfficer, at: '2026-11-20T09:30:00' },
      { action: 'Published', actor: currentOfficer, at: '2026-11-20T10:00:00' },
    ],
  },
  {
    id: 'poll-clubhouse-hours', communityId: 'aster-grove',
    question: 'Clubhouse hours on weekends', audience: 'All residents', closingDate: '2026-12-18',
    eligible: 640, status: 'Open', residentAccountResponded: false,
    options: ['Open until 8 PM', 'Open until 10 PM', 'No change'],
    results: { 'Open until 8 PM': 45, 'Open until 10 PM': 73, 'No change': 22 },
    createdBy: currentOfficer, createdAt: '2026-11-24T11:15:00', publishedBy: currentOfficer, publishedAt: '2026-11-24T11:30:00',
    audit: [
      { action: 'Created', actor: currentOfficer, at: '2026-11-24T11:15:00' },
      { action: 'Published', actor: currentOfficer, at: '2026-11-24T11:30:00' },
    ],
  },
  {
    id: 'poll-holiday-party', communityId: 'aster-grove',
    question: 'Christmas party schedule', audience: 'Homeowners', closingDate: '2026-11-30',
    eligible: 540, status: 'Closed', residentAccountResponded: false,
    options: ['December 19', 'December 20', 'December 21'],
    results: { 'December 19': 100, 'December 20': 114, 'December 21': 74 },
    createdBy: currentOfficer, createdAt: '2026-11-10T08:45:00', publishedBy: currentOfficer, publishedAt: '2026-11-10T09:00:00',
    closedBy: currentOfficer, closedAt: '2026-11-30T23:59:00', closedDate: '2026-11-30',
    audit: [
      { action: 'Created', actor: currentOfficer, at: '2026-11-10T08:45:00' },
      { action: 'Published', actor: currentOfficer, at: '2026-11-10T09:00:00' },
      { action: 'Closed', actor: currentOfficer, at: '2026-11-30T23:59:00' },
    ],
  },
  {
    id: 'poll-gate-lighting', communityId: 'aster-grove',
    question: 'Gate lighting upgrade preference', audience: 'All residents', closingDate: '2026-11-10',
    eligible: 640, status: 'Closed', residentAccountResponded: false,
    options: ['Brighter LED lights', 'Keep current lighting'],
    results: { 'Brighter LED lights': 151, 'Keep current lighting': 150 },
    createdBy: currentOfficer, createdAt: '2026-10-25T13:20:00', publishedBy: currentOfficer, publishedAt: '2026-10-25T14:00:00',
    closedBy: currentOfficer, closedAt: '2026-11-10T23:59:00', closedDate: '2026-11-10',
    audit: [
      { action: 'Created', actor: currentOfficer, at: '2026-10-25T13:20:00' },
      { action: 'Published', actor: currentOfficer, at: '2026-10-25T14:00:00' },
      { action: 'Closed', actor: currentOfficer, at: '2026-11-10T23:59:00' },
    ],
  },
  {
    id: 'poll-pool-schedule', communityId: 'aster-grove',
    question: 'Pool opening schedule', audience: '', closingDate: '',
    eligible: 0, status: 'Draft', residentAccountResponded: false,
    options: ['Weekdays', 'Weekends'], results: { Weekdays: 0, Weekends: 0 },
    createdBy: currentOfficer, createdAt: '2026-12-02T15:40:00',
    audit: [{ action: 'Created', actor: currentOfficer, at: '2026-12-02T15:40:00' }],
  },
];

const summaryByCommunity = new Map([
  ['aster-grove', { Open: 2, Closed: 5, Draft: 1 }],
]);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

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

function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
}

function getResponseCount(record) {
  return Object.values(record.results || {}).reduce((sum, count) => sum + Number(count || 0), 0);
}

function getCounts(communityId) {
  if (!summaryByCommunity.has(communityId)) summaryByCommunity.set(communityId, { Open: 0, Closed: 0, Draft: 0 });
  return summaryByCommunity.get(communityId);
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElements = [...mount.querySelectorAll('.polls-modal')];
  modalMount.querySelectorAll('.polls-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalElements.forEach((modal) => modalMount.append(modal));

  const detailElement = mount.querySelector('#poll-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const modalElement = modalMount.querySelector('#poll-create-modal');
  const closeConfirmElement = modalMount.querySelector('#poll-close-confirm-modal');
  const residentPreviewElement = modalMount.querySelector('#resident-poll-preview-modal');
  const form = modalElement.querySelector('#poll-form');
  const createModal = bootstrap.Modal.getOrCreateInstance(modalElement);
  const closeConfirmModal = bootstrap.Modal.getOrCreateInstance(closeConfirmElement);
  const residentPreviewModal = bootstrap.Modal.getOrCreateInstance(residentPreviewElement);
  const questionInput = form.querySelector('#poll-question');
  const audienceInput = form.querySelector('#poll-audience');
  const blockInput = form.querySelector('#poll-block');
  const closingDateInput = form.querySelector('#poll-closing-date');
  const optionList = form.querySelector('[data-poll-options]');
  const rows = mount.querySelector('[data-poll-rows]');
  const resultCount = mount.querySelector('[data-poll-result-count]');
  const pageLabel = mount.querySelector('[data-poll-page]');
  const previous = mount.querySelector('[data-poll-prev]');
  const next = mount.querySelector('[data-poll-next]');
  const searchInput = mount.querySelector('[data-poll-search]');
  const statusFilter = mount.querySelector('[data-poll-status]');
  const previewBody = residentPreviewElement.querySelector('[data-resident-poll-preview]');
  const summaryElements = Object.fromEntries([...mount.querySelectorAll('[data-poll-count]')].map((element) => [element.dataset.pollCount, element]));
  const averageElement = mount.querySelector('[data-poll-average]');
  let communityId = getSelectedCommunityId();
  let page = 0;
  let search = '';
  let selectedStatus = 'All';
  let sortKey = '';
  let sortDirection = 1;
  let editingId = '';
  let detailId = '';
  let previewPollId = '';
  let confirmingCloseId = '';

  function updateSummary() {
    const counts = getCounts(communityId);
    summaryElements.open.textContent = String(counts.Open);
    summaryElements.closed.textContent = String(counts.Closed);
    averageElement.textContent = communityId === 'aster-grove' ? '48%' : '0%';
  }

  function changeStatus(record, nextStatus, isNew = false) {
    const counts = getCounts(record.communityId);
    if (isNew) counts[nextStatus] += 1;
    else if (record.status !== nextStatus) {
      counts[record.status] = Math.max(0, counts[record.status] - 1);
      counts[nextStatus] += 1;
    }
    record.status = nextStatus;
    updateSummary();
  }

  function addAuditEntry(record, action, actor = currentOfficer, at = localDateTimeValue()) {
    if (!record.audit) record.audit = [];
    record.audit.push({ action, actor, at });
  }

  function closeRecord(record, actor = currentOfficer, closedAt = localDateTimeValue()) {
    if (record.status !== 'Open') return false;
    record.closedDate = closedAt.slice(0, 10);
    record.closedAt = closedAt;
    record.closedBy = actor;
    record.closedEarly = record.closedDate < record.closingDate;
    addAuditEntry(record, 'Closed', actor, closedAt);
    changeStatus(record, 'Closed');
    return true;
  }

  function closeExpiredPolls() {
    polls.forEach((record) => {
      if (record.communityId === communityId && record.status === 'Open' && record.closingDate < localDateValue()) {
        closeRecord(record, 'System (scheduled close)', `${record.closingDate}T23:59`);
      }
    });
  }

  function getFilteredPolls() {
    let filtered = polls.filter((record) => {
      const matchesCommunity = record.communityId === communityId;
      const matchesSearch = `${record.question} ${record.audience} ${record.block || ''}`.toLocaleLowerCase().includes(search.toLocaleLowerCase());
      const matchesStatus = selectedStatus === 'All' || record.status === selectedStatus;
      return matchesCommunity && matchesSearch && matchesStatus;
    });
    if (sortKey) {
      filtered = filtered.slice().sort((left, right) => {
        const leftValue = sortKey === 'responses' ? getResponseCount(left) : left[sortKey];
        const rightValue = sortKey === 'responses' ? getResponseCount(right) : right[sortKey];
        return String(leftValue ?? '').localeCompare(String(rightValue ?? ''), undefined, { numeric: true }) * sortDirection;
      });
    }
    return filtered;
  }

  function renderRows() {
    closeExpiredPolls();
    const filtered = getFilteredPolls();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.length
      ? visible.map((record) => {
        const isDraft = record.status === 'Draft';
        const audience = isDraft ? '—' : record.audience === 'Specific block' && record.block ? `${record.audience} · ${record.block}` : record.audience;
        return `<tr>
          <td><span class="module-primary-cell"><strong>${escapeHTML(record.question)}</strong></span></td>
          <td>${escapeHTML(audience)}</td>
          <td>${escapeHTML(isDraft ? '—' : formatDate(record.closingDate))}</td>
          <td>${isDraft ? '—' : `${getResponseCount(record).toLocaleString('en-US')} of ${Number(record.eligible).toLocaleString('en-US')}`}</td>
          <td><span class="poll-status poll-status--${record.status.toLocaleLowerCase()}">${escapeHTML(record.status)}</span></td>
          <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-poll="${escapeHTML(record.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`;
      }).join('')
      : '<tr><td class="empty-table-state" colspan="6"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching polls</strong><span>Adjust your search or filters and try again.</span></td></tr>';
    resultCount.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.disabled = page === 0;
    next.disabled = page >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
  }

  function renderResults(record) {
    const total = getResponseCount(record);
    const mostSelected = record.options.reduce((best, option) => (
      Number(record.results[option] || 0) > Number(record.results[best] || 0) ? option : best
    ), record.options[0]);
    return `<section class="poll-detail-section">
      <h3><i class="bi bi-bar-chart-line" aria-hidden="true"></i> Poll results</h3>
      <p class="poll-most-selected"><strong>Most selected option:</strong> ${escapeHTML(total ? mostSelected : 'No responses')}</p>
      <div class="poll-results-list">${record.options.map((option) => {
        const count = Number(record.results[option] || 0);
        const percent = total ? Math.round((count / total) * 100) : 0;
        return `<div class="poll-result-row">
          <div class="poll-result-heading"><span>${escapeHTML(option)}</span><strong>${count.toLocaleString('en-US')} <small>(${percent}%)</small></strong></div>
          <div class="progress poll-result-progress" role="progressbar" aria-label="${escapeHTML(option)}" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:${percent}%"></div></div>
        </div>`;
      }).join('')}</div>
      <p class="poll-advisory-note">Advisory result. Final decision rests with the board.</p>
    </section>`;
  }

  function renderDraftSettings(record) {
    return `<section class="poll-detail-section">
      <h3><i class="bi bi-sliders" aria-hidden="true"></i> Draft settings</h3>
      <dl class="poll-draft-settings">
        <div><dt>Eligible audience</dt><dd>${escapeHTML(record.audience || '—')}${record.block ? ` · ${escapeHTML(record.block)}` : ''}</dd></div>
        <div><dt>Closing date</dt><dd>${escapeHTML(formatDate(record.closingDate))}</dd></div>
        <div><dt>Response options</dt><dd>${record.options.map((option) => `<span>${escapeHTML(option)}</span>`).join('')}</dd></div>
        <div><dt>Announcement alert</dt><dd>${record.sendAlert ? 'SMS and email selected' : 'Not selected'}</dd></div>
      </dl>
    </section>`;
  }

  function renderAuditTrail(record) {
    const audit = record.audit || [];
    return `<section class="poll-detail-section">
      <h3><i class="bi bi-clock-history" aria-hidden="true"></i> Audit trail</h3>
      ${audit.length ? `<ol class="poll-audit-list">${audit.map((entry) => `<li>
        <span><strong>${escapeHTML(entry.action)}</strong> by ${escapeHTML(entry.actor)}</span>
        <time datetime="${escapeHTML(entry.at)}">${escapeHTML(formatDateTime(entry.at))}</time>
      </li>`).join('')}</ol>` : '<p class="text-secondary small mb-0">No activity recorded yet.</p>'}
    </section>`;
  }

  function renderOpenResponses(record) {
    const responses = getResponseCount(record);
    const eligible = Math.max(0, Number(record.eligible) || 0);
    const percent = eligible ? Math.min(100, Math.round((responses / eligible) * 100)) : 0;
    return `<section class="poll-detail-section">
      <h3><i class="bi bi-people" aria-hidden="true"></i> Responses</h3>
      <div class="poll-response-total"><strong>${responses.toLocaleString('en-US')} of ${eligible.toLocaleString('en-US')}</strong><span>eligible residents responded</span></div>
      <div class="progress poll-response-progress" role="progressbar" aria-label="Resident response progress" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:${percent}%"></div></div>
      <p class="poll-open-results-note">Option results are shown after the poll closes.</p>
    </section>`;
  }

  function renderDetail(record) {
    const heading = mount.querySelector('[data-poll-detail-heading]');
    const body = mount.querySelector('[data-poll-detail-body]');
    const audience = record.audience
      ? `${record.audience === 'Specific block' && record.block ? `${record.audience} · ${record.block}` : record.audience}`
      : 'Audience not set';
    const closingLabel = record.status === 'Closed'
      ? `Closed ${formatDate(record.closedDate || record.closingDate)}`
      : record.closingDate ? `Closes ${formatDate(record.closingDate)}` : 'Closing date not set';
    heading.innerHTML = `<span class="poll-detail-kicker">Resident poll</span>
      <h2 id="poll-detail-title">${escapeHTML(record.question)}</h2>
      <p><span class="poll-status poll-status--${record.status.toLocaleLowerCase()}">${escapeHTML(record.status)}</span><span>${escapeHTML(closingLabel)}</span><span>${escapeHTML(audience)}</span><span>Created by ${escapeHTML(record.createdBy || currentOfficer)}</span></p>`;

    const actions = [
      '<button class="btn btn-outline-primary btn-sm" type="button" data-poll-detail-action="preview"><i class="bi bi-phone me-1" aria-hidden="true"></i>Preview as resident</button>',
      record.status === 'Open' ? '<button class="btn btn-outline-danger btn-sm" type="button" data-poll-detail-action="close"><i class="bi bi-stop-circle me-1" aria-hidden="true"></i>Close poll now</button>' : '',
      record.status === 'Draft' ? '<button class="btn btn-outline-secondary btn-sm" type="button" data-poll-detail-action="edit"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit</button>' : '',
      record.status === 'Draft' ? '<button class="btn btn-primary btn-sm" type="button" data-poll-detail-action="publish"><i class="bi bi-send me-1" aria-hidden="true"></i>Publish poll</button>' : '',
      record.status === 'Closed' ? '<button class="btn btn-outline-primary btn-sm" type="button" data-poll-detail-action="export"><i class="bi bi-download me-1" aria-hidden="true"></i>Export results</button>' : '',
    ].filter(Boolean).join('');
    let content = '';
    if (record.status === 'Open') content = renderOpenResponses(record);
    else if (record.status === 'Closed') {
      content = `<section class="poll-detail-section">
        <h3><i class="bi bi-people" aria-hidden="true"></i> Responses</h3>
        <div class="poll-response-total"><strong>${getResponseCount(record).toLocaleString('en-US')} of ${Number(record.eligible).toLocaleString('en-US')}</strong><span>eligible residents responded</span></div>
      </section>${renderResults(record)}`;
    } else content = renderDraftSettings(record);
    body.innerHTML = `<div class="poll-detail-actions">${actions}</div>${content}${renderAuditTrail(record)}<p class="poll-community-scope">This poll belongs to the current community workspace only.</p>`;
  }

  function renderResidentPreview(record) {
    const isExpired = record.closingDate && record.closingDate < localDateValue();
    if (isExpired && record.status === 'Open') closeRecord(record, 'System (scheduled close)', `${record.closingDate}T23:59`);
    const closeCopy = record.closingDate ? `Closes ${formatShortDate(record.closingDate)} · One response per account` : 'One response per account';
    let content;
    if (record.status === 'Draft') {
      content = '<div class="poll-response-preview"><strong class="poll-response-message is-closed">This poll is not published yet.</strong></div>';
    } else if (record.status === 'Closed' || isExpired) {
      content = '<div class="poll-response-preview"><strong class="poll-response-message is-closed">Poll closed</strong></div>';
    } else if (record.residentAccountResponded) {
      const message = record.justResponded ? 'Thanks, your response was recorded.' : 'You already responded.';
      content = `<div class="poll-response-preview"><strong class="poll-response-message">${escapeHTML(message)}</strong></div>`;
    } else {
      content = `<form class="resident-poll-card" data-resident-response-form novalidate>
        <h3>${escapeHTML(record.question)}</h3>
        <fieldset class="poll-respond-options"><legend>Choose one response</legend>${record.options.map((option) => `<label><input type="radio" name="resident-response" value="${escapeHTML(option)}"><span>${escapeHTML(option)}</span></label>`).join('')}</fieldset>
        <div class="invalid-feedback d-block" data-resident-response-error hidden></div>
        <p class="resident-poll-meta">${escapeHTML(closeCopy)}</p>
        <button class="btn btn-primary btn-sm" type="submit">Submit</button>
      </form>`;
    }
    const showMetaOutsideForm = record.status === 'Open' && record.residentAccountResponded;
    previewBody.innerHTML = `<article class="resident-poll-preview">${record.status === 'Draft' ? `<h3>${escapeHTML(record.question)}</h3>` : ''}${content}${showMetaOutsideForm ? `<p class="resident-poll-meta">${escapeHTML(closeCopy)}</p>` : ''}</article>`;
  }

  function openDetail(id) {
    const record = polls.find((item) => item.id === id && item.communityId === communityId);
    if (!record) return;
    if (record.status === 'Open' && record.closingDate < localDateValue()) closeRecord(record, 'System (scheduled close)', `${record.closingDate}T23:59`);
    detailId = record.id;
    renderRows();
    renderDetail(record);
    detailDrawer.show();
  }

  function clearErrors() {
    form.querySelectorAll('[data-poll-error]').forEach((error) => {
      error.textContent = '';
      error.hidden = true;
    });
    form.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
  }

  function showError(name, message) {
    const error = form.querySelector(`[data-poll-error="${name}"]`);
    error.textContent = message;
    error.hidden = false;
    if (name !== 'options') {
      const field = form.elements.namedItem(name);
      if (field && 'classList' in field) field.classList.add('is-invalid');
    }
  }

  function renumberOptions() {
    const inputs = [...optionList.querySelectorAll('input[name="options"]')];
    inputs.forEach((input, index) => {
      const number = index + 1;
      input.id = `poll-option-${number}`;
      input.placeholder = `Option ${number}`;
      input.closest('.poll-option-row').querySelector('label').htmlFor = input.id;
      const remove = input.closest('.poll-option-row').querySelector('[data-remove-option]');
      remove.setAttribute('aria-label', `Remove option ${number}`);
      remove.disabled = inputs.length <= 2;
    });
    form.querySelector('[data-add-option]').disabled = inputs.length >= 6;
  }

  function updateConditionalFields() {
    const specificBlock = audienceInput.value === 'Specific block';
    form.querySelector('[data-poll-block-wrap]').hidden = !specificBlock;
    blockInput.required = specificBlock;
  }

  function resetForm(record) {
    form.reset();
    clearErrors();
    editingId = record?.id || '';
    form.elements.namedItem('pollId').value = editingId;
    form.querySelector('#poll-create-title').textContent = editingId ? 'Edit draft poll' : 'Create poll';
    closingDateInput.min = localDateValue();
    optionList.innerHTML = '';
    (record?.options || ['', '']).forEach((option, index) => {
      const number = index + 1;
      const row = document.createElement('div');
      row.className = 'poll-option-row';
      row.innerHTML = `<label class="visually-hidden" for="poll-option-${number}">Option ${number}</label><input class="form-control" id="poll-option-${number}" name="options" maxlength="100" required placeholder="Option ${number}"><button class="btn btn-outline-secondary btn-sm" type="button" data-remove-option aria-label="Remove option ${number}"><i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">Remove</span></button>`;
      row.querySelector('input').value = option;
      optionList.append(row);
    });
    if (record) {
      questionInput.value = record.question;
      audienceInput.value = record.audience;
      blockInput.value = record.block || '';
      closingDateInput.value = record.closingDate;
      form.querySelector('[data-poll-send-alert]').checked = Boolean(record.sendAlert);
    } else {
      audienceInput.value = '';
      blockInput.value = '';
      closingDateInput.value = '';
    }
    renumberOptions();
    updateConditionalFields();
    createModal.show();
  }

  function validateForm() {
    clearErrors();
    let valid = true;
    const options = [...optionList.querySelectorAll('input[name="options"]')].map((input) => input.value.trim());
    if (!questionInput.value.trim()) { showError('question', 'Enter a poll question.'); valid = false; }
    const normalizedOptions = options.map((option) => option.toLocaleLowerCase());
    if (options.length < 2 || options.length > 6 || options.some((option) => !option) || new Set(normalizedOptions).size !== options.length) {
      showError('options', 'Add 2–6 non-empty options. Each option must be different.');
      valid = false;
      optionList.querySelector('input')?.classList.add('is-invalid');
    }
    if (!audienceInput.value) { showError('audience', 'Choose an eligible audience.'); valid = false; }
    if (audienceInput.value === 'Specific block' && !blockInput.value) { showError('block', 'Choose the eligible block.'); valid = false; }
    if (!closingDateInput.value) { showError('closingDate', 'Choose a closing date.'); valid = false; }
    else if (closingDateInput.value < localDateValue()) { showError('closingDate', 'The closing date cannot be in the past.'); valid = false; }
    if (!valid) form.querySelector('.is-invalid')?.focus();
    return valid;
  }

  function savePoll(status) {
    if (!validateForm()) return;
    const options = [...optionList.querySelectorAll('input[name="options"]')].map((input) => input.value.trim());
    const previousRecord = editingId ? polls.find((record) => record.id === editingId && record.communityId === communityId) : null;
    const audience = audienceInput.value;
    const eligible = audience === 'All residents' ? 640 : audience === 'Homeowners' ? 540 : audience === 'Tenants' ? 360 : 120;
    const now = localDateTimeValue();
    const values = {
      question: questionInput.value.trim(),
      options,
      audience,
      block: audience === 'Specific block' ? blockInput.value : '',
      closingDate: closingDateInput.value,
      eligible,
      results: previousRecord ? { ...previousRecord.results } : Object.fromEntries(options.map((option) => [option, 0])),
      residentAccountResponded: previousRecord?.residentAccountResponded || false,
      sendAlert: form.querySelector('[data-poll-send-alert]').checked,
      communityId,
    };
    if (previousRecord) {
      Object.assign(previousRecord, values);
      addAuditEntry(previousRecord, 'Draft updated', currentOfficer, now);
      if (status === 'Open') {
        previousRecord.publishedBy = currentOfficer;
        previousRecord.publishedAt = now;
        addAuditEntry(previousRecord, 'Published', currentOfficer, now);
      }
      changeStatus(previousRecord, status);
    } else {
      const record = {
        id: `poll-${Date.now()}`, ...values, status,
        createdBy: currentOfficer, createdAt: now,
        audit: [{ action: 'Created', actor: currentOfficer, at: now }],
      };
      if (status === 'Open') {
        record.publishedBy = currentOfficer;
        record.publishedAt = now;
        addAuditEntry(record, 'Published', currentOfficer, now);
      }
      polls.unshift(record);
      changeStatus(record, status, true);
    }
    search = '';
    selectedStatus = 'All';
    searchInput.value = '';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
    createModal.hide();
    window.kkToast(status === 'Open'
      ? `Poll published in this community preview${values.sendAlert ? '. Announcement alerts are not sent from this prototype.' : '.'}`
      : 'Poll draft saved in this community preview.');
  }

  function publishDraft(record) {
    const optionValues = record.options.map((option) => option.trim().toLocaleLowerCase());
    const validSettings = record.question.trim()
      && record.options.length >= 2 && record.options.length <= 6
      && record.options.every((option) => option.trim())
      && new Set(optionValues).size === record.options.length
      && record.audience && record.closingDate >= localDateValue()
      && (record.audience !== 'Specific block' || record.block);
    if (!validSettings) {
      window.kkToast('Complete the required poll settings before publishing.', 'warning');
      detailElement.addEventListener('hidden.bs.offcanvas', () => resetForm(record), { once: true });
      detailDrawer.hide();
      return;
    }
    const now = localDateTimeValue();
    record.publishedBy = currentOfficer;
    record.publishedAt = now;
    record.results = Object.fromEntries(record.options.map((option) => [option, Number(record.results[option] || 0)]));
    addAuditEntry(record, 'Published', currentOfficer, now);
    changeStatus(record, 'Open');
    renderRows();
    renderDetail(record);
    window.kkToast(`Poll published in this community preview${record.sendAlert ? '. Announcement alerts are not sent from this prototype.' : '.'}`);
  }

  function submitResidentResponse() {
    const record = polls.find((item) => item.id === previewPollId && item.communityId === communityId);
    if (!record) return;
    if (record.status !== 'Open' || record.closingDate < localDateValue()) {
      if (record.status === 'Open') closeRecord(record, 'System (scheduled close)', `${record.closingDate}T23:59`);
      renderRows();
      renderDetail(record);
      renderResidentPreview(record);
      return;
    }
    if (record.residentAccountResponded) {
      record.justResponded = false;
      renderResidentPreview(record);
      return;
    }
    const choice = previewBody.querySelector('[name="resident-response"]:checked');
    if (!choice) {
      const error = previewBody.querySelector('[data-resident-response-error]');
      error.textContent = 'Choose one response before submitting.';
      error.hidden = false;
      return;
    }
    record.results[choice.value] = Number(record.results[choice.value] || 0) + 1;
    record.residentAccountResponded = true;
    record.justResponded = true;
    renderRows();
    renderDetail(record);
    renderResidentPreview(record);
    window.kkToast('Thanks, your response was recorded.');
  }

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function downloadCsv(filename, data) {
    const csv = data.map((row) => row.map(csvEscape).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function exportPollList() {
    const filtered = getFilteredPolls();
    if (!filtered.length) {
      window.kkToast('There are no poll records to export.', 'warning');
      return;
    }
    downloadCsv('resident-polls.csv', [
      ['Poll', 'Audience', 'Closing date', 'Responses', 'Eligible residents', 'Status'],
      ...filtered.map((record) => [
        record.question,
        record.status === 'Draft' ? '' : record.audience,
        record.status === 'Draft' ? '' : record.closingDate,
        record.status === 'Draft' ? '' : getResponseCount(record),
        record.status === 'Draft' ? '' : record.eligible,
        record.status,
      ]),
    ]);
  }

  function exportResults(record) {
    const total = getResponseCount(record);
    downloadCsv(`poll-results-${record.id}.csv`, [
      ['Poll', 'Closing date', 'Audience', 'Option', 'Responses', 'Percentage', 'Total responses'],
      ...record.options.map((option) => {
        const count = Number(record.results[option] || 0);
        return [record.question, record.closedDate || record.closingDate, record.audience, option, count, total ? `${Math.round((count / total) * 100)}%` : '0%', total];
      }),
    ]);
  }

  mount.querySelector('[data-open-poll-form]').addEventListener('click', () => resetForm(null));
  mount.querySelector('[data-poll-export]').addEventListener('click', exportPollList);
  mount.querySelector('[data-poll-clear]').addEventListener('click', () => {
    search = '';
    selectedStatus = 'All';
    searchInput.value = '';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
  });
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  previous.addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  next.addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredPolls().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-poll-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      sortDirection = sortKey === button.dataset.pollSort ? -sortDirection : 1;
      sortKey = button.dataset.pollSort;
      renderRows();
    });
  });
  rows.addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-poll]');
    if (view) openDetail(view.dataset.viewPoll);
  });
  optionList.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove-option]');
    if (!remove || optionList.querySelectorAll('input[name="options"]').length <= 2) return;
    remove.closest('.poll-option-row').remove();
    renumberOptions();
  });
  form.querySelector('[data-add-option]').addEventListener('click', () => {
    if (optionList.querySelectorAll('input[name="options"]').length >= 6) return;
    const number = optionList.querySelectorAll('input[name="options"]').length + 1;
    const row = document.createElement('div');
    row.className = 'poll-option-row';
    row.innerHTML = `<label class="visually-hidden" for="poll-option-${number}">Option ${number}</label><input class="form-control" id="poll-option-${number}" name="options" maxlength="100" required placeholder="Option ${number}"><button class="btn btn-outline-secondary btn-sm" type="button" data-remove-option aria-label="Remove option ${number}"><i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">Remove</span></button>`;
    optionList.append(row);
    renumberOptions();
    row.querySelector('input').focus();
  });
  form.addEventListener('input', (event) => {
    const name = event.target.name;
    const error = name ? form.querySelector(`[data-poll-error="${name}"]`) : null;
    if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
    if (name === 'options') {
      const optionsError = form.querySelector('[data-poll-error="options"]');
      optionsError.hidden = true;
      optionsError.textContent = '';
      event.target.classList.remove('is-invalid');
    }
  });
  form.addEventListener('change', (event) => {
    if (event.target === audienceInput) updateConditionalFields();
    const error = event.target.name && form.querySelector(`[data-poll-error="${event.target.name}"]`);
    if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
  });
  form.addEventListener('submit', (event) => { event.preventDefault(); savePoll('Open'); });
  form.querySelector('[data-poll-save-draft]').addEventListener('click', () => savePoll('Draft'));
  previewBody.addEventListener('submit', (event) => {
    if (event.target.matches('[data-resident-response-form]')) {
      event.preventDefault();
      submitResidentResponse();
    }
  });
  previewBody.addEventListener('change', (event) => {
    if (event.target.name === 'resident-response') {
      const error = previewBody.querySelector('[data-resident-response-error]');
      if (error) { error.hidden = true; error.textContent = ''; }
    }
  });
  mount.querySelector('[data-poll-detail-body]').addEventListener('click', (event) => {
    const action = event.target.closest('[data-poll-detail-action]');
    if (!action) return;
    const record = polls.find((item) => item.id === detailId && item.communityId === communityId);
    if (!record) return;
    if (action.dataset.pollDetailAction === 'close' && record.status === 'Open') {
      confirmingCloseId = record.id;
      closeConfirmElement.querySelector('[data-poll-close-confirm-message]').textContent = `Close “${record.question}” now? Residents will no longer be able to respond. Recorded responses will remain available.`;
      closeConfirmModal.show();
    } else if (action.dataset.pollDetailAction === 'edit' && record.status === 'Draft') {
      detailElement.addEventListener('hidden.bs.offcanvas', () => resetForm(record), { once: true });
      detailDrawer.hide();
    } else if (action.dataset.pollDetailAction === 'publish' && record.status === 'Draft') {
      publishDraft(record);
    } else if (action.dataset.pollDetailAction === 'preview') {
      previewPollId = record.id;
      record.justResponded = false;
      renderResidentPreview(record);
      residentPreviewModal.show();
    } else if (action.dataset.pollDetailAction === 'export' && record.status === 'Closed') {
      exportResults(record);
    }
  });
  closeConfirmElement.querySelector('[data-confirm-close-poll]').addEventListener('click', () => {
    const record = polls.find((item) => item.id === confirmingCloseId && item.communityId === communityId);
    closeConfirmModal.hide();
    if (!record || !closeRecord(record)) return;
    renderRows();
    renderDetail(record);
    window.kkToast('Poll closed. Results are now available.');
  });
  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };
  window.removeEventListener('kkcommunitychange', window.kkPollCommunityChange);
  window.kkPollCommunityChange = () => {
    const nextCommunityId = getSelectedCommunityId();
    if (nextCommunityId !== communityId) {
      if (detailElement.classList.contains('show')) detailDrawer.hide();
      if (modalElement.classList.contains('show')) createModal.hide();
      if (closeConfirmElement.classList.contains('show')) closeConfirmModal.hide();
      if (residentPreviewElement.classList.contains('show')) residentPreviewModal.hide();
    }
    communityId = nextCommunityId;
    detailId = '';
    previewPollId = '';
    confirmingCloseId = '';
    page = 0;
    search = '';
    selectedStatus = 'All';
    searchInput.value = '';
    statusFilter.value = 'All';
    updateSummary();
    renderRows();
  };
  window.addEventListener('kkcommunitychange', window.kkPollCommunityChange);
  updateSummary();
  renderRows();
}

export { initModule };

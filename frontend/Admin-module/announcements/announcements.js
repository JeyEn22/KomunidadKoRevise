import { getSelectedCommunityId } from '../shared/community-state.js';

const pageSize = 5;
const announcements = [
  {
    id: 'notice-water-advisory', communityId: 'aster-grove', title: 'Water service advisory', category: 'Maintenance', audience: 'All residents',
    eventDate: '2026-12-10', eventTime: '09:00', location: 'Aster Grove Residences', message: 'Water service will be interrupted briefly on December 10 while the maintenance team completes scheduled line work. Please store enough water for essential use. Updates will be posted here if the schedule changes.',
    status: 'Published', publicationDate: '2026-12-06', postedBy: 'Maria Lopez', sms: true, email: true,
    delivery: { smsSent: 1102, emailSent: 987, failed: 34, noContact: 21 },
  },
  {
    id: 'notice-holiday-market', communityId: 'aster-grove', title: 'Holiday market this weekend', category: 'Community event', audience: 'All residents',
    eventDate: '2026-12-13', eventTime: '10:00', location: 'Clubhouse grounds', message: 'Visit the community holiday market this weekend. Local vendors will be at the clubhouse grounds from 10:00 AM. Please keep walkways clear and follow posted parking signs.',
    status: 'Published', publicationDate: '2026-12-05', postedBy: 'Maria Lopez', sms: false, email: true,
    delivery: { smsSent: 0, emailSent: 1040, failed: 8, noContact: 17 },
  },
  {
    id: 'notice-gate-schedule', communityId: 'aster-grove', title: 'Gate schedule for holidays', category: 'Safety notice', audience: 'Tenants',
    eventDate: '', eventTime: '', location: '', message: 'Holiday gate hours remain unchanged. Please remind household members and guests to use their registered access credentials and coordinate visitor entry with the household host.',
    status: 'Published', publicationDate: '2026-12-04', postedBy: 'Maria Lopez', sms: true, email: false,
    delivery: { smsSent: 396, emailSent: 0, failed: 12, noContact: 6 },
  },
  {
    id: 'notice-board-agenda', communityId: 'aster-grove', title: 'Board meeting agenda', category: 'General assembly', audience: 'Homeowners',
    eventDate: '2026-12-12', eventTime: '18:00', location: 'Aster Grove Clubhouse', message: 'Homeowners are invited to review the agenda for the upcoming board meeting. Topics include the year-end community update, facility maintenance priorities, and resident questions.',
    status: 'Scheduled', scheduledAt: '2026-12-12T10:00', postedBy: 'Maria Lopez', sms: true, email: true,
    delivery: { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
  },
  {
    id: 'notice-pool-maintenance', communityId: 'aster-grove', title: 'Pool maintenance reminder', category: 'Maintenance', audience: 'All residents',
    eventDate: '2026-12-18', eventTime: '08:00', location: 'Community pool', message: 'The community pool will be closed for routine maintenance on December 18. Please plan visits around the closure. The facility will reopen after the maintenance team completes its safety checks.',
    status: 'Draft', postedBy: 'Maria Lopez', sms: false, email: false,
    delivery: { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
  },
  {
    id: 'notice-block-cleanup', communityId: 'aster-grove', title: 'Block 06 neighborhood clean-up', category: 'Community event', audience: 'Specific block', block: 'Block 06',
    eventDate: '2026-12-20', eventTime: '08:30', location: 'Block 06 pocket park', message: 'Neighbors in Block 06 are invited to join a morning clean-up at the pocket park. Gloves and bags will be available at the site.',
    status: 'Draft', postedBy: 'Maria Lopez', sms: false, email: false,
    delivery: { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
  },
];

const summaryByCommunity = new Map([['aster-grove', { Published: 12, Draft: 3, Scheduled: 2 }]]);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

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

function localDateTimeValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function localDateValue() {
  return localDateTimeValue().slice(0, 10);
}

function audienceLabel(record) {
  return record.audience === 'Specific block' && record.block
    ? `${record.audience} · ${record.block}`
    : record.audience;
}

function deliveryLabel(record) {
  if (record.status === 'Draft') return '—';
  return [record.sms && 'SMS', record.email && 'Email'].filter(Boolean).join(' · ') || '—';
}

function statusClass(status) {
  return `announcement-status--${status.toLocaleLowerCase()}`;
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const modalElement = mount.querySelector('#announcement-compose-modal');
  modalMount.querySelectorAll('.announcement-modal').forEach((oldModal) => {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  });
  modalMount.append(modalElement);

  const detailElement = mount.querySelector('#announcement-detail-drawer');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(detailElement);
  const form = modalElement.querySelector('#announcement-form');
  const composeModal = bootstrap.Modal.getOrCreateInstance(modalElement);
  const rows = mount.querySelector('[data-announcement-rows]');
  const resultCount = mount.querySelector('[data-announcement-result-count]');
  const pageLabel = mount.querySelector('[data-announcement-page]');
  const previous = mount.querySelector('[data-announcement-prev]');
  const next = mount.querySelector('[data-announcement-next]');
  const searchInput = mount.querySelector('[data-announcement-search]');
  const audienceFilter = mount.querySelector('[data-announcement-audience]');
  const statusFilter = mount.querySelector('[data-announcement-status]');
  const summaryElements = Object.fromEntries([...mount.querySelectorAll('[data-announcement-count]')].map((element) => [element.dataset.announcementCount, element]));
  const titleInput = form.querySelector('#announcement-title');
  const categoryInput = form.querySelector('#announcement-category');
  const audienceInput = form.querySelector('#announcement-audience');
  const blockInput = form.querySelector('#announcement-block');
  const messageInput = form.querySelector('#announcement-message');
  const eventDateInput = form.querySelector('#announcement-event-date');
  const eventTimeInput = form.querySelector('#announcement-event-time');
  const locationInput = form.querySelector('#announcement-location');
  const publishOption = form.querySelector('#announcement-publish-option');
  const scheduleInput = form.querySelector('#announcement-schedule-date');
  const previewMessage = form.querySelector('[data-announcement-preview-message]');
  let page = 0;
  let search = '';
  let selectedAudience = 'All';
  let selectedStatus = 'All';
  let sortKey = '';
  let sortDirection = 1;
  let editingId = '';
  let detailId = '';
  let communityId = getSelectedCommunityId();

  function getSummaryCounts() {
    if (!summaryByCommunity.has(communityId)) summaryByCommunity.set(communityId, { Published: 0, Draft: 0, Scheduled: 0 });
    return summaryByCommunity.get(communityId);
  }

  function updateSummary() {
    const counts = getSummaryCounts();
    summaryElements.published.textContent = String(counts.Published);
    summaryElements.draft.textContent = String(counts.Draft);
    summaryElements.scheduled.textContent = String(counts.Scheduled);
  }

  function getFilteredRecords() {
    let filtered = announcements.filter((record) => {
      const matchesSearch = `${record.title} ${record.category} ${audienceLabel(record)} ${record.message}`.toLocaleLowerCase().includes(search.toLocaleLowerCase());
      const matchesAudience = selectedAudience === 'All' || record.audience === selectedAudience;
      const matchesStatus = selectedStatus === 'All' || record.status === selectedStatus;
      return record.communityId === communityId && matchesSearch && matchesAudience && matchesStatus;
    });
    if (sortKey) {
      filtered = filtered.slice().sort((left, right) => {
        const leftValue = sortKey === 'audience' ? audienceLabel(left) : sortKey === 'date' ? (left.publicationDate || left.scheduledAt || '') : left[sortKey];
        const rightValue = sortKey === 'audience' ? audienceLabel(right) : sortKey === 'date' ? (right.publicationDate || right.scheduledAt || '') : right[sortKey];
        return String(leftValue || '').localeCompare(String(rightValue || ''), undefined, { numeric: true }) * sortDirection;
      });
    }
    return filtered;
  }

  function renderRows() {
    const filtered = getFilteredRecords();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    rows.innerHTML = visible.length
      ? visible.map((record) => {
        const date = record.status === 'Published' ? formatDate(record.publicationDate) : record.status === 'Scheduled' ? formatDateTime(record.scheduledAt) : '—';
        const detail = `${escapeHTML(audienceLabel(record))} · ${escapeHTML(record.status)}`;
        return `<tr>
          <td><span class="module-primary-cell"><strong>${escapeHTML(record.title)}</strong><small>${detail}</small></span></td>
          <td>${escapeHTML(record.category)}</td>
          <td>${escapeHTML(audienceLabel(record))}</td>
          <td><span class="announcement-delivery">${escapeHTML(deliveryLabel(record))}</span></td>
          <td>${escapeHTML(date)}</td>
          <td><span class="announcement-status ${statusClass(record.status)}">${escapeHTML(record.status)}</span></td>
          <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-announcement="${escapeHTML(record.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`;
      }).join('')
      : `<tr><td class="empty-table-state" colspan="7"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching announcements</strong><span>Adjust your search or filters and try again.</span></td></tr>`;
    resultCount.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.disabled = page === 0;
    next.disabled = page >= pageCount - 1;
    previous.closest('.page-item').classList.toggle('disabled', previous.disabled);
    next.closest('.page-item').classList.toggle('disabled', next.disabled);
  }

  function renderDetail(record) {
    const heading = mount.querySelector('[data-announcement-detail-heading]');
    const body = mount.querySelector('[data-announcement-detail-body]');
    const detailDate = record.status === 'Published'
      ? `Published ${formatDate(record.publicationDate)}`
      : record.status === 'Scheduled'
        ? `Scheduled for ${formatDateTime(record.scheduledAt)}`
        : 'Draft';
    heading.innerHTML = `<span class="announcement-detail-kicker">${escapeHTML(record.category)}</span><h2 id="announcement-detail-title">${escapeHTML(record.title)}</h2><p>${escapeHTML(detailDate)} · ${escapeHTML(audienceLabel(record))} · Posted by ${escapeHTML(record.postedBy || 'Maria Lopez')}</p>`;
    const eventParts = [record.eventDate && formatDate(record.eventDate), record.eventTime, record.location].filter(Boolean);
    const eventInfo = eventParts.length
      ? `<section class="announcement-detail-section"><h3><i class="bi bi-calendar-event" aria-hidden="true"></i> Event details</h3><p>${escapeHTML(eventParts.join(' · '))}</p></section>`
      : '';
    const deliverySummary = record.status === 'Published'
      ? `<section class="announcement-detail-section">
          <h3><i class="bi bi-send-check" aria-hidden="true"></i> Delivery summary</h3>
          <div class="announcement-delivery-grid">
            <article><span>SMS sent</span><strong>${Number(record.delivery.smsSent).toLocaleString('en-US')}</strong></article>
            <article><span>Email sent</span><strong>${Number(record.delivery.emailSent).toLocaleString('en-US')}</strong></article>
            <article class="is-danger"><span>Failed</span><strong>${Number(record.delivery.failed).toLocaleString('en-US')}</strong></article>
            <article class="is-warning"><span>No valid contact</span><strong>${Number(record.delivery.noContact).toLocaleString('en-US')}</strong></article>
          </div>
          <p class="announcement-delivery-note">Sent doesn't mean the resident read the notice.</p>
        </section>`
      : '';
    const actions = [
      record.status === 'Published' ? '<button class="btn btn-outline-primary btn-sm" type="button" data-announcement-detail-action="resend"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Resend failed alerts</button>' : '',
      ['Draft', 'Scheduled'].includes(record.status) ? '<button class="btn btn-outline-secondary btn-sm" type="button" data-announcement-detail-action="edit"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit</button>' : '',
      record.status === 'Scheduled' ? '<button class="btn btn-outline-danger btn-sm" type="button" data-announcement-detail-action="cancel"><i class="bi bi-calendar-x me-1" aria-hidden="true"></i>Cancel schedule</button>' : '',
    ].filter(Boolean).join('');
    body.innerHTML = `<div class="announcement-detail-actions">${actions}</div>
      <section class="announcement-detail-section"><h3><i class="bi bi-card-text" aria-hidden="true"></i> Announcement message</h3><p class="announcement-full-message">${escapeHTML(record.message)}</p></section>
      ${eventInfo}${deliverySummary}
      ${record.status === 'Published' ? '<p class="announcement-preview-only mb-0">Delivery figures are sample records. This frontend preview does not send SMS or email.</p>' : ''}`;
  }

  function openDetail(id) {
    const record = announcements.find((item) => item.id === id);
    if (!record) return;
    detailId = record.id;
    renderDetail(record);
    detailDrawer.show();
  }

  function clearErrors() {
    form.querySelectorAll('[data-announcement-error]').forEach((error) => {
      error.textContent = '';
      error.hidden = true;
    });
    form.querySelectorAll('.is-invalid').forEach((field) => field.classList.remove('is-invalid'));
  }

  function setError(name, message) {
    const field = form.elements.namedItem(name);
    const error = form.querySelector(`[data-announcement-error="${name}"]`);
    if (field && 'classList' in field) field.classList.add('is-invalid');
    error.textContent = message;
    error.hidden = false;
  }

  function updatePreview() {
    const community = document.querySelector('.topbar-community')?.textContent.trim() || 'Community HOA';
    const title = titleInput.value.trim() || '[Title]';
    const eventParts = [eventDateInput.value && formatDate(eventDateInput.value), eventTimeInput.value, locationInput.value.trim()].filter(Boolean);
    const details = eventParts.length ? ` ${eventParts.join(' · ')}.` : '';
    previewMessage.textContent = `${community}: ${title}.${details} Open KomunidadKo for details.`;
  }

  function updateConditionalFields() {
    const specificBlock = audienceInput.value === 'Specific block';
    form.querySelector('[data-announcement-block-wrap]').hidden = !specificBlock;
    blockInput.required = specificBlock;
    const schedule = publishOption.value === 'schedule';
    form.querySelector('[data-announcement-schedule-wrap]').hidden = !schedule;
    scheduleInput.required = schedule;
  }

  function resetForm(record) {
    form.reset();
    clearErrors();
    editingId = record?.id || '';
    form.elements.namedItem('recordId').value = editingId;
    form.querySelector('#announcement-compose-title').textContent = editingId ? 'Edit announcement' : 'Create announcement';
    if (record) {
      titleInput.value = record.title;
      categoryInput.value = record.category;
      audienceInput.value = record.audience;
      blockInput.value = record.block || '';
      messageInput.value = record.message;
      eventDateInput.value = record.eventDate || '';
      eventTimeInput.value = record.eventTime || '';
      locationInput.value = record.location || '';
      publishOption.value = record.status === 'Scheduled' ? 'schedule' : record.status === 'Draft' ? 'draft' : 'now';
      scheduleInput.value = record.scheduledAt || '';
      form.querySelector('[name="sms"]').checked = Boolean(record.sms);
      form.querySelector('[name="email"]').checked = Boolean(record.email);
    } else {
      publishOption.value = 'now';
      form.querySelector('[name="sms"]').checked = true;
      form.querySelector('[name="email"]').checked = true;
    }
    updateConditionalFields();
    updatePreview();
    composeModal.show();
  }

  function validateForm(mode) {
    clearErrors();
    let valid = true;
    if (!titleInput.value.trim()) { setError('title', 'Enter an announcement title.'); valid = false; }
    if (!categoryInput.value) { setError('category', 'Choose a category.'); valid = false; }
    if (!audienceInput.value) { setError('audience', 'Choose an audience.'); valid = false; }
    if (!messageInput.value.trim()) { setError('message', 'Enter the announcement message.'); valid = false; }
    if (audienceInput.value === 'Specific block' && !blockInput.value) { setError('block', 'Choose the block for this announcement.'); valid = false; }
    if (mode !== 'draft' && publishOption.value === 'schedule') {
      if (!scheduleInput.value) {
        setError('scheduleAt', 'Choose a date and time to schedule this announcement.');
        valid = false;
      } else if (new Date(scheduleInput.value).getTime() <= Date.now()) {
        setError('scheduleAt', 'Schedule the announcement for a future date and time.');
        valid = false;
      }
    }
    if (!valid) form.querySelector('.is-invalid')?.focus();
    return valid;
  }

  function changeSummary(recordCommunityId, previousStatus, nextStatus, isNew) {
    if (!summaryByCommunity.has(recordCommunityId)) summaryByCommunity.set(recordCommunityId, { Published: 0, Draft: 0, Scheduled: 0 });
    const counts = summaryByCommunity.get(recordCommunityId);
    if (isNew) {
      counts[nextStatus] += 1;
    } else if (previousStatus !== nextStatus) {
      counts[previousStatus] -= 1;
      counts[nextStatus] += 1;
    }
    updateSummary();
  }

  function consumePendingGarbageDraft() {
    const pending = window.kkPendingAnnouncementDraft;
    if (!pending) return;
    delete window.kkPendingAnnouncementDraft;
    if (!pending.title?.trim() || !pending.message?.trim()) {
      window.kkToast('The schedule notice draft could not be created because its title or message is missing.', 'error');
      return;
    }
    const draftCommunityId = pending.communityId || communityId;
    announcements.unshift({
      id: `announcement-garbage-${Date.now()}`,
      communityId: draftCommunityId,
      title: pending.title.trim(),
      category: pending.category || 'Community update',
      audience: pending.audience || 'All residents',
      block: pending.audience === 'Specific block' ? (pending.block || '') : '',
      eventDate: '',
      eventTime: '',
      location: '',
      message: pending.message.trim(),
      status: 'Draft',
      postedBy: pending.createdBy || 'Maria Lopez',
      sms: false,
      email: false,
      delivery: { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
    });
    changeSummary(draftCommunityId, '', 'Draft', true);
    window.kkToast('Draft created in Announcements.');
  }

  function consumePendingElectionDraft() {
    const pending = window.kkPendingElectionAnnouncementDraft;
    if (!pending) return;
    delete window.kkPendingElectionAnnouncementDraft;
    if (!pending.title?.trim() || !pending.message?.trim()) {
      window.kkToast('The election announcement draft could not be created because its title or message is missing.', 'error');
      return;
    }
    const draftCommunityId = pending.communityId || communityId;
    announcements.unshift({
      id: `announcement-election-${Date.now()}`,
      communityId: draftCommunityId,
      title: pending.title.trim(),
      category: pending.category || 'Community update',
      audience: pending.audience || 'All residents',
      block: '',
      eventDate: '',
      eventTime: '',
      location: '',
      message: pending.message.trim(),
      status: 'Draft',
      postedBy: pending.createdBy || 'Maria Lopez',
      sms: pending.sms !== false,
      email: pending.email !== false,
      delivery: { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
    });
    changeSummary(draftCommunityId, '', 'Draft', true);
    window.kkToast('Draft created in Announcements');
  }

  function saveRecord(mode) {
    if (!validateForm(mode)) return;
    const formData = new FormData(form);
    const option = mode === 'draft' ? 'draft' : formData.get('publishOption');
    const nextStatus = option === 'schedule' ? 'Scheduled' : option === 'draft' ? 'Draft' : 'Published';
    const existing = editingId ? announcements.find((record) => record.id === editingId) : null;
    const values = {
      title: titleInput.value.trim(),
      category: categoryInput.value,
      audience: audienceInput.value,
      block: audienceInput.value === 'Specific block' ? blockInput.value : '',
      message: messageInput.value.trim(),
      eventDate: eventDateInput.value,
      eventTime: eventTimeInput.value,
      location: locationInput.value.trim(),
      status: nextStatus,
      scheduledAt: nextStatus === 'Scheduled' ? scheduleInput.value : '',
      publicationDate: nextStatus === 'Published' ? localDateValue() : '',
      postedBy: existing?.postedBy || 'Maria Lopez',
      communityId: existing?.communityId || communityId,
      sms: form.querySelector('[name="sms"]').checked,
      email: form.querySelector('[name="email"]').checked,
      delivery: existing?.delivery || { smsSent: 0, emailSent: 0, failed: 0, noContact: 0 },
    };
    if (existing) {
      const previousStatus = existing.status;
      Object.assign(existing, values);
      changeSummary(existing.communityId, previousStatus, nextStatus, false);
    } else {
      const record = { id: `announcement-${Date.now()}`, ...values };
      announcements.unshift(record);
      changeSummary(communityId, '', nextStatus, true);
    }
    search = '';
    selectedAudience = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    audienceFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
    composeModal.hide();
    window.kkToast(nextStatus === 'Scheduled'
      ? 'Announcement scheduled in this preview. No alert has been sent.'
      : nextStatus === 'Published'
        ? 'Announcement published in this preview. No SMS or email has been sent.'
        : 'Announcement draft saved in this preview.');
  }

  mount.querySelector('[data-open-announcement-form]').addEventListener('click', () => resetForm(null));
  mount.querySelector('[data-announcement-clear]').addEventListener('click', () => {
    search = '';
    selectedAudience = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    audienceFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    renderRows();
  });
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  audienceFilter.addEventListener('change', () => { selectedAudience = audienceFilter.value; page = 0; renderRows(); });
  statusFilter.addEventListener('change', () => { selectedStatus = statusFilter.value; page = 0; renderRows(); });
  previous.addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  next.addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredRecords().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-announcement-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      sortDirection = sortKey === button.dataset.announcementSort ? -sortDirection : 1;
      sortKey = button.dataset.announcementSort;
      renderRows();
    });
  });
  rows.addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-announcement]');
    if (view) openDetail(view.dataset.viewAnnouncement);
  });
  mount.querySelector('[data-announcement-detail-body]').addEventListener('click', (event) => {
    const action = event.target.closest('[data-announcement-detail-action]');
    if (!action) return;
    const selectedRecord = announcements.find((item) => item.id === detailId);
    if (!selectedRecord) return;
    if (action.dataset.announcementDetailAction === 'resend') {
      window.kkToast(`Resend preview for ${selectedRecord.delivery.failed} failed alerts. No SMS or email is sent.`);
    }
    if (action.dataset.announcementDetailAction === 'edit') {
      detailElement.addEventListener('hidden.bs.offcanvas', () => resetForm(selectedRecord), { once: true });
      detailDrawer.hide();
    }
    if (action.dataset.announcementDetailAction === 'cancel') {
      selectedRecord.status = 'Draft';
      selectedRecord.scheduledAt = '';
      changeSummary(selectedRecord.communityId, 'Scheduled', 'Draft', false);
      renderRows();
      renderDetail(selectedRecord);
      window.kkToast('Schedule cancelled. The announcement is now a draft.');
    }
  });
  form.addEventListener('input', (event) => {
    if (event.target.matches('#announcement-title, #announcement-event-date, #announcement-event-time, #announcement-location')) updatePreview();
    const name = event.target.name;
    if (name) {
      const error = form.querySelector(`[data-announcement-error="${name}"]`);
      if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
    }
  });
  form.addEventListener('change', (event) => {
    if (event.target === audienceInput || event.target === publishOption) updateConditionalFields();
    if (event.target.name) {
      const error = form.querySelector(`[data-announcement-error="${event.target.name}"]`);
      if (error) { error.hidden = true; error.textContent = ''; event.target.classList.remove('is-invalid'); }
    }
    updatePreview();
  });
  form.addEventListener('submit', (event) => { event.preventDefault(); saveRecord('publish'); });
  form.querySelector('[data-announcement-save-draft]').addEventListener('click', () => saveRecord('draft'));
  window.kkOpenAnnouncementComposer = () => resetForm(null);
  window.removeEventListener('kkcommunitychange', window.kkAnnouncementCommunityChange);
  window.kkAnnouncementCommunityChange = () => {
    const nextCommunityId = getSelectedCommunityId();
    if (nextCommunityId !== communityId) {
      if (detailElement.classList.contains('show')) detailDrawer.hide();
      if (modalElement.classList.contains('show')) composeModal.hide();
    }
    communityId = nextCommunityId;
    search = '';
    selectedAudience = 'All';
    selectedStatus = 'All';
    searchInput.value = '';
    audienceFilter.value = 'All';
    statusFilter.value = 'All';
    page = 0;
    updateSummary();
    updatePreview();
    renderRows();
  };
  window.addEventListener('kkcommunitychange', window.kkAnnouncementCommunityChange);
  window.kkFilterCurrentModule = (value) => {
    search = String(value || '').trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };
  consumePendingGarbageDraft();
  consumePendingElectionDraft();
  updateSummary();
  updatePreview();
  renderRows();
}

export { initModule };

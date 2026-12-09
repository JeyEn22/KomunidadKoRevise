import {
  announcementDraftDetails,
  dashboardData,
  electionData,
  formatLongDate,
  formatShortDate,
  getElectionCandidates,
  getElectionPhase,
  getElectionPhaseLabel,
  updateElection,
} from '../shared/data.js';

let uploadedResultUrl = '';
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function statusClass(status) {
  return `candidate-status--${status.toLocaleLowerCase().replaceAll(' ', '-')}`;
}

function candidateProperty(candidate) {
  return `Blk ${candidate.block.padStart(2, '0')} · Lot ${candidate.lot.padStart(2, '0')}`;
}

function updatePhaseLabel() {
  document.querySelectorAll('[data-phase-badge]').forEach((badge) => {
    badge.textContent = getElectionPhaseLabel();
  });
  const phaseInput = document.querySelector('[data-election-phase]');
  if (phaseInput) phaseInput.value = electionData.phaseOverride || getElectionPhase();
}

function renderTimeline() {
  const { schedule } = electionData;
  document.querySelector('[data-election-timeline]').innerHTML = `
    <article class="election-timeline-item"><span>Filing of candidacy</span><strong>${formatShortDate(schedule.filingStart)} – ${formatShortDate(schedule.filingEnd)}</strong><small>Submit candidacy documents during the filing period.</small></article>
    <article class="election-timeline-item"><span>Candidates' forum</span><strong>${formatLongDate(schedule.forumDate)}</strong><small>${escapeHTML(schedule.forumLocation)}</small></article>
    <article class="election-timeline-item"><span>Election day</span><strong>${formatLongDate(schedule.electionDate)}</strong><small>${escapeHTML(schedule.electionStart)}–${escapeHTML(schedule.electionEnd)} · ${escapeHTML(schedule.electionLocation)}</small></article>
    <article class="election-timeline-item"><span>Results posting</span><strong>${escapeHTML(schedule.resultsNote || 'After official count')}</strong><small>Official Election Committee document</small></article>`;
}

function renderCandidates(sortKey = '') {
  const rows = document.querySelector('[data-candidate-rows]');
  const phase = getElectionPhase();
  const candidates = getElectionCandidates().slice();
  if (sortKey) candidates.sort((a, b) => a[sortKey].localeCompare(b[sortKey]));
  if (phase === 'upcoming' || candidates.length === 0) {
    rows.innerHTML = `<tr><td class="election-empty-state" colspan="5"><i class="bi bi-person-lines-fill" aria-hidden="true"></i><strong>No candidates recorded yet. Filing opens ${formatShortDate(electionData.schedule.filingStart)}.</strong><span>Candidate profiles will appear when the filing period opens.</span></td></tr>`;
    return;
  }
  rows.innerHTML = candidates.map((candidate) => `
    <tr><td><span class="candidate-name-cell"><strong>${escapeHTML(candidate.name)}</strong><small>${escapeHTML(candidate.platform || 'Candidate profile')}</small></span></td>
      <td>${escapeHTML(candidate.position)}</td><td>${escapeHTML(candidateProperty(candidate))}</td>
      <td><span class="candidate-status ${statusClass(candidate.status)}">${escapeHTML(candidate.status)}</span></td>
      <td class="text-end"><button class="btn btn-sm btn-light border" type="button" data-edit-candidate="${escapeHTML(candidate.id)}"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit</button></td></tr>`).join('');
}

function renderResults() {
  const container = document.querySelector('[data-result-content]');
  const result = electionData.resultDocument;
  if (!result) {
    container.innerHTML = '<div class="result-not-posted"><i class="bi bi-file-earmark-check" aria-hidden="true"></i><div><strong>Not yet posted.</strong><p>After the official count, upload the Election Committee’s signed result or certificate of proclamation.</p></div></div>';
    return;
  }
  container.innerHTML = `<div class="result-file-details"><div class="result-file-identity"><i class="bi bi-file-earmark-check" aria-hidden="true"></i><span><strong>${escapeHTML(result.name)}</strong><small>Uploaded ${formatLongDate(result.uploadedAt)} by ${escapeHTML(result.uploadedBy)}</small></span></div><button class="btn btn-outline-secondary btn-sm" type="button" data-view-result>View</button></div><p class="small text-secondary mt-2 mb-0">The uploaded result is an official document only. This system does not calculate vote totals.</p>`;
}

function renderAuditTrail() {
  const card = document.querySelector('[data-audit-card]');
  const entries = electionData.auditTrail;
  card.hidden = entries.length === 0;
  document.querySelector('[data-audit-list]').innerHTML = entries.slice().reverse().map((entry) => `
    <li><strong>${escapeHTML(entry.candidate)}</strong> · ${escapeHTML(entry.previous)} → ${escapeHTML(entry.next)} by ${escapeHTML(entry.user)} · ${escapeHTML(entry.date)}${entry.reason ? `<br>Reason: ${escapeHTML(entry.reason)}` : ''}</li>`).join('');
}

function renderHomeownerPreview() {
  const schedule = electionData.schedule;
  document.querySelector('[data-homeowner-schedule]').innerHTML = `
    <h3>Election schedule</h3><div class="homeowner-schedule-list">
      <div><span>Filing of candidacy</span><strong>${formatLongDate(schedule.filingStart)} – ${formatLongDate(schedule.filingEnd)}</strong></div>
      <div><span>Candidates' forum</span><strong>${formatLongDate(schedule.forumDate)} · ${escapeHTML(schedule.forumLocation)}</strong></div>
      <div><span>Election day</span><strong>${formatLongDate(schedule.electionDate)} · ${escapeHTML(schedule.electionStart)}–${escapeHTML(schedule.electionEnd)} · ${escapeHTML(schedule.electionLocation)}</strong></div>
      <div><span>Results posting</span><strong>${escapeHTML(schedule.resultsNote || 'After official count')}</strong></div>
    </div>`;
  const candidates = getElectionCandidates();
  const candidateContent = candidates.length
    ? candidates.map((candidate) => `<article class="homeowner-candidate"><strong>${escapeHTML(candidate.name)}</strong><small>${escapeHTML(candidate.position)}</small><p>${escapeHTML(candidate.platform || 'No platform statement provided.')}</p></article>`).join('')
    : '<p class="text-secondary small mb-0">No candidates recorded yet. Filing opens Jan 5.</p>';
  document.querySelector('[data-homeowner-candidates]').innerHTML = `<h3>Candidates</h3>${candidateContent}`;
}

function refresh() {
  updatePhaseLabel();
  renderTimeline();
  renderCandidates();
  renderResults();
  renderAuditTrail();
}

function fillScheduleForm(form) {
  Object.entries(electionData.schedule).forEach(([name, value]) => {
    const input = form.elements.namedItem(name);
    if (input) input.value = value;
  });
  form.querySelector('[data-schedule-error]').hidden = true;
}

function openElectionAnnouncement() {
  window.kkPendingElectionAnnouncementDraft = {
    ...announcementDraftDetails(),
    category: 'Community update',
    audience: 'All residents',
    sms: true,
    email: true,
    communityId: 'aster-grove',
    createdBy: 'Maria Lopez',
  };
  window.location.hash = '#announcements/notices';
}

function moveModalsToMount() {
  const modalMount = document.getElementById('modal-mount');
  document.querySelectorAll('.election-modal').forEach((modal) => {
    bootstrap.Modal.getInstance(modal)?.dispose();
    modal.remove();
  });
  document.querySelectorAll('#election-schedule-modal, #candidate-modal, #candidate-status-modal, #homeowner-preview-modal').forEach((modal) => {
    modal.classList.add('election-modal');
    modalMount.append(modal);
  });
}

export function initModule() {
  moveModalsToMount();
  const root = document.querySelector('[data-module-view]');
  const scheduleModalElement = document.getElementById('election-schedule-modal');
  const candidateModalElement = document.getElementById('candidate-modal');
  const statusModalElement = document.getElementById('candidate-status-modal');
  const previewModalElement = document.getElementById('homeowner-preview-modal');
  const scheduleModal = bootstrap.Modal.getOrCreateInstance(scheduleModalElement);
  const candidateModal = bootstrap.Modal.getOrCreateInstance(candidateModalElement);
  const statusModal = bootstrap.Modal.getOrCreateInstance(statusModalElement);
  const previewModal = bootstrap.Modal.getOrCreateInstance(previewModalElement);
  const scheduleForm = scheduleModalElement.querySelector('[data-schedule-form]');
  const candidateForm = candidateModalElement.querySelector('[data-candidate-form]');
  const statusForm = statusModalElement.querySelector('[data-status-form]');

  refresh();
  root.querySelector('[data-election-phase]').value = electionData.phaseOverride || getElectionPhase();
  root.querySelector('[data-add-candidate]').disabled = getElectionPhase() === 'upcoming';
  root.querySelector('[data-add-candidate]').title = getElectionPhase() === 'upcoming' ? 'Candidate filing opens Jan 5.' : '';

  root.querySelector('[data-edit-schedule]').addEventListener('click', () => {
    fillScheduleForm(scheduleForm);
    scheduleModal.show();
  });
  scheduleForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(scheduleForm).entries());
    const error = scheduleForm.querySelector('[data-schedule-error]');
    if (values.filingEnd <= values.filingStart) {
      error.textContent = 'Filing end must be later than filing start.';
      error.hidden = false;
      return;
    }
    if (values.electionDate <= values.filingEnd) {
      error.textContent = 'Election day must be later than filing end.';
      error.hidden = false;
      return;
    }
    updateElection((data) => {
      data.schedule = { ...data.schedule, ...values };
      data.phaseOverride = '';
    });
    refresh();
    root.querySelector('[data-add-candidate]').disabled = getElectionPhase() === 'upcoming';
    scheduleModal.hide();
    window.kkToast('Election schedule updated.');
  });

  root.querySelector('[data-election-phase]').addEventListener('change', (event) => {
    updateElection((data) => { data.phaseOverride = event.target.value; });
    refresh();
    root.querySelector('[data-add-candidate]').disabled = getElectionPhase() === 'upcoming';
  });
  root.querySelector('[data-candidate-sort="name"]').addEventListener('click', () => renderCandidates('name'));
  root.querySelector('[data-candidate-sort="position"]').addEventListener('click', () => renderCandidates('position'));

  root.querySelector('[data-add-candidate]').addEventListener('click', () => {
    candidateForm.reset();
    candidateForm.querySelector('[data-platform-count]').textContent = '0';
    candidateForm.querySelector('[data-candidate-error]').hidden = true;
    candidateModalElement.querySelector('#candidate-modal-title').textContent = 'Add candidate profile';
    candidateModal.show();
  });
  candidateForm.querySelector('#candidate-platform').addEventListener('input', (event) => {
    candidateForm.querySelector('[data-platform-count]').textContent = String(event.target.value.length);
  });
  candidateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!candidateForm.reportValidity()) return;
    const values = Object.fromEntries(new FormData(candidateForm).entries());
    const normalizedName = values.name.trim().toLocaleLowerCase();
    const alreadyExists = getElectionCandidates().some((candidate) => candidate.name.toLocaleLowerCase() === normalizedName
      && candidate.position === values.position);
    const error = candidateForm.querySelector('[data-candidate-error]');
    if (alreadyExists) {
      error.textContent = 'A candidate with this name and position is already recorded.';
      error.hidden = false;
      return;
    }
    if (values.platform.length > 200) {
      error.textContent = 'The platform must be 200 characters or fewer.';
      error.hidden = false;
      return;
    }
    const photo = candidateForm.querySelector('#candidate-photo').files[0];
    if (photo && !photo.type.startsWith('image/')) {
      error.textContent = 'Choose an image file for the optional photo.';
      error.hidden = false;
      return;
    }
    const currentCandidates = getElectionCandidates();
    const newCandidate = {
      id: `candidate-${Date.now()}`,
      name: values.name.trim(),
      position: values.position,
      block: values.block.trim(),
      lot: values.lot.trim(),
      platform: values.platform.trim(),
      status: 'Filed',
    };
    updateElection((data) => { data.candidates = [...currentCandidates, newCandidate]; });
    refresh();
    candidateModal.hide();
    window.kkToast('Candidate profile recorded.');
  });

  root.querySelector('[data-candidate-rows]').addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit-candidate]');
    if (!editButton) return;
    const candidate = getElectionCandidates().find((item) => item.id === editButton.dataset.editCandidate);
    if (!candidate) return;
    statusForm.elements.namedItem('candidateId').value = candidate.id;
    statusForm.elements.namedItem('status').value = candidate.status;
    statusForm.elements.namedItem('reason').value = '';
    statusForm.querySelector('[data-status-error]').hidden = true;
    statusModal.show();
  });
  statusForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const candidate = getElectionCandidates().find((item) => item.id === statusForm.elements.namedItem('candidateId').value);
    if (!candidate) return;
    const nextStatus = statusForm.elements.namedItem('status').value;
    const reason = statusForm.elements.namedItem('reason').value.trim();
    const error = statusForm.querySelector('[data-status-error]');
    if (nextStatus === 'Not qualified' && !reason) {
      error.textContent = 'Enter a reason when recording a candidate as Not qualified.';
      error.hidden = false;
      return;
    }
    updateElection((data) => {
      const current = data.candidates.length ? data.candidates : getElectionCandidates().map((item) => ({ ...item }));
      const target = current.find((item) => item.id === candidate.id);
      if (!target) throw new Error('The selected candidate could not be found.');
      const previous = target.status;
      target.status = nextStatus;
      data.candidates = current;
      data.auditTrail.push({
        candidate: target.name,
        previous,
        next: nextStatus,
        reason: nextStatus === 'Not qualified' ? reason : '',
        user: 'Maria Lopez',
        date: formatLongDate(dashboardData.today),
      });
    });
    refresh();
    statusModal.hide();
    window.kkToast('Candidate status and audit trail updated.');
  });

  root.querySelector('[data-upload-result]').addEventListener('click', () => root.querySelector('[data-result-file]').click());
  root.querySelector('[data-result-file]').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const validType = file.type === 'application/pdf' || file.type.startsWith('image/');
    if (!validType || file.size > 5 * 1024 * 1024) {
      event.target.value = '';
      window.kkToast('Choose a PDF or image up to 5 MB.', 'error');
      return;
    }
    if (uploadedResultUrl) URL.revokeObjectURL(uploadedResultUrl);
    uploadedResultUrl = URL.createObjectURL(file);
    updateElection((data) => {
      data.resultDocument = {
        name: file.name,
        uploadedAt: dashboardData.today,
        uploadedBy: 'Maria Lopez',
        type: file.type,
      };
      data.phaseOverride = '';
    });
    refresh();
    event.target.value = '';
    window.kkToast('Official result document uploaded.');
  });
  root.querySelector('[data-result-content]').addEventListener('click', (event) => {
    if (!event.target.closest('[data-view-result]')) return;
    if (uploadedResultUrl) window.open(uploadedResultUrl, '_blank', 'noopener');
    else window.kkToast('This preview file is no longer available. Upload the document again to view it.', 'warning');
  });

  root.querySelectorAll('[data-send-election-alert]').forEach((button) => button.addEventListener('click', openElectionAnnouncement));
  root.querySelector('[data-homeowner-preview]').addEventListener('click', () => {
    renderHomeownerPreview();
    previewModal.show();
  });
  window.removeEventListener('kkelectionchange', window.kkElectionPageChange);
  window.kkElectionPageChange = () => {
    refresh();
    root.querySelector('[data-add-candidate]').disabled = getElectionPhase() === 'upcoming';
  };
  window.addEventListener('kkelectionchange', window.kkElectionPageChange);
}

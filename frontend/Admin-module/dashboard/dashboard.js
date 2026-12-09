import {
  announcementDraftDetails,
  dashboardData,
  electionData,
  formatShortDate,
  getElectionCandidates,
  getElectionPhase,
  getElectionPhaseLabel,
} from '../shared/data.js';

const money = (amount) => `₱${Number(amount).toLocaleString('en-PH')}`;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function currentRole() {
  return document.querySelector('[data-preview-as]')?.value || 'Admin';
}

function renderElectionCard(role) {
  const card = document.querySelector('[data-election-card]');
  card.hidden = !electionData.active;
  if (!electionData.active) return;
  const { schedule } = electionData;
  const phase = getElectionPhase();
  const canChecklist = role === 'Admin';
  const checklist = canChecklist ? `
    <div class="election-checklist">
      <h3>Your checklist</h3>
      <ul>
        <li><i class="bi bi-check-circle-fill" aria-hidden="true"></i><span>Election schedule set</span><strong>Done</strong></li>
        <li><i class="bi bi-circle" aria-hidden="true"></i><span>Send announcement alert (SMS and email)</span><button type="button" class="btn btn-link btn-sm p-0" data-send-election-alert>Send now</button></li>
        <li><i class="bi bi-circle" aria-hidden="true"></i><span>Record candidates</span><strong>${getElectionCandidates().length} recorded${phase === 'upcoming' ? ` · Opens ${formatShortDate(schedule.filingStart)}` : ''}</strong></li>
        <li><i class="bi bi-circle" aria-hidden="true"></i><span>Upload official result document</span><strong>After ${formatShortDate(schedule.electionDate)}</strong></li>
      </ul>
    </div>` : '';
  card.innerHTML = `
    <div class="election-card-main">
      <div class="election-card-title">
        <div><span class="election-label">ELECTION</span><h2 id="dashboard-election-title">${escapeHTML(electionData.title)}</h2>
        <p>Information page for homeowners. Voting is done by the Election Committee.</p></div>
        <span class="election-phase-badge">${escapeHTML(getElectionPhaseLabel())}</span>
      </div>
      <div class="election-mini-timeline">
        <div><span>Filing of candidacy</span><strong>${formatShortDate(schedule.filingStart)} – ${formatShortDate(schedule.filingEnd)}</strong></div>
        <div><span>Candidates' forum</span><strong>${formatShortDate(schedule.forumDate)}</strong></div>
        <div><span>Election day</span><strong>${formatShortDate(schedule.electionDate)}</strong></div>
      </div>
      ${checklist}
      <a class="btn btn-primary btn-sm mt-3" href="#election-info">Open Election Information <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
    </div>`;
}

function renderSummary(role) {
  const items = [];
  if (['Admin', 'Treasurer'].includes(role)) {
    items.push({ label: 'Collected this month', value: money(dashboardData.summary.collected), foot: `${dashboardData.summary.collectionPercent}% of billed dues`, route: '#financial/payments', icon: 'bi-cash-stack', tone: 'teal' });
    items.push({ label: 'Outstanding balance', value: money(dashboardData.summary.outstanding), foot: `${dashboardData.summary.outstandingAccounts} household accounts`, route: '#financial/dues', icon: 'bi-wallet2', tone: 'blue' });
  }
  if (['Admin', 'Security'].includes(role)) {
    items.push({ label: 'Open concerns', value: dashboardData.summary.openConcerns, foot: `${dashboardData.summary.unassignedConcerns} unassigned`, route: '#concerns/maintenance', icon: 'bi-inbox', tone: 'amber' });
    items.push({ label: 'Visitors today', value: dashboardData.summary.visitorsToday, foot: `${dashboardData.summary.visitorsInside} currently inside`, route: '#visitors', icon: 'bi-person-walking', tone: 'violet' });
  }
  document.querySelector('[data-dashboard-summaries]').innerHTML = items.map((item) => `
    <div class="col-12 col-sm-6 col-xl-${items.length === 2 ? '6' : '3'}"><a class="card stat-card h-100 dashboard-stat-link" href="${item.route}">
      <div class="card-body"><div class="stat-top"><span class="stat-icon stat-icon-${item.tone}"><i class="bi ${item.icon}" aria-hidden="true"></i></span></div>
      <p class="stat-label">${item.label}</p><div class="stat-value">${item.value}</div><p class="stat-foot">${item.foot}</p></div>
    </a></div>`).join('');
}

function renderAttention(role) {
  const list = document.querySelector('[data-attention-list]');
  let items = dashboardData.attention;
  if (role === 'Treasurer') items = items.filter((item) => ['financial/payments', 'financial/expenses'].includes(item.route));
  list.innerHTML = items.map((item) => `
    <li class="${item.count === 0 ? 'is-clear' : ''}"><a href="#${item.route}">
      <span>${item.label}</span>${item.count === 0
    ? '<span class="attention-clear"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> All clear</span>'
    : `<span class="attention-count">${item.count}</span>`}
    </a></li>`).join('');
}

function renderCollectionsChart() {
  const chart = document.querySelector('[data-collections-chart]');
  const max = Math.max(...dashboardData.collections.flatMap((month) => [month.collected, month.expenses]));
  chart.innerHTML = dashboardData.collections.map((month) => `
    <div class="chart-month">
      <div class="chart-bars">
        <span class="chart-bar chart-bar-collected" style="--bar-height:${(month.collected / max * 100).toFixed(1)}%" title="${escapeHTML(month.month)} · Collected ${money(month.collected)}" aria-label="${escapeHTML(month.month)} collected ${money(month.collected)}"></span>
        <span class="chart-bar chart-bar-expenses" style="--bar-height:${(month.expenses / max * 100).toFixed(1)}%" title="${escapeHTML(month.month)} · Expenses ${money(month.expenses)}" aria-label="${escapeHTML(month.month)} expenses ${money(month.expenses)}"></span>
      </div><span class="chart-month-label">${escapeHTML(month.month)}</span>
    </div>`).join('');
}

function renderRecordLists() {
  document.querySelector('[data-concerns-list]').innerHTML = dashboardData.concerns.map((item) => `
    <li><a href="#concerns/maintenance"><span><strong>${escapeHTML(item.id)}</strong> ${escapeHTML(item.title)}</span><small>${escapeHTML(item.status)}</small></a></li>`).join('');
  document.querySelector('[data-reservations-list]').innerHTML = dashboardData.reservations.map((item) => `
    <li><a href="#reservations/requests"><span><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.date)}</small></span><small class="record-status">${escapeHTML(item.status)}</small></a></li>`).join('');
  document.querySelector('[data-announcements-list]').innerHTML = dashboardData.announcements.map((item) => `
    <li><a href="#announcements/notices"><span><strong>${escapeHTML(item.title)}</strong></span><small>${escapeHTML(item.date)}</small></a></li>`).join('');
}

function applyRole() {
  if (!document.querySelector('[data-admin-dashboard]')) return;
  const role = currentRole();
  const isResident = role === 'Resident';
  document.querySelector('[data-admin-dashboard]').hidden = isResident;
  document.querySelector('[data-resident-dashboard]').hidden = !isResident;
  if (isResident) return;

  const widgets = {
    attention: role === 'Admin' || role === 'Treasurer',
    collections: role === 'Admin' || role === 'Treasurer',
    concerns: role === 'Admin' || role === 'Security',
    reservations: role === 'Admin',
    announcements: ['Admin', 'Treasurer', 'Security'].includes(role),
  };
  document.querySelectorAll('[data-dashboard-widget]').forEach((widget) => {
    widget.hidden = !widgets[widget.dataset.dashboardWidget];
  });
  document.querySelector('.dashboard-quick-actions').hidden = role !== 'Admin';
  renderSummary(role);
  renderElectionCard(role);
  renderAttention(role);
}

function makeElectionAnnouncementDraft() {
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

export function initModule() {
  const greeting = document.querySelector('[data-greeting]');
  const hour = new Date().getHours();
  const greetingText = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  greeting.textContent = `${greetingText}, Maria`;
  renderCollectionsChart();
  renderRecordLists();
  applyRole();

  document.querySelector('[data-election-card]').addEventListener('click', (event) => {
    if (event.target.closest('[data-send-election-alert]')) makeElectionAnnouncementDraft();
  });
  const roleSelect = document.querySelector('[data-preview-as]');
  if (window.kkDashboardRoleChange) roleSelect?.removeEventListener('change', window.kkDashboardRoleChange);
  window.kkDashboardRoleChange = applyRole;
  roleSelect?.addEventListener('change', window.kkDashboardRoleChange);
  window.removeEventListener('kkelectionchange', window.kkDashboardElectionChange);
  window.kkDashboardElectionChange = applyRole;
  window.addEventListener('kkelectionchange', window.kkDashboardElectionChange);
}

import { getSelectedCommunityId, notifyCommunityStateChanged, notifyModulesChanged } from '../shared/community-state.js';
import {
  defaultDashboardWidgets,
  getCommunitySettings,
  makeAccessLogEntry,
  saveCommunitySettings,
} from '../shared/settings.js';

const tabs = [
  { id: 'profile', label: 'Community profile', title: 'Community profile', description: 'Manage the identity and registered details for this community.' },
  { id: 'modules', label: 'Modules and dashboard', title: 'Modules and dashboard', description: 'Choose which modules are active and which dashboard widgets each role sees.' },
  { id: 'users', label: 'Users and roles', title: 'Users and roles', description: 'Manage community accounts and review role permissions.' },
  { id: 'finance', label: 'Dues and finance', title: 'Dues and finance', description: 'Set dues arrangements and approval responsibilities.' },
  { id: 'notifications', label: 'Notifications', title: 'Notifications', description: 'Configure one-way alerts for community announcements.' },
  { id: 'privacy', label: 'Privacy and data', title: 'Privacy and data', description: 'Review the privacy notice, retention periods, and access history.' },
];

const moduleRows = [
  { key: 'residentsProperties', name: 'Residents and Properties', description: 'Resident, household, and property records.', locked: true },
  { key: 'financialManagement', name: 'Financial Management', description: 'Association dues, payments, expenses, and financial records.' },
  { key: 'announcementsPolls', name: 'Announcements and Polls', description: 'Community announcements and resident polls.' },
  { key: 'concerns', name: 'Concerns', description: 'Maintenance requests, incident reports, and garbage schedules.' },
  { key: 'facilityReservations', name: 'Facility Reservations', description: 'Facility availability, requests, and reservation records.' },
  { key: 'visitorsSecurity', name: 'Visitors and Security', description: 'Visitor management, security operations, and guard records.' },
  { key: 'serviceVehicles', name: 'Service Vehicles', description: 'Community service vehicle assignments and records.' },
  { key: 'reportsAnalytics', name: 'Reports and Analytics', description: 'Reports and aggregate operational summaries.' },
];

const widgetRows = [
  { key: 'collectionsSummary', label: 'Collections summary', module: 'financialManagement' },
  { key: 'pendingApprovals', label: 'Pending approvals', module: 'concerns' },
  { key: 'openConcerns', label: 'Open concerns', module: 'concerns' },
  { key: 'visitorsToday', label: 'Visitors today', module: 'visitorsSecurity' },
  { key: 'upcomingReservations', label: 'Upcoming reservations', module: 'facilityReservations' },
  { key: 'latestAnnouncements', label: 'Latest announcements', module: 'announcementsPolls' },
];
const widgetRoles = ['Admin', 'Officer', 'Treasurer', 'Security', 'Resident'];
const permissionRoles = ['Community Admin', 'Treasurer', 'Auditor', 'Secretary', 'Security', 'Maintenance staff', 'Resident'];
const permissionColumns = ['Residents', 'Finance', 'Concerns', 'Reservations', 'Visitors', 'Reports'];
const permissionValues = ['Manage', 'Record', 'Review', 'Approve', 'View', 'Submit', 'Request', 'Pre-register', 'Own only', 'Assigned only', 'Log', 'Generate', 'None'];
const userRoles = ['Community Admin', 'Officer', 'Treasurer', 'Auditor', 'Secretary', 'Security', 'Maintenance staff', 'Resident'];
const decisionRoles = ['Officer', 'Treasurer', 'Auditor', 'Secretary', 'Community Admin'];
const housingTypes = ['Socialized', 'Economic', 'Medium-cost', 'Open-market', 'Others'];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const selected = (value, option) => value === option ? ' selected' : '';
const checked = (value) => value ? ' checked' : '';
const money = (value) => `₱${Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function optionsMarkup(values, current) {
  return values.map((value) => `<option value="${escapeHTML(value)}"${selected(current, value)}>${escapeHTML(value)}</option>`).join('');
}

function card(title, subtitle, body, footer = '') {
  return `<section class="card community-settings-card">
    <header class="community-settings-card-header"><div><h3>${title}</h3><p>${subtitle}</p></div></header>
    ${body}
    ${footer ? `<footer class="community-settings-card-footer">${footer}</footer>` : ''}
  </section>`;
}

function saveButton() {
  return '<button class="btn btn-primary" type="button" data-settings-action data-save-changes><i class="bi bi-check2 me-1" aria-hidden="true"></i>Save changes</button>';
}

function field(label, key, value, options = {}) {
  const id = `settings-${key.replace(/[.]/g, '-')}`;
  const required = options.required ? ' required' : '';
  const type = options.type || 'text';
  const max = options.maxlength ? ` maxlength="${options.maxlength}"` : '';
  const attrs = options.attrs || '';
  return `<div class="${options.wrapper || 'col-12 col-md-6'}">
    <label class="form-label community-settings-label" for="${id}">${label}</label>
    <input class="form-control" id="${id}" type="${type}" value="${escapeHTML(value)}" data-setting-field="${key}"${required}${max}${attrs}>
    ${options.help ? `<div class="community-settings-help">${options.help}</div>` : ''}
  </div>`;
}

function selectField(label, key, value, values, wrapper = 'col-12 col-md-6') {
  const id = `settings-${key.replace(/[.]/g, '-')}`;
  return `<div class="${wrapper}"><label class="form-label community-settings-label" for="${id}">${label}</label>
    <select class="form-select" id="${id}" data-setting-field="${key}">${optionsMarkup(values, value)}</select></div>`;
}

function saveFooter(note = 'Changes apply only to this community.') {
  return `<span class="community-settings-muted">${note}</span>${saveButton()}`;
}

function renderProfile(settings) {
  const profile = settings.profile;
  const blockRows = profile.blocks.map((block) => `<tr>
    <td>${escapeHTML(block.label)}</td>
    <td class="text-end">${Number(block.properties).toLocaleString()}</td>
    <td class="text-end"><button class="btn btn-sm btn-outline-secondary" type="button" data-settings-action data-edit-block="${escapeHTML(block.id)}">Edit</button></td>
  </tr>`).join('');
  const logo = profile.logoDataUrl
    ? `<img src="${escapeHTML(profile.logoDataUrl)}" alt="Community logo preview">`
    : '<span>Logo preview</span>';
  const body = `<form class="community-settings-card-body" data-settings-form="profile" novalidate>
    <div class="row g-3">
      ${field('Community name', 'profile.communityName', profile.communityName, { required: true, maxlength: 120 })}
      ${field('Address', 'profile.address', profile.address, { wrapper: 'col-12', maxlength: 250 })}
      ${field('Contact number', 'profile.contactNumber', profile.contactNumber, { maxlength: 40 })}
      ${field('Contact email', 'profile.contactEmail', profile.contactEmail, { type: 'email', required: true, maxlength: 190 })}
      ${selectField('Housing type', 'profile.housingType', profile.housingType, housingTypes)}
      <div class="col-12 col-md-6"><label class="form-label community-settings-label" for="settings-total-properties">Total properties</label>
        <input class="form-control" id="settings-total-properties" type="number" value="${Number(profile.totalProperties)}" readonly>
        <div class="community-settings-help">Calculated from the block property counts below.</div></div>
      <div class="col-12"><label class="form-label community-settings-label" for="settings-community-logo">Logo</label>
        <div class="d-flex align-items-center gap-3"><div class="community-settings-file-preview" data-logo-preview>${logo}</div>
          <div class="flex-grow-1"><input class="form-control" id="settings-community-logo" type="file" accept="image/png,image/jpeg,image/webp" data-settings-action data-logo-input>
            <div class="community-settings-help">Choose a PNG, JPG, or WebP image up to 1 MB.</div>
            <button class="btn btn-outline-secondary btn-sm mt-2" type="button" data-settings-action data-reset-logo>Back to default</button></div></div></div>
    </div>
  </form>`;
  const blocks = `<div class="table-responsive"><table class="table community-settings-table community-settings-block-table align-middle">
    <thead><tr><th>Block group</th><th class="text-end">Properties</th><th class="text-end">Action</th></tr></thead>
    <tbody>${blockRows}</tbody></table></div>`;
  return `<div class="community-settings-panel-heading"><h2>Community profile</h2><p>Update the community details shown in the workspace.</p></div>
    ${card('Community details', 'These details belong only to the selected community.', body)}
    ${card('Blocks and lots', 'Property totals are summarized by block group.', blocks, `<span class="community-settings-muted">${Number(profile.totalProperties).toLocaleString()} total properties</span><span>${saveButton()}</span>`)}`;
}

function renderModules(settings) {
  const moduleCards = moduleRows.map((module) => {
    const enabled = Boolean(settings.modules[module.key]);
    return `<article class="community-settings-module">
      <div class="community-settings-module-copy"><strong>${module.name}${module.locked ? ' <span class="community-settings-badge">Always on</span>' : ''}</strong><small>${module.description}</small></div>
      <button class="community-settings-switch${enabled ? ' is-on' : ''}" type="button" role="switch" aria-checked="${enabled}" aria-label="${enabled ? 'Turn off' : 'Turn on'} ${module.name}" data-settings-action data-module-toggle="${module.key}"${module.locked ? ' disabled' : ''}><span></span></button>
    </article>`;
  }).join('');
  const widgetTable = `<div class="table-responsive"><table class="table community-settings-table align-middle">
    <thead><tr><th>Dashboard widget</th>${widgetRoles.map((role) => `<th class="text-center">${role}</th>`).join('')}</tr></thead>
    <tbody>${widgetRows.map((widget) => `<tr><td>${widget.label}${settings.modules[widget.module] ? '' : '<small class="d-block text-secondary">Module off; hidden on dashboard</small>'}</td>
      ${widgetRoles.map((role) => `<td><input class="form-check-input" type="checkbox" aria-label="${widget.label} for ${role}" data-widget-key="${widget.key}" data-widget-role="${role}"${checked(settings.dashboardWidgets[widget.key]?.[role])}></td>`).join('')}
    </tr>`).join('')}</tbody></table></div>`;
  const previewRole = settings.dashboardPreviewRole || 'Admin';
  const widgetCard = `<div class="community-settings-card-body">
      <div class="table-responsive">${widgetTable}</div>
      <div class="community-settings-card-footer px-0 pb-0">
        <button class="btn btn-outline-secondary btn-sm" type="button" data-settings-action data-reset-widgets>Reset to default</button>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <label class="community-settings-muted" for="settings-dashboard-role">Preview dashboard as</label>
          <select class="form-select form-select-sm" id="settings-dashboard-role" data-dashboard-role>
            ${optionsMarkup(['Admin', 'Officer', 'Treasurer', 'Security', 'Resident'], previewRole)}
          </select>
          <a class="btn btn-outline-primary btn-sm" href="#dashboard" data-open-dashboard>Open dashboard</a>
        </div>
      </div>
    </div>`;
  const warning = settings.modules.financialManagement
    ? ''
    : '<div class="community-settings-warning" data-financial-hidden-note>Financial reports hidden because Financial Management is off.</div>';
  return `<div class="community-settings-panel-heading"><h2>Modules and dashboard</h2><p>Manage module access and configure role-specific dashboard widgets.</p></div>
    ${card('Modules', 'Turn modules on or off. Turning a module off hides it and does not delete its records.', `<div class="community-settings-module-list">${moduleCards}${warning}</div>`, saveFooter('Existing records are retained when a module is turned off.'))}
    ${card('Dashboard widgets by role', 'Choose which widgets each role sees. Widgets for modules that are off are hidden automatically.', widgetCard, `<span class="community-settings-muted">Residents and properties remain available for the community.</span>${saveButton()}`)}`;
}

function renderUsersTable(users) {
  const query = document.querySelector('[data-user-search]')?.value.trim().toLocaleLowerCase() || '';
  const roleFilter = document.querySelector('[data-user-role-filter]')?.value || 'All roles';
  const statusFilter = document.querySelector('[data-user-status-filter]')?.value || 'All statuses';
  const filtered = users.filter((user) => {
    const matchesQuery = `${user.name} ${user.email}`.toLocaleLowerCase().includes(query);
    return matchesQuery && (roleFilter === 'All roles' || user.role === roleFilter)
      && (statusFilter === 'All statuses' || user.status === statusFilter);
  });
  return filtered.length ? filtered.map((user) => `<tr>
    <td><strong>${escapeHTML(user.name)}</strong></td><td>${escapeHTML(user.role)}</td><td>${escapeHTML(user.email)}</td>
    <td><span class="community-settings-badge${user.status === 'Invited' ? ' is-invited' : user.status === 'Disabled' ? ' is-disabled' : ''}">${escapeHTML(user.status)}</span></td>
    <td>${escapeHTML(user.lastActive || '—')}</td><td class="text-end"><button class="btn btn-sm btn-outline-secondary" type="button" data-settings-action data-edit-user="${escapeHTML(user.id)}">Edit</button></td>
  </tr>`).join('') : '<tr><td colspan="6" class="community-settings-empty">No users match these filters.</td></tr>';
}

function renderUsers(settings) {
  const userRows = renderUsersTable(settings.users);
  const usersBody = `<div class="community-settings-card-body">
      <div class="row g-2 align-items-end mb-3">
        <div class="col-12 col-lg-5"><label class="form-label community-settings-label" for="settings-user-search">Search users</label><input class="form-control" id="settings-user-search" type="search" placeholder="Name or email" data-user-search></div>
        <div class="col-6 col-lg-3"><label class="form-label community-settings-label" for="settings-user-role-filter">Role</label><select class="form-select" id="settings-user-role-filter" data-user-role-filter><option>All roles</option>${optionsMarkup(userRoles, '')}</select></div>
        <div class="col-6 col-lg-2"><label class="form-label community-settings-label" for="settings-user-status-filter">Status</label><select class="form-select" id="settings-user-status-filter" data-user-status-filter><option>All statuses</option>${optionsMarkup(['Active', 'Invited', 'Disabled'], '')}</select></div>
        <div class="col-12 col-lg-2"><button class="btn btn-primary w-100" type="button" data-settings-action data-invite-user><i class="bi bi-person-plus me-1" aria-hidden="true"></i>Invite user</button></div>
      </div>
      <div class="table-responsive"><table class="table community-settings-table align-middle"><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Status</th><th>Last active</th><th class="text-end">Action</th></tr></thead><tbody data-user-rows>${userRows}</tbody></table></div>
    </div>`;
  const permissionRows = permissionRoles.map((role) => `<tr><td>${escapeHTML(role)}${role === 'Resident' ? ' <i class="bi bi-lock-fill text-secondary" aria-label="Locked"></i>' : ''}</td>
    ${permissionColumns.map((column, index) => {
      const current = settings.permissions[role]?.[index] || 'None';
      return `<td><select class="form-select" aria-label="${role} permission for ${column}" data-permission-role="${escapeHTML(role)}" data-permission-index="${index}"${role === 'Resident' ? ' disabled' : ''}>${optionsMarkup(permissionValues, current)}</select></td>`;
    }).join('')}
  </tr>`).join('');
  return `<div class="community-settings-panel-heading"><h2>Users and roles</h2><p>Invite users, update assigned roles, and review community permissions.</p></div>
    ${card('Users', 'Accounts and access status for this community.', usersBody, `<span class="community-settings-muted">Accounts with history can be disabled but cannot be deleted.</span>${saveButton()}`)}
    ${card('Role permissions', 'Permissions are administrative access, not governance authority.', `<div class="table-responsive"><table class="table community-settings-table community-settings-permissions align-middle"><thead><tr><th>Role</th>${permissionColumns.map((column) => `<th>${column}</th>`).join('')}</tr></thead><tbody>${permissionRows}</tbody></table></div>
      <div class="community-settings-permission-note">The Platform Super Administrator activates the first Community Admin. Administrative access doesn't replace officer approvals.</div>`, saveFooter('Resident permissions are locked to privacy-preserving access.'))}`;
}

function renderFinance(settings) {
  const duesBody = `<form class="community-settings-card-body" data-settings-form="finance" novalidate>
    <div class="row g-3">
      <div class="col-12 col-md-3"><label class="form-label community-settings-label" for="settings-monthly-amount">Monthly dues amount</label><div class="input-group"><span class="input-group-text">₱</span><input class="form-control" id="settings-monthly-amount" type="number" min="0.01" step="0.01" value="${Number(settings.dues.monthlyAmount).toFixed(2)}" data-setting-field="dues.monthlyAmount" required></div></div>
      ${selectField('Due date', 'dues.dueDate', settings.dues.dueDate, ['Every 1st', 'Every 5th', 'Every 10th', 'Every 15th', 'Every 20th', 'Every 25th'], 'col-12 col-md-3')}
      <div class="col-12 col-md-3"><label class="form-label community-settings-label" for="settings-grace-period">Grace period (days)</label><input class="form-control" id="settings-grace-period" type="number" min="0" max="90" value="${Number(settings.dues.gracePeriodDays)}" data-setting-field="dues.gracePeriodDays" required></div>
      ${selectField('Billing period', 'dues.billingPeriod', settings.dues.billingPeriod, ['Monthly', 'Quarterly', 'Annually'], 'col-12 col-md-3')}
    </div>
    <p class="community-settings-help mt-3 mb-0">Penalties and delinquency decisions are made by authorized officers and recorded manually.</p>
  </form>`;
  const responsibilityRows = Object.entries(settings.approvalResponsibilities).map(([action, role]) => `<tr><td>${escapeHTML(action)}</td>
    <td><select class="form-select" aria-label="${escapeHTML(action)} responsible role" data-setting-field="approvalResponsibilities.${escapeHTML(action)}">${optionsMarkup(decisionRoles, role)}</select></td></tr>`).join('');
  const rateRows = settings.facilityRates.map((facility) => `<tr><td>${escapeHTML(facility.facility)}</td><td>${money(facility.rateAmount)} ${escapeHTML(facility.rateUnit)}</td>
    <td class="text-end"><button class="btn btn-sm btn-outline-secondary" type="button" data-settings-action data-edit-rate="${escapeHTML(facility.id)}">Edit</button></td></tr>`).join('');
  return `<div class="community-settings-panel-heading"><h2>Dues and finance</h2><p>Set community dues and assign who is responsible for recorded financial decisions.</p></div>
    ${card('Association dues', 'Dues settings do not automatically apply penalties or restrict services.', duesBody, saveFooter('Dues changes are recorded for this community.'))}
    ${card('Approval responsibilities', 'Officer approvals remain with the designated role.', `<div class="table-responsive"><table class="table community-settings-table align-middle"><thead><tr><th>Action</th><th>Responsible role</th></tr></thead><tbody>${responsibilityRows}</tbody></table></div>`)}
    ${card('Facility rates', 'Rates match the facilities configured in Facilities &amp; Availability.', `<div class="table-responsive"><table class="table community-settings-table align-middle"><thead><tr><th>Facility</th><th>Rate</th><th class="text-end">Action</th></tr></thead><tbody>${rateRows}</tbody></table></div>`, saveFooter('Rate changes do not modify past reservations.'))}`;
}

function renderNotifications(settings) {
  const name = escapeHTML(settings.notifications.senderName);
  const body = `<div class="community-settings-card-body">
    <label class="community-settings-checkbox-label mb-3"><input class="form-check-input" type="checkbox" data-setting-field="notifications.smsAnnouncements"${checked(settings.notifications.smsAnnouncements)}>Send SMS for published announcements</label>
    <label class="community-settings-checkbox-label mb-3"><input class="form-check-input" type="checkbox" data-setting-field="notifications.emailAnnouncements"${checked(settings.notifications.emailAnnouncements)}>Send email for published announcements</label>
    ${field('Sender name shown in alerts', 'notifications.senderName', settings.notifications.senderName, { wrapper: 'col-12', maxlength: 100 })}
    <div class="community-settings-preview"><span class="community-settings-preview-label">Alert preview</span><p data-alert-preview>${name}: Community notice. Dec 8, 2026, 6:00 PM, Clubhouse. Open KomunidadKo for details.</p></div>
    <p class="community-settings-help mt-3 mb-0">SMS and email are one-way alerts. Replies are not processed. Delivery depends on valid contact details and the messaging services.</p>
  </div>`;
  const contacts = `<div class="d-flex flex-wrap justify-content-between gap-3">
    <div><span class="d-block community-settings-muted">Residents without a valid mobile number</span><strong>${Number(settings.contactChecks.withoutValidMobile)}</strong></div>
    <div><span class="d-block community-settings-muted">Residents without a valid email</span><strong>${Number(settings.contactChecks.withoutValidEmail)}</strong></div>
    <a class="btn btn-link btn-sm p-0" href="#residents/homeowners">View in Residents <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
  </div>`;
  return `<div class="community-settings-panel-heading"><h2>Notifications</h2><p>Configure announcement alerts and review resident contact-data completeness.</p></div>
    ${card('Announcement alerts', 'Alerts are sent only when an announcement is published.', body, saveFooter('Alerts are one-way notifications.'))}
    ${card('Contact details check', 'Sample counts from the Residents directory.', `<div class="community-settings-card-body">${contacts}</div>`)}`;
}

function renderPrivacy(settings) {
  const retention = settings.privacy;
  const notice = `<div class="community-settings-card-body">
    <label class="form-label community-settings-label" for="settings-privacy-notice">Privacy notice</label>
    <textarea class="form-control" id="settings-privacy-notice" rows="6" maxlength="4000" data-setting-field="privacy.notice">${escapeHTML(settings.privacy.notice)}</textarea>
    <div class="d-flex flex-wrap align-items-center gap-2 mt-3"><button class="btn btn-outline-secondary btn-sm" type="button" data-settings-action data-preview-notice>Preview notice</button><span class="community-settings-muted">Personal information is collected only when needed for a documented HOA purpose.</span></div>
  </div>`;
  const retentionBody = `<div class="community-settings-card-body"><div class="row g-3">
    ${selectField('Visitor logs', 'privacy.visitorLogRetention', retention.visitorLogRetention, ['1 year', '2 years', '3 years'])}
    ${selectField('Incident reports', 'privacy.incidentReportRetention', retention.incidentReportRetention, ['3 years', '5 years'])}
    ${selectField('Payment records', 'privacy.paymentRecordRetention', retention.paymentRecordRetention, ['5 years', '7 years'])}
  </div><p class="community-settings-help mt-3 mb-0">Retention follows HOA policy and applicable law.</p></div>`;
  const accessRows = settings.accessLog.map((entry) => `<tr><td>${escapeHTML(entry.date)}</td><td>${escapeHTML(entry.user)}</td><td>${escapeHTML(entry.action)}</td><td>${escapeHTML(entry.module)}</td></tr>`).join('');
  const accessBody = `<div class="table-responsive community-settings-access-log"><table class="table community-settings-table align-middle"><thead><tr><th>Date</th><th>User</th><th>Action</th><th>Module</th></tr></thead><tbody>${accessRows || '<tr><td class="community-settings-empty" colspan="4">No settings changes have been recorded.</td></tr>'}</tbody></table></div>`;
  const exportBody = `<div class="community-settings-card-body d-flex flex-wrap align-items-center justify-content-between gap-3"><p class="community-settings-muted mb-0">Export requests are a prototype notification and do not create a downloadable archive.</p><button class="btn btn-outline-primary" type="button" data-settings-action data-request-export>Request export</button></div>`;
  return `<div class="community-settings-panel-heading"><h2>Privacy and data</h2><p>Review the notice and sample access history for the selected community.</p></div>
    ${card('Privacy notice', 'This notice describes how community information is used.', notice, saveFooter('The notice is saved for this community.'))}
    ${card('Data retention', 'Retention periods are community policy settings, not automatic deletion rules.', retentionBody, saveFooter('Retention follows HOA policy and applicable law.'))}
    ${card('Access log', 'A sample audit trail of changes made in this browser.', accessBody)}
    ${card('Export community data', 'An export is not generated by this frontend preview.', exportBody)}`;
}

function renderPanel(panel, tab, settings) {
  const renderer = {
    profile: renderProfile,
    modules: renderModules,
    users: renderUsers,
    finance: renderFinance,
    notifications: renderNotifications,
    privacy: renderPrivacy,
  }[tab];
  if (!renderer) throw new Error(`Unknown community settings tab: ${tab}.`);
  panel.innerHTML = renderer(settings);
  panel.setAttribute('aria-labelledby', `settings-tab-${tab}`);
}

function setNestedValue(target, path, value) {
  const keys = path.split('.');
  let node = target;
  keys.slice(0, -1).forEach((key) => {
    node[key] ??= {};
    node = node[key];
  });
  node[keys[keys.length - 1]] = value;
}

export function initModule() {
  const root = document.querySelector('[data-community-settings-page]');
  const panel = root.querySelector('[data-settings-panel]');
  const content = root.querySelector('[data-settings-content]');
  const accessMessage = root.querySelector('[data-settings-access]');
  const previewSelect = root.querySelector('[data-settings-role]');
  let communityId = getSelectedCommunityId();
  let savedSettings = getCommunitySettings(communityId);
  let draft = JSON.parse(JSON.stringify(savedSettings));
  let activeTab = 'modules';
  let currentPreviewRole = 'Community Admin';
  let pendingConfirmation = null;
  let pendingEditorSave = null;
  const confirmModal = bootstrap.Modal.getOrCreateInstance(root.querySelector('#settings-confirm-modal'));
  const editorModal = bootstrap.Modal.getOrCreateInstance(root.querySelector('#settings-editor-modal'));

  function showToast(message, variant = 'success') {
    if (typeof window.kkToast === 'function') window.kkToast(message, variant);
  }

  function updateAccessView() {
    const allowed = ['Community Admin', 'Officer'].includes(currentPreviewRole);
    content.hidden = !allowed;
    accessMessage.hidden = allowed;
    if (!allowed) return;
    renderPanel(panel, activeTab, draft);
    const isAdmin = currentPreviewRole === 'Community Admin';
    panel.querySelectorAll('[data-settings-action]').forEach((control) => {
      control.disabled = !isAdmin;
      control.hidden = !isAdmin && control.matches('[data-save-changes], [data-invite-user], [data-edit-user], [data-edit-block], [data-edit-rate], [data-module-toggle], [data-reset-widgets], [data-preview-notice], [data-request-export]');
    });
    panel.querySelectorAll('[data-save-changes]').forEach((button) => { button.hidden = !isAdmin; });
    panel.querySelectorAll('[data-setting-field], [data-widget-key], [data-permission-role], [data-dashboard-role], [data-logo-input]').forEach((control) => {
      if (!isAdmin) control.disabled = true;
    });
    const resetLogoButton = panel.querySelector('[data-reset-logo]');
    if (resetLogoButton) {
      resetLogoButton.disabled = !isAdmin || !(
        draft.profile.logoDataUrl
        || savedSettings.profile.logoDataUrl
        || savedSettings.branding?.logoDataUrl
      );
    }
    if (activeTab === 'users') updateUsersTable();
  }

  function updateUsersTable() {
    const tbody = panel.querySelector('[data-user-rows]');
    if (tbody) tbody.innerHTML = renderUsersTable(draft.users);
    panel.querySelectorAll('[data-settings-action][data-edit-user]').forEach((button) => {
      button.disabled = currentPreviewRole !== 'Community Admin';
    });
  }

  function changeTab(tab) {
    activeTab = tab;
    root.querySelectorAll('[data-settings-tab]').forEach((button) => {
      const selectedTab = button.dataset.settingsTab === tab;
      button.classList.toggle('active', selectedTab);
      button.setAttribute('aria-selected', String(selectedTab));
      button.tabIndex = selectedTab ? 0 : -1;
    });
    updateAccessView();
  }

  function changeModule(moduleKey, enabled) {
    const module = moduleRows.find((item) => item.key === moduleKey);
    if (!module || module.locked) return;
    if (!enabled) {
      root.querySelector('[data-confirm-title]').textContent = 'Turn off module?';
      root.querySelector('[data-confirm-message]').textContent = `This hides ${module.name} for all users in this community. Records are kept.`;
      pendingConfirmation = () => {
        draft.modules[moduleKey] = false;
        queueAudit(`Changed module setting: ${module.name} off`, 'Modules');
        updateAccessView();
      };
      confirmModal.show();
      return;
    }
    draft.modules[moduleKey] = true;
    queueAudit(`Changed module setting: ${module.name} on`, 'Modules');
    updateAccessView();
  }

  const pendingAuditActions = [];

  function queueAudit(action, module) {
    pendingAuditActions.push({ action, module, tab: activeTab });
  }

  function saveTab() {
    if (activeTab === 'profile' && !panel.querySelector('[data-settings-form="profile"]').reportValidity()) return;
    if (activeTab === 'finance' && !panel.querySelector('[data-settings-form="finance"]').reportValidity()) return;
    const changesByTab = {
      profile: ['profile'],
      modules: ['modules', 'dashboardWidgets'],
      users: ['users', 'permissions'],
      finance: ['dues', 'approvalResponsibilities', 'facilityRates'],
      notifications: ['notifications'],
      privacy: ['privacy'],
    }[activeTab];
    const changedKeys = changesByTab.filter((key) => JSON.stringify(savedSettings[key]) !== JSON.stringify(draft[key]));
    if (!changedKeys.length) {
      showToast('There are no changes to save.', 'info');
      return;
    }

    const tabName = tabs.find((tab) => tab.id === activeTab)?.label || activeTab;
    const auditActions = pendingAuditActions.filter((entry) => entry.tab === activeTab);
    const entriesToLog = auditActions.length ? [...auditActions] : [{ action: `Updated ${tabName.toLocaleLowerCase()} settings`, module: tabName }];
    const nextSettings = JSON.parse(JSON.stringify(savedSettings));
    changedKeys.forEach((key) => { nextSettings[key] = JSON.parse(JSON.stringify(draft[key])); });
    nextSettings.accessLog = [...entriesToLog.reverse().map((entry) => makeAccessLogEntry(entry.action, entry.module)), ...savedSettings.accessLog].slice(0, 60);
    try {
      savedSettings = saveCommunitySettings(communityId, nextSettings);
      changedKeys.forEach((key) => { draft[key] = JSON.parse(JSON.stringify(savedSettings[key])); });
      draft.accessLog = JSON.parse(JSON.stringify(savedSettings.accessLog));
      for (let index = pendingAuditActions.length - 1; index >= 0; index -= 1) {
        if (pendingAuditActions[index].tab === activeTab) pendingAuditActions.splice(index, 1);
      }
      if (activeTab === 'profile') notifyCommunityStateChanged();
      if (activeTab === 'modules') notifyModulesChanged();
      showToast('Settings saved for this community.');
      updateAccessView();
    } catch (error) {
      console.error('Community settings could not be saved:', error);
      showToast(error.message || 'Community settings could not be saved.', 'error');
    }
  }

  function restoreDefaultLogo() {
    const hasSavedLogo = Boolean(savedSettings.profile.logoDataUrl || savedSettings.branding?.logoDataUrl);
    if (hasSavedLogo) {
      const nextSettings = JSON.parse(JSON.stringify(savedSettings));
      nextSettings.profile.logoDataUrl = '';
      if (nextSettings.branding) nextSettings.branding.logoDataUrl = '';
      nextSettings.accessLog = [
        makeAccessLogEntry('Restored default community logo', 'Community profile'),
        ...(nextSettings.accessLog || []),
      ].slice(0, 60);
      try {
        savedSettings = saveCommunitySettings(communityId, nextSettings);
        draft.accessLog = JSON.parse(JSON.stringify(savedSettings.accessLog));
      } catch (error) {
        console.error('Community logo could not be restored to default:', error);
        showToast(error.message || 'Community logo could not be restored to default.', 'error');
        return;
      }
    }
    draft.profile.logoDataUrl = '';
    if (draft.branding) draft.branding.logoDataUrl = '';
    const logoInput = panel.querySelector('[data-logo-input]');
    logoInput.value = '';
    logoInput.setCustomValidity('');
    panel.querySelector('[data-logo-preview]').innerHTML = '<span>Logo preview</span>';
    panel.querySelector('[data-reset-logo]').disabled = true;
    showToast('Community logo restored to default.');
  }

  function openEditor(title, markup, save) {
    root.querySelector('[data-editor-title]').textContent = title;
    const editorBody = root.querySelector('[data-editor-body]');
    editorBody.innerHTML = markup;
    pendingEditorSave = save;
    editorModal.show();
    window.setTimeout(() => editorBody.querySelector('input, select, textarea')?.focus(), 150);
  }

  function editBlock(blockId) {
    const block = draft.profile.blocks.find((item) => item.id === blockId);
    if (!block) return;
    openEditor(`Edit ${block.label}`, `<label class="form-label" for="settings-edit-block-count">Properties</label><input class="form-control" id="settings-edit-block-count" type="number" min="0" step="1" value="${Number(block.properties)}" required>`,
      (form) => {
        const properties = Number(new FormData(form).get('value'));
        if (!Number.isInteger(properties) || properties < 0) return false;
        block.properties = properties;
        draft.profile.totalProperties = draft.profile.blocks.reduce((total, item) => total + Number(item.properties), 0);
        queueAudit(`Updated property count for ${block.label}`, 'Community profile');
        updateAccessView();
        return true;
      });
    root.querySelector('#settings-edit-block-count').name = 'value';
  }

  function editRate(rateId) {
    const rate = draft.facilityRates.find((item) => item.id === rateId);
    if (!rate) return;
    openEditor(`Edit ${rate.facility} rate`, `<div class="mb-3"><label class="form-label" for="settings-edit-rate-amount">Rate (₱)</label><input class="form-control" id="settings-edit-rate-amount" name="amount" type="number" min="0.01" step="0.01" value="${Number(rate.rateAmount)}" required></div>
      <label class="form-label" for="settings-edit-rate-unit">Rate period</label><input class="form-control" id="settings-edit-rate-unit" name="unit" value="${escapeHTML(rate.rateUnit)}" maxlength="40" required>`,
      (form) => {
        const values = new FormData(form);
        const amount = Number(values.get('amount'));
        if (!Number.isFinite(amount) || amount <= 0) return false;
        rate.rateAmount = amount;
        rate.rateUnit = String(values.get('unit')).trim();
        queueAudit(`Updated ${rate.facility} facility rate`, 'Dues and finance');
        updateAccessView();
        return true;
      });
  }

  function editUser(userId) {
    const user = draft.users.find((item) => item.id === userId);
    if (!user) return;
    const roleOptions = optionsMarkup(userRoles, user.role);
    const reason = user.disabledReason || '';
    openEditor(`Edit ${user.name}`, `<div class="mb-3"><label class="form-label" for="settings-edit-user-role">Role</label><select class="form-select" id="settings-edit-user-role" name="role">${roleOptions}</select></div>
      <label class="community-settings-checkbox-label mb-2"><input class="form-check-input" type="checkbox" name="disable" value="yes"${checked(user.status === 'Disabled')}>Disable account</label>
      <label class="form-label" for="settings-disable-reason">Reason</label><textarea class="form-control" id="settings-disable-reason" name="reason" rows="2" maxlength="300" placeholder="Required when disabling this account">${escapeHTML(reason)}</textarea>
      <p class="community-settings-help mb-0 mt-2">Accounts with history cannot be deleted.</p>`,
      (form) => {
        const values = new FormData(form);
        const nextRole = String(values.get('role'));
        const disableReason = String(values.get('reason')).trim();
        const shouldDisable = values.get('disable') === 'yes';
        if (shouldDisable && !disableReason) {
          form.querySelector('[name="reason"]').setCustomValidity('Enter a reason to disable this account.');
          form.querySelector('[name="reason"]').reportValidity();
          return false;
        }
        form.querySelector('[name="reason"]').setCustomValidity('');
        if (shouldDisable && user.status !== 'Disabled') {
          user.status = 'Disabled';
          user.disabledReason = disableReason;
          queueAudit(`Disabled ${user.name}: ${disableReason}`, 'Users and roles');
        } else if (!shouldDisable && user.status === 'Disabled') {
          user.status = 'Active';
          user.disabledReason = '';
          queueAudit(`Re-enabled ${user.name} account`, 'Users and roles');
        }
        if (nextRole !== user.role) {
          queueAudit(`Changed ${user.name} role: ${user.role} to ${nextRole}`, 'Users and roles');
          user.role = nextRole;
        }
        updateAccessView();
        return true;
      });
  }

  function inviteUser() {
    openEditor('Invite user', `<div class="mb-3"><label class="form-label" for="settings-invite-name">Name</label><input class="form-control" id="settings-invite-name" name="name" maxlength="120" required></div>
      <div class="mb-3"><label class="form-label" for="settings-invite-email">Email</label><input class="form-control" id="settings-invite-email" name="email" type="email" maxlength="190" required></div>
      <div class="mb-3"><label class="form-label" for="settings-invite-role">Role</label><select class="form-select" id="settings-invite-role" name="role" required><option value="" selected disabled>Select a role</option>${optionsMarkup(userRoles.filter((role) => role !== 'Community Admin'), '')}</select></div>
      <label class="form-label" for="settings-invite-expiry">Access ends (optional)</label><input class="form-control" id="settings-invite-expiry" name="accessEnds" type="date">`,
      (form) => {
        const values = new FormData(form);
        const name = String(values.get('name')).trim();
        const email = String(values.get('email')).trim();
        const role = String(values.get('role'));
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !userRoles.includes(role)) return false;
        draft.users.push({
          id: `user-${Date.now()}`,
          name,
          email,
          role,
          status: 'Invited',
          lastActive: '—',
          accessEnds: String(values.get('accessEnds') || ''),
          disabledReason: '',
        });
        queueAudit(`Invited ${name} as ${role}`, 'Users and roles');
        updateAccessView();
        return true;
      });
  }

  root.querySelector('[data-confirm-action]').addEventListener('click', () => {
    pendingConfirmation?.();
    pendingConfirmation = null;
    confirmModal.hide();
  });
  root.querySelector('[data-editor-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !pendingEditorSave?.(form)) return;
    pendingEditorSave = null;
    editorModal.hide();
    showToast('Change added. Save changes to keep it.');
  });

  root.addEventListener('click', (event) => {
    const tabButton = event.target.closest('[data-settings-tab]');
    if (tabButton) {
      changeTab(tabButton.dataset.settingsTab);
      return;
    }
    const save = event.target.closest('[data-save-changes]');
    if (save && !save.hidden) {
      saveTab();
      return;
    }
    if (event.target.closest('[data-reset-logo]')) {
      restoreDefaultLogo();
      return;
    }
    const toggle = event.target.closest('[data-module-toggle]');
    if (toggle && !toggle.disabled) {
      changeModule(toggle.dataset.moduleToggle, !draft.modules[toggle.dataset.moduleToggle]);
      return;
    }
    const blockButton = event.target.closest('[data-edit-block]');
    if (blockButton && !blockButton.disabled) {
      editBlock(blockButton.dataset.editBlock);
      return;
    }
    const rateButton = event.target.closest('[data-edit-rate]');
    if (rateButton && !rateButton.disabled) {
      editRate(rateButton.dataset.editRate);
      return;
    }
    const userButton = event.target.closest('[data-edit-user]');
    if (userButton && !userButton.disabled) {
      editUser(userButton.dataset.editUser);
      return;
    }
    if (event.target.closest('[data-invite-user]')) {
      inviteUser();
      return;
    }
    if (event.target.closest('[data-reset-widgets]')) {
      draft.dashboardWidgets = JSON.parse(JSON.stringify(defaultDashboardWidgets));
      updateAccessView();
      return;
    }
    if (event.target.closest('[data-preview-notice]')) {
      root.querySelector('[data-confirm-title]').textContent = 'Privacy notice preview';
      root.querySelector('[data-confirm-message]').textContent = draft.privacy.notice;
      pendingConfirmation = null;
      root.querySelector('[data-confirm-action]').hidden = true;
      root.querySelector('#settings-confirm-modal [data-bs-dismiss]').textContent = 'Close';
      confirmModal.show();
      return;
    }
    if (event.target.closest('[data-request-export]')) {
      showToast('Export request recorded.', 'success');
      return;
    }
    const openDashboard = event.target.closest('[data-open-dashboard]');
    if (openDashboard) {
      const dashboardRole = panel.querySelector('[data-dashboard-role]')?.value || 'Admin';
      if (currentPreviewRole === 'Community Admin') {
        try {
          const settings = getCommunitySettings(communityId);
          settings.dashboardPreviewRole = dashboardRole;
          saveCommunitySettings(communityId, settings);
        } catch (error) {
          event.preventDefault();
          showToast(error.message || 'Dashboard preview role could not be saved.', 'error');
          return;
        }
      }
    }
  });

  root.addEventListener('change', async (event) => {
    const control = event.target;
    if (control.matches('[data-setting-field]')) {
      let value = control.type === 'checkbox' ? control.checked : control.value;
      if (control.type === 'number') value = Number(value);
      setNestedValue(draft, control.dataset.settingField, value);
      if (control.dataset.settingField === 'notifications.senderName') {
        const preview = panel.querySelector('[data-alert-preview]');
        if (preview) preview.textContent = `${String(value).trim() || 'Community'}: Community notice. Dec 8, 2026, 6:00 PM, Clubhouse. Open KomunidadKo for details.`;
      }
      return;
    }
    if (control.matches('[data-widget-key]')) {
      draft.dashboardWidgets[control.dataset.widgetKey][control.dataset.widgetRole] = control.checked;
      return;
    }
    if (control.matches('[data-permission-role]')) {
      const role = control.dataset.permissionRole;
      const index = Number(control.dataset.permissionIndex);
      draft.permissions[role][index] = control.value;
      queueAudit(`Updated ${role} permission for ${permissionColumns[index]}`, 'Users and roles');
      return;
    }
    if (control.matches('[data-user-role-filter], [data-user-status-filter]')) {
      updateUsersTable();
      return;
    }
    if (control.matches('[data-logo-input]')) {
      const [file] = control.files;
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
        control.setCustomValidity('Choose a PNG, JPG, or WebP image no larger than 1 MB.');
        control.reportValidity();
        control.value = '';
        return;
      }
      control.setCustomValidity('');
      try {
        const logoDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.addEventListener('load', () => resolve(String(reader.result)));
          reader.addEventListener('error', () => reject(new Error('The selected image could not be read.')));
          reader.readAsDataURL(file);
        });
        draft.profile.logoDataUrl = logoDataUrl;
        panel.querySelector('[data-logo-preview]').innerHTML = `<img src="${escapeHTML(logoDataUrl)}" alt="Community logo preview">`;
        panel.querySelector('[data-reset-logo]').disabled = false;
        queueAudit('Updated community logo', 'Community profile');
      } catch (error) {
        console.error('Community logo preview failed:', error);
        showToast(error.message || 'The selected image could not be read.', 'error');
      }
    }
  });
  root.addEventListener('input', (event) => {
    if (event.target.matches('[data-user-search]')) updateUsersTable();
    if (event.target.matches('#settings-disable-reason')) event.target.setCustomValidity('');
  });
  previewSelect.addEventListener('change', () => {
    currentPreviewRole = previewSelect.value;
    updateAccessView();
  });
  root.querySelectorAll('[data-settings-tab]').forEach((button) => {
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabButtons = [...root.querySelectorAll('[data-settings-tab]')];
      const index = tabButtons.indexOf(button);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? tabButtons.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabButtons.length) % tabButtons.length;
      tabButtons[next].focus();
      changeTab(tabButtons[next].dataset.settingsTab);
    });
  });
  root.querySelector('#settings-confirm-modal').addEventListener('hidden.bs.modal', () => {
    root.querySelector('[data-confirm-action]').hidden = false;
    root.querySelector('#settings-confirm-modal [data-bs-dismiss]').textContent = 'Cancel';
    pendingConfirmation = null;
  });
  root.querySelector('#settings-editor-modal').addEventListener('hidden.bs.modal', () => {
    pendingEditorSave = null;
  });
  window.addEventListener('kkcommunitychange', () => {
    const selectedCommunityId = getSelectedCommunityId();
    if (selectedCommunityId === communityId) return;
    communityId = selectedCommunityId;
    savedSettings = getCommunitySettings(communityId);
    draft = JSON.parse(JSON.stringify(savedSettings));
    pendingAuditActions.length = 0;
    updateAccessView();
  });

  updateAccessView();
}

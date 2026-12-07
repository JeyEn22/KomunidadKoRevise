import { moduleCatalog } from '../shared/module-catalog.js';
import {
  addCommunityFacility,
  addCommunityUser,
  defaultTheme,
  getBranding,
  getCommunityInformation,
  getCommunitySettings,
  getModuleEnabled,
  notifyCommunityStateChanged,
  notifyModulesChanged,
  removeCommunityFacility,
  removeCommunityUser,
  resetBranding,
  saveBranding,
  saveCommunityInformation,
  saveFinancialSettings,
  setModuleEnabled,
} from '../shared/community-state.js';

const sections = [
  { id: 'information', label: 'Community Information', icon: 'bi-buildings' },
  { id: 'branding', label: 'Customize Dashboard & Branding', icon: 'bi-palette' },
  { id: 'users', label: 'User Accounts & Permissions', icon: 'bi-person-gear' },
  { id: 'modules', label: 'Module Configuration', icon: 'bi-grid' },
  { id: 'financial', label: 'Financial Settings', icon: 'bi-wallet2' },
  { id: 'facilities', label: 'Facility Settings', icon: 'bi-building' },
];

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const prototypeNotice = '<div class="alert settings-prototype-alert" role="note"><i class="bi bi-info-circle" aria-hidden="true"></i><span>Frontend preview only. Changes last for this browser session; subscription checks, database saves, and server-side access controls will be connected with the backend.</span></div>';

function sectionLinkMarkup(activeId) {
  return sections.map((section) => `
    <a class="settings-section-link${activeId === section.id ? ' active' : ''}" href="#settings/${section.id}"${activeId === section.id ? ' aria-current="page"' : ''}>
      <i class="bi ${section.icon}" aria-hidden="true"></i><span>${section.label}</span>
    </a>`).join('');
}

function renderInformation() {
  const information = getCommunityInformation();
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> COMMUNITY PROFILE</p><h2>Community Information</h2><p>Review and update the identity and registered details for this community.</p></div></div>
    ${prototypeNotice}
    <form class="card settings-card" id="community-information-form">
      <div class="card-header settings-card-heading"><div><h3>Registered community details</h3><p>These details are kept separate for the selected demo workspace.</p></div><span class="settings-status">Demo workspace</span></div>
      <div class="card-body"><div class="row g-3">
        <div class="col-12"><label class="form-label" for="community-name">Community name</label><input class="form-control" id="community-name" name="name" value="${escapeHTML(information.name)}" maxlength="120" required></div>
        <div class="col-12"><label class="form-label" for="community-address">Registered address</label><textarea class="form-control" id="community-address" name="address" rows="2" maxlength="500" placeholder="Enter the subdivision or community address">${escapeHTML(information.address)}</textarea></div>
        <div class="col-12 col-md-7"><label class="form-label" for="community-city-province">City / Province</label><input class="form-control" id="community-city-province" name="cityProvince" value="${escapeHTML(information.cityProvince)}" maxlength="120" placeholder="City, Province"></div>
        <div class="col-12 col-md-5"><label class="form-label" for="community-status">Workspace status</label><input class="form-control" id="community-status" value="Frontend preview" disabled></div>
      </div></div>
      <div class="card-footer settings-card-footer"><span class="settings-muted">No database connection is used in this preview.</span><button class="btn btn-primary" type="submit"><i class="bi bi-check2 me-2" aria-hidden="true"></i>Save information</button></div>
    </form>`;
}

function renderBranding() {
  const branding = getBranding();
  const monogram = branding.communityName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> DASHBOARD IDENTITY</p><h2>Customize Dashboard &amp; Branding</h2><p>Preview a distinct identity for the selected community before applying it to its dashboard.</p></div></div>
    ${prototypeNotice}
    <form id="community-branding-form" class="row g-3">
      <div class="col-12 col-xl-7">
        <section class="card settings-card h-100" aria-labelledby="identity-title">
          <div class="card-header settings-card-heading"><div><h3 id="identity-title">Community identity</h3><p>Names and messages shown to your community team.</p></div></div>
          <div class="card-body"><div class="row g-3">
            <div class="col-12"><label class="form-label" for="branding-name">Community name</label><input class="form-control" id="branding-name" name="communityName" value="${escapeHTML(branding.communityName)}" maxlength="120" required></div>
            <div class="col-12"><label class="form-label" for="branding-logo">Community logo</label><input class="form-control" id="branding-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp"><div class="form-text">PNG, JPG, or WebP up to 3 MB. A new selection replaces the current logo.</div></div>
            <div class="col-12"><label class="form-label" for="branding-tab-title">Browser tab title</label><input class="form-control" id="branding-tab-title" name="browserTitle" value="${escapeHTML(branding.browserTitle)}" maxlength="100" required></div>
            <div class="col-12"><label class="form-label" for="branding-welcome">Dashboard welcome message</label><textarea class="form-control" id="branding-welcome" name="welcomeMessage" rows="3" maxlength="240" placeholder="A short message for your community dashboard">${escapeHTML(branding.welcomeMessage)}</textarea></div>
          </div></div>
        </section>
      </div>
      <div class="col-12 col-xl-5">
        <section class="card settings-card h-100" aria-labelledby="theme-title">
          <div class="card-header settings-card-heading"><div><h3 id="theme-title">Theme colors</h3><p>Choose the primary, secondary, and sidebar colors for this community.</p></div></div>
          <div class="card-body"><div class="row g-3">
            ${renderColorField('primary', 'Primary color', branding.primaryColor)}
            ${renderColorField('secondary', 'Secondary color', branding.secondaryColor)}
            ${renderColorField('sidebar', 'Sidebar color', branding.sidebarColor)}
            <div class="col-12"><div class="form-text">Choose a darker sidebar color to keep navigation labels readable.</div></div>
            <div class="col-12"><button class="btn btn-outline-secondary btn-sm" type="button" data-reset-theme><i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>Reset theme colors</button></div>
          </div></div>
        </section>
      </div>
      <div class="col-12">
        <section class="card settings-card live-preview-card" aria-labelledby="branding-preview-title">
          <div class="card-header settings-card-heading"><div><h3 id="branding-preview-title">Live dashboard preview</h3><p>Unsaved changes appear here only. Save to apply them to this demo workspace.</p></div><span class="preview-label"><span></span> LIVE PREVIEW</span></div>
          <div class="card-body"><div class="branding-preview" data-branding-preview>
            <div class="branding-preview-sidebar"><span class="branding-preview-symbol"><i class="bi bi-houses-fill" aria-hidden="true"></i></span><span class="branding-preview-wordmark">komunidad<span>ko</span></span><div class="branding-preview-active">Dashboard</div><div class="branding-preview-muted">Residents &amp; Households</div><div class="branding-preview-muted">Community Settings</div></div>
            <div class="branding-preview-main"><div class="branding-preview-topbar"><span>Community Admin <i class="bi bi-chevron-right" aria-hidden="true"></i> Dashboard</span><small data-preview-tab-title>${escapeHTML(branding.browserTitle)}</small></div>
              <div class="branding-preview-content"><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> COMMUNITY OVERVIEW</p><div class="branding-preview-community"><span class="branding-preview-logo" data-preview-logo-wrap><img data-preview-logo alt="" hidden><span data-preview-monogram>${escapeHTML(monogram || 'KK')}</span></span><div><strong data-preview-name>${escapeHTML(branding.communityName)}</strong><small data-preview-welcome>${escapeHTML(branding.welcomeMessage || 'A quick look at your community.')}</small></div></div>
                <div class="branding-preview-stats"><span></span><span></span><span></span></div><div class="branding-preview-actions"><button type="button" data-preview-primary>View community activity</button><span data-preview-secondary>Next facility booking</span></div>
              </div>
            </div>
          </div></div>
          <div class="card-footer settings-card-footer"><span class="settings-muted">Branding is not applied elsewhere until you save.</span><div class="d-flex gap-2"><button class="btn btn-outline-secondary" type="button" data-reset-branding>Reset to default</button><button class="btn btn-primary" type="submit"><i class="bi bi-check2 me-2" aria-hidden="true"></i>Save branding</button></div></div>
        </section>
      </div>
    </form>`;
}

function renderColorField(name, label, value) {
  return `<div class="col-12"><label class="form-label" for="branding-${name}-hex">${label}</label><div class="settings-color-control"><input class="form-control form-control-color" id="branding-${name}-picker" type="color" value="${escapeHTML(value)}" aria-label="${label} picker"><input class="form-control settings-hex-input" id="branding-${name}-hex" name="${name}Color" value="${escapeHTML(value)}" pattern="^#[0-9A-Fa-f]{6}$" maxlength="7" aria-label="${label} HEX value" required></div><div class="form-text">Select a color or enter a six-digit HEX value.</div></div>`;
}

function renderUsers() {
  const users = getCommunitySettings().users;
  const roles = [
    ['hoa_admin', 'Community Admin'],
    ['bod', 'Board of Directors'],
    ['guard', 'Security / Guard'],
    ['homeowner', 'Homeowner'],
    ['tenant', 'Tenant'],
  ];
  const rows = users.length ? users.map((user) => `
    <tr><td><strong>${escapeHTML(user.name)}</strong></td><td>${escapeHTML(user.email)}</td><td>${escapeHTML(user.roleLabel)}</td><td>${escapeHTML(user.permissions.join(', '))}</td>
      <td class="text-end"><button class="btn btn-sm btn-outline-secondary" type="button" data-remove-user="${escapeHTML(user.id)}" aria-label="Remove ${escapeHTML(user.name)}"><i class="bi bi-person-dash me-1" aria-hidden="true"></i>Remove</button></td></tr>`).join('')
    : '<tr><td colspan="5" class="settings-empty">No demo accounts added in this session.</td></tr>';
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> TEAM ACCESS</p><h2>User Accounts &amp; Permissions</h2><p>Assign a role and responsibilities to community team members.</p></div></div>
    ${prototypeNotice}
    <section class="card settings-card mb-3"><div class="card-header settings-card-heading"><div><h3>Add a community account</h3><p>Demo account details stay in this browser session only.</p></div></div>
      <form class="card-body" id="community-user-form"><div class="row g-3">
        <div class="col-12 col-md-6"><label class="form-label" for="user-name">Full name</label><input class="form-control" id="user-name" name="name" maxlength="120" required></div>
        <div class="col-12 col-md-6"><label class="form-label" for="user-email">Email address</label><input class="form-control" id="user-email" name="email" type="email" maxlength="190" required></div>
        <div class="col-12 col-md-6"><label class="form-label" for="user-role">Community role</label><select class="form-select" id="user-role" name="role" required>${roles.map(([role, label]) => `<option value="${role}">${label}</option>`).join('')}</select></div>
        <fieldset class="col-12 col-md-6"><legend class="form-label">Responsibilities</legend><div class="settings-permission-options">
          ${['Residents', 'Finance', 'Facilities', 'Security'].map((permission) => `<label><input class="form-check-input" type="checkbox" name="permissions" value="${permission}"><span>${permission}</span></label>`).join('')}
        </div></fieldset>
      </div><div class="settings-form-actions"><button class="btn btn-primary" type="submit"><i class="bi bi-person-plus me-2" aria-hidden="true"></i>Add account</button></div></form>
    </section>
    <section class="card settings-card"><div class="card-header settings-card-heading"><div><h3>Community accounts</h3><p>Access is represented in the frontend only and is not enforced by the server.</p></div></div>
      <div class="table-responsive"><table class="table settings-table align-middle mb-0"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Responsibilities</th><th class="text-end">Action</th></tr></thead><tbody>${rows}</tbody></table></div>
    </section>`;
}

function renderModules() {
  const cards = moduleCatalog.map((module) => {
    const enabled = getModuleEnabled(module.id);
    const allowed = module.subscriptionAllowed !== false;
    const status = !allowed ? 'Locked' : enabled ? 'Active' : 'Inactive';
    const statusClass = status.toLocaleLowerCase();
    const availability = module.core ? 'Included · required' : module.optional ? 'Optional · entitlement not connected' : 'Availability not verified';
    const availabilityIcon = allowed ? 'bi-info-circle' : 'bi-lock-fill';
    return `
      <article class="module-config-card${module.core ? ' is-core' : ''}" data-module-card="${module.id}">
        <div class="module-config-icon"><i class="bi ${module.core ? 'bi-grid-1x2-fill' : module.id === 'financial' ? 'bi-wallet2' : module.id === 'reservations' ? 'bi-calendar2-check' : 'bi-box'}" aria-hidden="true"></i></div>
        <div class="module-config-copy"><div class="module-config-title"><h3>${escapeHTML(module.name)}</h3><span class="module-state-pill is-${statusClass}" data-module-status="${module.id}">${status}</span></div>
          <p>${escapeHTML(module.description)}</p><small><i class="bi ${availabilityIcon}" aria-hidden="true"></i> ${escapeHTML(availability)}</small></div>
        <button class="module-toggle${enabled ? ' is-on' : ''}" type="button" role="switch" aria-checked="${enabled}" aria-label="${enabled ? 'Disable' : 'Enable'} ${escapeHTML(module.name)}"${module.core || !allowed ? ' disabled' : ''} data-module-toggle="${module.id}"><span></span></button>
      </article>`;
  }).join('');
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> PRODUCT ACCESS</p><h2>Module Configuration</h2><p>Enable or disable workspace modules without deleting their associated records.</p></div></div>
    ${prototypeNotice}
    <section class="card settings-card"><div class="card-header settings-card-heading"><div><h3>Community modules</h3><p>Subscription entitlements are controlled by the Platform Super Admin.</p></div><span class="settings-status">Preview only</span></div>
      <div class="module-config-list">${cards}</div>
      <div class="settings-guardrail"><i class="bi bi-shield-lock" aria-hidden="true"></i><span><strong>Subscription access is not connected.</strong> Toggles here simulate community-level activation. Platform entitlements and server-side route protection require backend integration.</span></div>
    </section>`;
}

function renderFinancial() {
  const financial = getCommunitySettings().financial;
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> ASSOCIATION FINANCES</p><h2>Financial Settings</h2><p>Configure association dues and payment rules independently of module activation.</p></div></div>
    ${prototypeNotice}
    <form class="card settings-card" id="financial-settings-form"><div class="card-header settings-card-heading"><div><h3>Association dues</h3><p>These preview values do not change financial module availability.</p></div></div>
      <div class="card-body"><div class="row g-3">
        <div class="col-12 col-md-6"><label class="form-label" for="dues-currency">Currency</label><select class="form-select" id="dues-currency" name="currency"><option value="PHP"${financial.currency === 'PHP' ? ' selected' : ''}>PHP · Philippine Peso</option><option value="USD"${financial.currency === 'USD' ? ' selected' : ''}>USD · US Dollar</option></select></div>
        <div class="col-12 col-md-6"><label class="form-label" for="dues-amount">Monthly association dues</label><div class="input-group"><span class="input-group-text" data-currency-prefix>${financial.currency === 'USD' ? '$' : '₱'}</span><input class="form-control" id="dues-amount" name="monthlyDues" type="number" min="0" step="0.01" value="${escapeHTML(financial.monthlyDues)}" placeholder="0.00"></div></div>
        <div class="col-12 col-md-6"><label class="form-label" for="dues-day">Due day of month</label><input class="form-control" id="dues-day" name="dueDay" type="number" min="1" max="31" value="${escapeHTML(financial.dueDay)}" placeholder="1–31"></div>
        <div class="col-12 col-md-6"><label class="form-label" for="dues-grace">Grace period (days)</label><input class="form-control" id="dues-grace" name="gracePeriodDays" type="number" min="0" max="90" value="${escapeHTML(financial.gracePeriodDays)}" placeholder="0"></div>
        <div class="col-12 col-md-6"><label class="form-label" for="dues-late-fee">Late fee</label><div class="input-group"><span class="input-group-text" data-currency-prefix>${financial.currency === 'USD' ? '$' : '₱'}</span><input class="form-control" id="dues-late-fee" name="lateFee" type="number" min="0" step="0.01" value="${escapeHTML(financial.lateFee)}" placeholder="0.00"></div></div>
      </div></div>
      <div class="card-footer settings-card-footer"><span class="settings-muted">Saved to this session's selected demo workspace.</span><button class="btn btn-primary" type="submit"><i class="bi bi-check2 me-2" aria-hidden="true"></i>Save financial settings</button></div>
    </form>`;
}

function renderFacilities() {
  const facilities = getCommunitySettings().facilities;
  const rows = facilities.length ? facilities.map((facility) => `
    <tr><td><strong>${escapeHTML(facility.name)}</strong><small class="d-block text-secondary">${escapeHTML(facility.description || 'No description')}</small></td>
      <td>${escapeHTML(facility.capacity || '—')}</td><td>${escapeHTML(facility.hourlyRate || '0')}</td>
      <td><span class="module-state-pill is-${facility.availability === 'Available' ? 'active' : 'inactive'}">${escapeHTML(facility.availability)}</span></td>
      <td class="text-end"><button class="btn btn-sm btn-outline-secondary" type="button" data-remove-facility="${escapeHTML(facility.id)}"><i class="bi bi-trash3 me-1" aria-hidden="true"></i>Remove</button></td></tr>`).join('')
    : '<tr><td colspan="5" class="settings-empty">No demo facilities configured in this session.</td></tr>';
  return `
    <div class="settings-heading"><div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> SHARED SPACES</p><h2>Facility Settings</h2><p>Maintain facility details, reservation rates, and availability independently of module activation.</p></div></div>
    ${prototypeNotice}
    <section class="card settings-card mb-3"><div class="card-header settings-card-heading"><div><h3>Add a facility</h3><p>Provide the details used for community reservations.</p></div></div>
      <form class="card-body" id="facility-settings-form"><div class="row g-3">
        <div class="col-12 col-md-6"><label class="form-label" for="facility-name">Facility name</label><input class="form-control" id="facility-name" name="name" maxlength="120" required></div>
        <div class="col-12 col-md-6"><label class="form-label" for="facility-capacity">Capacity</label><input class="form-control" id="facility-capacity" name="capacity" type="number" min="1" placeholder="Maximum guests"></div>
        <div class="col-12 col-md-6"><label class="form-label" for="facility-rate">Reservation rate per hour</label><div class="input-group"><span class="input-group-text">₱</span><input class="form-control" id="facility-rate" name="hourlyRate" type="number" min="0" step="0.01" placeholder="0.00"></div></div>
        <div class="col-12 col-md-6"><label class="form-label" for="facility-availability">Availability</label><select class="form-select" id="facility-availability" name="availability"><option>Available</option><option>Unavailable</option><option>Maintenance</option></select></div>
        <div class="col-12"><label class="form-label" for="facility-description">Description</label><textarea class="form-control" id="facility-description" name="description" rows="2" maxlength="300" placeholder="Facility details or reservation notes"></textarea></div>
      </div><div class="settings-form-actions"><button class="btn btn-primary" type="submit"><i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Add facility</button></div></form>
    </section>
    <section class="card settings-card"><div class="card-header settings-card-heading"><div><h3>Community facilities</h3><p>Rates and availability shown are session-only preview data.</p></div></div>
      <div class="table-responsive"><table class="table settings-table align-middle mb-0"><thead><tr><th>Facility</th><th>Capacity</th><th>Rate / hour</th><th>Availability</th><th class="text-end">Action</th></tr></thead><tbody>${rows}</tbody></table></div>
    </section>`;
}

function initBrandingForm(mount) {
  const form = mount.querySelector('#community-branding-form');
  let logoDataUrl = getBranding().logoDataUrl;
  const preview = mount.querySelector('[data-branding-preview]');
  const nameInput = form.elements.communityName;
  const titleInput = form.elements.browserTitle;
  const welcomeInput = form.elements.welcomeMessage;

  const colorInputs = ['primary', 'secondary', 'sidebar'].map((name) => {
    const picker = form.querySelector(`#branding-${name}-picker`);
    const hex = form.querySelector(`#branding-${name}-hex`);
    return { name, picker, hex };
  });

  function updatePreview() {
    const name = nameInput.value.trim() || 'Community name';
    const monogram = name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
    const colorValues = Object.fromEntries(colorInputs.map(({ name, hex }) => [name, hex.value]));
    preview.style.setProperty('--preview-primary', /^#[\da-f]{6}$/i.test(colorValues.primary) ? colorValues.primary : defaultTheme.primaryColor);
    preview.style.setProperty('--preview-secondary', /^#[\da-f]{6}$/i.test(colorValues.secondary) ? colorValues.secondary : defaultTheme.secondaryColor);
    preview.style.setProperty('--preview-sidebar', /^#[\da-f]{6}$/i.test(colorValues.sidebar) ? colorValues.sidebar : defaultTheme.sidebarColor);
    preview.querySelector('[data-preview-name]').textContent = name;
    preview.querySelector('[data-preview-monogram]').textContent = monogram || 'KK';
    preview.querySelector('[data-preview-welcome]').textContent = welcomeInput.value.trim() || 'A quick look at your community.';
    preview.querySelector('[data-preview-tab-title]').textContent = titleInput.value.trim() || 'Community Dashboard | KomunidadKo';
    const logo = preview.querySelector('[data-preview-logo]');
    logo.hidden = !logoDataUrl;
    logo.src = logoDataUrl;
    preview.querySelector('[data-preview-monogram]').hidden = Boolean(logoDataUrl);
  }

  nameInput.addEventListener('input', updatePreview);
  titleInput.addEventListener('input', updatePreview);
  welcomeInput.addEventListener('input', updatePreview);
  colorInputs.forEach(({ picker, hex }) => {
    picker.addEventListener('input', () => {
      hex.value = picker.value.toUpperCase();
      hex.setCustomValidity('');
      updatePreview();
    });
    hex.addEventListener('input', () => {
      const valid = /^#[\da-f]{6}$/i.test(hex.value.trim());
      hex.setCustomValidity(valid ? '' : 'Enter a six-digit HEX color, such as #2563EB.');
      if (valid) picker.value = hex.value.trim();
      updatePreview();
    });
  });

  form.elements.logo.addEventListener('change', async (event) => {
    const [file] = event.currentTarget.files;
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) {
      event.currentTarget.setCustomValidity('Choose a PNG, JPG, or WebP image no larger than 3 MB.');
      event.currentTarget.reportValidity();
      event.currentTarget.value = '';
      logoDataUrl = getBranding().logoDataUrl;
      updatePreview();
      return;
    }
    event.currentTarget.setCustomValidity('');
    try {
      logoDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener('load', () => resolve(String(reader.result)));
        reader.addEventListener('error', () => reject(new Error('The selected logo could not be read.')));
        reader.readAsDataURL(file);
      });
      updatePreview();
    } catch (error) {
      event.currentTarget.value = '';
      window.kkToast('The selected logo could not be read. Please choose another image.', 'error');
      console.error('Community logo preview failed:', error);
    }
  });

  form.querySelector('[data-reset-theme]').addEventListener('click', () => {
    colorInputs.forEach(({ name, picker, hex }) => {
      const defaultColor = defaultTheme[`${name}Color`];
      picker.value = defaultColor;
      hex.value = defaultColor;
    });
    updatePreview();
  });

  form.querySelector('[data-reset-branding]').addEventListener('click', () => {
    if (!window.confirm('Reset this community dashboard branding to the KomunidadKo defaults?')) return;
    resetBranding();
    notifyCommunityStateChanged();
    window.kkToast('Branding preview reset to the KomunidadKo defaults.', 'success');
    initModule();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    saveBranding({
      communityName: String(values.get('communityName')).trim(),
      logoDataUrl,
      browserTitle: String(values.get('browserTitle')).trim(),
      welcomeMessage: String(values.get('welcomeMessage')).trim(),
      primaryColor: String(values.get('primaryColor')).toUpperCase(),
      secondaryColor: String(values.get('secondaryColor')).toUpperCase(),
      sidebarColor: String(values.get('sidebarColor')).toUpperCase(),
    });
    notifyCommunityStateChanged();
    window.kkToast('Community branding saved for this browser session.', 'success');
  });

  updatePreview();
}

export function initModule() {
  const currentSection = window.location.hash.split('/')[1] || 'information';
  const section = sections.find((item) => item.id === currentSection) || sections[0];
  const mount = document.querySelector('[data-module-view]');
  const contentBySection = {
    information: renderInformation,
    branding: renderBranding,
    users: renderUsers,
    modules: renderModules,
    financial: renderFinancial,
    facilities: renderFacilities,
  };

  mount.innerHTML = `
    <section class="module-page module-page--settings settings-page" aria-labelledby="module-page-title">
      <div class="module-page-heading">
        <div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> COMMUNITY ADMINISTRATION</p><h1 id="module-page-title">Community Settings</h1><p>Manage your community identity, team access, modules, and operating preferences.</p></div>
      </div>
      <div class="settings-layout">
        <nav class="settings-page-nav" aria-label="Community settings sections">${sectionLinkMarkup(section.id)}</nav>
        <div class="settings-page-content">${contentBySection[section.id]()}</div>
      </div>
    </section>`;

  const informationForm = mount.querySelector('#community-information-form');
  if (informationForm) {
    informationForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!informationForm.reportValidity()) return;
      const values = Object.fromEntries(new FormData(informationForm).entries());
      saveCommunityInformation({
        name: String(values.name).trim(),
        address: String(values.address).trim(),
        cityProvince: String(values.cityProvince).trim(),
      });
      notifyCommunityStateChanged();
      window.kkToast('Community information updated for this browser session.', 'success');
    });
  }

  if (section.id === 'branding') initBrandingForm(mount);

  const userForm = mount.querySelector('#community-user-form');
  if (userForm) {
    userForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!userForm.reportValidity()) return;
      const values = new FormData(userForm);
      const role = String(values.get('role'));
      const roleLabels = {
        hoa_admin: 'Community Admin',
        bod: 'Board of Directors',
        guard: 'Security / Guard',
        homeowner: 'Homeowner',
        tenant: 'Tenant',
      };
      addCommunityUser({
        name: String(values.get('name')).trim(),
        email: String(values.get('email')).trim(),
        role,
        roleLabel: roleLabels[role],
        permissions: values.getAll('permissions').map(String),
      });
      window.kkToast('Demo account added for this browser session.', 'success');
      initModule();
    });
    mount.querySelectorAll('[data-remove-user]').forEach((button) => {
      button.addEventListener('click', () => {
        if (!window.confirm('Remove this demo account from the current session?')) return;
        removeCommunityUser(button.dataset.removeUser);
        window.kkToast('Demo account removed.', 'success');
        initModule();
      });
    });
  }

  if (section.id === 'modules') {
    mount.querySelectorAll('[data-module-toggle]').forEach((button) => {
      button.addEventListener('click', () => {
        const moduleId = button.dataset.moduleToggle;
        const enabled = !getModuleEnabled(moduleId);
        if (!enabled && !window.confirm(`Disable ${button.getAttribute('aria-label').replace(/^Enable |^Disable /, '')} for this demo workspace? Existing records will remain untouched.`)) return;
        setModuleEnabled(moduleId, enabled);
        button.classList.toggle('is-on', enabled);
        button.setAttribute('aria-checked', String(enabled));
        button.setAttribute('aria-label', `${enabled ? 'Disable' : 'Enable'} ${moduleCatalog.find((item) => item.id === moduleId).name}`);
        mount.querySelector(`[data-module-status="${moduleId}"]`).textContent = enabled ? 'Active' : 'Inactive';
        mount.querySelector(`[data-module-status="${moduleId}"]`).className = `module-state-pill is-${enabled ? 'active' : 'inactive'}`;
        notifyModulesChanged();
        window.kkToast(`${moduleCatalog.find((item) => item.id === moduleId).name} ${enabled ? 'enabled' : 'disabled'} in this session.`, enabled ? 'success' : 'warning');
      });
    });
  }

  const financialForm = mount.querySelector('#financial-settings-form');
  if (financialForm) {
    financialForm.elements.currency.addEventListener('change', (event) => {
      const symbol = event.currentTarget.value === 'USD' ? '$' : '₱';
      mount.querySelectorAll('[data-currency-prefix]').forEach((prefix) => {
        prefix.textContent = symbol;
      });
    });
    financialForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!financialForm.reportValidity()) return;
      const values = Object.fromEntries(new FormData(financialForm).entries());
      saveFinancialSettings(values);
      window.kkToast('Financial settings saved for this browser session.', 'success');
    });
  }

  const facilityForm = mount.querySelector('#facility-settings-form');
  if (facilityForm) {
    facilityForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!facilityForm.reportValidity()) return;
      const values = Object.fromEntries(new FormData(facilityForm).entries());
      addCommunityFacility(values);
      window.kkToast('Facility added for this browser session.', 'success');
      initModule();
    });
    mount.querySelectorAll('[data-remove-facility]').forEach((button) => {
      button.addEventListener('click', () => {
        if (!window.confirm('Remove this demo facility from the current session?')) return;
        removeCommunityFacility(button.dataset.removeFacility);
        window.kkToast('Demo facility removed.', 'success');
        initModule();
      });
    });
  }
}

import { moduleCatalog } from '../Admin-module/shared/module-catalog.js';
import { isModuleEnabled } from '../Admin-module/shared/settings.js';
import {
  defaultTheme,
  getBranding,
  getCommunitySettings,
  getSelectedCommunityId,
  notifyCommunityStateChanged,
  registerCommunity,
  selectCommunity,
} from '../Admin-module/shared/community-state.js';

const componentMounts = [
  ['sidebar-mount', 'components/sidebar.html'],
  ['topbar-mount', 'components/topbar.html'],
  ['footer-mount', 'components/footer.html'],
  ['modal-mount', 'components/modals.html'],
];

const moduleLabels = Object.fromEntries([
  ...moduleCatalog.map((module) => [module.id, module.name]),
  ['settings', 'Community Settings'],
]);
let activeModuleRequest = 0;
let pendingAnnouncementComposer = false;

function normalizeFormControlIdentifiers(root = document) {
  root.querySelectorAll('input, textarea, select').forEach((control, index) => {
    if (control.id && !control.name) {
      control.name = control.id;
      return;
    }
    if (control.name) {
      if (!control.id) control.id = control.name;
      return;
    }

    const dataKey = [...control.attributes]
      .map((attribute) => attribute.name)
      .find((name) => name.startsWith('data-'));
    const label = control.getAttribute('aria-label') || '';
    const fallback = dataKey
      ? dataKey.replace(/^data-/, '').replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      : label;
    const base = (fallback || `${control.tagName.toLowerCase()}-${index}`)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `${control.tagName.toLowerCase()}-${index}`;

    let unique = base;
    let suffix = 2;
    while (document.getElementById(unique) && document.getElementById(unique) !== control) {
      unique = `${base}-${suffix}`;
      suffix += 1;
    }
    control.id = unique;
    control.name = unique;
  });
}

function normalizeLabelTargets(root = document) {
  root.querySelectorAll('label[for]').forEach((label) => {
    const targetId = label.htmlFor;
    if (document.getElementById(targetId)) return;

    const scope = label.closest('form, [data-module-view], .modal, section, div') || document;
    const expectedName = targetId;
    const candidate = scope.querySelector(
      `[id="${CSS.escape(expectedName)}"], [name="${CSS.escape(expectedName)}"], [data-${CSS.escape(expectedName)}]`
    );

    if (candidate && candidate.matches('input, textarea, select')) {
      if (!candidate.id) candidate.id = candidate.name || `${expectedName}-${Math.random().toString(36).slice(2, 8)}`;
      label.htmlFor = candidate.id;
    } else {
      label.removeAttribute('for');
    }
  });
}

function normalizeFormLabels(root = document) {
  normalizeFormControlIdentifiers(root);
  normalizeLabelTargets(root);
}

normalizeFormLabels();
const formControlObserver = new MutationObserver((mutations) => {
  if (mutations.some((mutation) => mutation.addedNodes.length)) {
    normalizeFormLabels();
  }
});
formControlObserver.observe(document.documentElement, { childList: true, subtree: true });

async function loadFragment(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
  return response.text();
}

function showToast(message, variant = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const variantClasses = {
    info: 'text-bg-dark',
    success: 'text-bg-success',
    warning: 'text-bg-warning',
    error: 'text-bg-danger',
  };
  if (!Object.hasOwn(variantClasses, variant)) throw new Error(`Unsupported toast variant: ${variant}.`);
  toast.className = `toast fade align-items-center border-0 ${variantClasses[variant]}`;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
  if (variant === 'error') toast.setAttribute('aria-live', 'assertive');
  const closeClass = variant === 'warning' ? '' : ' btn-close-white';
  toast.innerHTML = `<div class="d-flex"><div class="toast-body"></div><button type="button" class="btn-close${closeClass} me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
  toast.querySelector('.toast-body').textContent = message;
  container.append(toast);
  const instance = bootstrap.Toast.getOrCreateInstance(toast, { delay: 3200 });
  toast.addEventListener('hidden.bs.toast', () => toast.remove(), { once: true });
  instance.show();
}

function setSidebarOpen(isOpen) {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.querySelector('[data-sidebar-toggle]');
  if (window.matchMedia('(max-width: 991.98px)').matches) {
    const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(sidebar);
    if (isOpen) offcanvas.show();
    else offcanvas.hide();
  }
  toggle.setAttribute('aria-expanded', String(isOpen));
}

function setSidebarGroupExpanded(toggle, expanded) {
  const submenu = toggle.closest('[data-sidebar-group-container]').querySelector('[data-sidebar-subnav]');
  toggle.setAttribute('aria-expanded', String(expanded));
  submenu.classList.toggle('is-open', expanded);
  submenu.setAttribute('aria-hidden', String(!expanded));
  submenu.inert = !expanded;
}

function setActiveModule(moduleId, routeSection) {
  const route = routeSection ? `${moduleId}/${routeSection}` : moduleId;
  const moduleLinks = [...document.querySelectorAll('[data-module]')].filter((link) => link.dataset.module === moduleId);
  const activeLink = moduleLinks.find((link) => link.dataset.navRoute === route)
    || moduleLinks.find((link) => link.dataset.defaultNav === 'true')
    || moduleLinks[0];

  document.querySelectorAll('[data-module]').forEach((link) => {
    const active = link === activeLink;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const activeGroup = activeLink?.closest('[data-sidebar-group-container]');
  document.querySelectorAll('[data-sidebar-group-toggle]').forEach((toggle) => {
    const group = toggle.closest('[data-sidebar-group-container]');
    const active = group === activeGroup;
    toggle.classList.toggle('active', active);
    setSidebarGroupExpanded(toggle, active);
  });

  const currentPage = document.querySelector('[data-current-page]');
  if (currentPage) currentPage.textContent = moduleId === 'residents' && routeSection === 'homeowners'
    ? 'Homeowners & Residents'
    : moduleId === 'settings'
    ? 'Community Settings'
    : moduleId === 'reservations' && routeSection === 'requests'
      ? 'Reservation Requests'
    : moduleId === 'reservations' && routeSection === 'records'
      ? 'Reservation Records'
    : moduleId === 'reservations' && routeSection === 'facilities'
      ? 'Facilities & Availability'
    : moduleId === 'announcements' && routeSection === 'polls'
      ? 'Resident Polls'
    : moduleId === 'security' && routeSection === 'guards'
      ? 'Security & Guard'
    : moduleId === 'security' && routeSection === 'incidents'
      ? 'Community Incident Reports'
    : moduleId === 'waste' && routeSection === 'schedules'
      ? 'Garbage Collection Schedules'
    : moduleId === 'concerns' && routeSection === 'maintenance'
      ? 'Maintenance Requests'
    : moduleId === 'residents' && routeSection === 'households'
      ? 'Households & Tenants'
      : moduleId === 'financial' && routeSection === 'dues'
        ? 'Association Dues & Billing'
        : moduleId === 'financial' && routeSection === 'payments'
          ? 'Payment Records'
          : moduleId === 'financial' && routeSection === 'expenses'
            ? 'Expenses & Financial Summaries'
            : moduleId === 'financial' && routeSection === 'delinquency'
              ? 'Delinquency Records'
            : moduleId === 'reports' && routeSection === 'financial'
              ? 'Financial Reports'
              : moduleId === 'reports' && routeSection === 'residents-properties'
                ? 'Resident & Property Report'
                : moduleId === 'reports' && routeSection === 'concerns-reservations'
                  ? 'Concerns & Reservations Report'
                : moduleLabels[moduleId];
}

function updateCommunityChrome() {
  const community = getCommunitySettings();
  const branding = getBranding();
  const root = document.documentElement;
  const initials = community.information.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
  const logoDataUrl = branding.logoDataUrl;

  document.querySelectorAll('.community-switcher-copy strong, .topbar-community, [data-community-name]').forEach((element) => {
    element.textContent = community.information.name;
  });
  document.querySelectorAll('[data-community-address]').forEach((element) => {
    element.textContent = community.information.address || 'Community address not configured';
  });
  document.querySelectorAll('[data-community-welcome]').forEach((element) => {
    element.textContent = branding.welcomeMessage || 'A quick look at your community.';
  });
  document.querySelectorAll('[data-community-monogram]').forEach((element) => {
    element.textContent = initials || 'KK';
    element.hidden = Boolean(logoDataUrl);
  });
  document.querySelectorAll('[data-community-logo]').forEach((image) => {
    image.src = logoDataUrl;
    image.alt = `${community.information.name} logo`;
    image.hidden = !logoDataUrl;
  });

  root.style.setProperty('--kk-blue', branding.primaryColor || defaultTheme.primaryColor);
  root.style.setProperty('--kk-teal', branding.secondaryColor || defaultTheme.secondaryColor);
  root.style.setProperty('--kk-sidebar', branding.sidebarColor || defaultTheme.sidebarColor);
  document.title = branding.browserTitle || 'Community Dashboard | KomunidadKo';
  document.querySelectorAll('[data-community-id]').forEach((item) => {
    item.textContent = getCommunitySettings(item.dataset.communityId).information.name;
  });
  setSidebarModuleAccess();
}

function setSidebarModuleAccess() {
  document.querySelectorAll('.sidebar-nav [data-module]').forEach((link) => {
    const moduleId = link.dataset.module;
    const routeSection = link.dataset.navRoute.split('/')[1] || '';
    const enabled = moduleId === 'settings'
      || isModuleEnabled(moduleId, getSelectedCommunityId(), routeSection);
    link.hidden = !enabled;
  });

  document.querySelectorAll('[data-sidebar-group-container]').forEach((group) => {
    const available = [...group.querySelectorAll('[data-module]')].some((link) => !link.hidden);
    const toggle = group.querySelector('[data-sidebar-group-toggle]');
    group.hidden = !available;
    if (!available) {
      toggle.classList.remove('active');
      setSidebarGroupExpanded(toggle, false);
    }
  });
}

async function loadModule(moduleId, settingsSection = '') {
  const requestedModuleId = moduleId;
  if (!Object.hasOwn(moduleLabels, moduleId)) {
    moduleId = 'dashboard';
    history.replaceState(null, '', '#dashboard');
  }

  if (moduleId !== 'dashboard' && moduleId !== 'settings'
    && !isModuleEnabled(moduleId, getSelectedCommunityId(), settingsSection)) {
    moduleId = 'settings';
    settingsSection = '';
    history.replaceState(null, '', '#settings');
    showToast(`${moduleLabels[requestedModuleId] || 'This module'} is disabled for this community.`, 'warning');
  }

  const requestId = ++activeModuleRequest;
  const content = document.getElementById('module-content');
  const viewId = moduleId === 'settings'
    ? 'community-settings'
    : moduleId === 'residents' && settingsSection === 'homeowners'
    ? 'homeowners-residents'
    : moduleId === 'residents' && settingsSection === 'households'
    ? 'tenants'
    : moduleId === 'vehicles'
      ? 'service-vehicles'
    : moduleId === 'reports' && settingsSection === 'financial'
      ? 'financial-reports'
    : moduleId === 'reports' && settingsSection === 'residents-properties'
      ? 'resident-property-report'
    : moduleId === 'reports' && settingsSection === 'concerns-reservations'
      ? 'concerns-reservations-report'
    : moduleId === 'reservations' && settingsSection === 'requests'
      ? 'reservation-requests'
    : moduleId === 'reservations' && settingsSection === 'records'
      ? 'reservation-records'
    : moduleId === 'reservations' && settingsSection === 'facilities'
      ? 'facilities'
    : moduleId === 'announcements' && settingsSection === 'polls'
      ? 'polls'
    : moduleId === 'security' && settingsSection === 'guards'
      ? 'security-guard'
    : moduleId === 'security' && settingsSection === 'incidents'
      ? 'incident-reports'
    : moduleId === 'waste' && settingsSection === 'schedules'
      ? 'garbage-schedules'
    : moduleId === 'concerns' && settingsSection === 'maintenance'
      ? 'maintenance-requests'
    : moduleId === 'financial' && settingsSection === 'dues'
      ? 'dues-billing'
      : moduleId === 'financial' && settingsSection === 'payments'
        ? 'payment-records'
        : moduleId === 'financial' && settingsSection === 'expenses'
          ? 'expenses-summaries'
          : moduleId === 'financial' && settingsSection === 'delinquency'
            ? 'delinquency-records'
          : moduleId;
  content.classList.remove('module-content-enter');
  if (viewId !== 'announcements') delete window.kkOpenAnnouncementComposer;
  content.innerHTML = '<div class="module-loading-skeleton" role="status" aria-label="Loading module"><span class="visually-hidden">Loading module…</span><div class="skeleton-block skeleton-heading"></div><div class="skeleton-grid"><div class="skeleton-block"></div><div class="skeleton-block"></div><div class="skeleton-block"></div><div class="skeleton-block"></div></div><div class="skeleton-block skeleton-panel"></div></div>';
  setActiveModule(moduleId, settingsSection);
  setSidebarOpen(false);

  try {
    const stylesheetId = `module-stylesheet-${viewId}`;
    let stylesheetLoaded = Promise.resolve();
    let stylesheet = document.getElementById(stylesheetId);
    if (!stylesheet) {
      stylesheet = document.createElement('link');
      stylesheet.id = stylesheetId;
      stylesheet.rel = 'stylesheet';
      stylesheetLoaded = new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = () => reject(new Error(`Could not load Admin-module/${viewId}/${viewId}.css.`));
      });
      stylesheet.href = `Admin-module/${viewId}/${viewId}.css`;
      document.head.append(stylesheet);
    }

    const [markup, module] = await Promise.all([
      loadFragment(`Admin-module/${viewId}/${viewId}.html`),
      import(`../Admin-module/${viewId}/${viewId}.js`),
      stylesheetLoaded,
    ]);
    if (requestId !== activeModuleRequest) return;
    content.innerHTML = markup;
    await module.initModule();
    if (requestId === activeModuleRequest) {
      updateCommunityChrome();
      content.classList.add('module-content-enter');
      window.setTimeout(() => {
        if (requestId === activeModuleRequest) content.classList.remove('module-content-enter');
      }, 450);
      if (pendingAnnouncementComposer && viewId === 'announcements') {
        pendingAnnouncementComposer = false;
        window.kkOpenAnnouncementComposer?.();
      }
    }
  } catch (error) {
    if (requestId !== activeModuleRequest) return;
    content.innerHTML = '<div class="alert alert-danger" role="alert"><strong>Module could not load.</strong><br>Check the local server connection and try again.</div>';
    console.error(`KomunidadKo ${moduleId} module failed to load:`, error);
  }
}

function loadCurrentRoute() {
  const [moduleId, settingsSection = ''] = window.location.hash.slice(1).split('/');
  loadModule(moduleId || 'dashboard', settingsSection);
}

function bindSharedInteractions() {
  const sidebar = document.getElementById('sidebar');
  sidebar.addEventListener('shown.bs.offcanvas', () => document.querySelector('[data-sidebar-toggle]').setAttribute('aria-expanded', 'true'));
  sidebar.addEventListener('hidden.bs.offcanvas', () => document.querySelector('[data-sidebar-toggle]').setAttribute('aria-expanded', 'false'));
  document.querySelector('[data-sidebar-toggle]').addEventListener('click', () => {
    setSidebarOpen(!sidebar.classList.contains('show'));
  });

  document.addEventListener('click', (event) => {
    const announcementTrigger = event.target.closest('[data-open-announcement]');
    if (announcementTrigger) {
      event.preventDefault();
      if (typeof window.kkOpenAnnouncementComposer === 'function') {
        window.kkOpenAnnouncementComposer();
      } else {
        pendingAnnouncementComposer = true;
        window.location.hash = '#announcements/notices';
      }
      return;
    }

    const groupToggle = event.target.closest('[data-sidebar-group-toggle]');
    if (groupToggle) {
      const group = groupToggle.closest('[data-sidebar-group-container]');
      const expanded = groupToggle.getAttribute('aria-expanded') === 'true';
      setSidebarGroupExpanded(groupToggle, !expanded);
      return;
    }

    const moduleLink = event.target.closest('[data-module-link]');
    if (moduleLink) {
      event.preventDefault();
      const moduleId = moduleLink.dataset.moduleLink;
      if (moduleLabels[moduleId]) window.location.hash = moduleId;
      return;
    }

    const toastButton = event.target.closest('[data-toast]');
    if (toastButton) showToast(toastButton.dataset.toast);

    const communityButton = event.target.closest('[data-community]');
    if (communityButton) {
      selectCommunity(communityButton.dataset.communityId);
      notifyCommunityStateChanged();
      showToast(`${getCommunitySettings().information.name} selected. Its settings are kept separately in this browser.`);
    }
  });

  document.querySelector('[data-global-search]').addEventListener('input', (event) => {
    if (typeof window.kkFilterCurrentModule === 'function') window.kkFilterCurrentModule(event.target.value);
  });
  document.querySelector('[data-global-search]').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && typeof window.kkFilterCurrentModule !== 'function') {
      showToast('Search is available on module directory pages.');
    }
  });
}

async function initializeApplication() {
  try {
    await Promise.all(componentMounts.map(async ([id, path]) => {
      const mount = document.getElementById(id);
      if (!mount) throw new Error(`Missing component mount: ${id}.`);
      mount.innerHTML = await loadFragment(path);
    }));
    document.getElementById('notifications-mount').innerHTML = await loadFragment('components/notifications.html');

    document.querySelectorAll('[data-community-id]').forEach((item) => {
      registerCommunity({
        id: item.dataset.communityId,
        name: item.dataset.community,
        address: item.dataset.registeredAddress || '',
      });
    });
    window.kkToast = showToast;
    bindSharedInteractions();
    window.addEventListener('kkcommunitychange', updateCommunityChrome);
    window.addEventListener('kkmodulechange', setSidebarModuleAccess);
    window.addEventListener('kksettingschange', (event) => {
      if (event.detail?.communityId === getSelectedCommunityId()) updateCommunityChrome();
    });
    window.addEventListener('storage', (event) => {
      if (event.key === 'komunidadko.community-settings.v1') updateCommunityChrome();
    });
    updateCommunityChrome();
    window.addEventListener('hashchange', loadCurrentRoute);
    loadCurrentRoute();
  } catch (error) {
    document.getElementById('module-content').innerHTML = '<div class="alert alert-danger" role="alert"><strong>Application could not load.</strong><br>Open this page through a local development server such as XAMPP or Live Server.</div>';
    console.error('KomunidadKo application initialization failed:', error);
  }
}

initializeApplication();

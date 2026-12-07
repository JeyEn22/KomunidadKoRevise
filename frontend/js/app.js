import { moduleCatalog } from '../modules/shared/module-catalog.js';
import {
  defaultTheme,
  getBranding,
  getCommunitySettings,
  getSelectedCommunityId,
  getModuleEnabled,
  registerCommunity,
  selectCommunity,
} from '../modules/shared/community-state.js';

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
const settingsSections = {
  information: 'Community Information',
  branding: 'Customize Dashboard & Branding',
  users: 'User Accounts & Permissions',
  modules: 'Module Configuration',
  financial: 'Financial Settings',
  facilities: 'Facility Settings',
};
let activeModuleRequest = 0;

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
  if (currentPage) currentPage.textContent = moduleId === 'settings'
    ? settingsSections[routeSection] || settingsSections.information
    : moduleLabels[moduleId];
  document.querySelectorAll('[data-settings-nav]').forEach((link) => {
    const active = moduleId === 'settings' && link.dataset.settingsNav === routeSection;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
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
    const enabled = moduleId === 'settings' || getModuleEnabled(moduleId);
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

  if (moduleId === 'settings' && !Object.hasOwn(settingsSections, settingsSection)) {
    settingsSection = 'information';
    history.replaceState(null, '', '#settings/information');
  }
  if (moduleId !== 'dashboard' && moduleId !== 'settings' && !getModuleEnabled(moduleId)) {
    moduleId = 'settings';
    settingsSection = 'modules';
    history.replaceState(null, '', '#settings/modules');
    showToast(`${moduleLabels[requestedModuleId] || 'This module'} is disabled for this community.`, 'warning');
  }

  const requestId = ++activeModuleRequest;
  const content = document.getElementById('module-content');
  content.classList.remove('module-content-enter');
  content.innerHTML = '<div class="module-loading-skeleton" role="status" aria-label="Loading module"><span class="visually-hidden">Loading module…</span><div class="skeleton-block skeleton-heading"></div><div class="skeleton-grid"><div class="skeleton-block"></div><div class="skeleton-block"></div><div class="skeleton-block"></div><div class="skeleton-block"></div></div><div class="skeleton-block skeleton-panel"></div></div>';
  setActiveModule(moduleId, settingsSection);
  setSidebarOpen(false);

  try {
    const stylesheetId = `module-stylesheet-${moduleId}`;
    let stylesheetLoaded = Promise.resolve();
    let stylesheet = document.getElementById(stylesheetId);
    if (!stylesheet) {
      stylesheet = document.createElement('link');
      stylesheet.id = stylesheetId;
      stylesheet.rel = 'stylesheet';
      stylesheetLoaded = new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = () => reject(new Error(`Could not load modules/${moduleId}/${moduleId}.css.`));
      });
      stylesheet.href = `modules/${moduleId}/${moduleId}.css`;
      document.head.append(stylesheet);
    }

    const [markup, module] = await Promise.all([
      loadFragment(`modules/${moduleId}/${moduleId}.html`),
      import(`../modules/${moduleId}/${moduleId}.js`),
      stylesheetLoaded,
    ]);
    if (requestId !== activeModuleRequest) return;
    content.innerHTML = markup;
    await module.initModule();
    if (requestId === activeModuleRequest) {
      updateCommunityChrome();
      content.classList.add('module-content-enter');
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
      updateCommunityChrome();
      showToast(`${getCommunitySettings().information.name} selected. Preview settings are session-only.`);
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id !== 'announcement-form') return;
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const title = new FormData(form).get('title');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('announcement-modal')).hide();
    showToast(`Preview created: ${title}`);
    form.reset();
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
    updateCommunityChrome();
    window.addEventListener('hashchange', loadCurrentRoute);
    loadCurrentRoute();
  } catch (error) {
    document.getElementById('module-content').innerHTML = '<div class="alert alert-danger" role="alert"><strong>Application could not load.</strong><br>Open this page through a local development server such as XAMPP or Live Server.</div>';
    console.error('KomunidadKo application initialization failed:', error);
  }
}

initializeApplication();

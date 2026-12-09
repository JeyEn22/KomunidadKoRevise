const STORAGE_KEY = 'komunidadko.community-settings.v1';
export const defaultTheme = Object.freeze({
  primaryColor: '#2563EB',
  secondaryColor: '#16A085',
  sidebarColor: '#12366A',
});
const MODULE_TO_SETTING = {
  residents: 'residentsProperties',
  properties: 'residentsProperties',
  financial: 'financialManagement',
  announcements: 'announcementsPolls',
  'election-info': 'announcementsPolls',
  concerns: 'concerns',
  waste: 'concerns',
  reservations: 'facilityReservations',
  visitors: 'visitorsSecurity',
  vehicles: 'serviceVehicles',
  reports: 'reportsAnalytics',
};
const communityMetadata = new Map();

const sampleUsers = [
  { id: 'user-maria-lopez', name: 'Maria Lopez', email: 'maria.lopez@astergrove.example', role: 'Community Admin', status: 'Active', lastActive: 'Today, 9:42 AM', accessEnds: '', disabledReason: '' },
  { id: 'user-elena-reyes', name: 'Elena Reyes', email: 'elena.reyes@astergrove.example', role: 'Secretary', status: 'Active', lastActive: 'Today, 8:16 AM', accessEnds: '', disabledReason: '' },
  { id: 'user-paolo-garcia', name: 'Paolo Garcia', email: 'paolo.garcia@astergrove.example', role: 'Treasurer', status: 'Active', lastActive: 'Yesterday, 4:30 PM', accessEnds: '', disabledReason: '' },
  { id: 'user-nina-cruz', name: 'Nina Cruz', email: 'nina.cruz@astergrove.example', role: 'Auditor', status: 'Active', lastActive: 'Dec 7, 2026', accessEnds: '', disabledReason: '' },
  { id: 'user-r-santos', name: 'R. Santos', email: 'r.santos@astergrove.example', role: 'Security', status: 'Active', lastActive: 'Today, 7:55 AM', accessEnds: '', disabledReason: '' },
  { id: 'user-r-mendoza', name: 'R. Mendoza', email: 'r.mendoza@astergrove.example', role: 'Maintenance staff', status: 'Active', lastActive: 'Dec 6, 2026', accessEnds: '', disabledReason: '' },
  { id: 'user-t-villanueva', name: 'T. Villanueva', email: 't.villanueva@astergrove.example', role: 'Officer', status: 'Invited', lastActive: '—', accessEnds: '', disabledReason: '' },
];

export const defaultDashboardWidgets = {
  collectionsSummary: { Admin: true, Officer: true, Treasurer: true, Security: false, Resident: false },
  pendingApprovals: { Admin: true, Officer: true, Treasurer: true, Security: false, Resident: false },
  openConcerns: { Admin: true, Officer: true, Treasurer: false, Security: true, Resident: true },
  visitorsToday: { Admin: true, Officer: false, Treasurer: false, Security: true, Resident: false },
  upcomingReservations: { Admin: true, Officer: true, Treasurer: false, Security: false, Resident: true },
  latestAnnouncements: { Admin: true, Officer: true, Treasurer: true, Security: true, Resident: true },
};

const permissionDefaults = {
  'Community Admin': ['Manage', 'View', 'Manage', 'Manage', 'View', 'Generate'],
  Treasurer: ['View', 'Record', 'None', 'None', 'None', 'Generate'],
  Auditor: ['None', 'Review', 'None', 'None', 'None', 'Review'],
  Secretary: ['View', 'View', 'View', 'View', 'None', 'Review'],
  Security: ['None', 'None', 'Log', 'View', 'Record', 'None'],
  'Maintenance staff': ['None', 'None', 'Assigned only', 'None', 'None', 'None'],
  Resident: ['Own only', 'Own only', 'Submit', 'Request', 'Pre-register', 'None'],
};

function createDefaultSettings(communityId, community = {}) {
  const isAsterGrove = communityId === 'aster-grove';
  const name = isAsterGrove ? 'Aster Grove Residences' : community.name || 'Community workspace';
  return {
    profile: {
      communityName: name,
      address: isAsterGrove ? 'Nuvali, Santa Rosa, Laguna' : community.address || '',
      contactNumber: isAsterGrove ? '(049) 555-0182' : '',
      contactEmail: isAsterGrove ? 'admin@astergrove.example' : '',
      housingType: 'Economic',
      totalProperties: isAsterGrove ? 700 : 0,
      logoDataUrl: '',
      blocks: isAsterGrove ? [
        { id: 'blocks-01-04', label: 'Blocks 01 to 04', properties: 230 },
        { id: 'blocks-05-08', label: 'Blocks 05 to 08', properties: 240 },
        { id: 'blocks-09-12', label: 'Blocks 09 to 12', properties: 230 },
      ] : [],
    },
    modules: {
      residentsProperties: true,
      financialManagement: true,
      announcementsPolls: true,
      concerns: true,
      facilityReservations: true,
      visitorsSecurity: true,
      serviceVehicles: false,
      reportsAnalytics: true,
    },
    dashboardWidgets: clone(defaultDashboardWidgets),
    dashboardPreviewRole: 'Admin',
    users: clone(isAsterGrove ? sampleUsers : []),
    permissions: clone(permissionDefaults),
    dues: { monthlyAmount: isAsterGrove ? 2400 : 0, dueDate: 'Every 15th', gracePeriodDays: 5, billingPeriod: 'Monthly' },
    approvalResponsibilities: {
      'Expense approval': 'Officer',
      'Payment confirmation': 'Treasurer',
      'Balance adjustment': 'Officer',
      'Delinquency decision': 'Officer',
    },
    facilityRates: isAsterGrove ? [
      { id: 'clubhouse', facility: 'Clubhouse', rateAmount: 1500, rateUnit: 'per 4 hours' },
      { id: 'swimming-pool', facility: 'Swimming pool', rateAmount: 500, rateUnit: 'per 2 hours' },
      { id: 'basketball-court', facility: 'Basketball court', rateAmount: 200, rateUnit: 'per hour' },
      { id: 'function-hall', facility: 'Function hall', rateAmount: 3000, rateUnit: 'per 4 hours' },
      { id: 'pavilion', facility: 'Pavilion', rateAmount: 800, rateUnit: 'per 3 hours' },
    ] : [],
    contactChecks: { withoutValidMobile: isAsterGrove ? 21 : 0, withoutValidEmail: isAsterGrove ? 14 : 0 },
    notifications: {
      smsAnnouncements: true,
      emailAnnouncements: true,
      senderName: name,
    },
    privacy: {
      notice: 'KomunidadKo collects personal information only when needed for a documented homeowners association purpose, such as community administration, billing, safety coordination, or resident requests. Access is limited by role. Information is handled according to HOA policy and applicable law.',
      visitorLogRetention: '2 years',
      incidentReportRetention: '5 years',
      paymentRecordRetention: '7 years',
    },
    accessLog: isAsterGrove ? [
      { id: 'log-1', date: 'Dec 8, 2026 · 9:42 AM', user: 'Maria Lopez', action: 'Updated community contact details', module: 'Community profile' },
      { id: 'log-2', date: 'Dec 7, 2026 · 3:18 PM', user: 'Maria Lopez', action: 'Changed module setting: Service Vehicles off', module: 'Modules' },
      { id: 'log-3', date: 'Dec 6, 2026 · 11:04 AM', user: 'Elena Reyes', action: 'Reviewed user role assignments', module: 'Users and roles' },
      { id: 'log-4', date: 'Dec 5, 2026 · 2:35 PM', user: 'Maria Lopez', action: 'Updated monthly association dues', module: 'Dues and finance' },
      { id: 'log-5', date: 'Dec 3, 2026 · 10:12 AM', user: 'Maria Lopez', action: 'Updated notification preferences', module: 'Notifications' },
      { id: 'log-6', date: 'Dec 1, 2026 · 4:26 PM', user: 'Elena Reyes', action: 'Updated community privacy notice', module: 'Privacy and data' },
    ] : [],
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStore() {
  let serialized;
  try {
    serialized = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new Error('Community settings could not be read from this browser.', { cause: error });
  }
  if (!serialized) return { communities: {} };

  try {
    const parsed = JSON.parse(serialized);
    if (!parsed || typeof parsed !== 'object' || !parsed.communities || typeof parsed.communities !== 'object') {
      throw new Error('Invalid settings data structure.');
    }
    return parsed;
  } catch (error) {
    throw new Error('Saved community settings are unreadable. Clear this browser’s KomunidadKo settings to continue.', { cause: error });
  }
}

function mergeSettings(defaults, saved) {
  if (!saved || typeof saved !== 'object') return defaults;
  return {
    ...defaults,
    ...saved,
    profile: { ...defaults.profile, ...saved.profile },
    modules: { ...defaults.modules, ...saved.modules },
    dashboardWidgets: Object.fromEntries(Object.keys(defaults.dashboardWidgets).map((widget) => [
      widget,
      { ...defaults.dashboardWidgets[widget], ...saved.dashboardWidgets?.[widget] },
    ])),
    dues: { ...defaults.dues, ...saved.dues },
    approvalResponsibilities: { ...defaults.approvalResponsibilities, ...saved.approvalResponsibilities },
    notifications: { ...defaults.notifications, ...saved.notifications },
    contactChecks: { ...defaults.contactChecks, ...saved.contactChecks },
    privacy: { ...defaults.privacy, ...saved.privacy },
  };
}

export function getCommunitySettings(communityId, community = {}) {
  if (!communityId) throw new Error('A community ID is required to read settings.');
  const store = readStore();
  return mergeSettings(createDefaultSettings(communityId, communityMetadata.get(communityId) || community), store.communities[communityId]);
}

export function registerCommunitySettings({ id, name, address = '' }) {
  if (!id || !name) throw new Error('A community ID and name are required.');
  communityMetadata.set(id, { id, name, address });
  getCommunitySettings(id);
}

export function saveCommunitySettings(communityId, settings) {
  if (!communityId || !settings || typeof settings !== 'object') {
    throw new Error('A community ID and settings object are required.');
  }
  const store = readStore();
  store.communities[communityId] = clone(settings);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    throw new Error('Community settings could not be saved in this browser. Check available local storage.', { cause: error });
  }
  window.dispatchEvent(new CustomEvent('kksettingschange', { detail: { communityId } }));
  return getCommunitySettings(communityId);
}

export function updateCommunitySettings(communityId, update, community = {}) {
  if (typeof update !== 'function') throw new Error('A settings update function is required.');
  const settings = getCommunitySettings(communityId, community);
  update(settings);
  return saveCommunitySettings(communityId, settings);
}

export function isModuleEnabled(moduleId, communityId, routeSection = '') {
  if (moduleId === 'dashboard' || moduleId === 'settings') return true;
  const settings = getCommunitySettings(communityId);
  if (moduleId === 'security') {
    return routeSection === 'incidents'
      ? settings.modules.concerns
      : settings.modules.visitorsSecurity;
  }
  if (moduleId === 'reports') {
    return settings.modules.reportsAnalytics
      && (routeSection !== 'financial' || settings.modules.financialManagement);
  }
  const settingKey = MODULE_TO_SETTING[moduleId];
  return settingKey ? Boolean(settings.modules[settingKey]) : false;
}

export function setModuleEnabled(moduleId, enabled, communityId) {
  const settingKey = MODULE_TO_SETTING[moduleId];
  if (!settingKey || settingKey === 'residentsProperties') {
    throw new Error(`Module "${moduleId}" cannot be configured here.`);
  }
  return updateCommunitySettings(communityId, (settings) => {
    settings.modules[settingKey] = Boolean(enabled);
  });
}

export function isDashboardWidgetEnabled(widgetId, role, settings) {
  const roleKey = role === 'Community Admin' ? 'Admin'
    : role === 'Secretary' ? 'Officer'
      : role;
  const enabledForRole = Boolean(settings.dashboardWidgets[widgetId]?.[roleKey]);
  const requiredModule = {
    collectionsSummary: 'financialManagement',
    pendingApprovals: 'concerns',
    openConcerns: 'concerns',
    visitorsToday: 'visitorsSecurity',
    upcomingReservations: 'facilityReservations',
    latestAnnouncements: 'announcementsPolls',
  }[widgetId];
  return enabledForRole && Boolean(settings.modules[requiredModule]);
}

export function makeAccessLogEntry(action, module, user = 'Maria Lopez') {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(now);
  return { id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, date, user, action, module };
}

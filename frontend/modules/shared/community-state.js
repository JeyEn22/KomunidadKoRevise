import { moduleCatalog } from './module-catalog.js';

export const defaultTheme = Object.freeze({
  primaryColor: '#2563EB',
  secondaryColor: '#16A085',
  sidebarColor: '#12366A',
});

const communities = new Map();
const settingsByCommunity = new Map();
const enabledModulesByCommunity = new Map();
let selectedCommunityId = 'aster-grove';

function getSettingsRecord(communityId = selectedCommunityId) {
  const record = settingsByCommunity.get(communityId);
  if (!record) throw new Error(`Community settings are not initialized for "${communityId}".`);
  return record;
}

export function registerCommunity({ id, name, address = '' }) {
  if (!id || !name) throw new Error('A community ID and name are required.');
  communities.set(id, { id, name, address });
  if (!settingsByCommunity.has(id)) {
    settingsByCommunity.set(id, {
      information: { name, address, cityProvince: '' },
      branding: null,
      users: [],
      financial: {},
      facilities: [],
    });
  }
}

export function getCommunityIds() {
  return [...communities.keys()];
}

export function selectCommunity(communityId) {
  if (!communities.has(communityId)) throw new Error(`Unknown community "${communityId}".`);
  selectedCommunityId = communityId;
}

export function getSelectedCommunityId() {
  return selectedCommunityId;
}

export function getCommunitySettings(communityId = selectedCommunityId) {
  return getSettingsRecord(communityId);
}

export function getCommunityInformation(communityId = selectedCommunityId) {
  return getSettingsRecord(communityId).information;
}

export function getBranding(communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  return {
    communityName: settings.information.name,
    logoDataUrl: settings.branding?.logoDataUrl || '',
    browserTitle: settings.branding?.browserTitle || 'Community Dashboard | KomunidadKo',
    welcomeMessage: settings.branding?.welcomeMessage || '',
    primaryColor: settings.branding?.primaryColor || defaultTheme.primaryColor,
    secondaryColor: settings.branding?.secondaryColor || defaultTheme.secondaryColor,
    sidebarColor: settings.branding?.sidebarColor || defaultTheme.sidebarColor,
  };
}

export function saveCommunityInformation(information, communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  settings.information = { ...information };
  if (settings.branding) settings.branding.communityName = information.name;
}

export function saveBranding(branding, communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  settings.information.name = branding.communityName;
  settings.branding = { ...branding };
}

export function saveFinancialSettings(financial, communityId = selectedCommunityId) {
  getSettingsRecord(communityId).financial = { ...financial };
}

export function addCommunityUser(user, communityId = selectedCommunityId) {
  getSettingsRecord(communityId).users.push({ ...user, id: crypto.randomUUID() });
}

export function removeCommunityUser(userId, communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  settings.users = settings.users.filter((user) => user.id !== userId);
}

export function addCommunityFacility(facility, communityId = selectedCommunityId) {
  getSettingsRecord(communityId).facilities.push({ ...facility, id: crypto.randomUUID() });
}

export function removeCommunityFacility(facilityId, communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  settings.facilities = settings.facilities.filter((facility) => facility.id !== facilityId);
}

export function resetBranding(communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  settings.branding = null;
}

export function getModuleEnabled(moduleId, communityId = selectedCommunityId) {
  if (!moduleCatalog.some((module) => module.id === moduleId)) return false;
  const enabledModules = enabledModulesByCommunity.get(communityId);
  return enabledModules?.has(moduleId) ?? true;
}

export function setModuleEnabled(moduleId, enabled, communityId = selectedCommunityId) {
  const module = moduleCatalog.find((item) => item.id === moduleId);
  if (!module || module.core) throw new Error(`Module "${moduleId}" cannot be configured here.`);

  let enabledModules = enabledModulesByCommunity.get(communityId);
  if (!enabledModules) {
    enabledModules = new Set(moduleCatalog.map((item) => item.id));
    enabledModulesByCommunity.set(communityId, enabledModules);
  }
  if (enabled) enabledModules.add(moduleId);
  else enabledModules.delete(moduleId);
}

export function notifyCommunityStateChanged() {
  window.dispatchEvent(new CustomEvent('kkcommunitychange'));
}

export function notifyModulesChanged() {
  window.dispatchEvent(new CustomEvent('kkmodulechange'));
}

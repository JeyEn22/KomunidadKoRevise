import { moduleCatalog } from './module-catalog.js';
import {
  defaultTheme,
  getCommunitySettings as readCommunitySettings,
  isModuleEnabled,
  registerCommunitySettings,
  saveCommunitySettings as persistCommunitySettings,
  setModuleEnabled as updateModuleSetting,
  updateCommunitySettings,
} from './settings.js';

const communities = new Map();
let selectedCommunityId = 'aster-grove';

function getSettingsRecord(communityId = selectedCommunityId) {
  const community = communities.get(communityId);
  if (!community) throw new Error(`Community settings are not initialized for "${communityId}".`);
  return readCommunitySettings(communityId, community);
}

function saveSettingsRecord(communityId, settings) {
  return persistCommunitySettings(communityId, settings);
}

export { defaultTheme };

export function registerCommunity({ id, name, address = '' }) {
  if (!id || !name) throw new Error('A community ID and name are required.');
  communities.set(id, { id, name, address });
  registerCommunitySettings({ id, name, address });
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
  const settings = getSettingsRecord(communityId);
  return {
    ...settings,
    information: {
      name: settings.profile.communityName,
      address: settings.profile.address,
      cityProvince: settings.profile.cityProvince || '',
    },
    branding: settings.branding || null,
    financial: {
      ...settings.financial,
      currency: 'PHP',
      monthlyDues: settings.dues.monthlyAmount,
      dueDay: Number(settings.dues.dueDate.match(/\d+/)?.[0] || 15),
      gracePeriodDays: settings.dues.gracePeriodDays,
      lateFee: 0,
    },
    facilities: settings.facilities || [],
  };
}

export function getCommunityInformation(communityId = selectedCommunityId) {
  return getCommunitySettings(communityId).information;
}

export function getBranding(communityId = selectedCommunityId) {
  const settings = getSettingsRecord(communityId);
  const branding = settings.branding || {};
  return {
    communityName: settings.profile.communityName,
    logoDataUrl: settings.profile.logoDataUrl || branding.logoDataUrl || '',
    browserTitle: branding.browserTitle || 'Community Dashboard | KomunidadKo',
    welcomeMessage: branding.welcomeMessage || '',
    primaryColor: branding.primaryColor || defaultTheme.primaryColor,
    secondaryColor: branding.secondaryColor || defaultTheme.secondaryColor,
    sidebarColor: branding.sidebarColor || defaultTheme.sidebarColor,
  };
}

export function saveCommunityInformation(information, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.profile.communityName = information.name;
    settings.profile.address = information.address;
    settings.profile.cityProvince = information.cityProvince || '';
  }, communities.get(communityId));
}

export function saveBranding(branding, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.profile.communityName = branding.communityName;
    settings.profile.logoDataUrl = branding.logoDataUrl || '';
    settings.branding = { ...branding };
  }, communities.get(communityId));
}

export function saveFinancialSettings(financial, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.financial = { ...financial };
    settings.dues.monthlyAmount = Number(financial.monthlyDues || settings.dues.monthlyAmount);
    settings.dues.gracePeriodDays = Number(financial.gracePeriodDays || 0);
    settings.dues.dueDate = `Every ${Number(financial.dueDay || 15)}th`;
  }, communities.get(communityId));
}

export function addCommunityUser(user, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.users.push({ ...user, id: crypto.randomUUID(), status: 'Active', lastActive: '—' });
  }, communities.get(communityId));
}

export function removeCommunityUser(userId, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    const user = settings.users.find((item) => item.id === userId);
    if (user) {
      user.status = 'Disabled';
      user.disabledReason = 'Disabled from community settings.';
    }
  }, communities.get(communityId));
}

export function addCommunityFacility(facility, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.facilities.push({ ...facility, id: crypto.randomUUID() });
  }, communities.get(communityId));
}

export function removeCommunityFacility(facilityId, communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.facilities = settings.facilities.filter((facility) => facility.id !== facilityId);
  }, communities.get(communityId));
}

export function resetBranding(communityId = selectedCommunityId) {
  updateCommunitySettings(communityId, (settings) => {
    settings.branding = null;
    settings.profile.logoDataUrl = '';
  }, communities.get(communityId));
}

export function getModuleEnabled(moduleId, communityId = selectedCommunityId, routeSection = '') {
  if (!moduleCatalog.some((module) => module.id === moduleId)) return false;
  return isModuleEnabled(moduleId, communityId, routeSection);
}

export function setModuleEnabled(moduleId, enabled, communityId = selectedCommunityId) {
  const module = moduleCatalog.find((item) => item.id === moduleId);
  if (!module || module.core) throw new Error(`Module "${moduleId}" cannot be configured here.`);
  updateModuleSetting(moduleId, enabled, communityId);
}

export function notifyCommunityStateChanged() {
  window.dispatchEvent(new CustomEvent('kkcommunitychange'));
}

export function notifyModulesChanged() {
  window.dispatchEvent(new CustomEvent('kkmodulechange'));
}

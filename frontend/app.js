const communities = [
  {
    slug: 'aster-grove-residences',
    name: 'Aster Grove Residences',
    location: 'Nuvali, Santa Rosa, Laguna',
    type: 'GATED COMMUNITY',
    initials: 'AG',
    image: 'assets/images/aster-grove.jpg',
    description: 'A greener kind of neighborhood, thoughtfully connected to everyday life.',
    about: 'Aster Grove is a sample master-planned neighborhood where tree-lined streets, shared spaces, and a close-knit community make it easy to feel at home.',
    address: 'Nuvali Boulevard, Santa Rosa, Laguna',
    amenities: ['Clubhouse & events hall', 'Swimming pool', 'Tree-lined parks', 'Guarded entrance', 'Community garden', 'Basketball court'],
    contact: 'Aster Grove Community Association',
    email: 'community@astergrove.example',
    phone: '+63 2 8000 0101',
    accent: 'green',
  },
  {
    slug: 'cedar-ridge-village',
    name: 'Cedar Ridge Village',
    location: 'Antipolo City, Rizal',
    type: 'RESIDENTIAL VILLAGE',
    initials: 'CR',
    image: 'assets/images/cedar-ridge.jpg',
    description: 'Room to grow, space to breathe, and a neighborhood that feels like yours.',
    about: 'Cedar Ridge Village is a fictional community preview inspired by the quiet, green neighborhoods of Rizal.',
    address: 'Sample Ridge Road, Antipolo City, Rizal',
    amenities: ['Village clubhouse', 'Pocket gardens', 'Playground', 'Guarded entrance', 'Multi-purpose court', 'Walking paths'],
    contact: 'Cedar Ridge Homeowners Association',
    email: 'hello@cedarridge.example',
    phone: '+63 2 8000 0102',
    accent: 'rust',
  },
  {
    slug: 'amihan-gardens',
    name: 'Amihan Gardens',
    location: 'Lipa City, Batangas',
    type: 'GARDEN COMMUNITY',
    initials: 'AG',
    image: 'assets/images/amihan-gardens.jpg',
    description: 'A welcoming garden community shaped by the warmth of its neighbors.',
    about: 'Amihan Gardens is a fictional community preview with shared spaces, local traditions, and a neighbor-first spirit.',
    address: 'Sample Gardens Avenue, Lipa City, Batangas',
    amenities: ['Community pavilion', 'Garden trails', 'Playground', 'Guarded entrance', 'Basketball court', 'Open lawn'],
    contact: 'Amihan Gardens HOA',
    email: 'kumusta@amihangardens.example',
    phone: '+63 2 8000 0103',
    accent: 'blue',
  },
];

const demoTabs = {
  overview: {
    title: 'Good morning, Alex',
    subtitle: 'Here’s what’s happening in your community.',
    cta: '＋ New request',
    stats: [
      { label: 'COMMUNITY DUES', value: '₱ 2,400', note: 'Due November 30', icon: '₱' },
      { label: 'OPEN REQUESTS', value: '02', note: 'One needs your update', icon: '◷' },
      { label: 'GATE PASSES', value: '01', note: 'Valid visitor pass', icon: '⌑' },
    ],
    panelTitle: 'Recent invoices',
    updatesTitle: 'Community updates',
    rows: [
      { title: 'Monthly community dues', note: 'November 2026 · Invoice AG-2026-114', amount: '₱ 2,400', tag: 'Due soon' },
      { title: 'Water service charge', note: 'October 2026 · Invoice AG-2026-098', amount: '₱ 680', tag: 'Paid' },
    ],
    updates: [
      { icon: '◉', title: 'Water service advisory', note: 'Service interruption tomorrow, 9:00 AM–12:00 PM.' },
      { icon: '✳', title: 'Neighborhood clean-up', note: 'Saturday, December 5 · Meet at the clubhouse.' },
    ],
  },
  dues: {
    title: 'My dues',
    subtitle: 'A clear view of your community charges and payment history.',
    cta: 'View statement',
    stats: [
      { label: 'TOTAL DUE', value: '₱ 2,400', note: 'November 2026', icon: '₱' },
      { label: 'NEXT DUE DATE', value: 'Nov 30', note: 'Monthly community dues', icon: '◷' },
      { label: 'LAST PAYMENT', value: '₱ 2,400', note: 'October 18, 2026', icon: '✓' },
    ],
    panelTitle: 'Recent invoices',
    updatesTitle: 'Payment information',
    rows: [
      { title: 'Monthly community dues', note: 'November 2026 · Invoice AG-2026-114', amount: '₱ 2,400', tag: 'Due soon' },
      { title: 'Water service charge', note: 'October 2026 · Invoice AG-2026-098', amount: '₱ 680', tag: 'Paid' },
      { title: 'Monthly community dues', note: 'October 2026 · Invoice AG-2026-082', amount: '₱ 2,400', tag: 'Paid' },
    ],
    updates: [
      { icon: '₱', title: 'Your account, at a glance', note: 'View charges, due dates, and previous payments in one place.' },
      { icon: '↗', title: 'Need help with a bill?', note: 'Contact your HOA office for questions about a charge.' },
    ],
  },
  updates: {
    title: 'Community updates',
    subtitle: 'The latest notes and announcements from your HOA.',
    cta: 'Notification settings',
    stats: [
      { label: 'NEW THIS WEEK', value: '03', note: 'Community announcements', icon: '✳' },
      { label: 'UPCOMING EVENTS', value: '02', note: 'Open to residents', icon: '◷' },
      { label: 'NEXT COLLECTION', value: 'Fri', note: 'Regular waste collection', icon: '⌂' },
    ],
    panelTitle: 'Latest announcements',
    updatesTitle: 'Coming up',
    rows: [
      { title: 'Water service advisory', note: 'November 26, 2026 · Community Services', amount: 'Read', tag: 'New' },
      { title: 'Neighborhood clean-up day', note: 'November 25, 2026 · HOA Office', amount: 'Read', tag: 'Event' },
      { title: 'Holiday gate schedule', note: 'November 22, 2026 · Security Team', amount: 'Read', tag: 'Update' },
    ],
    updates: [
      { icon: '✳', title: 'Neighborhood clean-up', note: 'Saturday, December 5 · 8:00 AM at the clubhouse.' },
      { icon: '⌂', title: 'Board meeting', note: 'Tuesday, December 1 · HOA Function Room.' },
    ],
  },
  requests: {
    title: 'My requests',
    subtitle: 'Follow up on a concern or check the status of a service request.',
    cta: '＋ Start a request',
    stats: [
      { label: 'IN REVIEW', value: '01', note: 'Being reviewed by the HOA', icon: '◷' },
      { label: 'IN PROGRESS', value: '01', note: 'Assigned to community services', icon: '↗' },
      { label: 'RESOLVED', value: '04', note: 'Your past requests', icon: '✓' },
    ],
    panelTitle: 'Recent requests',
    updatesTitle: 'How requests work',
    rows: [
      { title: 'Streetlight near Block 4', note: 'Submitted November 23 · Request AG-042', amount: 'In review', tag: 'Open' },
      { title: 'Water line inspection', note: 'Submitted November 17 · Request AG-036', amount: 'Assigned', tag: 'In progress' },
    ],
    updates: [
      { icon: '◷', title: 'Your HOA has it', note: 'The community team reviews each request and shares progress here.' },
      { icon: '✉', title: 'Need to add details?', note: 'Your HOA can contact you if more information is needed.' },
    ],
  },
  gate: {
    title: 'Gate passes',
    subtitle: 'A smoother welcome for the people visiting your home.',
    cta: '＋ Create visitor pass',
    stats: [
      { label: 'ACTIVE PASSES', value: '01', note: 'Valid until 6:00 PM', icon: '⌑' },
      { label: 'VISITORS THIS MONTH', value: '06', note: 'For your household', icon: '♧' },
      { label: 'REGISTERED VEHICLES', value: '02', note: 'Current resident stickers', icon: '↗' },
    ],
    panelTitle: 'Recent passes',
    updatesTitle: 'At the gate',
    rows: [
      { title: 'M. Reyes · Visitor', note: 'Today · Valid until 6:00 PM', amount: 'Active', tag: 'Ready' },
      { title: 'J. Santos · Delivery', note: 'November 22 · Checked out 2:14 PM', amount: 'Complete', tag: 'Closed' },
    ],
    updates: [
      { icon: '✓', title: 'Pass verified', note: 'Your visitor can show the pass at the gate for a faster check-in.' },
      { icon: '⌑', title: 'Share securely', note: 'Only share a pass with the visitor it was created for.' },
    ],
  },
};

const svgEscape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function renderCommunityCard(community) {
  const logoClass = community.accent === 'rust' ? 'logo-rust' : community.accent === 'blue' ? 'logo-blue' : '';
  return `<article class="community-card">
    <div class="community-cover">
      <img src="${svgEscape(community.image)}" alt="Illustrative community photo for ${svgEscape(community.name)}" loading="lazy" decoding="async">
      <span class="demo-ribbon">Sample showcase</span>
      <span class="community-logo ${logoClass}">${svgEscape(community.initials)}</span>
    </div>
    <div class="community-content">
      <div class="community-location">${svgEscape(community.location)}</div>
      <h3>${svgEscape(community.name)}</h3>
      <p class="community-description">${svgEscape(community.description)}</p>
      <div class="community-card-footer">
        <span class="community-type">${svgEscape(community.type)}</span>
        <a class="view-community-link" href="#community/${encodeURIComponent(community.slug)}">View community <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`;
}

function getCommunity(slug) {
  return communities.find((community) => community.slug === slug);
}

function communityHeroArt(community) {
  return `<img class="community-hero-art" src="${svgEscape(community.image)}" alt="Illustrative photo for ${svgEscape(community.name)}" fetchpriority="high">`;
}

function renderCommunityDetail(community) {
  const hero = communityHeroArt(community);
  const amenities = community.amenities.map((amenity, index) => {
    const icons = ['⌂', '◉', '✳', '✓', '♧', '▧'];
    return `<div class="amenity"><span aria-hidden="true">${icons[index % icons.length]}</span>${svgEscape(amenity)}</div>`;
  }).join('');

  return `<article class="community-page">
    <section class="community-hero">
      ${hero}
      <div class="community-hero-content">
        <a class="back-link" href="#communities">← All communities</a>
        <div class="community-kicker"><i></i> SAMPLE COMMUNITY PREVIEW</div>
        <h1>${svgEscape(community.name)}</h1>
        <div class="community-address">⌖ &nbsp;${svgEscape(community.address)}</div>
      </div>
    </section>
    <div class="community-main">
      <div class="community-profile-top">
        <div>
          <div class="eyebrow">A place to call home</div>
          <h2 class="profile-title">Welcome to ${svgEscape(community.name)}</h2>
          <p class="profile-description">${svgEscape(community.about)} This is a sample profile preview; official details are provided and maintained by the community’s HOA.</p>
        </div>
        <aside class="profile-cta">
          <b>Already part of this community?</b>
          <p>Homeowners, tenants, and security staff access their portal with an invitation from their HOA.</p>
          <button class="button button-dark" type="button" data-open-login>Member sign in <span>→</span></button>
        </aside>
      </div>
      <div class="community-info-grid">
        <section>
          <div class="eyebrow">Life around here</div>
          <h3>Community amenities</h3>
          <div class="amenity-list">${amenities}</div>
        </section>
        <section>
          <div class="eyebrow">Community contact</div>
          <h3>Here to help</h3>
          <div class="community-contact">
            <p><span>Managed by</span><b>${svgEscape(community.contact)}</b></p>
            <p><span>Email</span><b>${svgEscape(community.email)}</b></p>
            <p><span>Office</span><b>${svgEscape(community.phone)}</b></p>
          </div>
        </section>
      </div>
      <div class="community-profile-banner">
        <div><h3>Take a look inside the community portal</h3><p>Explore a sample homeowner experience with fictional information.</p></div>
        <a class="button button-cream" href="#demo-portal/${encodeURIComponent(community.slug)}">View the system demo <span>↗</span></a>
      </div>
      <p class="community-profile-note">This is a design preview. Sample names, contact details, and services are fictional and not connected to a real HOA.</p>
    </div>
  </article>`;
}

function renderPortalTab(tabName, community) {
  const tab = demoTabs[tabName] || demoTabs.overview;
  const stats = tab.stats.map((stat) => `<article class="portal-stat">
    <div class="portal-stat-label">${svgEscape(stat.label)}<span class="stat-icon">${svgEscape(stat.icon)}</span></div>
    <strong>${svgEscape(stat.value)}</strong><small>${svgEscape(stat.note)}</small>
  </article>`).join('');
  const rows = tab.rows.map((row) => `<div class="invoice-row">
    <div><b>${svgEscape(row.title)}</b><small>${svgEscape(row.note)}</small></div>
    <span class="invoice-amount">${svgEscape(row.amount)}</span><span class="invoice-status">${svgEscape(row.tag)}</span>
  </div>`).join('');
  const updates = tab.updates.map((update) => `<div class="update-card">
    <span class="update-icon">${svgEscape(update.icon)}</span><span><b>${svgEscape(update.title)}</b><small>${svgEscape(update.note)}</small></span>
  </div>`).join('');

  return `<div class="portal-heading">
      <div><h1>${svgEscape(tab.title)}</h1><p>${svgEscape(tab.subtitle)}</p></div>
      <button class="button button-dark" type="button" data-demo-action>${svgEscape(tab.cta)}</button>
    </div>
    <div class="portal-stats">${stats}</div>
    <div class="portal-panels">
      <section class="portal-panel">
        <div class="portal-panel-header"><h2>${svgEscape(tab.panelTitle)}</h2><a href="#demo-portal/${encodeURIComponent(community.slug)}" data-demo-tab-link="dues">View all →</a></div>
        ${rows}
      </section>
      <section class="portal-panel">
        <div class="portal-panel-header"><h2>${svgEscape(tab.updatesTitle)}</h2><a href="#demo-portal/${encodeURIComponent(community.slug)}" data-demo-tab-link="updates">View all →</a></div>
        ${updates}
      </section>
    </div>
    <div class="portal-activity">
      <div class="activity-card"><small>COMMUNITY SERVICES</small><b>Waste collection</b><span>Friday · Regular schedule</span></div>
      <div class="activity-card"><small>UPCOMING EVENT</small><b>Neighborhood clean-up</b><span>Saturday · 8:00 AM</span></div>
      <div class="activity-card"><small>YOUR HOME</small><b>2 registered vehicles</b><span>Details last updated Oct 12</span></div>
    </div>`;
}

const homePage = document.querySelector('[data-page="home"]');
const communityPage = document.querySelector('[data-page="community"]');
const registrationPage = document.querySelector('[data-page="registration"]');
const hoaRegistrationPage = document.querySelector('[data-page="hoa-register"]');
const portalPage = document.querySelector('[data-page="portal"]');
const privacyPage = document.querySelector('[data-page="privacy"]');
const termsPage = document.querySelector('[data-page="terms"]');
const detailMount = document.querySelector('#community-detail');
const portalMount = document.querySelector('#portal-page');
const loginDialog = document.querySelector('#login-dialog');
const registrationForm = document.querySelector('#registration-form');
const hoaForm = document.querySelector('[data-hoa-form]');
const registrationError = document.querySelector('#registration-error');
const subdivisionList = document.querySelector('#subdivision-list');
const subdivisionTemplate = document.querySelector('#subdivision-template');
let registrationStep = 1;
const registrationFileUrls = new Map();
const locationRequestCache = new Map();
let nextSubdivisionId = 0;
let activeCommunity = communities[0];
let activeDemoTab = 'overview';

function currentRoute() {
  const raw = decodeURIComponent(window.location.hash.slice(1));
  const [route, value] = raw.split('/');
  const hashTarget = document.getElementById(route);
  const legalView = hashTarget?.closest('.view-legal');
  if (legalView) return { page: legalView.dataset.page };
  if (route === 'register') return { page: 'registration' };
  if (route === 'hoa-register') return { page: 'hoa-register', slug: value };
  if (route === 'demo-portal' && value) return { page: 'portal', slug: value };
  if (route === 'demo-portal') return { page: 'portal', slug: communities[0].slug };
  if (route === 'community' && value) return { page: 'community', slug: value };
  if (route === 'demo') return { page: 'portal', slug: communities[0].slug };
  if (route === 'privacy') return { page: 'privacy' };
  if (route === 'terms') return { page: 'terms' };
  return { page: 'home' };
}

function renderRoute() {
  const route = currentRoute();
  const hash = decodeURIComponent(window.location.hash.slice(1));
  const hashTarget = document.getElementById(hash);
  const community = getCommunity(route.slug) || communities[0];
  homePage.hidden = route.page !== 'home';
  communityPage.hidden = route.page !== 'community';
  registrationPage.hidden = route.page !== 'registration';
  hoaRegistrationPage.hidden = route.page !== 'hoa-register';
  portalPage.hidden = route.page !== 'portal';
  privacyPage.hidden = route.page !== 'privacy';
  termsPage.hidden = route.page !== 'terms';
  if (route.page === 'community') {
    activeCommunity = community;
    detailMount.innerHTML = renderCommunityDetail(community);
    document.title = `${community.name} — KomunidadKo community preview`;
  } else if (route.page === 'portal') {
    activeCommunity = community;
    document.querySelector('#portal-community-name').textContent = community.name;
    document.querySelector('#portal-avatar').textContent = community.initials;
    document.querySelector('#portal-breadcrumb').textContent = demoTabs[activeDemoTab]?.title || 'Overview';
    portalMount.innerHTML = renderPortalTab(activeDemoTab, community);
    document.title = `Community portal demo — ${community.name}`;
  } else if (route.page === 'registration') {
    document.title = 'Subdivision owner registration — KomunidadKo';
  } else if (route.page === 'hoa-register') {
    const selectedCommunity = route.slug ? getCommunity(route.slug) : null;
    document.querySelector('[data-hoa-context-error]').hidden = Boolean(selectedCommunity);
    hoaForm.hidden = !selectedCommunity;
    if (selectedCommunity) {
      activeCommunity = selectedCommunity;
      resetHoaApplication(selectedCommunity);
      document.title = `Register HOA — ${selectedCommunity.name} | KomunidadKo`;
    } else {
      document.title = 'Select a subdivision — KomunidadKo';
    }
  } else if (route.page === 'privacy') {
    document.title = 'Privacy Policy — KomunidadKo';
    if (!privacyPage.contains(hashTarget)) {
      privacyPage.querySelector('h1').focus({ preventScroll: true });
    }
  } else if (route.page === 'terms') {
    document.title = 'Terms and Conditions — KomunidadKo';
    if (!termsPage.contains(hashTarget)) {
      termsPage.querySelector('h1').focus({ preventScroll: true });
    }
  } else {
    document.title = 'KomunidadKo — Your community, connected';
  }
  document.querySelector('.primary-nav')?.classList.remove('is-open');
  document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  if (route.page === 'home' && homePage.contains(hashTarget)) {
    hashTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else if (route.page === 'privacy' && privacyPage.contains(hashTarget)) {
    hashTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else if (route.page === 'terms' && termsPage.contains(hashTarget)) {
    hashTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function filterCommunities(query = '') {
  const normalized = query.trim().toLocaleLowerCase();
  const filtered = communities.filter((community) => {
    const searchable = `${community.name} ${community.location} ${community.type} ${community.description}`.toLocaleLowerCase();
    return searchable.includes(normalized);
  });
  document.querySelector('#community-grid').innerHTML = filtered.map(renderCommunityCard).join('');
  document.querySelector('#empty-state').hidden = filtered.length !== 0;
  document.querySelector('#community-count').textContent = normalized
    ? `${filtered.length} sample ${filtered.length === 1 ? 'community' : 'communities'} found`
    : 'Featured communities';
}

document.querySelector('#community-search').addEventListener('submit', (event) => {
  event.preventDefault();
  filterCommunities(document.querySelector('#community-query').value);
});
document.querySelector('#community-query').addEventListener('input', (event) => filterCommunities(event.target.value));
document.querySelector('#clear-search').addEventListener('click', () => {
  document.querySelector('#community-query').value = '';
  filterCommunities();
  document.querySelector('#community-query').focus();
});

function showRegistrationError(message) {
  registrationError.textContent = message;
  registrationError.hidden = false;
}

function clearRegistrationError() {
  registrationError.textContent = '';
  registrationError.hidden = true;
}

function updateLocationStatus(card, message, options = {}) {
  const status = card.querySelector('[data-location-status]');
  status.textContent = message;
  status.classList.toggle('is-error', Boolean(options.isError));
  const retryButton = card.querySelector('[data-retry-locations]');
  retryButton.hidden = !options.retry;
  retryButton._retry = options.retry || null;
}

function resetLocationSelect(select, message) {
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = message;
  placeholder.disabled = true;
  placeholder.selected = true;
  select.replaceChildren(placeholder);
  select.disabled = true;
}

function populateLocationSelect(select, items, placeholderText) {
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = placeholderText;
  placeholder.disabled = true;
  placeholder.selected = true;
  select.replaceChildren(placeholder);
  items.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.code;
    option.textContent = item.name;
    if (item.isRegion) option.dataset.region = 'true';
    select.append(option);
  });
  select.disabled = items.length === 0;
}

async function fetchLocationItems(url) {
  if (!locationRequestCache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Location service returned ${response.status}.`);
      return response.json();
    }).then((items) => {
      if (!Array.isArray(items)) throw new Error('Location service returned invalid data.');
      return items.sort((first, second) => first.name.localeCompare(second.name));
    });
    locationRequestCache.set(url, request);
  }
  try {
    return await locationRequestCache.get(url);
  } catch (error) {
    locationRequestCache.delete(url);
    throw error;
  }
}

async function loadProvinces(card) {
  const provinceSelect = card.querySelector('[data-location-field="province"]');
  const citySelect = card.querySelector('[data-location-field="city"]');
  const barangaySelect = card.querySelector('[data-location-field="barangay"]');
  provinceSelect.disabled = true;
  provinceSelect.innerHTML = '<option value="">Loading provinces…</option>';
  resetLocationSelect(citySelect, 'Select a province first');
  resetLocationSelect(barangaySelect, 'Select a city / municipality first');
  updateLocationStatus(card, 'Loading provinces and Metro Manila…');
  try {
    const provinces = await fetchLocationItems('https://psgc.gitlab.io/api/provinces/');
    populateLocationSelect(provinceSelect, [
      ...provinces,
      { code: '130000000', name: 'Metro Manila (NCR)', isRegion: true },
    ], 'Select a province or area');
    updateLocationStatus(card, 'Select a province or Metro Manila to see its cities and municipalities.');
  } catch (error) {
    resetLocationSelect(provinceSelect, 'Could not load provinces');
    updateLocationStatus(card, 'Could not load location data. Check your connection and try again.', {
      isError: true,
      retry: () => loadProvinces(card),
    });
  }
}

async function loadCities(card, provinceCode, isRegion) {
  const requestId = Number(card.dataset.cityLoadId || 0) + 1;
  card.dataset.cityLoadId = requestId;
  const citySelect = card.querySelector('[data-location-field="city"]');
  const barangaySelect = card.querySelector('[data-location-field="barangay"]');
  resetLocationSelect(citySelect, 'Loading cities / municipalities…');
  resetLocationSelect(barangaySelect, 'Select a city / municipality first');
  updateLocationStatus(card, 'Loading cities and municipalities…');
  const collection = isRegion ? 'regions' : 'provinces';
  const url = `https://psgc.gitlab.io/api/${collection}/${encodeURIComponent(provinceCode)}/cities-municipalities/`;

  try {
    const cities = await fetchLocationItems(url);
    if (requestId !== Number(card.dataset.cityLoadId) || card.querySelector('[data-location-field="province"]').value !== provinceCode) return;
    populateLocationSelect(citySelect, cities, 'Select a city / municipality');
    updateLocationStatus(card, cities.length
      ? 'Select a city or municipality to see its barangays.'
      : 'No cities or municipalities were found for this selection.');
  } catch (error) {
    if (requestId !== Number(card.dataset.cityLoadId)) return;
    resetLocationSelect(citySelect, 'Could not load cities / municipalities');
    updateLocationStatus(card, 'Could not load cities and municipalities. Check your connection and try again.', {
      isError: true,
      retry: () => loadCities(card, provinceCode, isRegion),
    });
  }
}

async function loadBarangays(card, cityCode) {
  const requestId = Number(card.dataset.barangayLoadId || 0) + 1;
  card.dataset.barangayLoadId = requestId;
  const barangaySelect = card.querySelector('[data-location-field="barangay"]');
  resetLocationSelect(barangaySelect, 'Loading barangays…');
  updateLocationStatus(card, 'Loading barangays…');
  const url = `https://psgc.gitlab.io/api/cities-municipalities/${encodeURIComponent(cityCode)}/barangays/`;

  try {
    const barangays = await fetchLocationItems(url);
    if (requestId !== Number(card.dataset.barangayLoadId) || card.querySelector('[data-location-field="city"]').value !== cityCode) return;
    populateLocationSelect(barangaySelect, barangays, 'Select a barangay');
    updateLocationStatus(card, barangays.length
      ? 'Select a barangay, then enter the street or house number.'
      : 'No barangays were found for this selection.');
  } catch (error) {
    if (requestId !== Number(card.dataset.barangayLoadId)) return;
    resetLocationSelect(barangaySelect, 'Could not load barangays');
    updateLocationStatus(card, 'Could not load barangays. Check your connection and try again.', {
      isError: true,
      retry: () => loadBarangays(card, cityCode),
    });
  }
}

function setRegistrationStep(step) {
  registrationStep = step;
  registrationForm.querySelectorAll('[data-step-panel]').forEach((panel) => {
    panel.hidden = Number(panel.dataset.stepPanel) !== step;
  });
  registrationForm.querySelectorAll('[data-step-indicator]').forEach((indicator) => {
    const indicatorStep = Number(indicator.dataset.stepIndicator);
    indicator.classList.toggle('is-current', indicatorStep === step);
    indicator.classList.toggle('is-complete', indicatorStep < step);
    if (indicatorStep === step) indicator.setAttribute('aria-current', 'step');
    else indicator.removeAttribute('aria-current');
  });
  clearRegistrationError();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updatePasswordMatch() {
  const password = registrationForm.elements.password;
  const confirmation = registrationForm.elements.confirmPassword;
  confirmation.setCustomValidity(
    confirmation.value && confirmation.value !== password.value
      ? 'Passwords do not match.'
      : '',
  );
}

function validateRegistrationStep(step) {
  const panel = registrationForm.querySelector(`[data-step-panel="${step}"]`);
  const fields = [...panel.querySelectorAll('input, textarea, select')];
  if (step === 1) updatePasswordMatch();
  const invalidField = fields.find((field) => field.required && !field.checkValidity());
  if (invalidField) {
    showRegistrationError(invalidField.validationMessage || 'Please complete the required fields.');
    invalidField.reportValidity();
    return false;
  }
  return true;
}

function updateRegistrationReview() {
  ['fullName', 'email', 'phone'].forEach((name) => {
    const output = registrationForm.querySelector(`[data-review="${name}"]`);
    output.textContent = registrationForm.elements[name].value.trim();
  });
  const review = document.querySelector('#registration-review-subdivisions');
  review.replaceChildren(...[...subdivisionList.children].map((card, index) => {
    const subdivision = document.createElement('article');
    subdivision.className = 'registration-review-subdivision';
    const name = document.createElement('h4');
    name.textContent = `${index + 1}. ${card.querySelector('[data-subdivision-field="name"]').value.trim()}`;
    const address = document.createElement('p');
    address.textContent = getSubdivisionAddress(card);
    const role = document.createElement('p');
    const isRepresentative = card.querySelector('[data-applicant-role]:checked')?.value === 'representative';
    role.textContent = `Applicant: ${isRepresentative ? 'Authorized representative' : 'Subdivision owner'}`;
    subdivision.append(name, address, role);
    return subdivision;
  }));
  ['ownerId', 'ownershipProof'].forEach((key) => {
    const file = registrationForm.querySelector(`[data-file-key="${key}"]`).files[0];
    registrationForm.querySelector(`[data-review-file="${key}"]`).textContent = file ? file.name : 'Not uploaded';
  });
  const hasRepresentative = [...subdivisionList.children].some((card) =>
    card.querySelector('[data-applicant-role]:checked')?.value === 'representative');
  const authorizationReview = registrationForm.querySelector('[data-review-authorization]');
  authorizationReview.hidden = !hasRepresentative;
  const authorizationFile = registrationForm.querySelector('[data-file-key="authorizationProof"]').files[0];
  registrationForm.querySelector('[data-review-file="authorizationProof"]').textContent = authorizationFile
    ? authorizationFile.name
    : 'Not uploaded';
}

function getSubdivisionAddress(card) {
  return [
    card.querySelector('[data-subdivision-field="street"]').value.trim(),
    card.querySelector('[data-location-field="barangay"]').selectedOptions[0]?.textContent,
    card.querySelector('[data-location-field="city"]').selectedOptions[0]?.textContent,
    card.querySelector('[data-location-field="province"]').selectedOptions[0]?.textContent,
  ].filter(Boolean).join(', ');
}

function createSubdivisionCard() {
  const card = subdivisionTemplate.content.firstElementChild.cloneNode(true);
  const index = nextSubdivisionId++;
  card.dataset.subdivisionId = index;
  card.querySelectorAll('[data-subdivision-field]').forEach((field) => {
    field.name = `subdivisions[${index}][${field.dataset.subdivisionField}]`;
  });
  card.querySelectorAll('[data-location-field]').forEach((field) => {
    field.name = `subdivisions[${index}][${field.dataset.locationField}]`;
  });
  card.querySelectorAll('[data-applicant-role]').forEach((field) => {
    field.name = `subdivisions[${index}][applicantRole]`;
  });
  card.querySelector('.subdivision-number').textContent = `SUBDIVISION ${subdivisionList.children.length + 1}`;
  subdivisionList.append(card);
  refreshSubdivisionControls();
  loadProvinces(card);
  return card;
}

function refreshSubdivisionControls() {
  const count = subdivisionList.children.length;
  document.querySelector('#subdivision-count').textContent = `${count} subdivision${count === 1 ? '' : 's'}`;
  [...subdivisionList.children].forEach((card, index) => {
    card.querySelector('.subdivision-number').textContent = `SUBDIVISION ${index + 1}`;
    card.querySelector('[data-remove-subdivision]').hidden = count === 1;
  });
}

function updateAuthorizationDocumentVisibility() {
  const isRepresentative = [...subdivisionList.children].some((card) =>
    card.querySelector('[data-applicant-role]:checked')?.value === 'representative');
  const authorizationCard = registrationForm.querySelector('.registration-authorization-card');
  authorizationCard.hidden = !isRepresentative;
  authorizationCard.querySelector('input[type="file"]').required = isRepresentative;
}

function isAllowedRegistrationFile(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
  const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  return allowedExtensions.includes(extension)
    && (!file.type || allowedMimeTypes.includes(file.type.toLowerCase()));
}

function renderRegistrationFile(input, file) {
  const name = input.dataset.fileKey || input.name;
  const card = input.closest('[data-upload-card]');
  const preview = card.querySelector('[data-file-preview]');
  const button = card.querySelector('[data-browse-file]');
  const previousUrl = registrationFileUrls.get(name);
  if (previousUrl) URL.revokeObjectURL(previousUrl);
  preview.replaceChildren();
  preview.hidden = false;
  card.classList.add('has-file');
  button.textContent = 'Replace';

  if (file.type.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(file.name)) {
    const image = document.createElement('img');
    const url = URL.createObjectURL(file);
    registrationFileUrls.set(name, url);
    image.src = url;
    image.alt = `Preview of ${file.name}`;
    preview.append(image);
  } else {
    const fileMark = document.createElement('span');
    fileMark.className = 'preview-file-mark';
    fileMark.textContent = 'PDF';
    preview.append(fileMark);
  }
  const fileName = document.createElement('span');
  fileName.className = 'preview-file-name';
  fileName.textContent = file.name;
  preview.append(fileName);

  const removeButton = document.createElement('button');
  removeButton.className = 'upload-remove';
  removeButton.type = 'button';
  removeButton.dataset.removeFile = name;
  removeButton.dataset.subdivisionId = input.dataset.subdivisionId || '';
  removeButton.dataset.subdivisionFile = input.dataset.subdivisionFile || '';
  removeButton.textContent = 'Remove';
  removeButton.setAttribute('aria-label', `Remove ${file.name}`);
  preview.append(removeButton);
}

registrationForm.addEventListener('input', (event) => {
  if (event.target.name === 'password' || event.target.name === 'confirmPassword') {
    updatePasswordMatch();
  }
  if (!registrationError.hidden) clearRegistrationError();
});

registrationForm.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('[data-location-field="province"]')) {
    clearRegistrationError();
    const selectedOption = input.selectedOptions[0];
    if (selectedOption) loadCities(input.closest('[data-subdivision-card]'), input.value, selectedOption.dataset.region === 'true');
    return;
  }
  if (input.matches('[data-location-field="city"]')) {
    clearRegistrationError();
    if (input.value) loadBarangays(input.closest('[data-subdivision-card]'), input.value);
    return;
  }
  if (input.matches('[data-applicant-role]')) {
    updateAuthorizationDocumentVisibility();
    clearRegistrationError();
    return;
  }
  if (input.type !== 'file') return;

  const file = input.files[0];
  if (!file) return;
  if (!isAllowedRegistrationFile(file)) {
    input.value = '';
    showRegistrationError('Please upload a PDF, JPG, or PNG file.');
    input.focus();
    return;
  }
  clearRegistrationError();
  renderRegistrationFile(input, file);
});

registrationForm.addEventListener('click', (event) => {
  const addSubdivisionButton = event.target.closest('#add-subdivision');
  if (addSubdivisionButton) {
    createSubdivisionCard();
    return;
  }

  const removeSubdivisionButton = event.target.closest('[data-remove-subdivision]');
  if (removeSubdivisionButton) {
    const card = removeSubdivisionButton.closest('[data-subdivision-card]');
    card.querySelectorAll('[data-file-key]').forEach((input) => {
      const url = registrationFileUrls.get(input.dataset.fileKey);
      if (url) URL.revokeObjectURL(url);
      registrationFileUrls.delete(input.dataset.fileKey);
    });
    card.remove();
    refreshSubdivisionControls();
    updateAuthorizationDocumentVisibility();
    clearRegistrationError();
    return;
  }

  const retryButton = event.target.closest('[data-retry-locations]');
  if (retryButton) {
    if (retryButton._retry) retryButton._retry();
    return;
  }

  const browseButton = event.target.closest('[data-browse-file]');
  if (browseButton) {
    if (browseButton.dataset.fileKey) {
      registrationForm.querySelector(`input[data-file-key="${browseButton.dataset.fileKey}"]`).click();
    } else {
      registrationForm.querySelector('#owner-id-file').click();
    }
    return;
  }

  const removeButton = event.target.closest('[data-remove-file]');
  if (removeButton) {
    const name = removeButton.dataset.removeFile;
    const input = registrationForm.querySelector(`input[data-file-key="${name}"]`);
    input.value = '';
    const preview = input.closest('[data-upload-card]').querySelector('[data-file-preview]');
    const card = input.closest('[data-upload-card]');
    const url = registrationFileUrls.get(name);
    if (url) URL.revokeObjectURL(url);
    registrationFileUrls.delete(name);
    preview.replaceChildren();
    preview.hidden = true;
    card.classList.remove('has-file');
    card.querySelector('[data-browse-file]').textContent = 'Choose file';
    clearRegistrationError();
    return;
  }

  const nextButton = event.target.closest('[data-next-step]');
  if (nextButton) {
    if (validateRegistrationStep(registrationStep)) {
      if (Number(nextButton.dataset.nextStep) === 3) updateRegistrationReview();
      setRegistrationStep(Number(nextButton.dataset.nextStep));
    }
    return;
  }

  const previousButton = event.target.closest('[data-previous-step]');
  if (previousButton) {
    setRegistrationStep(Number(previousButton.dataset.previousStep));
    return;
  }

  const editButton = event.target.closest('[data-edit-step]');
  if (editButton) setRegistrationStep(Number(editButton.dataset.editStep));
});

registrationForm.querySelectorAll('.registration-owner-document [data-upload-card]').forEach((card) => {
  const key = card.dataset.uploadCard;
  card.querySelector('input[type="file"]').dataset.fileKey = key;
  card.querySelector('[data-browse-file]').dataset.fileKey = key;
});
createSubdivisionCard();

registrationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  updateRegistrationReview();
  registrationForm.querySelector('.registration-success').hidden = false;
  registrationForm.querySelectorAll('[data-step-panel]').forEach((panel) => {
    panel.hidden = true;
  });
  registrationForm.querySelector('[data-success-email]').textContent = registrationForm.elements.email.value.trim();
  document.querySelector('.registration-steps').hidden = true;
  clearRegistrationError();
  registrationForm.querySelector('.registration-success').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

const hoaFileUrls = new Map();
let hoaRegistrationStep = 1;

function resetHoaApplication(community) {
  hoaFileUrls.forEach((url) => URL.revokeObjectURL(url));
  hoaFileUrls.clear();
  hoaForm.reset();
  hoaForm.hidden = false;
  hoaForm.querySelector('[data-hoa-status]').hidden = true;
  hoaForm.querySelectorAll('[data-hoa-preview]').forEach((preview) => {
    preview.hidden = true;
    preview.replaceChildren();
  });
  hoaForm.querySelector('[data-hoa-subdivision-name]').textContent = community.name;
  hoaForm.querySelector('[data-hoa-subdivision-address]').textContent = community.address;
  document.querySelector('[data-hoa-back]').href = `#community/${encodeURIComponent(community.slug)}`;
  setHoaRegistrationStep(1);
  updateHoaDocumentRequirements();
}

function setHoaRegistrationStep(step) {
  hoaRegistrationStep = step;
  hoaForm.querySelectorAll('[data-hoa-step]').forEach((panel) => {
    panel.hidden = Number(panel.dataset.hoaStep) !== step;
  });
  hoaForm.querySelectorAll('[data-hoa-progress]').forEach((item) => {
    const itemStep = Number(item.dataset.hoaProgress);
    item.classList.toggle('active', itemStep === step);
    item.classList.toggle('complete', itemStep < step);
  });
  hoaForm.querySelector('[data-hoa-submit-error]').hidden = true;
}

function updateHoaDocumentRequirements() {
  const isRegistered = hoaForm.elements.registrationStatus.value === 'DHSUD Registered';
  const needsAuthorization = ['Authorized Representative', 'Other Officer'].includes(hoaForm.elements.position.value);
  const requirements = {
    dhsudCertificate: isRegistered,
    gis: isRegistered,
    boardResolution: needsAuthorization,
  };
  Object.entries(requirements).forEach(([key, required]) => {
    const input = hoaForm.querySelector(`[data-hoa-document="${key}"]`);
    const mark = hoaForm.querySelector(`[data-hoa-required-mark="${key}"]`);
    const hint = hoaForm.querySelector(`[data-hoa-document-hint="${key}"]`);
    input.required = required;
    mark.hidden = !required;
    if (key === 'dhsudCertificate' || key === 'gis') {
      hint.textContent = required ? 'Required for DHSUD-registered HOAs' : 'Optional for HOAs not yet registered';
    } else {
      hint.textContent = required
        ? 'Required for this applicant position'
        : 'Optional for the selected applicant position';
    }
  });
}

function setHoaReview() {
  const value = (name) => hoaForm.elements[name].value.trim();
  const fields = {
    applicant: `${value('firstName')} ${value('lastName')}`,
    email: value('email'),
    phone: value('phone'),
    position: value('position'),
    hoaName: value('hoaName'),
    registrationStatus: value('registrationStatus'),
    dateEstablished: value('dateEstablished')
      ? new Date(`${value('dateEstablished')}T00:00:00`).toLocaleDateString()
      : 'Not provided',
    subdivisionName: hoaForm.querySelector('[data-hoa-subdivision-name]').textContent,
    subdivisionAddress: hoaForm.querySelector('[data-hoa-subdivision-address]').textContent,
  };
  Object.entries(fields).forEach(([key, text]) => {
    hoaForm.querySelector(`[data-hoa-review="${key}"]`).textContent = text || '—';
  });
  ['dhsudCertificate', 'gis', 'boardResolution'].forEach((key) => {
    const input = hoaForm.querySelector(`[data-hoa-document="${key}"]`);
    const file = input.files[0];
    const output = hoaForm.querySelector(`[data-hoa-review-file="${key}"]`);
    output.textContent = file ? file.name : input.required ? 'Required — not uploaded' : 'Not uploaded (optional)';
  });
}

function renderHoaFilePreview(key, file) {
  const preview = hoaForm.querySelector(`[data-hoa-preview="${key}"]`);
  const oldUrl = hoaFileUrls.get(key);
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  preview.replaceChildren();
  preview.hidden = false;
  preview.classList.remove('is-invalid');

  if (!file) {
    preview.hidden = true;
    return;
  }
  const url = URL.createObjectURL(file);
  hoaFileUrls.set(key, url);
  const fileLabel = document.createElement('span');
  fileLabel.className = 'hoa-file-name';
  fileLabel.textContent = file.name;
  preview.append(fileLabel);
  if (file.type.startsWith('image/')) {
    const image = document.createElement('img');
    image.src = url;
    image.alt = `Preview of ${file.name}`;
    preview.append(image);
  } else {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Preview PDF';
    preview.append(link);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'hoa-file-remove';
  remove.dataset.removeHoaFile = key;
  remove.textContent = 'Remove';
  preview.append(remove);
}

hoaForm.elements.registrationStatus.addEventListener('change', updateHoaDocumentRequirements);
hoaForm.elements.position.addEventListener('change', updateHoaDocumentRequirements);
hoaForm.querySelectorAll('[data-hoa-document]').forEach((input) => {
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) {
      renderHoaFilePreview(input.dataset.hoaDocument, null);
      return;
    }
    const extension = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(extension) || file.size > 10 * 1024 * 1024) {
      input.value = '';
      const preview = hoaForm.querySelector(`[data-hoa-preview="${input.dataset.hoaDocument}"]`);
      const oldUrl = hoaFileUrls.get(input.dataset.hoaDocument);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      hoaFileUrls.delete(input.dataset.hoaDocument);
      preview.replaceChildren();
      preview.hidden = false;
      preview.classList.add('is-invalid');
      preview.textContent = file.size > 10 * 1024 * 1024
        ? 'File exceeds the 10 MB limit. Choose a smaller file.'
        : 'Unsupported file type. Choose a PDF, JPG, or PNG.';
      return;
    }
    renderHoaFilePreview(input.dataset.hoaDocument, file);
  });
});

hoaForm.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove-hoa-file]');
  if (removeButton) {
    const input = hoaForm.querySelector(`[data-hoa-document="${removeButton.dataset.removeHoaFile}"]`);
    input.value = '';
    renderHoaFilePreview(removeButton.dataset.removeHoaFile, null);
    return;
  }
  if (event.target.closest('[data-hoa-next]')) {
    updateHoaDocumentRequirements();
    const firstInvalid = [...hoaForm.querySelectorAll('[data-hoa-step="1"] input, [data-hoa-step="1"] select')]
      .find((field) => !field.checkValidity());
    if (firstInvalid) {
      firstInvalid.reportValidity();
      return;
    }
    setHoaReview();
    setHoaRegistrationStep(2);
    hoaForm.querySelector('[data-hoa-step="2"]').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (event.target.closest('[data-hoa-edit], [data-hoa-back-step]')) {
    setHoaRegistrationStep(1);
    hoaForm.querySelector('[data-hoa-step="1"]').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

hoaForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (hoaRegistrationStep !== 2) return;
  const agreement = hoaForm.elements.agreement;
  if (!agreement.checkValidity()) {
    agreement.reportValidity();
    return;
  }
  setHoaReview();
  hoaForm.querySelector('[data-hoa-status-name]').textContent = hoaForm.elements.hoaName.value.trim();
  hoaForm.querySelector('[data-hoa-status-email]').textContent = hoaForm.elements.email.value.trim();
  hoaForm.querySelectorAll('[data-hoa-step]').forEach((panel) => { panel.hidden = true; });
  hoaForm.querySelector('[data-hoa-status]').hidden = false;
  hoaFileUrls.forEach((url) => URL.revokeObjectURL(url));
  hoaFileUrls.clear();
  hoaForm.querySelectorAll('[data-hoa-document]').forEach((input) => { input.value = ''; });
  hoaForm.querySelectorAll('[data-hoa-progress]').forEach((item) => {
    item.classList.toggle('complete', Number(item.dataset.hoaProgress) <= 2);
    item.classList.remove('active');
  });
  hoaForm.querySelector('[data-hoa-status]').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.addEventListener('click', (event) => {
  const entryAction = event.target.closest('[data-entry-action]');
  if (entryAction) {
    event.preventDefault();
    if (entryAction.dataset.entryAction === 'hoa-register') {
      const route = currentRoute();
      loginDialog.close();
      window.location.hash = route.page === 'community'
        ? `hoa-register/${encodeURIComponent(route.slug)}`
        : 'communities';
      return;
    }
    const role = entryAction.textContent.trim();
    const info = document.querySelector('[data-login-role-info]');
    info.querySelector('b').textContent = `${role} access`;
    info.querySelector('small').textContent = 'Use the secure invitation link sent by your HOA to access your portal. This preview does not collect login details.';
    loginDialog.querySelectorAll('[data-entry-action]').forEach((button) => {
      button.classList.toggle('selected', button === entryAction);
    });
    return;
  }

  const loginTrigger = event.target.closest('[data-open-login], [href="#community-login"]');
  if (loginTrigger) {
    event.preventDefault();
    const info = document.querySelector('[data-login-role-info]');
    info.querySelector('b').textContent = 'Portal access';
    info.querySelector('small').textContent = 'Homeowners, tenants, and security staff use an invitation link from their HOA. This preview does not collect login details.';
    loginDialog.querySelectorAll('[data-entry-action]').forEach((button) => button.classList.remove('selected'));
    loginDialog.showModal();
    return;
  }

  const tabButton = event.target.closest('[data-demo-tab]');
  if (tabButton) {
    activeDemoTab = tabButton.dataset.demoTab;
    document.querySelectorAll('[data-demo-tab]').forEach((button) => {
      button.classList.toggle('active', button === tabButton);
    });
    document.querySelectorAll('[data-demo-tab-link]').forEach((button) => {
      button.classList.toggle('active', button.dataset.demoTabLink === activeDemoTab);
    });
    document.querySelector('#portal-breadcrumb').textContent = demoTabs[activeDemoTab].title;
    portalMount.innerHTML = renderPortalTab(activeDemoTab, activeCommunity);
    return;
  }

  const tabLink = event.target.closest('[data-demo-tab-link]');
  if (tabLink) {
    event.preventDefault();
    activeDemoTab = tabLink.dataset.demoTabLink;
    document.querySelectorAll('[data-demo-tab]').forEach((button) => {
      button.classList.toggle('active', button.dataset.demoTab === activeDemoTab);
    });
    document.querySelector('#portal-breadcrumb').textContent = demoTabs[activeDemoTab].title;
    portalMount.innerHTML = renderPortalTab(activeDemoTab, activeCommunity);
    return;
  }

  if (event.target.closest('[data-demo-action]')) {
    event.preventDefault();
    loginDialog.showModal();
  }

  if (event.target.closest('.dialog-done')) {
    loginDialog.close();
  }
});

document.querySelector('.menu-toggle').addEventListener('click', (event) => {
  const nav = document.querySelector('.primary-nav');
  const open = nav.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', renderRoute);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && loginDialog.open) loginDialog.close();
});

filterCommunities();
document.querySelector('[data-current-year]').textContent = String(new Date().getFullYear());
renderRoute();

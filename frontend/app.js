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
          <p>Homeowners and guards access their portal with an invitation from their HOA.</p>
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
const portalPage = document.querySelector('[data-page="portal"]');
const detailMount = document.querySelector('#community-detail');
const portalMount = document.querySelector('#portal-page');
const loginDialog = document.querySelector('#login-dialog');
let activeCommunity = communities[0];
let activeDemoTab = 'overview';

function currentRoute() {
  const raw = decodeURIComponent(window.location.hash.slice(1));
  const [route, value] = raw.split('/');
  if (route === 'demo-portal' && value) return { page: 'portal', slug: value };
  if (route === 'community' && value) return { page: 'community', slug: value };
  if (route === 'demo') return { page: 'portal', slug: communities[0].slug };
  return { page: 'home' };
}

function renderRoute() {
  const route = currentRoute();
  const community = getCommunity(route.slug) || communities[0];
  homePage.hidden = route.page !== 'home';
  communityPage.hidden = route.page !== 'community';
  portalPage.hidden = route.page !== 'portal';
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
  } else {
    document.title = 'KomunidadKo — Your community, connected';
  }
  document.querySelector('.primary-nav')?.classList.remove('is-open');
  document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0, behavior: 'instant' });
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

document.addEventListener('click', (event) => {
  const loginTrigger = event.target.closest('[data-open-login], [href="#community-login"]');
  if (loginTrigger) {
    event.preventDefault();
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
renderRoute();

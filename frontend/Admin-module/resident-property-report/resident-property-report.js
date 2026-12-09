const residentPropertyReportData = {
  blocks: [
    { name: 'Blocks 01 to 04', properties: 230, ownerOccupied: 160, tenantOccupied: 55, vacant: 15, residents: 430, households: 215, pendingTenantVerification: 2, vacantLots: 8, vacantHouses: 7, nonResidentOwners: 20, changes: { newHouseholds: 2, moveOuts: 1, ownershipChanges: 1 } },
    { name: 'Blocks 05 to 08', properties: 240, ownerOccupied: 150, tenantOccupied: 70, vacant: 20, residents: 440, households: 220, pendingTenantVerification: 4, vacantLots: 11, vacantHouses: 9, nonResidentOwners: 26, changes: { newHouseholds: 2, moveOuts: 1, ownershipChanges: 0 } },
    { name: 'Blocks 09 to 12', properties: 230, ownerOccupied: 118, tenantOccupied: 89, vacant: 23, residents: 414, households: 207, pendingTenantVerification: 3, vacantLots: 12, vacantHouses: 11, nonResidentOwners: 28, changes: { newHouseholds: 2, moveOuts: 2, ownershipChanges: 1 } },
  ],
  vacantProperties: [
    { code: 'Blk 10 · Lot 07', type: 'Vacant lot', block: 'Blocks 09 to 12', statusNote: 'Overgrown', maintenanceRequest: 'MR-0210' },
    { code: 'Blk 03 · Lot 22', type: 'Vacant house', block: 'Blocks 01 to 04', statusNote: 'No known issue', maintenanceRequest: '' },
    { code: 'Blk 06 · Lot 09', type: 'Vacant lot', block: 'Blocks 05 to 08', statusNote: 'Overgrown', maintenanceRequest: 'MR-0233' },
    { code: 'Blk 11 · Lot 14', type: 'Vacant house', block: 'Blocks 09 to 12', statusNote: 'Pending ownership update', maintenanceRequest: '' },
    { code: 'Blk 02 · Lot 05', type: 'Vacant lot', block: 'Blocks 01 to 04', statusNote: 'No known issue', maintenanceRequest: '' },
    { code: 'Blk 07 · Lot 18', type: 'Vacant house', block: 'Blocks 05 to 08', statusNote: 'Overgrown', maintenanceRequest: 'MR-0241' },
    { code: 'Blk 09 · Lot 02', type: 'Vacant lot', block: 'Blocks 09 to 12', statusNote: 'Pending ownership update', maintenanceRequest: '' },
  ],
  movementLog: [
    { date: '2026-12-06', changeType: 'New household', property: 'Blk 04 · Lot 19', recordedBy: 'Community Admin', note: 'Household registration completed.', occupancyType: 'Owner-occupied', block: 'Blocks 01 to 04' },
    { date: '2026-12-05', changeType: 'Move-out', property: 'Blk 12 · Lot 08', recordedBy: 'Community Admin', note: 'Move-out recorded after occupancy update.', occupancyType: 'Vacant', block: 'Blocks 09 to 12' },
    { date: '2026-12-03', changeType: 'Ownership change reported', property: 'Blk 02 · Lot 11', recordedBy: 'Secretary', note: 'Ownership change reported; supporting records submitted.', occupancyType: 'Tenant-occupied', block: 'Blocks 01 to 04' },
    { date: '2026-12-02', changeType: 'Occupancy type change (Owner-occupied to Tenant-occupied)', property: 'Blk 08 · Lot 03', recordedBy: 'Community Admin', note: 'Occupancy classification updated.', occupancyType: 'Tenant-occupied', block: 'Blocks 05 to 08' },
    { date: '2026-12-01', changeType: 'New household', property: 'Blk 06 · Lot 14', recordedBy: 'Secretary', note: 'Household registration recorded.', occupancyType: 'Tenant-occupied', block: 'Blocks 05 to 08' },
    { date: '2026-11-29', changeType: 'Move-out', property: 'Blk 01 · Lot 07', recordedBy: 'Community Admin', note: 'Move-out inspection noted; occupancy record updated.', occupancyType: 'Vacant', block: 'Blocks 01 to 04' },
    { date: '2026-11-28', changeType: 'Ownership change reported', property: 'Blk 10 · Lot 06', recordedBy: 'Secretary', note: 'Ownership change report received for administrative review.', occupancyType: 'Owner-occupied', block: 'Blocks 09 to 12' },
  ],
};

const reportLabels = {
  occupancy: 'Occupancy summary',
  households: 'Households and tenants',
  vacant: 'Vacant properties',
  movement: 'Movement log',
};
const pageSize = 5;
const reportVersions = new Map();
const archivedVersions = new Map();

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-PH');
}

function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, day));
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(value);
}

function formatTimestampDate(value) {
  return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(value);
}

function getSelectedBlocks(state) {
  return residentPropertyReportData.blocks.filter((block) => state.block === 'All blocks' || block.name === state.block);
}

function getFilteredOccupancy(block, type) {
  if (type === 'Owner-occupied') return { properties: block.ownerOccupied, owner: block.ownerOccupied, tenant: 0, vacant: 0 };
  if (type === 'Tenant-occupied') return { properties: block.tenantOccupied, owner: 0, tenant: block.tenantOccupied, vacant: 0 };
  if (type === 'Vacant') return { properties: block.vacant, owner: 0, tenant: 0, vacant: block.vacant };
  return {
    properties: block.properties,
    owner: block.ownerOccupied,
    tenant: block.tenantOccupied,
    vacant: block.vacant,
  };
}

function sum(blocks, key) {
  return blocks.reduce((total, block) => total + Number(block[key] || 0), 0);
}

function summaryCard(label, value, note, icon, tint = 'tint-blue', warning = false, standalone = false) {
  const card = `<article class="card module-summary-card h-100${warning ? ' module-summary-card--warning' : ''}"><div class="card-body">
    <span class="module-summary-icon ${tint}"><i class="bi ${icon}" aria-hidden="true"></i></span>
    <span class="module-summary-label">${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong><small>${escapeHTML(note)}</small>
  </div></article>`;
  return standalone ? card : `<div class="col-12 col-sm-6 col-xl-3">${card}</div>`;
}

function emptyRow(columns) {
  return `<tr><td class="resident-report-empty" colspan="${columns}">No records for this selection.</td></tr>`;
}

function renderOccupancy(mount, state) {
  const blocks = getSelectedBlocks(state);
  const details = blocks.map((block) => ({ block, ...getFilteredOccupancy(block, state.occupancy) }));
  const properties = sum(details, 'properties');
  const owner = sum(details, 'owner');
  const tenant = sum(details, 'tenant');
  const vacant = sum(details, 'vacant');
  const residents = details.reduce((total, item) => {
    if (state.occupancy === 'Owner-occupied') return total + item.owner * 2;
    if (state.occupancy === 'Tenant-occupied') return total + item.tenant * 2;
    if (state.occupancy === 'Vacant') return total;
    return total + item.block.residents;
  }, 0);
  const households = owner + tenant;
  const filteredTenant = state.occupancy === 'All' || state.occupancy === 'Tenant-occupied' ? tenant : 0;
  const filteredVacant = state.occupancy === 'All' || state.occupancy === 'Vacant' ? vacant : 0;
  mount.querySelector('[data-occupancy-summary]').innerHTML = [
    summaryCard('Active residents', formatNumber(residents), 'Across selected blocks', 'bi-people', 'tint-blue'),
    summaryCard('Households', formatNumber(households), 'Active household records', 'bi-house-check', 'tint-teal'),
    summaryCard('Tenant-occupied', formatNumber(filteredTenant), 'Properties with recorded tenants', 'bi-person-lines-fill', 'tint-violet'),
    summaryCard('Vacant properties', formatNumber(filteredVacant), 'Administrative reference', 'bi-house-exclamation', 'tint-amber', true),
  ].join('');

  const rows = details.map(({ block, properties: count, owner: ownerCount, tenant: tenantCount, vacant: vacantCount }) => {
    const occupiedRate = count ? Math.round((ownerCount + tenantCount) / count * 100) : 0;
    return `<tr><td>${escapeHTML(block.name)}</td><td class="text-end">${formatNumber(count)}</td><td class="text-end">${formatNumber(ownerCount)}</td><td class="text-end">${formatNumber(tenantCount)}</td><td class="text-end">${formatNumber(vacantCount)}</td><td class="text-end">${occupiedRate}%</td></tr>`;
  });
  if (rows.length) {
    const totalRate = properties ? Math.round((owner + tenant) / properties * 100) : 0;
    rows.push(`<tr class="resident-report-total-row"><td>Total</td><td class="text-end">${formatNumber(properties)}</td><td class="text-end">${formatNumber(owner)}</td><td class="text-end">${formatNumber(tenant)}</td><td class="text-end">${formatNumber(vacant)}</td><td class="text-end">${totalRate}%</td></tr>`);
  }
  mount.querySelector('[data-occupancy-rows]').innerHTML = rows.join('') || emptyRow(6);

  const mixTotal = owner + tenant + vacant;
  const mixItems = [
    { label: 'Owner-occupied', value: owner, color: 'resident-occupancy-owner' },
    { label: 'Tenant-occupied', value: tenant, color: 'resident-occupancy-tenant' },
    { label: 'Vacant', value: vacant, color: 'resident-occupancy-vacant' },
  ];
  mount.querySelector('[data-occupancy-mix]').innerHTML = `
    <div class="resident-occupancy-stacked" role="img" aria-label="${formatNumber(owner)} owner-occupied, ${formatNumber(tenant)} tenant-occupied, ${formatNumber(vacant)} vacant properties">
      ${mixItems.map((item) => `<span class="${item.color}" style="width:${mixTotal ? item.value / mixTotal * 100 : 0}%"></span>`).join('')}
    </div>
    <div class="resident-occupancy-legend">${mixItems.map((item) => {
      const percent = mixTotal ? Math.round(item.value / mixTotal * 100) : 0;
      return `<div class="resident-occupancy-legend-row"><span class="resident-occupancy-legend-label"><i class="${item.color}" aria-hidden="true"></i>${item.label}</span><strong>${formatNumber(item.value)} <small>(${percent}%)</small></strong></div>`;
    }).join('')}</div>`;

  const changes = [
    { label: 'New households registered', key: 'newHouseholds' },
    { label: 'Move-outs recorded', key: 'moveOuts' },
    { label: 'Ownership changes reported', key: 'ownershipChanges' },
    { label: 'Tenant registrations pending', key: 'pendingTenantVerification' },
  ];
  mount.querySelector('[data-changes-rows]').innerHTML = changes.map((item) => {
    const value = state.occupancy !== 'All' && state.occupancy !== 'Tenant-occupied' && item.key === 'pendingTenantVerification'
      ? 0
      : blocks.reduce((total, block) => total + Number(item.key === 'pendingTenantVerification'
        ? block.pendingTenantVerification
        : block.changes[item.key]), 0);
    return `<tr><td>${item.label}</td><td class="text-end">${formatNumber(value)}</td></tr>`;
  }).join('') || emptyRow(2);
}

function renderHouseholds(mount, state) {
  const blocks = getSelectedBlocks(state);
  const useOwner = state.occupancy === 'All' || state.occupancy === 'Owner-occupied';
  const useTenant = state.occupancy === 'All' || state.occupancy === 'Tenant-occupied';
  const hasRows = state.occupancy !== 'Vacant';
  const totalResidents = hasRows ? blocks.reduce((total, block) => total
    + (useOwner && useTenant ? block.residents : (useOwner ? block.ownerOccupied : block.tenantOccupied) * 2), 0) : 0;
  const totalHouseholds = hasRows ? blocks.reduce((total, block) => total
    + (useOwner ? block.ownerOccupied : 0) + (useTenant ? block.tenantOccupied : 0), 0) : 0;
  const totalTenantHouseholds = useTenant && hasRows ? sum(blocks, 'tenantOccupied') : 0;
  const pending = useTenant && hasRows ? sum(blocks, 'pendingTenantVerification') : 0;
  const average = totalHouseholds ? (totalResidents / totalHouseholds).toFixed(1) : '—';
  mount.querySelector('[data-households-summary]').innerHTML = [
    summaryCard('Households', formatNumber(totalHouseholds), 'Active household records', 'bi-house-check', 'tint-blue'),
    summaryCard('Owner-occupied', formatNumber(useOwner && hasRows ? sum(blocks, 'ownerOccupied') : 0), 'Owner-resident households', 'bi-house-heart', 'tint-teal'),
    summaryCard('Tenant-occupied', formatNumber(totalTenantHouseholds), 'Tenant households', 'bi-person-lines-fill', 'tint-violet'),
    summaryCard('Average household size', average, `${formatNumber(totalResidents)} residents`, 'bi-people', 'tint-blue'),
  ].join('');

  const rows = hasRows ? blocks.map((block) => {
    const households = (useOwner ? block.ownerOccupied : 0) + (useTenant ? block.tenantOccupied : 0);
    const residents = useOwner && useTenant ? block.residents
      : (useOwner ? block.ownerOccupied : block.tenantOccupied) * 2;
    const tenantHouseholds = useTenant ? block.tenantOccupied : 0;
    const pendingCount = useTenant ? block.pendingTenantVerification : 0;
    return `<tr><td>${escapeHTML(block.name)}</td><td class="text-end">${formatNumber(residents)}</td><td class="text-end">${formatNumber(households)}</td><td class="text-end">${formatNumber(tenantHouseholds)}</td><td class="text-end">${households ? (residents / households).toFixed(1) : '—'}</td><td class="text-end">${formatNumber(pendingCount)}</td></tr>`;
  }) : [];
  if (rows.length) {
    rows.push(`<tr class="resident-report-total-row"><td>Total</td><td class="text-end">${formatNumber(totalResidents)}</td><td class="text-end">${formatNumber(totalHouseholds)}</td><td class="text-end">${formatNumber(totalTenantHouseholds)}</td><td class="text-end">${average}</td><td class="text-end">${formatNumber(pending)}</td></tr>`);
  }
  mount.querySelector('[data-households-rows]').innerHTML = rows.join('') || emptyRow(6);

  const roles = state.occupancy === 'All'
    ? [
      ['Owner-resident households', sum(blocks, 'ownerOccupied')],
      ['Tenant households', sum(blocks, 'tenantOccupied')],
      ['Non-resident owner properties', sum(blocks, 'nonResidentOwners')],
      ['Vacant properties', sum(blocks, 'vacant')],
    ]
    : state.occupancy === 'Owner-occupied'
      ? [['Owner-resident households', sum(blocks, 'ownerOccupied')]]
      : state.occupancy === 'Tenant-occupied'
        ? [['Tenant households', sum(blocks, 'tenantOccupied')]]
        : [['Vacant properties', sum(blocks, 'vacant')]];
  mount.querySelector('[data-occupant-roles]').innerHTML = roles.map(([label, count]) => `
    <div class="resident-role-row"><span>${label}</span><strong>${formatNumber(count)}</strong></div>`).join('');
  mount.querySelector('[data-role-note]').hidden = state.occupancy !== 'All';
}

function renderVacant(mount, state, pageState) {
  const staffView = state.role === 'Security personnel' || state.role === 'Maintenance staff';
  const vacantSummary = mount.querySelector('[data-vacant-summary]');
  vacantSummary.hidden = staffView;
  mount.querySelector('[data-vacant-type-filter]').hidden = staffView;
  mount.querySelector('[data-vacant-head]').innerHTML = staffView
    ? '<tr><th scope="col">Property</th><th scope="col">Status note</th></tr>'
    : '<tr><th scope="col">Property</th><th scope="col">Type</th><th scope="col">Block</th><th scope="col">Status note</th><th scope="col">Linked maintenance request</th><th scope="col" class="text-end">Action</th></tr>';

  const blocks = getSelectedBlocks(state);
  const canShowVacancies = state.occupancy === 'All' || state.occupancy === 'Vacant';
  const filtered = residentPropertyReportData.vacantProperties.filter((item) => {
    const search = pageState.vacantSearch.trim().toLocaleLowerCase();
    const matchesSearch = !search || [item.code, item.statusNote, ...(staffView ? [] : [item.type, item.maintenanceRequest])]
      .join(' ').toLocaleLowerCase().includes(search);
    return canShowVacancies
      && blocks.some((block) => block.name === item.block)
      && matchesSearch
      && (staffView || pageState.vacantType === 'All types' || item.type === pageState.vacantType);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  pageState.vacantPage = Math.min(pageState.vacantPage, pageCount - 1);
  const pageItems = filtered.slice(pageState.vacantPage * pageSize, (pageState.vacantPage + 1) * pageSize);
  mount.querySelector('[data-vacant-rows]').innerHTML = pageItems.length
    ? pageItems.map((item) => staffView
      ? `<tr><td><strong>${escapeHTML(item.code)}</strong></td><td>${escapeHTML(item.statusNote)}</td></tr>`
      : `<tr><td><strong>${escapeHTML(item.code)}</strong></td><td>${escapeHTML(item.type)}</td><td>${escapeHTML(item.block)}</td><td>${escapeHTML(item.statusNote)}</td><td>${item.maintenanceRequest ? `<a href="#concerns/maintenance">${escapeHTML(item.maintenanceRequest)}</a>` : '—'}</td><td class="text-end"><button class="btn btn-outline-secondary btn-sm" type="button" data-view-property="${escapeHTML(item.code)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td></tr>`).join('')
    : emptyRow(staffView ? 2 : 6);
  const start = filtered.length ? pageState.vacantPage * pageSize + 1 : 0;
  const end = Math.min((pageState.vacantPage + 1) * pageSize, filtered.length);
  mount.querySelector('[data-vacant-count]').textContent = `Showing ${start}-${end} of ${filtered.length} records`;
  mount.querySelector('[data-vacant-page]').textContent = `${pageState.vacantPage + 1} / ${pageCount}`;
  mount.querySelector('[data-vacant-prev]').disabled = pageState.vacantPage === 0;
  mount.querySelector('[data-vacant-next]').disabled = pageState.vacantPage >= pageCount - 1;

  if (!staffView) {
    const total = canShowVacancies ? sum(blocks, 'vacant') : 0;
    const lots = canShowVacancies ? sum(blocks, 'vacantLots') : 0;
    const houses = canShowVacancies ? sum(blocks, 'vacantHouses') : 0;
    mount.querySelector('[data-vacant-total-card]').innerHTML = summaryCard('Vacant properties', formatNumber(total), 'Administrative reference', 'bi-house-exclamation', 'tint-amber', true, true);
    mount.querySelector('[data-vacant-lots-card]').innerHTML = summaryCard('Vacant lots', formatNumber(lots), 'Recorded lot properties', 'bi-bounding-box', 'tint-blue', false, true);
    mount.querySelector('[data-vacant-houses-card]').innerHTML = summaryCard('Vacant houses', formatNumber(houses), 'Recorded house properties', 'bi-house', 'tint-teal', false, true);
  }
  pageState.visibleVacancies = filtered;
}

function renderMovement(mount, state, pageState) {
  const asOf = state.asOf;
  const from = mount.querySelector('[data-movement-from]').value;
  const to = mount.querySelector('[data-movement-to]').value;
  const blocks = getSelectedBlocks(state);
  const filtered = residentPropertyReportData.movementLog.filter((item) => {
    return blocks.some((block) => block.name === item.block)
      && (!from || item.date >= from)
      && (!to || item.date <= to)
      && (!asOf || item.date <= asOf)
      && (pageState.movementType === 'All change types' || item.changeType.startsWith(pageState.movementType))
      && (state.occupancy === 'All' || item.occupancyType === state.occupancy);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  pageState.movementPage = Math.min(pageState.movementPage, pageCount - 1);
  const pageItems = filtered.slice(pageState.movementPage * pageSize, (pageState.movementPage + 1) * pageSize);
  mount.querySelector('[data-movement-rows]').innerHTML = pageItems.length
    ? pageItems.map((item) => `<tr><td>${escapeHTML(formatDate(item.date))}</td><td>${escapeHTML(item.changeType)}</td><td><strong>${escapeHTML(item.property)}</strong></td><td>${escapeHTML(item.recordedBy)}</td><td>${escapeHTML(item.note)}</td></tr>`).join('')
    : emptyRow(5);
  const start = filtered.length ? pageState.movementPage * pageSize + 1 : 0;
  const end = Math.min((pageState.movementPage + 1) * pageSize, filtered.length);
  mount.querySelector('[data-movement-count]').textContent = `Showing ${start}-${end} of ${filtered.length} records`;
  mount.querySelector('[data-movement-page]').textContent = `${pageState.movementPage + 1} / ${pageCount}`;
  mount.querySelector('[data-movement-prev]').disabled = pageState.movementPage === 0;
  mount.querySelector('[data-movement-next]').disabled = pageState.movementPage >= pageCount - 1;
}

function currentReportKey(state) {
  const filters = state.tab === 'vacant'
    ? [state.vacantSearch, state.vacantType]
    : state.tab === 'movement'
      ? [state.movementType, state.movementFrom, state.movementTo]
      : [];
  return [state.tab, state.asOf, state.block, state.occupancy, ...filters].join('|');
}

function renderFooter(mount, state) {
  const key = currentReportKey(state);
  const record = reportVersions.get(key);
  const generated = mount.querySelector('[data-report-generated]');
  const reviewed = mount.querySelector('[data-report-reviewed]');
  const markButton = mount.querySelector('[data-mark-reviewed]');
  const historyMount = mount.querySelector('[data-report-history]');
  if (!record) {
    generated.textContent = `Generated — · As of ${formatDate(state.asOf)} · Prepared by: Community Admin`;
    reviewed.textContent = 'Reviewed by: Pending';
  } else {
    generated.textContent = `Generated ${formatTimestampDate(record.generatedAt)} · As of ${formatDate(state.asOf)} · Prepared by: Community Admin · Version ${record.version}`;
    reviewed.textContent = record.reviewedAt
      ? `Reviewed by: Secretary · ${formatDateTime(record.reviewedAt)}`
      : 'Reviewed by: Pending';
  }
  markButton.hidden = state.role !== 'Officer' || !record || Boolean(record.reviewedAt);
  const history = [
    ...(archivedVersions.get(key) || []).flatMap((archived) => archived.auditTrail
      .map((item) => ({ ...item, version: archived.version }))),
    ...(record?.auditTrail || []).map((item) => ({ ...item, version: record.version })),
  ];
  historyMount.hidden = history.length === 0;
  historyMount.innerHTML = history.length
    ? `<strong>Audit history</strong><ul>${history.map((item) => `<li>Version ${item.version} · ${escapeHTML(item.action)} by ${escapeHTML(item.actor)} · ${escapeHTML(formatDateTime(item.at))}</li>`).join('')}</ul>`
    : '';
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  ['#resident-property-drawer', '#resident-report-review-modal'].forEach((selector) => {
    const oldElement = modalMount.querySelector(selector);
    if (oldElement) {
      bootstrap.Offcanvas.getInstance(oldElement)?.dispose();
      bootstrap.Modal.getInstance(oldElement)?.dispose();
      oldElement.remove();
    }
  });
  const drawerElement = mount.querySelector('#resident-property-drawer');
  const reviewModalElement = mount.querySelector('#resident-report-review-modal');
  const drawerTitle = drawerElement.querySelector('[data-property-detail-title]');
  const drawerBody = drawerElement.querySelector('[data-property-detail-body]');
  modalMount.append(drawerElement, reviewModalElement);
  const drawer = bootstrap.Offcanvas.getOrCreateInstance(drawerElement);
  const reviewModal = bootstrap.Modal.getOrCreateInstance(reviewModalElement);
  window.addEventListener('hashchange', () => {
    if (drawerElement.classList.contains('show')) drawer.hide();
    if (reviewModalElement.classList.contains('show')) reviewModal.hide();
  }, { once: true });

  const state = {
    tab: 'occupancy',
    role: 'Community Admin',
    asOf: '2026-12-08',
    block: 'All blocks',
    occupancy: 'All',
    vacantSearch: '',
    vacantType: 'All types',
    movementType: 'All change types',
    movementFrom: '2026-11-01',
    movementTo: '2026-12-08',
  };
  const pageState = {
    vacantSearch: '',
    vacantType: 'All types',
    vacantPage: 0,
    movementType: 'All change types',
    movementPage: 0,
    visibleVacancies: [],
    selectedProperty: null,
  };
  Object.keys(reportLabels).forEach((tab) => {
    const key = currentReportKey({ ...state, tab });
    if (reportVersions.has(key)) return;
    const createdAt = new Date();
    reportVersions.set(key, {
      version: 1,
      generatedAt: createdAt,
      reviewedAt: null,
      auditTrail: [{ action: 'Generated', actor: 'Community Admin', at: createdAt }],
    });
  });

  const content = mount.querySelector('[data-report-content]');
  const accessMessage = mount.querySelector('[data-report-access]');
  const runStatus = mount.querySelector('[data-report-run-status]');
  const asOfInput = mount.querySelector('[data-report-asof]');
  const blockInput = mount.querySelector('[data-report-block]');
  const occupancyInput = mount.querySelector('[data-report-occupancy]');
  const generateButton = mount.querySelector('[data-generate-report]');
  const pendingAlert = mount.querySelector('[data-pending-warning]');

  function render() {
    state.asOf = asOfInput.value;
    state.block = blockInput.value;
    state.occupancy = occupancyInput.value;
    state.vacantSearch = pageState.vacantSearch;
    state.vacantType = pageState.vacantType;
    state.movementType = pageState.movementType;
    state.movementFrom = mount.querySelector('[data-movement-from]').value;
    state.movementTo = mount.querySelector('[data-movement-to]').value;
    const isResident = state.role === 'Resident';
    const isStaff = state.role === 'Security personnel' || state.role === 'Maintenance staff';
    content.hidden = isResident;
    accessMessage.hidden = !isResident;
    if (isStaff && state.tab !== 'vacant') state.tab = 'vacant';
    mount.querySelectorAll('[data-report-tab]').forEach((button) => {
      const active = button.dataset.reportTab === state.tab;
      button.hidden = isStaff && !active;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    mount.querySelectorAll('[data-report-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.reportPanel !== state.tab;
    });
    mount.querySelector('[data-filter-asof]').hidden = isStaff;
    mount.querySelector('[data-filter-occupancy]').hidden = isStaff;
    generateButton.hidden = isResident || isStaff || state.role !== 'Community Admin';
    mount.querySelector('[data-report-pdf]').hidden = isResident;
    mount.querySelector('[data-report-csv]').hidden = isResident;
    mount.querySelector('[data-report-footer]').hidden = isResident || isStaff;
    const pendingCount = state.occupancy === 'All' || state.occupancy === 'Tenant-occupied'
      ? sum(getSelectedBlocks(state), 'pendingTenantVerification')
      : 0;
    pendingAlert.hidden = isResident || isStaff || pendingCount === 0;
    pendingAlert.textContent = pendingCount
      ? `${formatNumber(pendingCount)} pending tenant ${pendingCount === 1 ? 'registration is' : 'registrations are'} not counted as active households.`
      : '';
    renderOccupancy(mount, state);
    renderHouseholds(mount, state);
    renderVacant(mount, state, pageState);
    renderMovement(mount, state, pageState);
    renderFooter(mount, state);
    if (isStaff && drawerElement.classList.contains('show')) drawer.hide();
  }

  mount.querySelector('[data-report-role]').addEventListener('change', (event) => {
    state.role = event.currentTarget.value;
    runStatus.textContent = '';
    if (state.role === 'Security personnel' || state.role === 'Maintenance staff') {
      pageState.vacantType = 'All types';
      mount.querySelector('[data-vacant-type]').value = 'All types';
    }
    render();
  });
  mount.querySelectorAll('[data-report-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      if (state.role === 'Security personnel' || state.role === 'Maintenance staff') return;
      state.tab = button.dataset.reportTab;
      runStatus.textContent = '';
      render();
    });
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...mount.querySelectorAll('[data-report-tab]:not([hidden])')];
      const currentIndex = tabs.indexOf(button);
      const nextIndex = event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1
          : (currentIndex + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[nextIndex].click();
      tabs[nextIndex].focus();
    });
  });
  [asOfInput, blockInput, occupancyInput].forEach((input) => input.addEventListener('change', () => {
    runStatus.textContent = '';
    pageState.vacantPage = 0;
    pageState.movementPage = 0;
    render();
  }));
  mount.querySelector('[data-report-filter-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.role !== 'Community Admin') return;
    const key = currentReportKey(state);
    generateButton.disabled = true;
    generateButton.innerHTML = '<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Generating…';
    runStatus.textContent = 'Generating report…';
    const startedAt = performance.now();
    window.setTimeout(() => {
      const previous = reportVersions.get(key);
      const version = previous ? previous.version + (previous.reviewedAt ? 1 : 0) : 1;
      if (previous?.reviewedAt) {
        const history = archivedVersions.get(key) || [];
        history.push(previous);
        archivedVersions.set(key, history);
      }
      const now = new Date();
      reportVersions.set(key, {
        version,
        generatedAt: now,
        reviewedAt: null,
        auditTrail: [
          ...(previous?.reviewedAt ? [{ action: 'Created new version after reviewed version', actor: 'Community Admin', at: now }] : []),
          { action: 'Generated', actor: 'Community Admin', at: now },
        ],
      });
      const elapsed = Math.max(.1, (performance.now() - startedAt) / 1000).toFixed(1);
      runStatus.textContent = `Report generated in ${elapsed} seconds${version > 1 ? ` · Version ${version}` : ''}.`;
      generateButton.disabled = false;
      generateButton.innerHTML = '<i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Generate report';
      render();
      window.kkToast?.(`Resident and property report generated · Version ${version}.`);
    }, 420);
  });
  mount.querySelector('[data-report-pdf]').addEventListener('click', () => window.print());
  mount.querySelector('[data-report-csv]').addEventListener('click', () => {
    const table = mount.querySelector(`[data-report-panel="${state.tab}"] [data-report-export-table]`);
    if (!table) throw new Error(`No export table is available for ${state.tab}.`);
    const csvRows = [...table.rows].map((row) => [...row.cells].map((cell) => {
      const value = cell.innerText.trim().replace(/\s+/g, ' ');
      const safeValue = /^[\t\r ]*[=+\-@]/.test(value) ? `'${value}` : value;
      return `"${safeValue.replace(/"/g, '""')}"`;
    }).join(','));
    const blob = new Blob([`\uFEFF${csvRows.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resident-property-${state.tab}-${state.asOf}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.kkToast?.('CSV report downloaded.');
  });

  mount.querySelector('[data-vacant-search]').addEventListener('input', (event) => {
    pageState.vacantSearch = event.currentTarget.value;
    state.vacantSearch = pageState.vacantSearch;
    pageState.vacantPage = 0;
    renderVacant(mount, state, pageState);
    renderFooter(mount, state);
  });
  mount.querySelector('[data-vacant-type]').addEventListener('change', (event) => {
    pageState.vacantType = event.currentTarget.value;
    state.vacantType = pageState.vacantType;
    pageState.vacantPage = 0;
    renderVacant(mount, state, pageState);
    renderFooter(mount, state);
  });
  mount.querySelector('[data-clear-vacant]').addEventListener('click', () => {
    pageState.vacantSearch = '';
    pageState.vacantType = 'All types';
    state.vacantSearch = '';
    state.vacantType = 'All types';
    pageState.vacantPage = 0;
    mount.querySelector('[data-vacant-search]').value = '';
    mount.querySelector('[data-vacant-type]').value = 'All types';
    renderVacant(mount, state, pageState);
    renderFooter(mount, state);
  });
  mount.querySelector('[data-vacant-prev]').addEventListener('click', () => {
    if (pageState.vacantPage > 0) pageState.vacantPage -= 1;
    renderVacant(mount, state, pageState);
  });
  mount.querySelector('[data-vacant-next]').addEventListener('click', () => {
    pageState.vacantPage += 1;
    renderVacant(mount, state, pageState);
  });
  mount.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-property]');
    if (!viewButton || state.role === 'Security personnel' || state.role === 'Maintenance staff') return;
    const property = residentPropertyReportData.vacantProperties.find((item) => item.code === viewButton.dataset.viewProperty);
    if (!property) return;
    pageState.selectedProperty = property;
    drawerTitle.textContent = property.code;
    drawerBody.innerHTML = `
      <dl class="resident-property-detail-list">
        <div><dt>Property</dt><dd>${escapeHTML(property.code)}</dd></div>
        <div><dt>Type</dt><dd>${escapeHTML(property.type)}</dd></div>
        <div><dt>Block</dt><dd>${escapeHTML(property.block)}</dd></div>
        <div><dt>Status note</dt><dd>${escapeHTML(property.statusNote)}</dd></div>
        <div><dt>Linked maintenance request</dt><dd>${property.maintenanceRequest ? `<a href="#concerns/maintenance">${escapeHTML(property.maintenanceRequest)}</a>` : '—'}</dd></div>
      </dl>
      <p class="resident-report-inline-note ms-0">Administrative reference only. No owner or resident details are displayed.</p>
      <button class="btn btn-primary" type="button" data-create-property-maintenance><i class="bi bi-tools me-1" aria-hidden="true"></i>Create maintenance request</button>`;
    drawer.show();
  });
  drawerBody.addEventListener('click', (event) => {
    if (!event.target.closest('[data-create-property-maintenance]')) return;
    drawer.hide();
    window.kkToast?.('Request created in Maintenance Requests');
  });

  mount.querySelector('[data-movement-type]').addEventListener('change', (event) => {
    pageState.movementType = event.currentTarget.value;
    state.movementType = pageState.movementType;
    pageState.movementPage = 0;
    renderMovement(mount, state, pageState);
    renderFooter(mount, state);
  });
  [mount.querySelector('[data-movement-from]'), mount.querySelector('[data-movement-to]')].forEach((input) => {
    input.addEventListener('change', () => {
      state.movementFrom = mount.querySelector('[data-movement-from]').value;
      state.movementTo = mount.querySelector('[data-movement-to]').value;
      pageState.movementPage = 0;
      renderMovement(mount, state, pageState);
      renderFooter(mount, state);
    });
  });
  mount.querySelector('[data-clear-movement]').addEventListener('click', () => {
    pageState.movementType = 'All change types';
    pageState.movementPage = 0;
    state.movementType = 'All change types';
    state.movementFrom = '';
    state.movementTo = state.asOf;
    mount.querySelector('[data-movement-type]').value = 'All change types';
    mount.querySelector('[data-movement-from]').value = '';
    mount.querySelector('[data-movement-to]').value = state.asOf;
    renderMovement(mount, state, pageState);
    renderFooter(mount, state);
  });
  mount.querySelector('[data-movement-prev]').addEventListener('click', () => {
    if (pageState.movementPage > 0) pageState.movementPage -= 1;
    renderMovement(mount, state, pageState);
  });
  mount.querySelector('[data-movement-next]').addEventListener('click', () => {
    pageState.movementPage += 1;
    renderMovement(mount, state, pageState);
  });

  const markButton = mount.querySelector('[data-mark-reviewed]');
  markButton.addEventListener('click', () => {
    const report = reportVersions.get(currentReportKey(state));
    if (!report || report.reviewedAt || state.role !== 'Officer') return;
    reviewModalElement.querySelector('[data-review-confirm-copy]').textContent = `Mark Version ${report.version} of ${reportLabels[state.tab]} as reviewed for ${formatDate(state.asOf)}?`;
    reviewModal.show();
  });
  reviewModalElement.querySelector('[data-confirm-review]').addEventListener('click', () => {
    const report = reportVersions.get(currentReportKey(state));
    if (!report || report.reviewedAt || state.role !== 'Officer') return;
    report.reviewedAt = new Date();
    report.auditTrail.push({ action: 'Marked as reviewed', actor: 'Secretary', at: report.reviewedAt });
    render();
    reviewModal.hide();
    window.kkToast?.(`Version ${report.version} marked as reviewed by Secretary.`);
  });

  render();
}

export { initModule };

const concernsReservationsData = {
  periods: {
    'November 2026': { factor: 1, averageResolutionDays: 3.4 },
    'October 2026': { factor: 0.88, averageResolutionDays: 3.1 },
    'September 2026': { factor: 0.74, averageResolutionDays: 3.7 },
    'Q4 2026': { factor: 2.46, averageResolutionDays: 3.3 },
    'Year 2026': { factor: 8.4, averageResolutionDays: 3.5 },
  },
  facilities: {
    Clubhouse: 1500,
    'Basketball court': 400,
    Pavilion: 800,
    'Function hall': 3000,
  },
  blocks: [
    {
      name: 'Blocks 01 to 04',
      maintenance: {
        categories: { Streetlights: 2, Water: 2, Drainage: 1, Trees: 1, Garbage: 1, Roads: 1, Animals: 0, 'Vacant lots': 1 },
        statuses: { new: 1, assigned: 0, inProgress: 1, resolved: 7 },
        resolveDays: 24,
      },
      incidents: {
        types: { 'Suspicious activity': 1, Noise: 1, 'Parking violation': 1, Vandalism: 1, Theft: 0, Trespassing: 0, 'Fire or hazard': 1 },
        severity: { High: 2, Medium: 2, Low: 1 },
        statuses: { review: 2, action: 2, closed: 1 },
      },
      reservations: [
        { facility: 'Clubhouse', requests: 4, completed: 3 },
        { facility: 'Basketball court', requests: 3, completed: 2 },
        { facility: 'Pavilion', requests: 2, completed: 1 },
        { facility: 'Function hall', requests: 1, completed: 1 },
      ],
      unpaidCharges: {},
    },
    {
      name: 'Blocks 05 to 08',
      maintenance: {
        categories: { Streetlights: 2, Water: 2, Drainage: 1, Trees: 1, Garbage: 1, Roads: 1, Animals: 1, 'Vacant lots': 1 },
        statuses: { new: 1, assigned: 1, inProgress: 1, resolved: 7 },
        resolveDays: 24,
      },
      incidents: {
        types: { 'Suspicious activity': 1, Noise: 1, 'Parking violation': 1, Vandalism: 1, Theft: 1, Trespassing: 0, 'Fire or hazard': 0 },
        severity: { High: 1, Medium: 2, Low: 2 },
        statuses: { review: 1, action: 2, closed: 2 },
      },
      reservations: [
        { facility: 'Clubhouse', requests: 5, completed: 4 },
        { facility: 'Basketball court', requests: 4, completed: 3 },
        { facility: 'Pavilion', requests: 2, completed: 1 },
        { facility: 'Function hall', requests: 1, completed: 1 },
      ],
      unpaidCharges: {},
    },
    {
      name: 'Blocks 09 to 12',
      maintenance: {
        categories: { Streetlights: 2, Water: 1, Drainage: 2, Trees: 1, Garbage: 1, Roads: 0, Animals: 1, 'Vacant lots': 0 },
        statuses: { new: 1, assigned: 0, inProgress: 2, resolved: 5 },
        resolveDays: 16,
      },
      incidents: {
        types: { 'Suspicious activity': 1, Noise: 1, 'Parking violation': 1, Vandalism: 0, Theft: 0, Trespassing: 1, 'Fire or hazard': 0 },
        severity: { High: 1, Medium: 1, Low: 2 },
        statuses: { review: 1, action: 2, closed: 1 },
      },
      reservations: [
        { facility: 'Clubhouse', requests: 5, completed: 4 },
        { facility: 'Basketball court', requests: 3, completed: 3 },
        { facility: 'Pavilion', requests: 3, completed: 3 },
        { facility: 'Function hall', requests: 1, completed: 0 },
      ],
      unpaidCharges: { Clubhouse: 1500 },
    },
  ],
};

const reportTabs = {
  maintenance: 'Maintenance concerns',
  incidents: 'Incident reports',
  reservations: 'Facility reservations',
};
const reportCategories = {
  maintenance: {
    label: 'Category',
    all: 'All categories',
    options: ['Streetlights', 'Water', 'Drainage', 'Trees', 'Garbage', 'Roads', 'Animals', 'Vacant lots'],
  },
  incidents: {
    label: 'Category',
    all: 'All types',
    options: ['Suspicious activity', 'Noise', 'Parking violation', 'Vandalism', 'Theft', 'Trespassing', 'Fire or hazard'],
  },
  reservations: {
    label: 'Facility',
    all: 'All facilities',
    options: Object.keys(concernsReservationsData.facilities),
  },
};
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

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(value);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-PH', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(value);
}

function scaled(value, factor) {
  return Math.max(0, Math.round(value * factor));
}

function sum(items, valueOf) {
  return items.reduce((total, item) => total + valueOf(item), 0);
}

function allocate(total, weights) {
  const entries = Object.entries(weights);
  const weightTotal = entries.reduce((value, [, weight]) => value + weight, 0);
  if (!total || !weightTotal) return Object.fromEntries(entries.map(([name]) => [name, 0]));
  const shares = entries.map(([name, weight]) => {
    const exact = total * weight / weightTotal;
    return { name, count: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let remaining = total - shares.reduce((value, item) => value + item.count, 0);
  shares.sort((left, right) => right.remainder - left.remainder);
  for (let index = 0; index < remaining; index += 1) shares[index % shares.length].count += 1;
  return Object.fromEntries(shares.map(({ name, count }) => [name, count]));
}

function summaryCard(label, value, note, icon, tint = 'tint-blue', warning = false) {
  return `<div class="col-12 col-sm-6 col-xl-3"><article class="card module-summary-card h-100${warning ? ' module-summary-card--warning' : ''}"><div class="card-body">
    <span class="module-summary-icon ${tint}"><i class="bi ${icon}" aria-hidden="true"></i></span>
    <span class="module-summary-label">${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong><small>${escapeHTML(note)}</small>
  </div></article></div>`;
}

function emptyRow(columns) {
  return `<tr><td class="concerns-report-empty" colspan="${columns}">No records for this selection.</td></tr>`;
}

function selectedBlocks(state) {
  return concernsReservationsData.blocks.filter((block) => state.block === 'All blocks' || block.name === state.block);
}

function maintenanceForBlock(block, factor, category) {
  const baseCategories = block.maintenance.categories;
  const selected = Object.entries(baseCategories).filter(([name]) => category === reportCategories.maintenance.all || name === category);
  const categories = Object.fromEntries(selected.map(([name, value]) => [name, scaled(value, factor)]));
  const reported = sum(Object.values(categories), Number);
  const baseReported = sum(selected, ([, value]) => value);
  const baseStatuses = block.maintenance.statuses;
  const baseOpen = baseStatuses.new + baseStatuses.assigned + baseStatuses.inProgress;
  const resolved = category === reportCategories.maintenance.all
    ? Math.min(reported, scaled(baseStatuses.resolved, factor))
    : Math.min(reported, Math.round(reported * (baseReported ? baseStatuses.resolved / baseReported : 0)));
  const open = Math.max(0, reported - resolved);
  const openWeights = category === reportCategories.maintenance.all
    ? {
      new: scaled(baseStatuses.new, factor),
      assigned: scaled(baseStatuses.assigned, factor),
      inProgress: scaled(baseStatuses.inProgress, factor),
    }
    : { new: baseStatuses.new, assigned: baseStatuses.assigned, inProgress: baseStatuses.inProgress };
  const statusCounts = allocate(open, openWeights);
  const daysPerResolvedConcern = baseStatuses.resolved ? block.maintenance.resolveDays / baseStatuses.resolved : 0;
  return {
    categories,
    reported,
    resolved,
    open,
    new: statusCounts.new || 0,
    assigned: statusCounts.assigned || 0,
    inProgress: statusCounts.inProgress || 0,
    resolveDays: resolved * daysPerResolvedConcern,
  };
}

function incidentForBlock(block, factor, incidentType) {
  const baseTypes = block.incidents.types;
  const selectedTypes = Object.entries(baseTypes).filter(([name]) => incidentType === reportCategories.incidents.all || name === incidentType);
  const types = Object.fromEntries(selectedTypes.map(([name, value]) => [name, scaled(value, factor)]));
  const reported = sum(Object.values(types), Number);
  const severity = allocate(reported, block.incidents.severity);
  const statuses = allocate(reported, block.incidents.statuses);
  return { types, reported, severity, statuses };
}

function reservationsForBlock(block, factor, facility) {
  const records = block.reservations.filter((item) => facility === reportCategories.reservations.all || item.facility === facility);
  return records.map((item) => {
    const requests = scaled(item.requests, factor);
    const completed = Math.min(requests, scaled(item.completed, factor));
    const charges = completed * concernsReservationsData.facilities[item.facility];
    const unpaid = Math.min(charges, scaled(block.unpaidCharges[item.facility] || 0, factor));
    return {
      facility: item.facility,
      requests,
      completed,
      cancelled: Math.max(0, requests - completed),
      charges,
      unpaid,
    };
  });
}

function currentReportKey(state) {
  return [state.tab, state.period, state.block, state.category].join('|');
}

function renderBars(mount, targetSelector, values, tint) {
  const element = mount.querySelector(targetSelector);
  const total = values.reduce((value, item) => value + item.count, 0);
  if (!values.length || !total) {
    element.innerHTML = '<p class="concerns-report-no-data mb-0">No records for this selection.</p>';
    return;
  }
  const maximum = Math.max(...values.map((item) => item.count));
  element.innerHTML = values.map((item) => `<div class="concerns-report-bar-row">
    <span class="concerns-report-bar-label">${escapeHTML(item.label)}</span>
    <span class="concerns-report-bar-track" aria-hidden="true"><span class="concerns-report-bar-fill ${tint}" style="width:${item.count / maximum * 100}%"></span></span>
    <span class="concerns-report-bar-count">${formatNumber(item.count)}</span>
  </div>`).join('');
}

function renderMaintenance(mount, state) {
  const profile = concernsReservationsData.periods[state.period];
  const blocks = selectedBlocks(state);
  const rows = blocks.map((block) => ({ block, metrics: maintenanceForBlock(block, profile.factor, state.category) }));
  const reported = sum(rows, (item) => item.metrics.reported);
  const resolved = sum(rows, (item) => item.metrics.resolved);
  const open = sum(rows, (item) => item.metrics.open);
  const resolveDays = sum(rows, (item) => item.metrics.resolveDays);
  const average = !resolved
    ? '—'
    : state.block === 'All blocks' && state.category === reportCategories.maintenance.all
      ? profile.averageResolutionDays.toFixed(1)
      : (resolveDays / resolved).toFixed(1);
  mount.querySelector('[data-maintenance-summary]').innerHTML = [
    summaryCard('Reported this month', formatNumber(reported), state.period, 'bi-inbox', 'tint-blue'),
    summaryCard('Resolved', formatNumber(resolved), 'Status recorded; repair not guaranteed', 'bi-check2-circle', 'tint-teal'),
    summaryCard('Still open', formatNumber(open), 'No resolution date recorded', 'bi-hourglass-split', 'tint-amber', true),
    summaryCard('Average days to resolve', average, 'Based on recorded dates', 'bi-clock-history', 'tint-violet'),
  ].join('');
  const categoryNames = state.category === reportCategories.maintenance.all
    ? Object.keys(concernsReservationsData.blocks[0].maintenance.categories)
    : [state.category];
  const categories = categoryNames.map((name) => ({
    label: name,
    count: sum(rows, (item) => item.metrics.categories[name] || 0),
  }));
  renderBars(mount, '[data-maintenance-bars]', categories.filter((item) => item.count > 0), 'concerns-bar-blue');

  const statusValues = [
    { label: 'New (unassigned)', key: 'new' },
    { label: 'Assigned', key: 'assigned' },
    { label: 'In progress', key: 'inProgress' },
    { label: 'Resolved', key: 'resolved' },
  ];
  mount.querySelector('[data-maintenance-status-rows]').innerHTML = reported
    ? `${statusValues.map((item) => `<tr><td>${item.label}</td><td class="text-end">${formatNumber(sum(rows, (row) => row.metrics[item.key]))}</td></tr>`).join('')}
      <tr class="concerns-report-total-row"><td>Total</td><td class="text-end">${formatNumber(reported)}</td></tr>`
    : emptyRow(2);
  const blockRows = rows.map(({ block, metrics }) => `<tr><td>${escapeHTML(block.name)}</td><td class="text-end">${formatNumber(metrics.reported)}</td><td class="text-end">${formatNumber(metrics.resolved)}</td><td class="text-end">${formatNumber(metrics.open)}</td></tr>`);
  mount.querySelector('[data-maintenance-block-rows]').innerHTML = reported
    ? `${blockRows.join('')}<tr class="concerns-report-total-row"><td>Total</td><td class="text-end">${formatNumber(reported)}</td><td class="text-end">${formatNumber(resolved)}</td><td class="text-end">${formatNumber(open)}</td></tr>`
    : emptyRow(4);
  const warning = mount.querySelector('[data-open-warning]');
  warning.hidden = state.tab !== 'maintenance' || open === 0;
  warning.textContent = open
    ? `${formatNumber(open)} open ${open === 1 ? 'concern is' : 'concerns are'} excluded from the average days to resolve.`
    : '';
}

function renderIncidents(mount, state) {
  const profile = concernsReservationsData.periods[state.period];
  const rows = selectedBlocks(state).map((block) => incidentForBlock(block, profile.factor, state.category));
  const reported = sum(rows, (item) => item.reported);
  const underReview = sum(rows, (item) => item.statuses.review || 0);
  const actionRecorded = sum(rows, (item) => item.statuses.action || 0);
  const closed = sum(rows, (item) => item.statuses.closed || 0);
  mount.querySelector('[data-incident-summary]').innerHTML = [
    summaryCard('Reported this month', formatNumber(reported), state.period, 'bi-clipboard2-pulse', 'tint-blue'),
    summaryCard('Under review', formatNumber(underReview), 'Awaiting documented follow-up', 'bi-hourglass-split', 'tint-amber', true),
    summaryCard('Action recorded', formatNumber(actionRecorded), 'Actions documented', 'bi-journal-check', 'tint-blue'),
    summaryCard('Closed', formatNumber(closed), 'Closure status recorded', 'bi-check2-circle', 'tint-teal'),
  ].join('');
  const incidentTypes = state.category === reportCategories.incidents.all
    ? Object.keys(concernsReservationsData.blocks[0].incidents.types)
    : [state.category];
  renderBars(mount, '[data-incident-bars]', incidentTypes.map((name) => ({
    label: name,
    count: sum(rows, (item) => item.types[name] || 0),
  })).filter((item) => item.count > 0), 'concerns-bar-teal');
  const severity = ['High', 'Medium', 'Low'].map((label) => ({
    label,
    count: sum(rows, (item) => item.severity[label] || 0),
  }));
  mount.querySelector('[data-incident-severity-rows]').innerHTML = reported
    ? `${severity.map((item) => `<tr><td>${item.label}</td><td class="text-end">${formatNumber(item.count)}</td></tr>`).join('')}
      <tr class="concerns-report-total-row"><td>Total</td><td class="text-end">${formatNumber(reported)}</td></tr>`
    : emptyRow(2);
}

function renderReservations(mount, state) {
  const profile = concernsReservationsData.periods[state.period];
  const rows = selectedBlocks(state).flatMap((block) => reservationsForBlock(block, profile.factor, state.category));
  const facilities = [...new Set(rows.map((item) => item.facility))].map((facility) => {
    const matching = rows.filter((item) => item.facility === facility);
    return {
      facility,
      requests: sum(matching, (item) => item.requests),
      completed: sum(matching, (item) => item.completed),
      cancelled: sum(matching, (item) => item.cancelled),
      charges: sum(matching, (item) => item.charges),
      unpaid: sum(matching, (item) => item.unpaid),
    };
  });
  const requests = sum(facilities, (item) => item.requests);
  const completed = sum(facilities, (item) => item.completed);
  const cancelled = sum(facilities, (item) => item.cancelled);
  const charges = sum(facilities, (item) => item.charges);
  const unpaid = sum(facilities, (item) => item.unpaid);
  mount.querySelector('[data-reservation-summary]').innerHTML = [
    summaryCard('Requests', formatNumber(requests), state.period, 'bi-calendar2-check', 'tint-blue'),
    summaryCard('Completed', formatNumber(completed), 'Completed reservations', 'bi-check2-circle', 'tint-teal'),
    summaryCard('Cancelled or declined', formatNumber(cancelled), 'Decision records retained', 'bi-calendar2-x', 'tint-blue'),
    summaryCard('Charges recorded', formatCurrency(charges), 'Charges only; not payment receipts', 'bi-receipt', 'tint-teal'),
  ].join('');
  const facilityBody = facilities.map((item) => `<tr><td>${escapeHTML(item.facility)}</td><td class="text-end">${formatNumber(item.requests)}</td><td class="text-end">${formatNumber(item.completed)}</td><td class="text-end">${formatNumber(item.cancelled)}</td><td class="text-end">${formatCurrency(item.charges)}</td></tr>`);
  mount.querySelector('[data-reservation-facility-rows]').innerHTML = requests
    ? `${facilityBody.join('')}<tr class="concerns-report-total-row"><td>Total</td><td class="text-end">${formatNumber(requests)}</td><td class="text-end">${formatNumber(completed)}</td><td class="text-end">${formatNumber(cancelled)}</td><td class="text-end">${formatCurrency(charges)}</td></tr>`
    : emptyRow(5);
  mount.querySelector('[data-reservation-payment-summary]').innerHTML = [
    { label: 'Charges recorded', value: formatCurrency(charges), warning: false },
    { label: 'Charges with recorded payment', value: formatCurrency(charges - unpaid), warning: false },
    { label: 'Charges without recorded payment', value: formatCurrency(unpaid), warning: true },
  ].map((item) => `<div class="concerns-report-payment-row${item.warning ? ' concerns-report-payment-row--warning' : ''}"><span>${item.label}</span><strong>${item.value}</strong></div>`).join('');
}

function renderFooter(mount, state) {
  const key = currentReportKey(state);
  const record = reportVersions.get(key);
  const generated = mount.querySelector('[data-report-generated]');
  const reviewed = mount.querySelector('[data-report-reviewed]');
  const markButton = mount.querySelector('[data-mark-reviewed]');
  const historyMount = mount.querySelector('[data-report-history]');
  if (!record) {
    generated.textContent = `Generated — · Period: ${state.period} · Prepared by: Community Admin`;
    reviewed.textContent = 'Reviewed by: Pending';
  } else {
    generated.textContent = `Generated ${formatDate(record.generatedAt)} · Period: ${state.period} · Prepared by: Community Admin · Version ${record.version}`;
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
  const previousModal = modalMount.querySelector('#concerns-report-review-modal');
  if (previousModal) {
    bootstrap.Modal.getInstance(previousModal)?.dispose();
    previousModal.remove();
  }
  const reviewModalElement = mount.querySelector('#concerns-report-review-modal');
  modalMount.append(reviewModalElement);
  const reviewModal = bootstrap.Modal.getOrCreateInstance(reviewModalElement);
  window.addEventListener('hashchange', () => {
    if (reviewModalElement.classList.contains('show')) reviewModal.hide();
  }, { once: true });

  const state = {
    tab: 'maintenance',
    role: 'Community Admin',
    period: 'November 2026',
    block: 'All blocks',
    category: reportCategories.maintenance.all,
  };
  const periodInput = mount.querySelector('[data-report-period]');
  const blockInput = mount.querySelector('[data-report-block]');
  const categoryInput = mount.querySelector('[data-report-category]');
  const categoryLabel = mount.querySelector('[data-category-label]');
  const content = mount.querySelector('[data-report-content]');
  const accessMessage = mount.querySelector('[data-report-access]');
  const generateButton = mount.querySelector('[data-generate-report]');
  const runStatus = mount.querySelector('[data-report-run-status]');
  const openWarning = mount.querySelector('[data-open-warning]');
  const reportFooter = mount.querySelector('[data-report-footer]');

  Object.keys(reportTabs).forEach((tab) => {
    const key = currentReportKey({ ...state, tab, category: reportCategories[tab].all });
    if (reportVersions.has(key)) return;
    const generatedAt = new Date();
    reportVersions.set(key, {
      version: 1,
      generatedAt,
      reviewedAt: null,
      auditTrail: [{ action: 'Generated', actor: 'Community Admin', at: generatedAt }],
    });
  });

  function updateCategoryOptions() {
    const config = reportCategories[state.tab];
    if (categoryInput.dataset.tab !== state.tab) {
      categoryInput.innerHTML = `<option>${escapeHTML(config.all)}</option>${config.options.map((option) => `<option>${escapeHTML(option)}</option>`).join('')}`;
      categoryInput.dataset.tab = state.tab;
      state.category = config.all;
    }
    categoryLabel.textContent = config.label;
    categoryInput.setAttribute('aria-label', config.label);
    categoryInput.value = state.category;
  }

  function render() {
    state.period = periodInput.value;
    state.block = blockInput.value;
    updateCategoryOptions();
    const isResident = state.role === 'Resident';
    const isStaff = state.role === 'Security personnel' || state.role === 'Maintenance staff';
    const allowedStaffTab = state.role === 'Security personnel' ? 'incidents' : 'maintenance';
    if (isStaff) state.tab = allowedStaffTab;
    content.hidden = isResident;
    accessMessage.hidden = !isResident;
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
    generateButton.hidden = isResident || isStaff || state.role !== 'Community Admin';
    mount.querySelector('[data-report-pdf]').hidden = isResident || isStaff;
    mount.querySelector('[data-report-csv]').hidden = isResident || isStaff;
    reportFooter.hidden = isResident;
    mount.querySelectorAll('[data-source-link]').forEach((link) => { link.hidden = isStaff; });
    openWarning.hidden = state.tab !== 'maintenance';
    renderMaintenance(mount, state);
    renderIncidents(mount, state);
    renderReservations(mount, state);
    renderFooter(mount, state);
  }

  mount.querySelector('[data-report-role]').addEventListener('change', (event) => {
    state.role = event.currentTarget.value;
    runStatus.textContent = '';
    if (state.role === 'Security personnel') state.tab = 'incidents';
    else if (state.role === 'Maintenance staff') state.tab = 'maintenance';
    else if (state.role === 'Resident') {
      state.tab = 'maintenance';
    }
    state.category = reportCategories[state.tab].all;
    render();
  });
  mount.querySelectorAll('[data-report-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      if (state.role === 'Security personnel' || state.role === 'Maintenance staff') return;
      state.tab = button.dataset.reportTab;
      state.category = reportCategories[state.tab].all;
      runStatus.textContent = '';
      render();
    });
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...mount.querySelectorAll('[data-report-tab]:not([hidden])')];
      const index = tabs.indexOf(button);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[next].click();
      tabs[next].focus();
    });
  });
  [periodInput, blockInput].forEach((input) => input.addEventListener('change', () => {
    runStatus.textContent = '';
    render();
  }));
  categoryInput.addEventListener('change', () => {
    state.category = categoryInput.value;
    runStatus.textContent = '';
    render();
  });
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
      const generatedAt = new Date();
      reportVersions.set(key, {
        version,
        generatedAt,
        reviewedAt: null,
        auditTrail: [
          ...(previous?.reviewedAt ? [{ action: 'Created new version after reviewed version', actor: 'Community Admin', at: generatedAt }] : []),
          { action: 'Generated', actor: 'Community Admin', at: generatedAt },
        ],
      });
      const elapsed = Math.max(.1, (performance.now() - startedAt) / 1000).toFixed(1);
      runStatus.textContent = `Report generated in ${elapsed} seconds${version > 1 ? ` · Version ${version}` : ''}.`;
      generateButton.disabled = false;
      generateButton.innerHTML = '<i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Generate report';
      render();
      window.kkToast?.(`Concerns and reservations report generated · Version ${version}.`);
    }, 420);
  });
  mount.querySelector('[data-report-pdf]').addEventListener('click', () => window.print());
  mount.querySelector('[data-report-csv]').addEventListener('click', () => {
    const panel = mount.querySelector(`[data-report-panel="${state.tab}"]`);
    const tables = [...panel.querySelectorAll('[data-report-export-table]')];
    if (!tables.length) throw new Error(`No export table is available for ${state.tab}.`);
    const lines = [];
    tables.forEach((table, tableIndex) => {
      if (tables.length > 1) {
        if (tableIndex) lines.push('');
        const heading = table.closest('.concerns-report-card')?.querySelector('h2')?.innerText || `Table ${tableIndex + 1}`;
        lines.push(`"${heading.replace(/"/g, '""')}"`);
      }
      [...table.rows].forEach((row) => {
        lines.push([...row.cells].map((cell) => {
          const value = cell.innerText.trim().replace(/\s+/g, ' ');
          const safeValue = /^[\t\r ]*[=+\-@]/.test(value) ? `'${value}` : value;
          return `"${safeValue.replace(/"/g, '""')}"`;
        }).join(','));
      });
    });
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `concerns-reservations-${state.tab}-${state.period.replace(/\s+/g, '-').toLowerCase()}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.kkToast?.('CSV report downloaded.');
  });

  const markButton = mount.querySelector('[data-mark-reviewed]');
  markButton.addEventListener('click', () => {
    const record = reportVersions.get(currentReportKey(state));
    if (!record || record.reviewedAt || state.role !== 'Officer') return;
    reviewModalElement.querySelector('[data-review-confirm-copy]').textContent = `Mark Version ${record.version} of ${reportTabs[state.tab]} for ${state.period} as reviewed?`;
    reviewModal.show();
  });
  reviewModalElement.querySelector('[data-confirm-review]').addEventListener('click', () => {
    const record = reportVersions.get(currentReportKey(state));
    if (!record || record.reviewedAt || state.role !== 'Officer') return;
    record.reviewedAt = new Date();
    record.auditTrail.push({ action: 'Marked as reviewed', actor: 'Secretary', at: record.reviewedAt });
    render();
    reviewModal.hide();
    window.kkToast?.(`Version ${record.version} marked as reviewed by Secretary.`);
  });

  render();
}

export { initModule };

const financialReportData = {
  blockNames: ['Blocks 01 to 04', 'Blocks 05 to 08', 'Blocks 09 to 12'],
  periods: {
    'November 2026': {
      billed: 1027200,
      collected: 842600,
      outstanding: 184200,
      pendingPayments: 1,
      blocks: [
        { name: 'Blocks 01 to 04', accounts: 168, billed: 403200, collected: 352800, outstanding: 50100, methods: { Cash: 120000, 'Bank transfer': 132800, 'E-wallet': 100000 }, aging: [{ label: 'Not yet due', amount: 18000, accounts: 8 }, { label: '1 to 30 days', amount: 22000, accounts: 10 }, { label: '31 to 60 days', amount: 8000, accounts: 4 }, { label: 'Over 60 days', amount: 2100, accounts: 1 }] },
        { name: 'Blocks 05 to 08', accounts: 140, billed: 336000, collected: 268800, outstanding: 67100, methods: { Cash: 85000, 'Bank transfer': 108800, 'E-wallet': 75000 }, aging: [{ label: 'Not yet due', amount: 20400, accounts: 9 }, { label: '1 to 30 days', amount: 25000, accounts: 10 }, { label: '31 to 60 days', amount: 10400, accounts: 5 }, { label: 'Over 60 days', amount: 1800, accounts: 1 }] },
        { name: 'Blocks 09 to 12', accounts: 120, billed: 288000, collected: 221000, outstanding: 67000, methods: { Cash: 65000, 'Bank transfer': 81000, 'E-wallet': 75000 }, aging: [{ label: 'Not yet due', amount: 24000, accounts: 9 }, { label: '1 to 30 days', amount: 24800, accounts: 10 }, { label: '31 to 60 days', amount: 12800, accounts: 4 }, { label: 'Over 60 days', amount: 14900, accounts: 6 }] },
      ],
      expenses: {
        total: 516300,
        approved: 497800,
        pending: 18500,
        categories: { Security: 210000, Maintenance: 122500, Utilities: 84300, Garbage: 63000, Admin: 36500 },
      },
      facilities: {
        reservations: 26,
        chargesRecorded: 29700,
        unpaid: 1500,
        rows: [
          { facility: 'Clubhouse', reservations: 11, charges: 16500, paid: 15000, unpaid: 1500 },
          { facility: 'Basketball court', reservations: 8, charges: 3200, paid: 3200, unpaid: 0 },
          { facility: 'Pavilion', reservations: 5, charges: 4000, paid: 4000, unpaid: 0 },
          { facility: 'Function hall', reservations: 2, charges: 6000, paid: 6000, unpaid: 0 },
        ],
      },
    },
    'October 2026': {
      billed: 1110000,
      collected: 910400,
      outstanding: 199600,
      pendingPayments: 0,
      blocks: [
        { name: 'Blocks 01 to 04', accounts: 168, billed: 435000, collected: 385000, outstanding: 50000, methods: { Cash: 130000, 'Bank transfer': 145000, 'E-wallet': 110000 }, aging: [{ label: 'Not yet due', amount: 17000, accounts: 8 }, { label: '1 to 30 days', amount: 21000, accounts: 10 }, { label: '31 to 60 days', amount: 9000, accounts: 4 }, { label: 'Over 60 days', amount: 3000, accounts: 1 }] },
        { name: 'Blocks 05 to 08', accounts: 140, billed: 350000, collected: 290000, outstanding: 60000, methods: { Cash: 90000, 'Bank transfer': 115000, 'E-wallet': 85000 }, aging: [{ label: 'Not yet due', amount: 20000, accounts: 9 }, { label: '1 to 30 days', amount: 24000, accounts: 10 }, { label: '31 to 60 days', amount: 12000, accounts: 5 }, { label: 'Over 60 days', amount: 4000, accounts: 2 }] },
        { name: 'Blocks 09 to 12', accounts: 120, billed: 325000, collected: 235400, outstanding: 89600, methods: { Cash: 70000, 'Bank transfer': 88000, 'E-wallet': 77400 }, aging: [{ label: 'Not yet due', amount: 25000, accounts: 10 }, { label: '1 to 30 days', amount: 30000, accounts: 12 }, { label: '31 to 60 days', amount: 18000, accounts: 8 }, { label: 'Over 60 days', amount: 16600, accounts: 7 }] },
      ],
      expenses: { total: 498700, approved: 498700, pending: 0, categories: { Security: 205000, Maintenance: 118700, Utilities: 78000, Garbage: 61000, Admin: 36000 } },
      facilities: {
        reservations: 26,
        chargesRecorded: 29700,
        unpaid: 0,
        rows: [
          { facility: 'Clubhouse', reservations: 9, charges: 13500, paid: 13500, unpaid: 0 },
          { facility: 'Basketball court', reservations: 10, charges: 4000, paid: 4000, unpaid: 0 },
          { facility: 'Pavilion', reservations: 4, charges: 3200, paid: 3200, unpaid: 0 },
          { facility: 'Function hall', reservations: 3, charges: 9000, paid: 9000, unpaid: 0 },
        ],
      },
    },
    'September 2026': {
      billed: 1082000,
      collected: 887200,
      outstanding: 194800,
      pendingPayments: 0,
      blocks: [
        { name: 'Blocks 01 to 04', accounts: 168, billed: 420000, collected: 370000, outstanding: 50000, methods: { Cash: 125000, 'Bank transfer': 135000, 'E-wallet': 110000 }, aging: [{ label: 'Not yet due', amount: 16500, accounts: 8 }, { label: '1 to 30 days', amount: 22000, accounts: 10 }, { label: '31 to 60 days', amount: 8500, accounts: 4 }, { label: 'Over 60 days', amount: 3000, accounts: 1 }] },
        { name: 'Blocks 05 to 08', accounts: 140, billed: 344000, collected: 280000, outstanding: 64000, methods: { Cash: 88000, 'Bank transfer': 110000, 'E-wallet': 82000 }, aging: [{ label: 'Not yet due', amount: 20000, accounts: 9 }, { label: '1 to 30 days', amount: 25000, accounts: 10 }, { label: '31 to 60 days', amount: 13000, accounts: 5 }, { label: 'Over 60 days', amount: 6000, accounts: 2 }] },
        { name: 'Blocks 09 to 12', accounts: 120, billed: 318000, collected: 237200, outstanding: 80800, methods: { Cash: 67000, 'Bank transfer': 91200, 'E-wallet': 79000 }, aging: [{ label: 'Not yet due', amount: 26000, accounts: 10 }, { label: '1 to 30 days', amount: 31000, accounts: 12 }, { label: '31 to 60 days', amount: 16000, accounts: 7 }, { label: 'Over 60 days', amount: 7800, accounts: 3 }] },
      ],
      expenses: { total: 530100, approved: 530100, pending: 0, categories: { Security: 212500, Maintenance: 121500, Utilities: 86200, Garbage: 72000, Admin: 37900 } },
      facilities: {
        reservations: 20,
        chargesRecorded: 20700,
        unpaid: 0,
        rows: [
          { facility: 'Clubhouse', reservations: 7, charges: 10500, paid: 10500, unpaid: 0 },
          { facility: 'Basketball court', reservations: 6, charges: 2400, paid: 2400, unpaid: 0 },
          { facility: 'Pavilion', reservations: 6, charges: 4800, paid: 4800, unpaid: 0 },
          { facility: 'Function hall', reservations: 1, charges: 3000, paid: 3000, unpaid: 0 },
        ],
      },
    },
  },
  expenseRecords: [
    { number: 'EXP-1108', payee: 'Guard agency', category: 'Security', amount: 105000, date: 'Nov 28, 2026', status: 'Recorded as paid' },
    { number: 'EXP-1110', payee: 'Aster Water District', category: 'Utilities', amount: 42300, date: 'Nov 13, 2026', status: 'Approved' },
    { number: 'EXP-1112', payee: 'Brightline Electrical', category: 'Maintenance', amount: 18500, date: 'Nov 11, 2026', status: 'Pending approval' },
    { number: 'EXP-1107', payee: 'GreenPath Waste Services', category: 'Garbage', amount: 63000, date: 'Nov 4, 2026', status: 'Recorded as paid' },
    { number: 'EXP-1111', payee: 'Aster Gate Systems', category: 'Maintenance', amount: 48000, date: 'Nov 18, 2026', status: 'Approved' },
    { number: 'EXP-1105', payee: 'Northstar Facilities Supply', category: 'Security', amount: 12000, date: 'Nov 6, 2026', status: 'Recorded as paid' },
  ],
  monthlyComparison: [
    { month: 'November 2026', collected: 842600, expenses: 516300 },
    { month: 'October 2026', collected: 910400, expenses: 498700 },
    { month: 'September 2026', collected: 887200, expenses: 530100 },
    { month: 'August 2026', collected: 861500, expenses: 505800 },
    { month: 'July 2026', collected: 878900, expenses: 491200 },
    { month: 'June 2026', collected: 829300, expenses: 487500 },
  ],
};

const reportTypes = {
  collections: 'Collections and balances',
  expenses: 'Expense report',
  comparison: 'Collections vs expenses',
  facilities: 'Facility charges',
};
const reportVersions = new Map();
const archivedVersions = new Map();

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;
}

function formatPercent(value) {
  return `${Math.round(Number(value || 0))}%`;
}

function dateLabel(value) {
  return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(value);
}

function dateTimeLabel(value) {
  return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(value);
}

function monthRecords(period) {
  if (financialReportData.periods[period]) return [financialReportData.periods[period]];
  if (period === 'Q4 2026') return [financialReportData.periods['November 2026'], financialReportData.periods['October 2026']];
  if (period === 'Year 2026') {
    return ['November 2026', 'October 2026', 'September 2026'].map((month) => financialReportData.periods[month]);
  }
  return [];
}

function aggregatePeriod(period) {
  const months = monthRecords(period);
  if (!months.length) return null;
  if (months.length === 1) return months[0];
  const sum = (getValue) => months.reduce((total, item) => total + getValue(item), 0);
  const blockNames = financialReportData.blockNames;
  const blocks = blockNames.map((name) => {
    const records = months.map((item) => item.blocks.find((block) => block.name === name)).filter(Boolean);
    const billed = records.reduce((total, item) => total + item.billed, 0);
    const collected = records.reduce((total, item) => total + item.collected, 0);
    const outstanding = records.reduce((total, item) => total + item.outstanding, 0);
    const methods = Object.fromEntries(['Cash', 'Bank transfer', 'E-wallet'].map((method) => [
      method, records.reduce((total, item) => total + item.methods[method], 0),
    ]));
    const aging = records[0].aging.map((bucket, index) => ({
      label: bucket.label,
      amount: records.reduce((total, item) => total + item.aging[index].amount, 0),
      accounts: records.reduce((total, item) => total + item.aging[index].accounts, 0),
    }));
    return { name, accounts: Math.max(...records.map((item) => item.accounts)), billed, collected, outstanding, methods, aging };
  });
  const categories = Object.fromEntries(Object.keys(months[0].expenses.categories).map((category) => [
    category, months.reduce((total, item) => total + item.expenses.categories[category], 0),
  ]));
  const facilities = financialReportData.periods['November 2026'].facilities.rows.map((row) => {
    const items = months.map((item) => item.facilities.rows.find((facility) => facility.facility === row.facility)).filter(Boolean);
    return Object.assign({}, row, {
      reservations: items.reduce((total, item) => total + item.reservations, 0),
      charges: items.reduce((total, item) => total + item.charges, 0),
      paid: items.reduce((total, item) => total + item.paid, 0),
      unpaid: items.reduce((total, item) => total + item.unpaid, 0),
    });
  });
  return {
    billed: sum((item) => item.billed),
    collected: sum((item) => item.collected),
    outstanding: sum((item) => item.outstanding),
    pendingPayments: sum((item) => item.pendingPayments),
    blocks,
    expenses: {
      total: sum((item) => item.expenses.total),
      approved: sum((item) => item.expenses.approved),
      pending: sum((item) => item.expenses.pending),
      categories,
    },
    facilities: {
      reservations: sum((item) => item.facilities.reservations),
      chargesRecorded: sum((item) => item.facilities.chargesRecorded),
      unpaid: sum((item) => item.facilities.unpaid),
      rows: facilities,
    },
  };
}

function makeSummaryCard(label, value, note, icon, tint = 'tint-blue', warning = false) {
  return `<div class="col-12 col-sm-6 col-xl-3"><article class="card module-summary-card h-100${warning ? ' module-summary-card--warning' : ''}"><div class="card-body">
    <span class="module-summary-icon ${tint}"><i class="bi ${icon}" aria-hidden="true"></i></span>
    <span class="module-summary-label">${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong><small>${escapeHTML(note)}</small>
  </div></article></div>`;
}

function emptyTableRow(columnCount) {
  return `<tr><td class="financial-report-empty" colspan="${columnCount}">No recorded transactions for this period.</td></tr>`;
}

function sumRows(rows, key) {
  return rows.reduce((total, row) => total + Number(row[key] || 0), 0);
}

function getSelectedBlocks(report, state) {
  if (state.block === 'All blocks') return report.blocks;
  return report.blocks.filter((block) => block.name === state.block);
}

function getSelectedMethodTotal(blocks, method) {
  if (method === 'All') return sumRows(blocks, 'collected');
  return blocks.reduce((total, block) => total + Number(block.methods[method] || 0), 0);
}

function renderCollectionReport(mount, report, state) {
  const blocks = getSelectedBlocks(report, state);
  const billed = sumRows(blocks, 'billed');
  const collected = getSelectedMethodTotal(blocks, state.method);
  const outstanding = sumRows(blocks, 'outstanding');
  const rate = billed ? (collected / billed) * 100 : 0;
  mount.querySelector('[data-collection-summary]').innerHTML = [
    makeSummaryCard('Billed', formatCurrency(billed), `${state.period} billing${state.block === 'All blocks' ? '' : ` · ${state.block}`}`, 'bi-receipt', 'tint-blue'),
    makeSummaryCard('Collected', formatCurrency(collected), state.method === 'All' ? 'Confirmed payments' : `Confirmed · ${state.method}`, 'bi-cash-stack', 'tint-teal'),
    makeSummaryCard('Collection rate', formatPercent(rate), 'Collected against billed amount', 'bi-graph-up-arrow', 'tint-green'),
    makeSummaryCard('Outstanding', formatCurrency(outstanding), 'From billing records', 'bi-hourglass-split', 'tint-amber', true),
  ].join('');
  const totalCollected = getSelectedMethodTotal(blocks, state.method);
  const rows = blocks.map((block) => {
    const blockCollected = getSelectedMethodTotal([block], state.method);
    return `<tr><td>${escapeHTML(block.name)}</td><td class="text-end">${block.accounts.toLocaleString('en-PH')}</td><td class="text-end">${formatCurrency(block.billed)}</td><td class="text-end">${formatCurrency(blockCollected)}</td><td class="text-end">${formatPercent(block.billed ? blockCollected / block.billed * 100 : 0)}</td></tr>`;
  });
  if (rows.length) {
    rows.push(`<tr class="financial-report-total-row"><td>Total</td><td class="text-end">${blocks.reduce((total, block) => total + block.accounts, 0).toLocaleString('en-PH')}</td><td class="text-end">${formatCurrency(billed)}</td><td class="text-end">${formatCurrency(totalCollected)}</td><td class="text-end">${formatPercent(rate)}</td></tr>`);
  }
  mount.querySelector('[data-collections-rows]').innerHTML = rows.join('') || emptyTableRow(5);

  const bucketMap = new Map();
  blocks.forEach((block) => block.aging.forEach((bucket) => {
    const current = bucketMap.get(bucket.label) || { amount: 0, accounts: 0 };
    current.amount += bucket.amount;
    current.accounts += bucket.accounts;
    bucketMap.set(bucket.label, current);
  }));
  const aging = ['Not yet due', '1 to 30 days', '31 to 60 days', 'Over 60 days'];
  mount.querySelector('[data-aging-cards]').innerHTML = aging.map((label) => {
    const bucket = bucketMap.get(label) || { amount: 0, accounts: 0 };
    return `<article class="financial-aging-card"><span>${label}</span><strong>${formatCurrency(bucket.amount)}</strong><small>${bucket.accounts} accounts</small></article>`;
  }).join('');
}

function renderExpenseReport(mount, report, state) {
  const category = state.category;
  const categoryTotal = category === 'All categories' ? report.expenses.total : report.expenses.categories[category] || 0;
  const pending = category === 'All categories' || category === 'Maintenance' ? report.expenses.pending : 0;
  const approved = categoryTotal - pending;
  mount.querySelector('[data-expense-summary]').innerHTML = [
    makeSummaryCard('Total expenses', formatCurrency(categoryTotal), category === 'All categories' ? 'Recorded and pending approval' : category, 'bi-receipt', 'tint-blue'),
    makeSummaryCard('Approved or recorded as paid', formatCurrency(approved), 'Recorded expense entries', 'bi-check2-circle', 'tint-teal'),
    makeSummaryCard('Pending approval', formatCurrency(pending), 'Not yet approved', 'bi-hourglass-split', 'tint-amber', true),
  ].join('');
  const categories = Object.entries(report.expenses.categories).filter(([name]) => category === 'All categories' || category === name);
  const maxAmount = Math.max(1, ...categories.map(([, amount]) => amount));
  mount.querySelector('[data-expense-bars]').innerHTML = categories.map(([name, amount]) => `
    <div class="financial-report-bar-row">
      <span>${escapeHTML(name)}</span>
      <span class="financial-report-bar-track" role="img" aria-label="${escapeHTML(name)} ${formatCurrency(amount)}"><span class="financial-report-bar-fill" style="width:${Math.round(amount / maxAmount * 100)}%"></span></span>
      <strong>${formatCurrency(amount)}</strong>
    </div>`).join('');
  const records = financialReportData.expenseRecords.filter((record) => category === 'All categories' || record.category === category);
  mount.querySelector('[data-expense-rows]').innerHTML = records.length
    ? records.map((record) => {
      const statusClass = record.status === 'Pending approval' ? 'financial-report-status--pending'
        : record.status === 'Approved' ? 'financial-report-status--approved' : '';
      return `<tr><td><strong>${escapeHTML(record.number)}</strong></td><td>${escapeHTML(record.payee)}</td><td>${escapeHTML(record.category)}</td><td class="text-end">${formatCurrency(record.amount)}</td><td>${escapeHTML(record.date)}</td><td><span class="financial-report-status ${statusClass}">${escapeHTML(record.status)}</span></td></tr>`;
    }).join('')
    : emptyTableRow(6);
}

function renderComparisonReport(mount, report) {
  const difference = report.collected - report.expenses.total;
  mount.querySelector('[data-comparison-summary]').innerHTML = [
    makeSummaryCard('Collected', formatCurrency(report.collected), 'Confirmed payments', 'bi-cash-stack', 'tint-teal'),
    makeSummaryCard('Expenses', formatCurrency(report.expenses.total), 'Recorded expense summaries', 'bi-receipt', 'tint-blue'),
    makeSummaryCard('Collections minus expenses', formatCurrency(difference), 'Summary of recorded transactions', 'bi-graph-up-arrow', 'tint-green'),
  ].join('');
  const maxAmount = Math.max(...financialReportData.monthlyComparison.flatMap((item) => [item.collected, item.expenses]));
  mount.querySelector('[data-financial-chart]').innerHTML = financialReportData.monthlyComparison.map((item) => {
    const shortMonth = item.month.replace(' 2026', '');
    return `<div class="financial-chart-row" aria-label="${escapeHTML(item.month)}: collected ${formatCurrency(item.collected)}, expenses ${formatCurrency(item.expenses)}">
      <span class="financial-chart-month">${escapeHTML(shortMonth)}</span>
      <span class="financial-chart-bars">
        <span class="financial-chart-track"><span class="financial-chart-fill financial-chart-fill--collected" style="width:${Math.round(item.collected / maxAmount * 100)}%"></span></span>
        <span class="financial-chart-track"><span class="financial-chart-fill financial-chart-fill--expenses" style="width:${Math.round(item.expenses / maxAmount * 100)}%"></span></span>
      </span>
      <span class="financial-chart-value">${formatCurrency(item.collected)}</span>
    </div>`;
  }).join('');
  mount.querySelector('[data-comparison-rows]').innerHTML = financialReportData.monthlyComparison.map((item) => `
    <tr><td>${escapeHTML(item.month)}</td><td class="text-end">${formatCurrency(item.collected)}</td><td class="text-end">${formatCurrency(item.expenses)}</td><td class="text-end">${formatCurrency(item.collected - item.expenses)}</td></tr>`).join('');
}

function renderFacilityReport(mount, report) {
  mount.querySelector('[data-facility-summary]').innerHTML = [
    makeSummaryCard('Reservations with charges', report.facilities.reservations.toLocaleString('en-PH'), 'Completed reservations', 'bi-calendar2-check', 'tint-blue'),
    makeSummaryCard('Charges recorded', formatCurrency(report.facilities.chargesRecorded), 'From Reservation Records', 'bi-receipt', 'tint-teal'),
    makeSummaryCard('Charges without recorded payment', formatCurrency(report.facilities.unpaid), 'Treasurer can record payment', 'bi-hourglass-split', 'tint-amber', true),
  ].join('');
  mount.querySelector('[data-facility-rows]').innerHTML = report.facilities.rows.length
    ? report.facilities.rows.map((item) => `<tr><td>${escapeHTML(item.facility)}</td><td class="text-end">${item.reservations.toLocaleString('en-PH')}</td><td class="text-end">${formatCurrency(item.charges)}</td><td class="text-end">${formatCurrency(item.paid)}</td><td class="text-end">${formatCurrency(item.unpaid)}</td></tr>`).join('')
    : emptyTableRow(5);
}

function reportKey(state) {
  return [
    state.tab,
    state.period,
    state.tab === 'collections' ? state.block : '',
    state.tab === 'collections' ? state.method : '',
    state.tab === 'expenses' ? state.category : '',
  ].join('|');
}

function periodForState(state) {
  return aggregatePeriod(state.period);
}

function renderFooter(mount, state) {
  const key = reportKey(state);
  const record = reportVersions.get(key);
  const generated = mount.querySelector('[data-report-generated]');
  const reviewed = mount.querySelector('[data-report-reviewed]');
  const markButton = mount.querySelector('[data-mark-reviewed]');
  const historyMount = mount.querySelector('[data-report-history]');
  const accessDenied = state.role === 'Resident';
  if (!record) {
    generated.textContent = `Generated — · Period: ${state.period} · Prepared by: Treasurer`;
    reviewed.textContent = 'Reviewed by: Pending';
  } else {
    generated.textContent = `Generated ${dateLabel(record.generatedAt)} · Period: ${state.period} · Prepared by: Treasurer · Version ${record.version}`;
    reviewed.textContent = record.reviewedAt
      ? `Reviewed by: Auditor · ${dateTimeLabel(record.reviewedAt)}`
      : 'Reviewed by: Pending';
  }
  markButton.hidden = accessDenied || state.role !== 'Auditor' || !record || Boolean(record.reviewedAt);
  const archived = archivedVersions.get(key) || [];
  const history = [
    ...archived.flatMap((item) => item.auditTrail.map((entry) => ({ ...entry, version: item.version }))),
    ...(record?.auditTrail || []).map((entry) => ({ ...entry, version: record.version })),
  ];
  historyMount.hidden = history.length === 0;
  historyMount.innerHTML = history.length
    ? `<strong>Audit history</strong><ul>${history.map((item) => `<li>Version ${item.version} · ${escapeHTML(item.action)} by ${escapeHTML(item.actor)} · ${escapeHTML(dateTimeLabel(item.at))}</li>`).join('')}</ul>`
    : '';
}

function getCurrentSnapshotKey(state) {
  return reportKey(state);
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  const oldModal = modalMount.querySelector('#financial-report-review-modal');
  if (oldModal) {
    bootstrap.Modal.getInstance(oldModal)?.dispose();
    oldModal.remove();
  }
  const reviewModalElement = mount.querySelector('#financial-report-review-modal');
  modalMount.append(reviewModalElement);
  const reviewModal = bootstrap.Modal.getOrCreateInstance(reviewModalElement);
  const state = {
    tab: 'collections',
    role: 'Treasurer',
    period: 'November 2026',
    block: 'All blocks',
    method: 'All',
    category: 'All categories',
  };
  const defaultKey = getCurrentSnapshotKey(state);
  reportVersions.set(defaultKey, {
    version: 1,
    generatedAt: new Date(),
    reviewedAt: null,
    auditTrail: [{ action: 'Generated', actor: 'Treasurer', at: new Date() }],
  });

  const content = mount.querySelector('[data-report-content]');
  const accessMessage = mount.querySelector('[data-report-access]');
  const runStatus = mount.querySelector('[data-report-run-status]');
  const generateButton = mount.querySelector('[data-generate-report]');
  const periodSelect = mount.querySelector('[data-report-period]');
  const blockSelect = mount.querySelector('[data-report-block]');
  const methodSelect = mount.querySelector('[data-report-method]');
  const categorySelect = mount.querySelector('[data-report-category]');

  function render() {
    state.period = periodSelect.value;
    state.block = blockSelect.value;
    state.method = methodSelect.value;
    state.category = categorySelect.value;
    const resident = state.role === 'Resident';
    content.hidden = resident;
    accessMessage.hidden = !resident;
    mount.querySelector('[data-method-filter]').hidden = state.tab !== 'collections';
    mount.querySelector('[data-category-filter]').hidden = state.tab !== 'expenses';
    mount.querySelectorAll('[data-report-tab]').forEach((button) => {
      const active = button.dataset.reportTab === state.tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    mount.querySelectorAll('[data-report-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.reportPanel !== state.tab;
    });
    mount.querySelector('[data-block-filter-note]').hidden = state.tab === 'collections';
    const coverageNote = mount.querySelector('[data-period-coverage]');
    coverageNote.textContent = state.period === 'Q4 2026'
      ? 'Q4 preview uses October–November sample records; December transactions are not included.'
      : state.period === 'Year 2026'
        ? 'Year preview includes the September–November sample periods available in this prototype.'
        : '';
    coverageNote.hidden = !coverageNote.textContent;
    generateButton.hidden = resident || state.role !== 'Treasurer';
    mount.querySelector('[data-report-pdf]').hidden = resident;
    mount.querySelector('[data-report-csv]').hidden = resident;
    const report = periodForState(state);
    if (report) {
      renderCollectionReport(mount, report, state);
      renderExpenseReport(mount, report, state);
      renderComparisonReport(mount, report);
      renderFacilityReport(mount, report);
      mount.querySelector('[data-pending-warning]').hidden = !report.pendingPayments;
      mount.querySelector('[data-pending-warning]').textContent = report.pendingPayments
        ? `${report.pendingPayments} pending ${report.pendingPayments === 1 ? 'payment is' : 'payments are'} excluded from this report.`
        : '';
    } else {
      mount.querySelector('[data-collections-rows]').innerHTML = emptyTableRow(5);
      mount.querySelector('[data-expense-rows]').innerHTML = emptyTableRow(6);
      mount.querySelector('[data-facility-rows]').innerHTML = emptyTableRow(5);
      mount.querySelector('[data-pending-warning]').hidden = true;
    }
    renderFooter(mount, state);
  }

  mount.querySelector('[data-report-role]').addEventListener('change', (event) => {
    state.role = event.currentTarget.value;
    runStatus.textContent = '';
    render();
  });
  mount.querySelectorAll('[data-report-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      state.tab = button.dataset.reportTab;
      runStatus.textContent = '';
      render();
    });
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...mount.querySelectorAll('[data-report-tab]')];
      const currentIndex = tabs.indexOf(button);
      const nextIndex = event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1
          : (currentIndex + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[nextIndex].click();
      tabs[nextIndex].focus();
    });
  });
  [periodSelect, blockSelect, methodSelect, categorySelect].forEach((select) => {
    select.addEventListener('change', () => {
      runStatus.textContent = '';
      render();
    });
  });

  mount.querySelector('[data-report-filter-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.role !== 'Treasurer') return;
    const key = getCurrentSnapshotKey(state);
    generateButton.disabled = true;
    generateButton.innerHTML = '<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Generating…';
    runStatus.textContent = 'Generating report…';
    const startedAt = performance.now();
    window.setTimeout(() => {
      const previous = reportVersions.get(key);
      const version = previous ? previous.version + (previous.reviewedAt ? 1 : 0) : 1;
      if (previous?.reviewedAt) {
        const history = archivedVersions.get(key) || [];
        history.push({ version: previous.version, reviewedAt: previous.reviewedAt, auditTrail: previous.auditTrail.slice() });
        archivedVersions.set(key, history);
      }
      reportVersions.set(key, {
        version,
        generatedAt: new Date(),
        reviewedAt: null,
        auditTrail: [
          ...(previous?.reviewedAt ? [{ action: 'Created new version after reviewed version', actor: 'Treasurer', at: new Date() }] : []),
          { action: 'Generated', actor: 'Treasurer', at: new Date() },
        ],
      });
      const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000).toFixed(1);
      runStatus.textContent = `Report generated in ${elapsed} seconds${version > 1 ? ` · Version ${version}` : ''}.`;
      generateButton.disabled = false;
      generateButton.innerHTML = '<i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Generate report';
      render();
      window.kkToast?.(`Financial report generated · Version ${version}.`);
    }, 420);
  });

  mount.querySelector('[data-report-pdf]').addEventListener('click', () => window.print());
  mount.querySelector('[data-report-csv]').addEventListener('click', () => {
    const table = mount.querySelector(`[data-report-panel="${state.tab}"] [data-report-export-table]`);
    if (!table) throw new Error(`No export table is available for ${state.tab}.`);
    const csvRows = [...table.rows].map((row) => [...row.cells].map((cell) => {
      const value = cell.innerText.trim().replace(/\s+/g, ' ');
      return `"${value.replace(/"/g, '""')}"`;
    }).join(','));
    const csv = `\uFEFF${csvRows.join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeType = reportTypes[state.tab].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const safePeriod = state.period.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    link.href = url;
    link.download = `financial-${safeType}-${safePeriod}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.kkToast?.('CSV report downloaded.');
  });

  const markReviewedButton = mount.querySelector('[data-mark-reviewed]');
  markReviewedButton.addEventListener('click', () => {
    const record = reportVersions.get(getCurrentSnapshotKey(state));
    if (!record || record.reviewedAt || state.role !== 'Auditor') return;
    reviewModalElement.querySelector('[data-review-confirm-copy]').textContent = `Mark Version ${record.version} of ${reportTypes[state.tab]} for ${state.period} as reviewed?`;
    reviewModal.show();
  });
  reviewModalElement.querySelector('[data-confirm-review]').addEventListener('click', () => {
    const key = getCurrentSnapshotKey(state);
    const record = reportVersions.get(key);
    if (!record || record.reviewedAt || state.role !== 'Auditor') return;
    record.reviewedAt = new Date();
    record.auditTrail.push({ action: 'Marked as reviewed', actor: 'Auditor', at: record.reviewedAt });
    render();
    reviewModal.hide();
    window.kkToast?.(`Version ${record.version} marked as reviewed.`);
  });

  render();
}

export { initModule };

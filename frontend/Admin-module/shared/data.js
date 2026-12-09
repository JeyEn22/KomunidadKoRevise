const STORAGE_KEY = 'komunidadko.election-preview.v1';

const dashboard = {
  today: '2026-12-09',
  summary: {
    collected: 842600,
    collectionPercent: 82,
    billed: 1026800,
    outstanding: 184200,
    outstandingAccounts: 116,
    openConcerns: 8,
    unassignedConcerns: 3,
    visitorsToday: 47,
    visitorsInside: 12,
  },
  attention: [
    { label: 'Payments pending verification', count: 12, route: 'financial/payments' },
    { label: 'Expenses pending approval', count: 5, route: 'financial/expenses' },
    { label: 'Reservation requests to review', count: 6, route: 'reservations/requests' },
    { label: 'Unassigned concerns', count: 3, route: 'concerns/maintenance' },
    { label: 'Tenant registrations pending', count: 9, route: 'residents/households' },
    { label: 'Accounts for delinquency review', count: 23, route: 'financial/delinquency' },
  ],
  collections: [
    { month: 'Sep 2026', collected: 887200, expenses: 530100 },
    { month: 'Oct 2026', collected: 910400, expenses: 498700 },
    { month: 'Nov 2026', collected: 842600, expenses: 516300 },
  ],
  concerns: [
    { id: 'MR-0231', title: 'Damaged streetlight', status: 'High' },
    { id: 'MR-0229', title: 'Leaking water line', status: 'In progress' },
    { id: 'MR-0226', title: 'Tree needs pruning', status: 'Assigned' },
  ],
  reservations: [
    { name: 'Pavilion', date: 'Dec 12', status: 'Pending' },
    { name: 'Basketball court', date: 'Dec 14', status: 'Approved' },
    { name: 'Clubhouse', date: 'Dec 20', status: 'Pending' },
  ],
  announcements: [
    { title: 'Water service advisory', date: 'Dec 6' },
    { title: 'Holiday market this weekend', date: 'Dec 5' },
    { title: 'Gate schedule for holidays', date: 'Dec 4' },
  ],
};

const initialElection = {
  title: '2027 Board of Directors election',
  active: true,
  phaseOverride: '',
  schedule: {
    filingStart: '2027-01-05',
    filingEnd: '2027-01-15',
    forumDate: '2027-01-25',
    forumLocation: 'Aster Grove Clubhouse',
    electionDate: '2027-02-08',
    electionStart: '09:00',
    electionEnd: '16:00',
    electionLocation: 'Aster Grove Clubhouse',
    resultsNote: 'After official count',
  },
  candidates: [],
  resultDocument: null,
  auditTrail: [],
};
const sampleCandidates = [
  { id: 'candidate-elena-reyes', name: 'Elena Reyes', position: 'President', block: '04', lot: '12', platform: 'Transparent communication and steady, responsible maintenance planning.', status: 'Qualified' },
  { id: 'candidate-paolo-garcia', name: 'Paolo Garcia', position: 'President', block: '09', lot: '03', platform: 'Clear financial reporting and practical community improvements.', status: 'Qualified' },
  { id: 'candidate-nina-cruz', name: 'Nina Cruz', position: 'Treasurer', block: '02', lot: '18', platform: 'Accessible financial summaries and timely dues updates.', status: 'For committee review' },
  { id: 'candidate-ramon-dizon', name: 'Ramon Dizon', position: 'Director', block: '11', lot: '07', platform: 'Consistent follow-through on shared facilities and resident concerns.', status: 'Filed' },
];

export const homeownerRecords = [
  {
    id: 'AG-114', name: 'Sofia Cruz', residenceType: 'Owner-resident', status: 'Active',
    properties: [{ block: '04', lot: '19', occupancy: 'Owner-occupied' }], householdCount: 4,
    mobile: '+63 917 555 0142', email: 'sofia.cruz@example.test', emergencyContact: 'On file',
    registeredAt: '2024-06-14', duesBalance: 0, concerns: 1, reservations: '1 pending', stickers: '1 active',
    members: [
      { name: 'Sofia Cruz', relation: 'Self', role: 'Household head', phone: '+63 917 555 0142' },
      { name: 'Mia Cruz', relation: 'Spouse', role: 'Member', phone: '' },
      { name: 'Leo Cruz', relation: 'Child', role: 'Member', phone: '' },
      { name: 'Ana Cruz', relation: 'Child', role: 'Member', phone: '' },
    ],
    history: [{ date: 'Jun 14, 2024', by: 'Maria Lopez', change: 'Homeowner profile registered', reason: 'Initial community onboarding.' }],
  },
  {
    id: 'AG-118', name: 'Marco Tan', residenceType: 'Owner-resident', status: 'Active',
    properties: [{ block: '08', lot: '03', occupancy: 'Owner-occupied' }], householdCount: 3,
    mobile: '+63 905 555 0128', email: 'marco.tan@example.test', emergencyContact: 'On file',
    registeredAt: '2024-07-02', duesBalance: 2400, concerns: 0, reservations: '0 pending', stickers: '1 active',
    members: [
      { name: 'Marco Tan', relation: 'Self', role: 'Household head', phone: '+63 905 555 0128' },
      { name: 'Liza Tan', relation: 'Spouse', role: 'Member', phone: '' },
      { name: 'Miko Tan', relation: 'Child', role: 'Member', phone: '' },
    ],
    history: [{ date: 'Jul 2, 2024', by: 'Maria Lopez', change: 'Homeowner profile registered', reason: 'Initial community onboarding.' }],
  },
  {
    id: 'AG-102', name: 'Maria Santos', residenceType: 'Non-resident owner', status: 'Active',
    properties: [
      { block: '02', lot: '11', occupancy: 'Tenant-occupied', tenant: 'Ana Villanueva' },
      { block: '12', lot: '08', occupancy: 'Tenant-occupied', tenant: 'James Reyes' },
    ],
    householdCount: 0, mobile: '+63 917 555 0180', email: 'maria.santos@example.test',
    emergencyContact: 'On file', registeredAt: '2023-10-19', duesBalance: 4800, concerns: 0,
    reservations: '0 pending', stickers: '0 active', members: [],
    history: [{ date: 'Oct 19, 2023', by: 'Maria Lopez', change: 'Homeowner profile registered', reason: 'Initial community onboarding.' }],
  },
  {
    id: 'AG-121', name: 'Rico Tan', residenceType: 'Non-resident owner', status: 'Pending verification',
    properties: [{ block: '05', lot: '22', occupancy: 'Vacant' }],
    householdCount: 0, mobile: '+63 916 555 0309', email: 'rico.tan@example.test',
    emergencyContact: 'On file', registeredAt: '2026-12-03', duesBalance: 0, concerns: 0,
    reservations: '0 pending', stickers: '0 active', members: [],
    history: [{ date: 'Dec 3, 2026', by: 'Maria Lopez', change: 'Homeowner profile submitted', reason: 'Awaiting authorized verification.' }],
  },
  {
    id: 'AG-123', name: 'Teresa Navarro', residenceType: 'Owner-resident', status: 'Active',
    properties: [{ block: '01', lot: '07', occupancy: 'Owner-occupied' }], householdCount: 2,
    mobile: '+63 917 555 0203', email: 'teresa.navarro@example.test', emergencyContact: 'On file',
    registeredAt: '2025-01-11', duesBalance: 1200, concerns: 0, reservations: '0 pending', stickers: '1 active',
    members: [
      { name: 'Teresa Navarro', relation: 'Self', role: 'Household head', phone: '+63 917 555 0203' },
      { name: 'Pablo Navarro', relation: 'Spouse', role: 'Member', phone: '' },
    ],
    history: [{ date: 'Jan 11, 2025', by: 'Maria Lopez', change: 'Homeowner profile registered', reason: 'Initial community onboarding.' }],
  },
  {
    id: 'AG-124', name: 'Benjie Alonzo', residenceType: 'Owner-resident', status: 'Active',
    properties: [{ block: '10', lot: '15', occupancy: 'Owner-occupied' }], householdCount: 5,
    mobile: '+63 918 555 0515', email: 'benjie.alonzo@example.test', emergencyContact: 'On file',
    registeredAt: '2025-03-22', duesBalance: 0, concerns: 0, reservations: '0 pending', stickers: '1 active',
    members: [
      { name: 'Benjie Alonzo', relation: 'Self', role: 'Household head', phone: '+63 918 555 0515' },
      { name: 'Mila Alonzo', relation: 'Spouse', role: 'Member', phone: '' },
      { name: 'Child 1', relation: 'Child', role: 'Member', phone: '' },
      { name: 'Child 2', relation: 'Child', role: 'Member', phone: '' },
      { name: 'Child 3', relation: 'Child', role: 'Member', phone: '' },
    ],
    history: [{ date: 'Mar 22, 2025', by: 'Maria Lopez', change: 'Homeowner profile registered', reason: 'Initial community onboarding.' }],
  },
  {
    id: 'AG-125', name: 'Lorna Pascual', residenceType: 'Non-resident owner', status: 'Inactive',
    properties: [{ block: '11', lot: '04', occupancy: 'Vacant' }], householdCount: 0,
    mobile: '+63 905 555 0717', email: 'lorna.pascual@example.test', emergencyContact: 'On file',
    registeredAt: '2024-02-05', duesBalance: 0, concerns: 0, reservations: '0 pending', stickers: '0 active',
    members: [],
    history: [{ date: 'Nov 18, 2026', by: 'Maria Lopez', change: 'Homeowner profile set inactive', reason: 'Owner record superseded after administrative review.' }],
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readElection() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return clone(initialElection);
  const parsed = JSON.parse(saved);
  if (!parsed || typeof parsed !== 'object' || !parsed.schedule || !Array.isArray(parsed.candidates)) {
    throw new Error('Saved election preview data is invalid.');
  }
  return {
    ...clone(initialElection),
    ...parsed,
    schedule: { ...initialElection.schedule, ...parsed.schedule },
    candidates: parsed.candidates,
    auditTrail: Array.isArray(parsed.auditTrail) ? parsed.auditTrail : [],
  };
}

export const communityData = {
  dashboard,
  election: readElection(),
};
export const dashboardData = communityData.dashboard;
export const electionData = communityData.election;

export function updateElection(mutator) {
  if (typeof mutator !== 'function') throw new Error('An election update function is required.');
  mutator(electionData);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(electionData));
  window.dispatchEvent(new CustomEvent('kkelectionchange'));
  return electionData;
}

export function getElectionPhase(data = electionData) {
  const schedule = data.schedule;
  if (data.resultDocument) return 'results';
  if (data.phaseOverride) return data.phaseOverride;
  const today = dashboardData.today;
  if (today < schedule.filingStart) return 'upcoming';
  if (today <= schedule.filingEnd) return 'filing';
  if (today < schedule.electionDate) return 'forum';
  return 'election';
}

export function getElectionCandidates(data = electionData) {
  return getElectionPhase(data) === 'upcoming'
    ? []
    : data.candidates.length ? data.candidates : sampleCandidates;
}

export function getElectionPhaseLabel(data = electionData) {
  const phase = getElectionPhase(data);
  if (phase === 'upcoming') {
    const days = Math.max(0, Math.round((new Date(`${data.schedule.filingStart}T00:00:00`) - new Date(`${dashboardData.today}T00:00:00`)) / 86400000));
    return `Filing opens in ${days} days`;
  }
  if (phase === 'filing') {
    const referenceDate = data.phaseOverride === 'filing' ? data.schedule.filingStart : dashboardData.today;
    const days = Math.max(0, Math.round((new Date(`${data.schedule.filingEnd}T00:00:00`) - new Date(`${referenceDate}T00:00:00`)) / 86400000));
    return `Filing open · ${days} days left`;
  }
  if (phase === 'forum') return `Forum on ${formatShortDate(data.schedule.forumDate)}`;
  if (phase === 'election') return `Election day: ${formatShortDate(data.schedule.electionDate)}`;
  return 'Results posted';
}

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

export function formatLongDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
}

export function announcementDraftDetails() {
  return {
    title: '2027 Board of Directors election schedule',
    message: `The 2027 Board of Directors election schedule is now available. Filing of candidacy is from ${formatLongDate(electionData.schedule.filingStart)} to ${formatLongDate(electionData.schedule.filingEnd)}. The candidates' forum is on ${formatLongDate(electionData.schedule.forumDate)} at ${electionData.schedule.forumLocation}. Election day is ${formatLongDate(electionData.schedule.electionDate)} at ${electionData.schedule.electionLocation}. Voting and counting are conducted by the Election Committee according to the HOA bylaws, not in this app.`,
  };
}

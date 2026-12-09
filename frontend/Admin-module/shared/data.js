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

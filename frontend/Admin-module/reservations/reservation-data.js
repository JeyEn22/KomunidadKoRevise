function dateForCurrentWeek(dayOffset = 0, weekOffset = 0) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + dayOffset + weekOffset * 7);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createSampleEntries() {
  const weeklyBookings = [
    { facility: 'Clubhouse', day: 0, startTime: '08:00', endTime: '12:00', accountId: 'AG-114', purpose: 'Family gathering', chargeAmount: 1500 },
    { facility: 'Clubhouse', day: 1, startTime: '12:00', endTime: '16:00', accountId: 'AG-118', purpose: 'Homeowners meeting', chargeAmount: 1500 },
    { facility: 'Clubhouse', day: 4, startTime: '17:00', endTime: '21:00', accountId: 'AG-119', purpose: 'Community dinner', chargeAmount: 1500 },
    { facility: 'Swimming pool', day: 2, startTime: '12:00', endTime: '14:00', accountId: 'AG-121', purpose: 'Family swim', chargeAmount: 500 },
    { facility: 'Swimming pool', day: 5, startTime: '17:00', endTime: '19:00', accountId: 'AG-117', purpose: 'Family swim', chargeAmount: 500 },
    { facility: 'Basketball court', day: 1, startTime: '17:00', endTime: '18:00', accountId: 'AG-115', purpose: 'Court reservation', chargeAmount: 200 },
    { facility: 'Basketball court', day: 3, startTime: '12:00', endTime: '13:00', accountId: 'AG-116', purpose: 'Practice session', chargeAmount: 200 },
    { facility: 'Function hall', day: 4, startTime: '08:00', endTime: '12:00', accountId: 'AG-111', purpose: 'Community meeting', chargeAmount: 3000 },
    { facility: 'Function hall', day: 6, startTime: '12:00', endTime: '16:00', accountId: 'AG-113', purpose: 'Family event', chargeAmount: 3000 },
    { facility: 'Multi-purpose pavilion', day: 5, startTime: '08:00', endTime: '11:00', accountId: 'AG-110', purpose: 'Community workshop', chargeAmount: 800 },
    { facility: 'Multi-purpose pavilion', day: 6, startTime: '17:00', endTime: '20:00', accountId: 'AG-120', purpose: 'Neighborhood gathering', chargeAmount: 800 },
  ].map((booking, index) => ({
    id: `reservation-sample-${index + 1}`,
    ...booking,
    date: dateForCurrentWeek(booking.day),
    status: 'Approved',
    chargeStatus: 'Recorded',
    source: 'Reservation Requests',
  }));
  const completedBookings = [
    { id: 'reservation-history-1', facility: 'Clubhouse', date: dateForCurrentWeek(0, -1), startTime: '12:00', endTime: '16:00', accountId: 'AG-108', purpose: 'Family gathering', status: 'Completed', chargeAmount: 1500, chargeStatus: 'Recorded', source: 'Reservation Records' },
    { id: 'reservation-history-2', facility: 'Basketball court', date: dateForCurrentWeek(3, -1), startTime: '17:00', endTime: '18:00', accountId: 'AG-106', purpose: 'Practice session', status: 'Completed', chargeAmount: 200, chargeStatus: 'Recorded', source: 'Reservation Records' },
  ];
  return [...weeklyBookings, ...completedBookings];
}

const reservationsByCommunity = new Map();

export function getReservationEntries(communityId) {
  if (!communityId) throw new Error('A community ID is required to read reservation records.');
  if (!reservationsByCommunity.has(communityId)) reservationsByCommunity.set(communityId, createSampleEntries());
  return reservationsByCommunity.get(communityId);
}

export function addReservationEntry(entry, communityId) {
  if (!communityId) throw new Error('A community ID is required to add a reservation record.');
  if (!entry.facility || !entry.date || !entry.startTime || !entry.endTime || !entry.accountId || !entry.status) {
    throw new Error('Facility, date, time, account, and status are required for a reservation record.');
  }
  const records = getReservationEntries(communityId);
  const record = {
    id: `reservation-${Date.now()}-${records.length}`,
    ...entry,
    source: 'Reservation Requests',
  };
  records.unshift(record);
  return record;
}

export function dateForReservationWeek(dayOffset = 0, weekOffset = 0) {
  return dateForCurrentWeek(dayOffset, weekOffset);
}

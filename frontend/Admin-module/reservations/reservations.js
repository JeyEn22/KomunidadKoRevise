import { initializeListing } from '../shared/listing.js';
import { getSelectedCommunityId } from '../shared/community-state.js';
import { addReservationEntry, getReservationEntries } from './reservation-data.js';

const config = {
  moduleId: 'reservations', kicker: 'Facilities & amenities', title: 'Facility Reservations',
  description: 'Review amenity availability, requests, and upcoming resident bookings.',
  actionLabel: 'New reservation', actionDescription: 'Create a sample facility reservation request.',
  listTitle: 'Reservation calendar & requests', listDescription: 'Confirm availability and approve pending requests.',
  searchPlaceholder: 'facility, resident, purpose', columns: [
    { key: 'primary', label: 'Facility' }, { key: 'resident', label: 'Account' },
    { key: 'date', label: 'Date & time' }, { key: 'purpose', label: 'Purpose' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Bookings this month', value: '36', note: 'Across 5 community facilities', icon: 'bi-calendar2-check', tint: 'tint-blue' },
    { label: 'Awaiting approval', value: '4', note: 'Requests need review', icon: 'bi-hourglass-split', tint: 'tint-amber' },
    { label: 'Available today', value: '3', note: 'Facilities with open slots', icon: 'bi-calendar2-plus', tint: 'tint-teal' },
  ],
  fields: [
    { name: 'primary', label: 'Facility', options: ['Clubhouse', 'Swimming pool', 'Basketball court', 'Function hall', 'Multi-purpose pavilion'] },
    { name: 'resident', label: 'Resident account code', placeholder: 'e.g. AG-114' },
    { name: 'date', label: 'Reservation date', type: 'date' },
    { name: 'startTime', label: 'Start time', type: 'time' },
    { name: 'endTime', label: 'End time', type: 'time' },
    { name: 'purpose', label: 'Purpose', placeholder: 'Event or activity' },
    { name: 'status', label: 'Request status', options: ['Pending Approval', 'Approved', 'Declined', 'Completed'] },
  ],
  records: [],
};

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

export function initModule() {
  const communityId = getSelectedCommunityId();
  config.records = getReservationEntries(communityId).map((entry) => ({
    primary: entry.facility,
    resident: entry.accountId,
    date: `${formatDate(entry.date)} · ${formatTime(entry.startTime)} to ${formatTime(entry.endTime)}`,
    purpose: entry.purpose,
    status: entry.status,
  }));
  config.onCreate = (record, values, form) => {
    const accountField = form.elements.resident;
    const endTimeField = form.elements.endTime;
    const accountId = String(values.resident || '').trim().toLocaleUpperCase();
    const validAccount = /^AG-\d{3}$/.test(accountId);
    const validTimeRange = values.startTime < values.endTime;
    accountField.setCustomValidity(validAccount ? '' : 'Enter a coded account such as AG-114.');
    endTimeField.setCustomValidity(validTimeRange ? '' : 'End time must be later than start time.');
    if (!form.reportValidity()) return false;
    record.resident = accountId;
    record.date = `${formatDate(values.date)} · ${formatTime(values.startTime)} to ${formatTime(values.endTime)}`;
    addReservationEntry({
      facility: record.primary,
      accountId,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      purpose: values.purpose,
      status: values.status,
      chargeAmount: 0,
      chargeStatus: 'To be recorded',
    }, communityId);
    return true;
  };
  initializeListing(config);
}

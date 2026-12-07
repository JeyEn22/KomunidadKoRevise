import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'reservations', kicker: 'Facilities & amenities', title: 'Facility Reservations',
  description: 'Review amenity availability, requests, and upcoming resident bookings.',
  actionLabel: 'New reservation', actionDescription: 'Create a sample facility reservation request.',
  listTitle: 'Reservation calendar & requests', listDescription: 'Confirm availability and approve pending requests.',
  searchPlaceholder: 'facility, resident, purpose', columns: [
    { key: 'primary', label: 'Facility' }, { key: 'resident', label: 'Resident' },
    { key: 'date', label: 'Date & time' }, { key: 'purpose', label: 'Purpose' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Bookings this month', value: '36', note: 'Across 5 community facilities', icon: 'bi-calendar2-check', tint: 'tint-blue' },
    { label: 'Awaiting approval', value: '4', note: 'Requests need review', icon: 'bi-hourglass-split', tint: 'tint-amber' },
    { label: 'Available today', value: '3', note: 'Facilities with open slots', icon: 'bi-calendar2-plus', tint: 'tint-teal' },
  ],
  fields: [
    { name: 'primary', label: 'Facility', options: ['Clubhouse', 'Swimming Pool', 'Basketball Court', 'Function Hall', 'Multi-purpose Area'] },
    { name: 'resident', label: 'Resident name', placeholder: 'Resident or household contact' },
    { name: 'date', label: 'Reservation date', type: 'date' },
    { name: 'purpose', label: 'Purpose', placeholder: 'Event or activity' },
    { name: 'status', label: 'Request status', options: ['Pending Approval', 'Approved', 'Declined', 'Completed'] },
  ],
  records: [
    { primary: 'Function Hall', resident: 'Sofia Cruz', date: 'Dec 7 · 2:00 PM', purpose: 'Birthday gathering', status: 'Pending Approval' },
    { primary: 'Basketball Court', resident: 'Marco Tan', date: 'Dec 7 · 4:00 PM', purpose: 'Friendly match', status: 'Approved' },
    { primary: 'Clubhouse', resident: 'Grace Lim', date: 'Dec 8 · 10:00 AM', purpose: 'Homeowners meeting', status: 'Approved' },
    { primary: 'Swimming Pool', resident: 'James Reyes', date: 'Dec 9 · 9:00 AM', purpose: 'Family swim', status: 'Pending Approval' },
    { primary: 'Multi-purpose Area', resident: 'Anna Dela Cruz', date: 'Dec 10 · 3:00 PM', purpose: 'Community workshop', status: 'Approved' },
    { primary: 'Function Hall', resident: 'Ramon Garcia', date: 'Dec 12 · 6:00 PM', purpose: 'Dinner event', status: 'Completed' },
  ],
};

export function initModule() { initializeListing(config); }

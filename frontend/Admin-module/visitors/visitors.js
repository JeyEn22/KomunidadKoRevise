import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'visitors', kicker: 'Gate & visitor logs', title: 'Visitor Management',
  description: 'Review expected guests, delivery entries, and community gate activity.',
  actionLabel: 'Register visitor', actionDescription: 'Add a sample expected visitor or delivery record.',
  listTitle: 'Visitor and delivery log', listDescription: 'Sample entry and exit details; no real visitor credentials are stored.',
  searchPlaceholder: 'visitor, host, visit type', columns: [
    { key: 'primary', label: 'Visitor' }, { key: 'host', label: 'Host / property' },
    { key: 'visitType', label: 'Visit type' }, { key: 'entry', label: 'Entry / exit' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Expected today', value: '18', note: 'Visitor and delivery entries', icon: 'bi-person-walking', tint: 'tint-blue' },
    { label: 'Currently inside', value: '7', note: 'Based on sample gate logs', icon: 'bi-door-open', tint: 'tint-teal' },
    { label: 'Entries this week', value: '126', note: 'Visitor history', icon: 'bi-journal-check', tint: 'tint-violet' },
  ],
  fields: [
    { name: 'primary', label: 'Visitor name', placeholder: 'Full name' },
    { name: 'host', label: 'Host / property', placeholder: 'Resident and block / lot' },
    { name: 'visitType', label: 'Visit type', options: ['Guest', 'Delivery', 'Service provider', 'Contractor'] },
    { name: 'entry', label: 'Expected entry', type: 'datetime-local' },
    { name: 'status', label: 'Visitor status', options: ['Expected', 'Checked in', 'Checked out', 'Cancelled'] },
  ],
  records: [
    { primary: 'Miguel Reyes', host: 'James Reyes · Block 12', visitType: 'Guest', entry: 'Today · 10:30 AM', status: 'Checked in' },
    { primary: 'Parcel Express', host: 'Sofia Cruz · Block 04', visitType: 'Delivery', entry: 'Today · 9:45 AM', status: 'Checked out' },
    { primary: 'Luz Mendoza', host: 'Grace Lim · Block 06', visitType: 'Guest', entry: 'Today · 1:00 PM', status: 'Expected' },
    { primary: 'ClearFlow Plumbing', host: 'Marco Tan · Block 08', visitType: 'Service provider', entry: 'Today · 8:00 AM', status: 'Checked out' },
    { primary: 'J. Santos', host: 'Anna Dela Cruz · Block 03', visitType: 'Guest', entry: 'Yesterday · 6:20 PM', status: 'Checked out' },
  ],
};

export function initModule() { initializeListing(config); }

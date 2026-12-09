import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'security', kicker: 'Safety & personnel', title: 'Security & Guards',
  description: 'Review guard assignments, duty coverage, attendance, and incident records.',
  actionLabel: 'Add guard record', actionDescription: 'Add a sample guard, duty, or incident record.',
  listTitle: 'Guard directory & duty schedule', listDescription: 'Sample roster and duty coverage for the community.',
  searchPlaceholder: 'guard, post, shift', columns: [
    { key: 'primary', label: 'Guard / record' }, { key: 'post', label: 'Assigned post' },
    { key: 'shift', label: 'Duty shift' }, { key: 'attendance', label: 'Attendance' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Guards on roster', value: '18', note: 'Assigned across 3 gates', icon: 'bi-shield-check', tint: 'tint-blue' },
    { label: 'On duty now', value: '6', note: 'Current sample shift', icon: 'bi-person-badge', tint: 'tint-teal' },
    { label: 'Incident reports', value: '2', note: 'Logged this month', icon: 'bi-clipboard2-pulse', tint: 'tint-amber' },
  ],
  fields: [
    { name: 'primary', label: 'Guard name / incident', placeholder: 'Name or incident title' },
    { name: 'post', label: 'Assigned post', options: ['Main gate', 'North gate', 'South gate', 'Patrol route'] },
    { name: 'shift', label: 'Duty shift', options: ['Day · 6 AM–6 PM', 'Night · 6 PM–6 AM', 'Relief'] },
    { name: 'attendance', label: 'Attendance', options: ['Present', 'Absent', 'On leave', 'Not applicable'] },
    { name: 'status', label: 'Duty status', options: ['On Duty', 'Scheduled', 'Incident Review', 'Off Duty'] },
  ],
  records: [
    { primary: 'Carlos Mendoza', post: 'Main gate', shift: 'Day · 6 AM–6 PM', attendance: 'Present', status: 'On Duty' },
    { primary: 'Rogelio Cruz', post: 'North gate', shift: 'Day · 6 AM–6 PM', attendance: 'Present', status: 'On Duty' },
    { primary: 'Edgar Santos', post: 'South gate', shift: 'Night · 6 PM–6 AM', attendance: 'Scheduled', status: 'Scheduled' },
    { primary: 'Gate 2 access review', post: 'North gate', shift: 'Dec 4 · 8:20 PM', attendance: 'Report filed', status: 'Incident Review' },
    { primary: 'Lito Ramos', post: 'Patrol route', shift: 'Night · 6 PM–6 AM', attendance: 'Present', status: 'On Duty' },
  ],
};

export function initModule() { initializeListing(config); }

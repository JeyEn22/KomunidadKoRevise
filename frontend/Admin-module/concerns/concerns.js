import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'concerns', kicker: 'Community services', title: 'Concerns & Maintenance',
  description: 'Follow community concerns from submission through resolution.',
  actionLabel: 'Log concern', actionDescription: 'Create a sample concern for the community maintenance queue.',
  listTitle: 'Concern tracker', listDescription: 'Workflow: submitted, review, assigned, in progress, resolved, closed.',
  searchPlaceholder: 'concern, category, resident', columns: [
    { key: 'primary', label: 'Concern' }, { key: 'category', label: 'Category' },
    { key: 'priority', label: 'Priority' }, { key: 'assignee', label: 'Assigned to' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Open concerns', value: '8', note: 'Across all categories', icon: 'bi-inbox', tint: 'tint-amber' },
    { label: 'Urgent', value: '2', note: 'Requires prompt review', icon: 'bi-exclamation-triangle', tint: 'tint-rose' },
    { label: 'Resolved this month', value: '24', note: 'Average resolution: 2 days', icon: 'bi-check2-circle', tint: 'tint-teal' },
  ],
  fields: [
    { name: 'primary', label: 'Concern title', placeholder: 'Briefly describe the issue' },
    { name: 'category', label: 'Category', options: ['Streetlight', 'Road Damage', 'Water Leakage', 'Drainage', 'Garbage', 'Animals', 'Fallen Trees', 'Other Community Concerns'] },
    { name: 'priority', label: 'Priority', options: ['Low', 'Normal', 'High', 'Urgent'] },
    { name: 'assignee', label: 'Assigned personnel', placeholder: 'HOA team or service staff' },
    { name: 'status', label: 'Workflow status', options: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed'] },
  ],
  records: [
    { primary: 'Streetlight out near Block 4', category: 'Streetlight', priority: 'Urgent', assignee: 'Security team', status: 'Under Review' },
    { primary: 'Water leak on Pine Avenue', category: 'Water Leakage', priority: 'Normal', assignee: 'Maintenance crew', status: 'Assigned' },
    { primary: 'Road repair request', category: 'Road Damage', priority: 'Normal', assignee: 'HOA office', status: 'Submitted' },
    { primary: 'Missed collection at Zone C', category: 'Garbage', priority: 'High', assignee: 'Waste services', status: 'In Progress' },
    { primary: 'Drain clearing near clubhouse', category: 'Drainage', priority: 'Normal', assignee: 'Maintenance crew', status: 'Resolved' },
    { primary: 'Loose dog reported at Gate 2', category: 'Animals', priority: 'High', assignee: 'Security team', status: 'Closed' },
  ],
};

export function initModule() { initializeListing(config); }

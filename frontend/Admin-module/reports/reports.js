import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'reports', kicker: 'Community insights', title: 'Reports & Analytics',
  description: 'Explore sample operational, financial, and resident activity reports.',
  actionLabel: 'Generate report', actionDescription: 'Generate a local preview using sample community data.',
  listTitle: 'Available reports', listDescription: 'Choose a category, date range, and export or print a preview.',
  searchPlaceholder: 'report name, category, period', columns: [
    { key: 'primary', label: 'Report' }, { key: 'category', label: 'Category' },
    { key: 'dateRange', label: 'Date range' }, { key: 'generated', label: 'Last generated' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Available reports', value: '18', note: 'Across 8 categories', icon: 'bi-file-earmark-bar-graph', tint: 'tint-blue' },
    { label: 'Generated this month', value: '42', note: 'Sample report activity', icon: 'bi-graph-up-arrow', tint: 'tint-teal' },
    { label: 'Scheduled exports', value: '3', note: 'Sample schedules', icon: 'bi-calendar2-week', tint: 'tint-violet' },
  ],
  fields: [
    { name: 'primary', label: 'Report name', placeholder: 'Choose a descriptive title' },
    { name: 'category', label: 'Report category', options: ['Residents', 'Households', 'Properties', 'Financial', 'Concerns', 'Reservations', 'Visitors', 'Waste', 'Security'] },
    { name: 'dateRange', label: 'Date range', options: ['This month', 'Last month', 'Last 90 days', 'Year to date'] },
    { name: 'generated', label: 'Generated date', type: 'date' },
    { name: 'status', label: 'Format', options: ['Preview Ready', 'CSV Preview', 'Print Preview'] },
  ],
  records: [
    { primary: 'Monthly dues collection', category: 'Financial', dateRange: 'November 2026', generated: 'Dec 5, 2026', status: 'Preview Ready' },
    { primary: 'Resident and household directory', category: 'Residents', dateRange: 'Current snapshot', generated: 'Dec 4, 2026', status: 'Preview Ready' },
    { primary: 'Concern resolution summary', category: 'Concerns', dateRange: 'November 2026', generated: 'Dec 2, 2026', status: 'Preview Ready' },
    { primary: 'Facility reservation utilization', category: 'Reservations', dateRange: 'Q4 2026', generated: 'Dec 1, 2026', status: 'Preview Ready' },
    { primary: 'Visitor entry log', category: 'Visitors', dateRange: 'November 2026', generated: 'Nov 30, 2026', status: 'Preview Ready' },
    { primary: 'Waste collection exceptions', category: 'Waste', dateRange: 'November 2026', generated: 'Nov 28, 2026', status: 'Preview Ready' },
  ],
};

export function initModule() { initializeListing(config); }

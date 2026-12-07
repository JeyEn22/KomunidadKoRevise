import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'announcements', kicker: 'Community communication', title: 'Announcements',
  description: 'Draft, publish, and review updates shared with the community.',
  actionLabel: 'Create announcement', actionDescription: 'Create a sample draft. Publishing is not connected to a backend.',
  listTitle: 'Announcement history', listDescription: 'View publication dates, audiences, and draft status.',
  searchPlaceholder: 'title, category, audience', columns: [
    { key: 'primary', label: 'Announcement' }, { key: 'category', label: 'Category' },
    { key: 'audience', label: 'Target audience' }, { key: 'date', label: 'Publication date' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Published', value: '12', note: 'Shared this month', icon: 'bi-megaphone', tint: 'tint-blue' },
    { label: 'Drafts', value: '3', note: 'Not visible to residents', icon: 'bi-file-earmark-text', tint: 'tint-violet' },
    { label: 'Scheduled', value: '2', note: 'Upcoming publications', icon: 'bi-calendar2-event', tint: 'tint-teal' },
  ],
  fields: [
    { name: 'primary', label: 'Announcement title', placeholder: 'Write a clear title' },
    { name: 'category', label: 'Category', options: ['Community update', 'Maintenance', 'Event', 'Safety notice'] },
    { name: 'audience', label: 'Target audience', options: ['All residents', 'Homeowners', 'Tenants', 'Security team'] },
    { name: 'date', label: 'Publish date', type: 'date' },
    { name: 'status', label: 'Status', options: ['Draft', 'Published', 'Scheduled'] },
  ],
  records: [
    { primary: 'Water service advisory', category: 'Maintenance', audience: 'All residents', date: 'Dec 6, 2026', status: 'Published' },
    { primary: 'Holiday market this weekend', category: 'Community event', audience: 'All residents', date: 'Dec 5, 2026', status: 'Published' },
    { primary: 'Gate schedule for holidays', category: 'Safety notice', audience: 'All residents', date: 'Dec 4, 2026', status: 'Published' },
    { primary: 'Board meeting agenda', category: 'Community update', audience: 'Homeowners', date: 'Dec 8, 2026', status: 'Scheduled' },
    { primary: 'Pool maintenance reminder', category: 'Maintenance', audience: 'All residents', date: '—', status: 'Draft' },
  ],
};

export function initModule() { initializeListing(config); }

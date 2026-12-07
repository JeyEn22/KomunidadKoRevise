import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'waste', kicker: 'Community services', title: 'Waste Management',
  description: 'Coordinate collection schedules, zones, and service follow-up.',
  actionLabel: 'Log collection', actionDescription: 'Add a sample collection event or missed-pickup record.',
  listTitle: 'Collection schedule & records', listDescription: 'Track scheduled rounds, crews, and collection exceptions.',
  searchPlaceholder: 'zone, route, crew', columns: [
    { key: 'primary', label: 'Collection zone' }, { key: 'schedule', label: 'Schedule' },
    { key: 'crew', label: 'Assigned crew' }, { key: 'latest', label: 'Latest collection' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Collection zones', value: '8', note: 'Residential areas covered', icon: 'bi-geo', tint: 'tint-blue' },
    { label: 'Next collection', value: 'Tomorrow', note: 'Starting at 6:00 AM', icon: 'bi-calendar2-week', tint: 'tint-teal' },
    { label: 'Missed collections', value: '2', note: 'Open reports this week', icon: 'bi-exclamation-circle', tint: 'tint-amber' },
  ],
  fields: [
    { name: 'primary', label: 'Collection zone', placeholder: 'Zone A · North loop' },
    { name: 'schedule', label: 'Schedule', options: ['Mon / Thu · 6:00 AM', 'Tue / Fri · 6:00 AM', 'Wed / Sat · 6:00 AM'] },
    { name: 'crew', label: 'Assigned crew', placeholder: 'Crew name' },
    { name: 'latest', label: 'Collection date', type: 'date' },
    { name: 'status', label: 'Collection status', options: ['Scheduled', 'Collected', 'Missed', 'Rescheduled'] },
  ],
  records: [
    { primary: 'Zone A · North loop', schedule: 'Mon / Thu · 6:00 AM', crew: 'GreenPath Crew 1', latest: 'Dec 5, 2026', status: 'Collected' },
    { primary: 'Zone B · Central', schedule: 'Tue / Fri · 6:00 AM', crew: 'GreenPath Crew 2', latest: 'Dec 4, 2026', status: 'Collected' },
    { primary: 'Zone C · Pine Avenue', schedule: 'Mon / Thu · 6:00 AM', crew: 'GreenPath Crew 1', latest: 'Dec 3, 2026', status: 'Missed' },
    { primary: 'Zone D · Garden rows', schedule: 'Wed / Sat · 6:00 AM', crew: 'GreenPath Crew 3', latest: 'Dec 5, 2026', status: 'Scheduled' },
    { primary: 'Zone E · South gate', schedule: 'Tue / Fri · 6:00 AM', crew: 'GreenPath Crew 2', latest: 'Dec 2, 2026', status: 'Rescheduled' },
  ],
};

export function initModule() { initializeListing(config); }

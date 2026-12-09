import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'vehicles', kicker: 'Fleet & operations', title: 'Service Vehicles',
  description: 'Manage community vehicles, staff assignments, and maintenance schedules.',
  actionLabel: 'Register vehicle', actionDescription: 'Create a sample service vehicle or maintenance record.',
  listTitle: 'Community vehicle directory', listDescription: 'Vehicle records only; no live GPS tracking is available in this prototype.',
  searchPlaceholder: 'vehicle, plate, team', columns: [
    { key: 'primary', label: 'Vehicle' }, { key: 'type', label: 'Vehicle type' },
    { key: 'assigned', label: 'Assigned team' }, { key: 'service', label: 'Next maintenance' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Registered vehicles', value: '7', note: 'Community service fleet', icon: 'bi-truck', tint: 'tint-blue' },
    { label: 'Available', value: '5', note: 'Ready for assignment', icon: 'bi-check2-circle', tint: 'tint-teal' },
    { label: 'Maintenance due', value: '2', note: 'Review service schedule', icon: 'bi-wrench-adjustable', tint: 'tint-amber' },
  ],
  fields: [
    { name: 'primary', label: 'Vehicle / plate', placeholder: 'Utility Van · ABC 1234' },
    { name: 'type', label: 'Vehicle type', options: ['Utility vehicle', 'Service van', 'Waste truck', 'Patrol vehicle'] },
    { name: 'assigned', label: 'Assigned team', placeholder: 'Community services team' },
    { name: 'service', label: 'Next maintenance', type: 'date' },
    { name: 'status', label: 'Vehicle status', options: ['Available', 'Assigned', 'Under Maintenance', 'Out of Service'] },
  ],
  records: [
    { primary: 'Utility Van · ABC 1234', type: 'Service van', assigned: 'Maintenance crew', service: 'Jan 8, 2027', status: 'Assigned' },
    { primary: 'Patrol SUV · NUV 2041', type: 'Patrol vehicle', assigned: 'Security team', service: 'Dec 18, 2026', status: 'Available' },
    { primary: 'Waste Truck · NUV 8710', type: 'Waste truck', assigned: 'GreenPath services', service: 'Dec 9, 2026', status: 'Under Maintenance' },
    { primary: 'Utility Cart · AG 003', type: 'Utility vehicle', assigned: 'Grounds team', service: 'Feb 2, 2027', status: 'Available' },
    { primary: 'Service Pickup · ABC 9012', type: 'Utility vehicle', assigned: 'Facilities team', service: 'Dec 12, 2026', status: 'Available' },
  ],
};

export function initModule() { initializeListing(config); }

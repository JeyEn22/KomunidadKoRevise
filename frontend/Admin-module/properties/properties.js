import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'properties', kicker: 'Property directory', title: 'Property Management',
  description: 'Track lots, registered owners, occupants, and property availability.',
  actionLabel: 'Register property', actionDescription: 'Add a sample property record to the community directory.',
  listTitle: 'Properties', listDescription: 'Owner records are not treated as proof of residency.',
  searchPlaceholder: 'block, lot, owner', columns: [
    { key: 'primary', label: 'Property' }, { key: 'owner', label: 'Registered owner' },
    { key: 'occupancy', label: 'Current occupancy' }, { key: 'sale', label: 'Sale / rental' }, { key: 'status', label: 'Property status' },
  ],
  summary: [
    { label: 'Total properties', value: '700', note: 'Across 24 residential blocks', icon: 'bi-houses', tint: 'tint-blue' },
    { label: 'Occupied', value: '642', note: '92% occupancy', icon: 'bi-house-check', tint: 'tint-teal' },
    { label: 'Vacant properties', value: '58', note: 'Across 24 residential blocks', icon: 'bi-house-exclamation', tint: 'tint-amber' },
  ],
  fields: [
    { name: 'primary', label: 'Block and lot', placeholder: 'Block 04 · Lot 19' },
    { name: 'owner', label: 'Registered owner', placeholder: 'Owner name' },
    { name: 'occupancy', label: 'Occupancy', options: ['Owner-occupied', 'Tenant-occupied', 'Vacant', 'Under maintenance'] },
    { name: 'sale', label: 'Sale / rental status', options: ['Not listed', 'For sale', 'For rent'] },
    { name: 'status', label: 'Property status', options: ['Occupied', 'Vacant', 'Under maintenance', 'Available'] },
  ],
  records: [
    { primary: 'Block 04 · Lot 19', owner: 'Sofia Cruz', occupancy: 'Owner-occupied', sale: 'Not listed', status: 'Occupied' },
    { primary: 'Block 12 · Lot 08', owner: 'Reyes Family', occupancy: 'Tenant-occupied', sale: 'For rent', status: 'Occupied' },
    { primary: 'Block 02 · Lot 11', owner: 'Maria Santos', occupancy: 'Tenant-occupied', sale: 'Not listed', status: 'Occupied' },
    { primary: 'Block 08 · Lot 03', owner: 'Marco Tan', occupancy: 'Owner-occupied', sale: 'Not listed', status: 'Occupied' },
    { primary: 'Block 15 · Lot 02', owner: 'A. Villanueva', occupancy: 'Vacant', sale: 'For sale', status: 'Available' },
    { primary: 'Block 06 · Lot 14', owner: 'Grace Lim', occupancy: 'Under maintenance', sale: 'Not listed', status: 'Under maintenance' },
  ],
};

export function initModule() { initializeListing(config); }

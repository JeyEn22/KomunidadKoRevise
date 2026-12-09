import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'residents', kicker: 'People & households', title: 'Residents & Households',
  description: 'Manage homeowners, tenants, occupants, and household records separately.',
  actionLabel: 'Register resident', actionDescription: 'Add a sample resident or non-resident property owner record.',
  listTitle: 'Resident directory', listDescription: 'Owner and occupant roles are recorded independently.',
  searchPlaceholder: 'name, property, contact', columns: [
    { key: 'primary', label: 'Person', primary: true }, { key: 'role', label: 'Owner / resident role' },
    { key: 'property', label: 'Property' }, { key: 'contact', label: 'Contact' }, { key: 'status', label: 'Status' },
  ],
  summary: [
    { label: 'Active residents', value: '1,284', note: '642 households', icon: 'bi-people', tint: 'tint-blue' },
    { label: 'Property owners', value: '702', note: 'Includes non-resident owners', icon: 'bi-house-check', tint: 'tint-teal' },
    { label: 'Tenants & occupants', value: '582', note: 'Across active households', icon: 'bi-person-lines-fill', tint: 'tint-violet' },
  ],
  fields: [
    { name: 'primary', label: 'Full name', placeholder: 'Resident or property owner name' },
    { name: 'role', label: 'Owner / resident role', options: ['Owner-resident', 'Non-resident property owner', 'Tenant', 'Household occupant'] },
    { name: 'property', label: 'Block and lot', placeholder: 'Block 04 · Lot 19' },
    { name: 'contact', label: 'Contact number', type: 'tel', placeholder: '+63 9XX XXX XXXX' },
    { name: 'status', label: 'Record status', options: ['Active', 'Pending verification', 'Inactive'] },
  ],
  records: [
    { primary: 'Sofia Cruz', secondary: 'Owner-resident · Household head', role: 'Owner-resident', property: 'Block 04 · Lot 19', contact: '+63 917 555 0142', status: 'Active' },
    { primary: 'James Reyes', secondary: 'Tenant · Household member', role: 'Tenant', property: 'Block 12 · Lot 08', contact: '+63 918 555 0175', status: 'Active' },
    { primary: 'Maria Santos', secondary: 'Property owner · Does not reside on-site', role: 'Non-resident property owner', property: 'Block 02 · Lot 11', contact: '+63 917 555 0180', status: 'Active' },
    { primary: 'Marco Tan', secondary: 'Owner-resident · Household head', role: 'Owner-resident', property: 'Block 08 · Lot 03', contact: '+63 905 555 0128', status: 'Active' },
    { primary: 'Grace Lim', secondary: 'Household occupant · Emergency contact on file', role: 'Household occupant', property: 'Block 06 · Lot 14', contact: '+63 916 555 0196', status: 'Pending verification' },
    { primary: 'Anna Dela Cruz', secondary: 'Tenant · Household head', role: 'Tenant', property: 'Block 03 · Lot 22', contact: '+63 917 555 0133', status: 'Active' },
    { primary: 'Ramon Garcia', secondary: 'Non-resident owner · Emergency contact on file', role: 'Non-resident property owner', property: 'Block 10 · Lot 06', contact: '+63 918 555 0121', status: 'Active' },
  ],
};

export function initModule() { initializeListing(config); }

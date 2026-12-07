import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'marketplace', kicker: 'Local community listings', title: 'Marketplace',
  description: 'Review resident product and service listings and moderation status.',
  actionLabel: 'Add listing', actionDescription: 'Create a sample marketplace listing for moderation.',
  listTitle: 'Products & services', listDescription: 'Listings are sample content and are not offered for sale.',
  searchPlaceholder: 'listing, seller, category', columns: [
    { key: 'primary', label: 'Listing' }, { key: 'seller', label: 'Seller' },
    { key: 'category', label: 'Category' }, { key: 'price', label: 'Price' }, { key: 'status', label: 'Moderation' },
  ],
  summary: [
    { label: 'Active listings', value: '24', note: 'Products and services', icon: 'bi-shop', tint: 'tint-blue' },
    { label: 'Awaiting review', value: '3', note: 'New submissions', icon: 'bi-hourglass-split', tint: 'tint-amber' },
    { label: 'Registered sellers', value: '18', note: 'Community members', icon: 'bi-person-check', tint: 'tint-teal' },
  ],
  fields: [
    { name: 'primary', label: 'Product or service', placeholder: 'Listing title' },
    { name: 'seller', label: 'Seller', placeholder: 'Resident or local business' },
    { name: 'category', label: 'Category', options: ['Food & pantry', 'Home services', 'Handmade goods', 'Other'] },
    { name: 'price', label: 'Listed price', placeholder: '₱ 0.00' },
    { name: 'status', label: 'Moderation status', options: ['Pending Review', 'Approved', 'Needs Changes', 'Removed'] },
  ],
  records: [
    { primary: 'Fresh pandesal, morning delivery', seller: 'Liza’s Kitchen', category: 'Food & pantry', price: '₱60 / dozen', status: 'Approved' },
    { primary: 'Aircon cleaning service', seller: 'J. Bautista', category: 'Home services', price: 'From ₱800', status: 'Approved' },
    { primary: 'Handmade holiday wreaths', seller: 'Sofia Cruz', category: 'Handmade goods', price: '₱450', status: 'Pending Review' },
    { primary: 'Weekend car wash', seller: 'AG Auto Care', category: 'Home services', price: 'From ₱250', status: 'Approved' },
    { primary: 'Homemade calamansi concentrate', seller: 'Grace Lim', category: 'Food & pantry', price: '₱180 / bottle', status: 'Needs Changes' },
  ],
};

export function initModule() { initializeListing(config); }

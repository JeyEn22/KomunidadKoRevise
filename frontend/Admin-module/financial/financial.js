import { initializeListing } from '../shared/listing.js';

const config = {
  moduleId: 'financial', kicker: 'Finance & collections', title: 'Financial Management',
  description: 'Review dues, billing records, payment history, and community expenses.',
  actionLabel: 'Record payment', actionDescription: 'Record a sample payment or financial adjustment for review.',
  listTitle: 'Recent billing records', listDescription: 'Corrections must be recorded with a reason; balances are never silently changed.',
  searchPlaceholder: 'resident, invoice, period', columns: [
    { key: 'primary', label: 'Account' }, { key: 'period', label: 'Billing period' },
    { key: 'amount', label: 'Amount due' }, { key: 'paid', label: 'Amount paid' }, { key: 'status', label: 'Payment status' },
  ],
  summary: [
    { label: 'Collected this month', value: '₱842,600', note: '82% of billed dues', icon: 'bi-cash-stack', tint: 'tint-teal' },
    { label: 'Outstanding balance', value: '₱184,200', note: '116 household accounts', icon: 'bi-hourglass-split', tint: 'tint-amber' },
    { label: 'Pending verification', value: '12', note: '₱28,400 in payments', icon: 'bi-receipt', tint: 'tint-blue' },
  ],
  fields: [
    { name: 'primary', label: 'Resident / account', placeholder: 'Name or account number' },
    { name: 'period', label: 'Billing period', type: 'month' },
    { name: 'amount', label: 'Amount paid', type: 'number', placeholder: '0.00' },
    { name: 'paid', label: 'Payment reference', placeholder: 'Receipt or reference number' },
    { name: 'status', label: 'Payment status', options: ['Paid', 'Unpaid', 'Partially Paid', 'Overdue', 'Pending Verification'] },
  ],
  records: [
    { primary: 'Sofia Cruz · AG-114', period: 'November 2026', amount: '₱2,400.00', paid: '₱2,400.00', status: 'Paid' },
    { primary: 'James Reyes · AG-115', period: 'November 2026', amount: '₱2,400.00', paid: '₱0.00', status: 'Unpaid' },
    { primary: 'Marco Tan · AG-116', period: 'November 2026', amount: '₱2,400.00', paid: '₱1,200.00', status: 'Partially Paid' },
    { primary: 'Grace Lim · AG-117', period: 'October 2026', amount: '₱2,400.00', paid: '₱0.00', status: 'Overdue' },
    { primary: 'Anna Dela Cruz · AG-118', period: 'November 2026', amount: '₱2,400.00', paid: '₱2,400.00', status: 'Pending Verification' },
    { primary: 'Ramon Garcia · AG-119', period: 'November 2026', amount: '₱2,400.00', paid: '₱2,400.00', status: 'Paid' },
  ],
};

export function initModule() { initializeListing(config); }

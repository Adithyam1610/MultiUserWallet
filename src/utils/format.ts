import type { TransactionType, UserCategory } from '../types';

export function formatCurrency(amount: number): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCategoryLabel(category: UserCategory): string {
  const labels: Record<UserCategory, string> = {
    standard: 'Standard',
    premium: 'Premium',
    business: 'Business',
  };
  return labels[category] || category;
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatTransactionTypeLabel(type: TransactionType): string {
  const map: Record<TransactionType, string> = {
    deposit: 'Deposit',
    transfer_sent: 'Transfer Sent',
    transfer_received: 'Transfer Received',
    withdrawal: 'Withdrawal',
  };
  return map[type] || type;
}

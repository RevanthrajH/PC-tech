import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string | undefined): string {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(numeric);
}

export function formatDate(dateString: string | Date | undefined): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function getStatusColor(status: string): string {
  if (!status) return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  switch (status.toUpperCase()) {
    case 'DELIVERED':
    case 'COMPLETED':
    case 'PAID':
    case 'ACTIVE':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'OUT_FOR_DELIVERY':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-glow-emerald';
    case 'IN_TRANSIT':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-400';
    case 'SHIPPED':
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    case 'PACKED':
      return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    case 'PROCESSING':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'ORDER_CONFIRMED':
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    case 'ORDER_PLACED':
    case 'PLACED':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    case 'PENDING':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'RETURN_REQUESTED':
    case 'RETURNED':
      return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    case 'REFUNDED':
      return 'bg-teal-500/10 text-teal-400 border-teal-500/30';
    case 'CANCELLED':
    case 'FAILED':
    case 'BANNED':
    case 'OUT_OF_STOCK':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  }
}

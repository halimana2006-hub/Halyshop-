import { OrderPaymentStatus, OrderStatus } from '../types';

export function formatFcfa(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('fr-FR').format(rounded);
  return `${formatted} FCFA`;
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string }
> = {
  en_attente: {
    label: 'En attente',
    colorClass: 'text-amber-700',
  },
  en_preparation: {
    label: 'En préparation',
    colorClass: 'text-sky-700',
  },
  expediee: {
    label: 'Expédiée',
    colorClass: 'text-indigo-700',
  },
  livree: {
    label: 'Livrée',
    colorClass: 'text-emerald-700',
  },
  annulee: {
    label: 'Annulée',
    colorClass: 'text-red-700',
  },
};

export const PAYMENT_STATUS_META: Record<
  OrderPaymentStatus,
  { label: string; colorClass: string }
> = {
  encaisse: {
    label: 'Encaissé',
    colorClass: 'text-emerald-700',
  },
  en_attente: {
    label: 'À encaisser',
    colorClass: 'text-amber-700',
  },
  rembourse: {
    label: 'Remboursé',
    colorClass: 'text-slate-500',
  },
};

export const SENEGAL_CITIES = [
  'Dakar',
  'Pikine',
  'Guédiawaye',
  'Rufisque',
  'Thiès',
  'Mbour',
  'Saint-Louis',
  'Touba',
  'Kaolack',
  'Ziguinchor',
] as const;

export function getDeliveryFeeFcfa(city: string, subtotalFcfa: number): number {
  if (subtotalFcfa >= 75000) return 0;
  if (['Dakar', 'Pikine', 'Guédiawaye'].includes(city)) return 2000;
  if (['Rufisque', 'Thiès', 'Mbour'].includes(city)) return 3000;
  return 4500;
}

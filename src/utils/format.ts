import { formatDistanceToNow, format } from 'date-fns';
import { Listing, ListingType } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatListingPrice(listing: Pick<Listing, 'listing_type' | 'price' | 'rental_duration'>): string {
  if (listing.listing_type === 'free') return 'Free';
  if (listing.listing_type === 'exchange') {
    return listing.price > 0 ? `Exchange · ~${formatINR(listing.price)}` : 'Open to Exchange';
  }
  if (listing.listing_type === 'rental') {
    const dur = listing.rental_duration ? ` / ${listing.rental_duration}` : ' / week';
    return `${formatINR(listing.price)}${dur}`;
  }
  return formatINR(listing.price);
}

export function getListingTypeLabel(type: ListingType): string {
  switch (type) {
    case 'sale':
      return 'For Sale';
    case 'exchange':
      return 'Exchange';
    case 'free':
      return 'Free Giveaway';
    case 'rental':
      return 'Rental';
  }
}

export function getDiscountPercent(price: number, originalPrice?: number | null): number | null {
  if (!originalPrice || originalPrice <= price || price <= 0) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function timeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return 'recently';
  }
}

export function formatDate(dateStr: string, fmt = 'MMM d, yyyy'): string {
  try {
    return format(new Date(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function isValidCollegeEmail(email: string, domain: string): boolean {
  const normalized = email.trim().toLowerCase();
  const target = domain.trim().toLowerCase().replace(/^@/, '');
  return normalized.endsWith(`@${target}`) && normalized.split('@')[0].length >= 2;
}

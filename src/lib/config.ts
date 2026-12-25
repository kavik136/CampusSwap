import { ListingCategory, ListingCondition, ListingType, AcademicYear } from '../types';

export const APP_CONFIG = {
  appName: 'CampusSwap',
  tagline: 'Your Campus. Your Marketplace.',
  collegeName: (import.meta.env.VITE_COLLEGE_NAME as string) || 'Campus University',
  allowedEmailDomain: (import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN as string) || 'campus.edu',
};

export const CATEGORIES: ListingCategory[] = [
  'Books',
  'Electronics',
  'Calculators',
  'Stationery',
  'Cycles',
  'Hostel Essentials',
  'Furniture',
  'Clothing',
  'Sports Equipment',
  'Other',
];

export const CONDITIONS: ListingCondition[] = [
  'New',
  'Like New',
  'Good',
  'Fair',
  'Well Used',
];

export const LISTING_TYPES: { value: ListingType; label: string }[] = [
  { value: 'sale', label: 'For Sale' },
  { value: 'exchange', label: 'Exchange' },
  { value: 'free', label: 'Free Giveaway' },
  { value: 'rental', label: 'Rental' },
];

export const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'PhD',
];

export const DEPARTMENTS: string[] = [
  'Computer Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electronics & Comm.',
  'Mathematics',
  'Physics',
  'Architecture & Design',
  'Economics',
  'Business Administration',
  'Biotechnology',
  'Literature & Humanities',
];

export const REPORT_REASONS = [
  'Misleading description or photos',
  'Suspicious or unfair pricing',
  'Prohibited campus item',
  'Duplicate or spam listing',
  'Already sold / unresponsive seller',
  'Other',
];

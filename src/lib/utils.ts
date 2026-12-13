import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString('en-BD')}`;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '').replace(/^\+88/, '');
}

export function isValidBDPhone(phone: string): boolean {
  const cleaned = normalizePhone(phone);
  return /^01[3-9]\d{8}$/.test(cleaned);
}

export function generateTrackingCode(prefix = 'SP'): string {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `${prefix}-${timePart}-${randomPart}`;
}

export function isAdminRole(role?: string | null): boolean {
  return role === 'admin' || role === 'super_admin';
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

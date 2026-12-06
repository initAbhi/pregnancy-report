import { randomBytes } from 'node:crypto';

const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateOrderNumber(): string {
  let suffix = '';
  const bytes = randomBytes(6);
  for (let i = 0; i < 6; i++) {
    suffix += ORDER_ALPHABET[bytes[i]! % ORDER_ALPHABET.length];
  }
  return `HP-${suffix}`;
}

export function generateDownloadToken(): string {
  return randomBytes(32).toString('hex');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Returns 10-digit Indian mobile or empty string if blank / invalid shape. */
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidIndianMobile(phone10: string): boolean {
  return /^[6-9]\d{9}$/.test(phone10);
}
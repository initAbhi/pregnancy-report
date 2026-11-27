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
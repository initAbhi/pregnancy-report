import { resolve } from 'node:path';

export function envString(key: string, fallback?: string): string {
  const value = process.env[key];
  if (value !== undefined && value !== '') return value;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing required env: ${key}`);
}

export function envOptional(key: string, fallback = ''): string {
  return process.env[key] ?? fallback;
}

export function envBool(key: string, fallback = false): boolean {
  const raw = process.env[key];
  if (raw === undefined || raw === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(raw.toLowerCase());
}

export function envInt(key: string, fallback: number): number {
  const raw = process.env[key];
  if (raw === undefined || raw === '') return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

export function corsOrigins(): string[] {
  const raw = envOptional(
    'CORS_ORIGINS',
    'http://localhost:3000,https://pregnancy.trustexpertz.com',
  );
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function pdfAbsolutePath(): string {
  const raw = envOptional(
    'PDF_PATH',
    '../assets/pdf-to-deliver/pregnancy-nutrition.pdf',
  );
  if (raw.startsWith('/')) return raw;
  return resolve(process.cwd(), raw);
}

export function apiPublicUrl(): string {
  return envOptional(
    'API_PUBLIC_URL',
    'https://api-pregnancy.trustexpertz.com',
  ).replace(/\/$/, '');
}

export function frontendUrl(): string {
  return envOptional(
    'FRONTEND_URL',
    'https://pregnancy.trustexpertz.com',
  ).replace(/\/$/, '');
}
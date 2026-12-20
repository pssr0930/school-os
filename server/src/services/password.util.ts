import crypto from 'crypto';
import { env } from '../config/env';

export const verifyPassword = (inputPassword: string, storedPassword?: string): boolean => {
  if (!storedPassword) return false;
  if (storedPassword.startsWith('scrypt:')) {
    const [, salt, expectedHex] = storedPassword.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(inputPassword, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  const input = Buffer.from(inputPassword);
  const stored = Buffer.from(storedPassword);
  if (input.length !== stored.length) return false;
  return crypto.timingSafeEqual(input, stored);
};

export const hashPassword = (plainPassword: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
};

const sealKey = () => crypto.createHash('sha256').update(env.JWT_SECRET).digest();

/** Encrypts the admin-visible allotted password. Login still uses the scrypt hash. */
export const sealPassword = (plainPassword: string): string => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', sealKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainPassword, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
};

export const openPassword = (sealed?: string): string => {
  if (!sealed || !sealed.startsWith('enc:')) return '';
  try {
    const [, ivHex, tagHex, dataHex] = sealed.split(':');
    if (!ivHex || !tagHex || !dataHex) return '';
    const decipher = crypto.createDecipheriv('aes-256-gcm', sealKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const plain = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
    return plain.toString('utf8');
  } catch {
    return '';
  }
};

/** Hash a stored plaintext password and keep a sealed copy for the staff screen. */
export const protectCredential = (record: any): boolean => {
  if (!record || typeof record.password !== 'string' || !record.password) return false;
  if (record.password.startsWith('scrypt:')) return false;
  const plain = record.password;
  if (!record.assignedPassword) record.assignedPassword = sealPassword(plain);
  record.password = hashPassword(plain);
  return true;
};

export const applyPassword = (record: any, plainPassword: string) => {
  record.password = hashPassword(plainPassword);
  record.assignedPassword = sealPassword(plainPassword);
};

export const displayPassword = (record?: { password?: string; assignedPassword?: string } | null): string => {
  if (!record) return '';
  const opened = openPassword(record.assignedPassword);
  if (opened) return opened;
  if (record.password && !record.password.startsWith('scrypt:') && !record.password.startsWith('enc:')) {
    return record.password;
  }
  return '';
};

import type { LockState } from './schema';

export const LOCK_FAILURES = 5;
export const LOCK_MS = 60_000;
export const PIN_RESET_WAIT_MS = 60_000;
export const PIN_RESET_PHRASE = '我是家长，我要重设密码';
const ITERATIONS = 100_000;
const SALT_BYTES = 16;

// Canonical base64 for a 32-byte PBKDF2 hash and a 16-byte salt.
export function isValidSecretEncoding(hash: unknown, salt: unknown): boolean {
  return (
    typeof hash === 'string' &&
    /^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$/.test(hash) &&
    typeof salt === 'string' &&
    /^[A-Za-z0-9+/]{21}[AQgw]==$/.test(salt)
  );
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export async function hashSecret(
  secret: string,
  salt?: string,
): Promise<{ hash: string; salt: string }> {
  const saltBytes = salt ? fromBase64(salt) : crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: ITERATIONS },
    key,
    256,
  );
  return { hash: toBase64(new Uint8Array(bits)), salt: toBase64(saltBytes) };
}

export async function verifySecret(secret: string, hash: string, salt: string): Promise<boolean> {
  try {
    const candidate = await hashSecret(secret, salt);
    if (candidate.hash.length !== hash.length) return false;
    let difference = 0;
    for (let index = 0; index < hash.length; index += 1) {
      difference |= candidate.hash.charCodeAt(index) ^ hash.charCodeAt(index);
    }
    return difference === 0;
  } catch {
    return false;
  }
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function registerFailure<T extends LockState>(lock: T, now: number): T {
  const attempts = lock.failedAttempts + 1;
  if (attempts >= LOCK_FAILURES) return { ...lock, failedAttempts: 0, lockedUntil: now + LOCK_MS };
  return { ...lock, failedAttempts: attempts };
}

export function isLocked(lock: LockState, now: number): boolean {
  return lock.lockedUntil !== undefined && now < lock.lockedUntil;
}

export function lockRemainingSeconds(lock: LockState, now: number): number {
  if (!isLocked(lock, now)) return 0;
  return Math.ceil(((lock.lockedUntil as number) - now) / 1000);
}

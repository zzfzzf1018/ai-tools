// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  hashSecret,
  isLocked,
  isValidPin,
  isValidSecretEncoding,
  registerFailure,
  verifySecret,
} from './secret';

describe('secret hashing', () => {
  it('round-trips, rejects a wrong PIN and salts every hash', async () => {
    const first = await hashSecret('0420');
    const second = await hashSecret('0420');
    expect(first.hash).not.toBe(second.hash);
    expect(await verifySecret('0420', first.hash, first.salt)).toBe(true);
    expect(await verifySecret('0421', first.hash, first.salt)).toBe(false);
    expect(Buffer.from(first.salt, 'base64')).toHaveLength(16);
    expect(isValidSecretEncoding(first.hash, first.salt)).toBe(true);
    expect(isValidSecretEncoding(first.hash, '!')).toBe(false);
    expect(isValidSecretEncoding(`${'A'.repeat(43)}=`, `${'A'.repeat(21)}B==`)).toBe(false);
  });

  it('accepts exactly four digits', () => {
    expect(['420', '04200', '04a0', '0420', ' 0420'].filter(isValidPin)).toEqual(['0420']);
  });

  it('locks on the fifth failure and unlocks after 60 seconds', () => {
    let lock = { failedAttempts: 0 } as { failedAttempts: number; lockedUntil?: number };
    for (let index = 0; index < 4; index += 1) lock = registerFailure(lock, 1000);
    expect(lock.failedAttempts).toBe(4);
    expect(isLocked(lock, 1000)).toBe(false);
    lock = registerFailure(lock, 1000);
    expect(lock).toEqual({ failedAttempts: 0, lockedUntil: 61_000 });
    expect(isLocked(lock, 60_999)).toBe(true);
    expect(isLocked(lock, 61_000)).toBe(false);
  });
});

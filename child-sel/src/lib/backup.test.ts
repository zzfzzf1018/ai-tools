import { describe, expect, it } from 'vitest';
import { TEST_NOW, makeProfile, seededStorage, storedData } from '../test/render';
import { applyImport, exportBackup, parseBackup, previewImport } from './backup';
import { BODY_PART_IDS, CONTEXT_IDS, LIMITS } from './schema';

describe('device backup', () => {
  const lock = { hash: 'YWJjZA==', salt: 'ZWZnaA==', failedAttempts: 2, lockedUntil: 1000 };
  const note = { id: 'n-1', text: '秘密小纸条', at: TEST_NOW.toISOString() };
  const privateProfile = makeProfile({
    age: 11,
    notes: [note],
    notebookLock: lock,
    checkins: [
      {
        id: 'c-1',
        at: TEST_NOW.toISOString(),
        emotionIds: ['happy'],
        intensity: 3,
        contexts: ['home'],
      },
    ],
  });

  it('round-trips check-ins without credentials or notebook content', () => {
    const data = storedData(seededStorage([privateProfile]));
    data.parent = { pinHash: lock.hash, pinSalt: lock.salt, failedAttempts: 2, lockedUntil: 1000 };
    const text = exportBackup(data, '1.0.0', TEST_NOW);
    expect(text).not.toMatch(
      /秘密小纸条|notebookLock|notes|pinHash|pinSalt|failedAttempts|lockedUntil/,
    );
    const parsed = parseBackup(text, Buffer.byteLength(text), TEST_NOW);
    expect(parsed).toMatchObject({
      ok: true,
      dropped: 0,
      data: { profiles: [{ checkins: privateProfile.checkins, notes: [] }] },
    });
  });

  it('round-trips a compact backup with six full check-in and tool histories', () => {
    const at = TEST_NOW.toISOString();
    const data = storedData(
      seededStorage(
        Array.from({ length: LIMITS.profiles }, (_, index) =>
          makeProfile(
            {
              checkins: Array.from({ length: LIMITS.checkins }, (_, ordinal) => ({
                id: `c-0f2a04eb-a292-409b-b4f3-${String(ordinal).padStart(12, '0')}`,
                at,
                emotionIds: ['disappointed'],
                intensity: 5,
                contexts: [...CONTEXT_IDS],
                bodyParts: [...BODY_PART_IDS],
              })),
              toolUses: Array.from({ length: LIMITS.toolUses }, () => ({
                toolId: 'five-finger',
                at,
                after: 'better' as const,
              })),
            },
            `p-${index}`,
          ),
        ),
      ),
    );
    const text = exportBackup(data, '1.0.0', TEST_NOW);
    expect(Buffer.byteLength(text)).toBeLessThan(LIMITS.importBytes);
    const parsed = parseBackup(text, Buffer.byteLength(text), TEST_NOW);
    expect(parsed.ok).toBe(true);
    if (parsed.ok)
      expect(
        parsed.data.profiles.map(({ checkins, toolUses }) => [checkins.length, toolUses.length]),
      ).toEqual(Array.from({ length: LIMITS.profiles }, () => [LIMITS.checkins, LIMITS.toolUses]));
  });

  it('retains the local notebook and PIN only for matching ids', () => {
    const current = storedData(
      seededStorage([privateProfile, makeProfile({ age: 11, notes: [note] }, 'remove')]),
    );
    current.parent = { pinHash: lock.hash, pinSalt: lock.salt, failedAttempts: 0 };
    const incoming = storedData(
      seededStorage([
        makeProfile({ age: 11, nickname: '新名字' }),
        makeProfile({ age: 11, notes: [note], notebookLock: lock }, 'new'),
      ]),
    );
    expect(previewImport(current, incoming, 0)).toMatchObject({
      keptNotebooks: 1,
      removedNotebooks: 1,
      profiles: 2,
    });
    const merged = applyImport(current, incoming);
    expect(merged.parent).toEqual(current.parent);
    expect(merged.profiles[0]).toMatchObject({
      nickname: '新名字',
      notes: [note],
      notebookLock: lock,
    });
    expect(merged.profiles[1].notes).toEqual([]);
    expect(merged.profiles[1].notebookLock).toBeUndefined();
  });

  it('rejects invalid envelopes and oversized data', () => {
    expect(parseBackup('{}', LIMITS.importBytes + 1, TEST_NOW)).toEqual({
      ok: false,
      error: 'too-large',
    });
    expect(parseBackup('{', 1, TEST_NOW)).toEqual({ ok: false, error: 'not-json' });
    expect(parseBackup('{}', 2, TEST_NOW)).toEqual({ ok: false, error: 'wrong-app' });
    expect(parseBackup('{"app":"hearttalk-town","schemaVersion":2}', 43, TEST_NOW)).toEqual({
      ok: false,
      error: 'unknown-version',
    });
  });
});

import { expect, it } from 'vitest';
import { CORRUPT_KEY_PREFIX, STORAGE_KEY } from './schema';
import { loadData } from './storage';
import { TEST_NOW, makeProfile, seededStorage, storedData } from '../test/render';

it.each([
  { trustedAdults: [{ role: '老师', name: 123 }] },
  { endingsSeen: { story: 'not-an-array' } },
])('preserves the original when a stored collection is malformed', (broken) => {
  const storage = seededStorage([makeProfile()]);
  const data = storedData(storage);
  const raw = JSON.stringify({ ...data, profiles: [{ ...data.profiles[0], ...broken }] });
  storage.setItem(STORAGE_KEY, raw);
  expect(loadData(storage, TEST_NOW).notice).toBe('partial-recovered');
  expect(storage.getItem(`${CORRUPT_KEY_PREFIX}${TEST_NOW.getTime()}`)).toBe(raw);
});

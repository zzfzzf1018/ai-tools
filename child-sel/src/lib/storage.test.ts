import { describe, expect, it } from 'vitest';
import { CORRUPT_KEY_PREFIX, STORAGE_KEY, createEmptyData, createProfile } from './schema';
import { eraseData, loadData, saveData } from './storage';

const NOW = new Date('2026-11-30T10:00:00+08:00');

class MemoryStorage implements Storage {
  private items = new Map<string, string>();
  failWith: Error | null = null;
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.has(key) ? (this.items.get(key) as string) : null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    if (this.failWith) throw this.failWith;
    this.items.set(key, value);
  }
  keys() {
    return [...this.items.keys()];
  }
}

describe('storage', () => {
  it('erases the primary record and all app recovery copies, not other site data', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, 'profile');
    storage.setItem(`${CORRUPT_KEY_PREFIX}1`, 'private');
    storage.setItem(`${CORRUPT_KEY_PREFIX}2`, 'private');
    storage.setItem('another-app', 'keep');
    expect(eraseData(storage)).toBe(true);
    expect(storage.keys()).toEqual(['another-app']);
    expect(eraseData(null)).toBe(false);
  });

  it('returns fresh data when nothing is stored', () => {
    const result = loadData(new MemoryStorage(), NOW);
    expect(result.persist).toBe(true);
    expect(result.notice).toBeUndefined();
    expect(result.data).toEqual(createEmptyData());
  });

  it('round-trips saved data', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    data.profiles.push(createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1'));
    data.activeProfileId = 'p-1';
    expect(saveData(storage, data)).toEqual({ ok: true });
    expect(loadData(storage, NOW).data).toEqual(data);
  });

  it('backs up corrupt JSON under a corrupt key and starts empty', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    const result = loadData(storage, NOW);
    expect(result.notice).toBe('corrupt-recovered');
    expect(result.persist).toBe(true);
    expect(result.data).toEqual(createEmptyData());
    const backupKey = storage.keys().find((key) => key.startsWith('hearttalk-town:corrupt-'));
    expect(backupKey).toBeDefined();
    expect(storage.getItem(backupKey as string)).toBe('{not json');
  });

  it('backs up the original payload before recovering partially invalid records', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    profile.notes = [{ id: 'bad-note', at: 'invalid-date', text: '不应静默丢弃' }];
    data.profiles = [profile];
    data.activeProfileId = profile.id;
    const raw = JSON.stringify(data);
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('partial-recovered');
    expect(loaded.persist).toBe(true);
    expect(loaded.data.profiles[0].notes).toEqual([]);
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}${NOW.getTime()}`)).toBe(raw);
    const full = new MemoryStorage();
    full.setItem(STORAGE_KEY, raw);
    full.failWith = new DOMException('full', 'QuotaExceededError');
    const protectedLoad = loadData(full, NOW);
    expect(protectedLoad.notice).toBe('corrupt-backup-failed');
    expect(protectedLoad.persist).toBe(false);
    expect(full.getItem(STORAGE_KEY)).toBe(raw);
  });

  it('does not persist when the corrupt payload cannot be backed up', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    const result = loadData(storage, NOW);
    expect(result.notice).toBe('corrupt-backup-failed');
    expect(result.persist).toBe(false);
    expect(storage.getItem(STORAGE_KEY)).toBe('{not json');
  });

  it('preserves local records after the device clock is corrected backwards', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    const future = '2026-12-10T00:00:00.000Z';
    profile.notes = [{ id: 'n-1', at: future, text: '不应丢失的笔记' }];
    profile.checkins = [{ id: 'c-1', at: future, emotionIds: ['sad'], intensity: 3, contexts: [] }];
    profile.progress['S-self-1'] = { timesCompleted: 1, completedAt: future };
    data.profiles = [profile];
    data.activeProfileId = profile.id;
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    const loaded = loadData(storage, NOW);
    expect(loaded.data.profiles[0].notes).toEqual(profile.notes);
    expect(loaded.data.profiles[0].checkins).toEqual(profile.checkins);
    expect(loaded.data.profiles[0].progress['S-self-1']).toEqual(profile.progress['S-self-1']);
    expect(saveData(storage, loaded.data).ok).toBe(true);
    expect(loadData(storage, NOW).data.profiles[0].notes).toEqual(profile.notes);
  });

  it('does not persist when stored data comes from a newer schema', () => {
    const storage = new MemoryStorage();
    const newer = JSON.stringify({ ...createEmptyData(), schemaVersion: 2 });
    storage.setItem(STORAGE_KEY, newer);
    const result = loadData(storage, NOW);
    expect(result.notice).toBe('future-version');
    expect(result.persist).toBe(false);
    expect(storage.getItem(STORAGE_KEY)).toBe(newer);
  });

  it('reports quota errors without throwing', () => {
    const storage = new MemoryStorage();
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    expect(saveData(storage, createEmptyData())).toEqual({ ok: false, reason: 'quota' });
  });

  it('works without storage', () => {
    const result = loadData(null, NOW);
    expect(result.notice).toBe('storage-unavailable');
    expect(result.persist).toBe(false);
    expect(saveData(null, createEmptyData())).toEqual({ ok: false, reason: 'unavailable' });
  });

  it('backs up malformed notes containers instead of silently discarding them', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    const raw = JSON.stringify({
      ...data,
      profiles: [{ ...profile, notes: { text: '私密记录' } }],
    });
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('partial-recovered');
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}${NOW.getTime()}`)).toBe(raw);
  });

  it('backs up malformed trusted-adult and story-history records', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    const raw = JSON.stringify({
      ...data,
      profiles: [
        { ...profile, trustedAdults: [{ role: '' }], endingsSeen: { story: 'not-an-array' } },
      ],
    });

    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('partial-recovered');
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}${NOW.getTime()}`)).toBe(raw);
  });

  it('backs up malformed settings before applying safe defaults', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    const raw = JSON.stringify({
      ...data,
      profiles: [{ ...profile, settings: { ...profile.settings, fontScale: 9 } }],
    });
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('partial-recovered');
    expect(loaded.data.profiles[0].settings.fontScale).toBe(1);
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}${NOW.getTime()}`)).toBe(raw);
  });

  it('never exposes notes or writes over the original when a notebook lock is damaged', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    profile.notes = [{ id: 'secret', at: NOW.toISOString(), text: '私人内容' }];
    const raw = JSON.stringify({
      ...data,
      activeProfileId: profile.id,
      profiles: [{ ...profile, notebookLock: { hash: '', salt: 'salt', failedAttempts: 0 } }],
    });

    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('damaged-notebook-lock');
    expect(loaded.damagedNotebookProfileIds).toEqual(['p-1']);
    expect(loaded.persist).toBe(false);
    expect(loaded.data.profiles[0].notes).toEqual([]);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });

  it('quarantines nonempty but invalid notebook credentials', () => {
    const storage = new MemoryStorage();
    const data = createEmptyData();
    const profile = createProfile({ nickname: '阿木', avatar: '🦊', age: 11 }, NOW, 'p-1');
    const raw = JSON.stringify({
      ...data,
      profiles: [
        {
          ...profile,
          notes: [{ id: 'secret', at: NOW.toISOString(), text: '秘密' }],
          notebookLock: { hash: `${'A'.repeat(43)}=`, salt: '!', failedAttempts: 0 },
        },
      ],
    });
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('damaged-notebook-lock');
    expect(loaded.persist).toBe(false);
    expect(loaded.data.profiles[0].notes).toEqual([]);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });

  it('does not silently reset malformed stored parent credentials', () => {
    const storage = new MemoryStorage();
    const raw = JSON.stringify({
      ...createEmptyData(),
      parent: { pinHash: 'invalid', pinSalt: '!', failedAttempts: 0 },
    });
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('damaged-parent-pin');
    expect(loaded.persist).toBe(false);
    expect(loaded.damagedParentPin).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });

  it('keeps valid parent credentials available in read-only mode when only retry metadata is damaged', () => {
    const storage = new MemoryStorage();
    const parent = {
      pinHash: `${'A'.repeat(43)}=`,
      pinSalt: `${'A'.repeat(22)}==`,
      failedAttempts: 'bad',
    };
    const raw = JSON.stringify({ ...createEmptyData(), parent });
    storage.setItem(STORAGE_KEY, raw);
    const loaded = loadData(storage, NOW);
    expect(loaded.notice).toBe('damaged-retry-state');
    expect(loaded.persist).toBe(false);
    expect(loaded.data.parent.pinHash).toBe(parent.pinHash);
    expect(loaded.data.parent.pinSalt).toBe(parent.pinSalt);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });
});

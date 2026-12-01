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

  it('does not persist when the corrupt payload cannot be backed up', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    const result = loadData(storage, NOW);
    expect(result.notice).toBe('corrupt-recovered');
    expect(result.persist).toBe(false);
    expect(storage.getItem(STORAGE_KEY)).toBe('{not json');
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
});

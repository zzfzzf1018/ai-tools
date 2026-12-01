import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { CORRUPT_KEY_PREFIX, STORAGE_KEY, createEmptyData, createProfile } from '../lib/schema';
import { AppStoreProvider, useAppStore, type AppStore } from './store';
import type { Action } from './actions';

const NOW = new Date('2026-11-30T10:00:00+08:00');

class MemoryStorage implements Storage {
  items = new Map<string, string>();
  failWith: Error | null = null;
  writes = 0;
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    if (this.failWith) throw this.failWith;
    this.writes += 1;
    this.items.set(key, value);
  }
}

const captured: { current: AppStore | null } = { current: null };
function Probe() {
  const store = useAppStore();
  useEffect(() => {
    captured.current = store;
  });
  return <p>{store.profile?.nickname ?? '无档案'}</p>;
}
const latestStore = () => captured.current;

function seeded(storage: MemoryStorage) {
  const data = createEmptyData();
  data.profiles.push(createProfile({ nickname: '小雨', avatar: '🐼', age: 8 }, NOW, 'p-1'));
  data.activeProfileId = 'p-1';
  storage.items.set(STORAGE_KEY, JSON.stringify(data));
}

describe('AppStoreProvider', () => {
  it('loads stored data and persists after dispatch', () => {
    const storage = new MemoryStorage();
    seeded(storage);
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    expect(screen.getByText('小雨')).toBeInTheDocument();
    act(() => latestStore()?.dispatch({ type: 'sayit/add' }));
    const saved = JSON.parse(storage.items.get(STORAGE_KEY) ?? '{}');
    expect(saved.profiles[0].sayItCount).toBe(1);
  });

  it('never writes when the stored data comes from a newer version', () => {
    const storage = new MemoryStorage();
    storage.items.set(STORAGE_KEY, JSON.stringify({ ...createEmptyData(), schemaVersion: 2 }));
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    expect(latestStore()?.notice).toBe('future-version');
    const profile = createProfile({ nickname: '新', avatar: '🐯', age: 9 }, NOW, 'p-2');
    act(() => latestStore()?.dispatch({ type: 'profile/create', profile }));
    expect(storage.writes).toBe(0);
    expect(screen.getByText('新')).toBeInTheDocument();
  });

  it('exposes save-failed when saving hits the quota and keeps state', () => {
    const storage = new MemoryStorage();
    seeded(storage);
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    act(() => latestStore()?.dispatch({ type: 'profile/update', patch: { nickname: '小雨点' } }));
    expect(latestStore()?.notice).toBe('save-failed');
    expect(screen.getByText('小雨点')).toBeInTheDocument();
    act(() => latestStore()?.dismissNotice());
    expect(latestStore()?.notice).toBeNull();
  });

  it('does not replace in-memory or persisted data when importing cannot be saved', () => {
    const storage = new MemoryStorage();
    seeded(storage);
    const before = storage.getItem(STORAGE_KEY);
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    const replacement = createEmptyData();
    replacement.profiles.push(
      createProfile({ nickname: '导入的档案', avatar: '🐯', age: 11 }, NOW, 'p-2'),
    );
    replacement.activeProfileId = 'p-2';
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    act(() => latestStore()?.dispatch({ type: 'data/replace', data: replacement }));
    expect(screen.getByText('小雨')).toBeInTheDocument();
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(latestStore()?.notice).toBe('save-failed');
  });

  it('does not replace a future-version record when storage is read-only', () => {
    const storage = new MemoryStorage();
    const before = JSON.stringify({ ...createEmptyData(), schemaVersion: 2 });
    storage.setItem(STORAGE_KEY, before);
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    const replacement = createEmptyData();
    replacement.profiles.push(
      createProfile({ nickname: '导入的档案', avatar: '🐯', age: 11 }, NOW, 'p-2'),
    );
    replacement.activeProfileId = 'p-2';
    act(() => latestStore()?.dispatch({ type: 'data/replace', data: replacement }));
    expect(screen.getByText('无档案')).toBeInTheDocument();
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
  });

  it.each<Action>([
    { type: 'parent/pin', hash: 'new-hash', salt: 'new-salt' },
    { type: 'notebook/lock', lock: { hash: 'new-hash', salt: 'new-salt', failedAttempts: 0 } },
    { type: 'notebook/clear' },
    { type: 'note/delete', id: 'n-1' },
    { type: 'profile/delete', id: 'p-1' },
  ])('does not report or perform $type when storage rejects the change', (action) => {
    const storage = new MemoryStorage();
    seeded(storage);
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    data.profiles[0].notes = [{ id: 'n-1', text: '私密笔记', at: NOW.toISOString() }];
    data.profiles[0].notebookLock = {
      hash: `${'A'.repeat(43)}=`,
      salt: `${'A'.repeat(22)}==`,
      failedAttempts: 0,
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    const before = storage.getItem(STORAGE_KEY);
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    let result: boolean | undefined;
    act(() => {
      result = latestStore()?.dispatch(action);
    });
    expect(result).toBe(false);
    expect(latestStore()?.data).toEqual(data);
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(latestStore()?.notice).toBe('save-failed');
  });

  it('blocks private-data deletion until the user explicitly clears recovery copies', () => {
    const storage = new MemoryStorage();
    seeded(storage);
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    data.profiles[0].notes = [{ id: 'n-1', text: '私密笔记', at: NOW.toISOString() }];
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    storage.setItem(`${CORRUPT_KEY_PREFIX}1`, JSON.stringify(data));
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    let result: boolean | undefined;
    act(() => {
      result = latestStore()?.dispatch({ type: 'note/delete', id: 'n-1' });
    });
    expect(result).toBe(false);
    expect(latestStore()?.data.profiles[0].notes).toHaveLength(1);
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).not.toBeNull();
    expect(latestStore()?.notice).toBe('recovery-copies-block-deletion');
    act(() => {
      result = latestStore()?.clearRecoveryCopies();
    });
    expect(result).toBe(true);
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).toBeNull();
    act(() => {
      result = latestStore()?.dispatch({ type: 'note/delete', id: 'n-1' });
    });
    expect(result).toBe(true);
    expect(latestStore()?.data.profiles[0].notes).toEqual([]);
  });

  it('requires recovery delay when an unsaved change makes the real write exceed quota', () => {
    class LimitedStorage extends MemoryStorage {
      maxPrimaryLength = Infinity;
      override setItem(key: string, value: string) {
        if (key === STORAGE_KEY && value.length > this.maxPrimaryLength) {
          throw new DOMException('full', 'QuotaExceededError');
        }
        super.setItem(key, value);
      }
    }
    const storage = new LimitedStorage();
    seeded(storage);
    storage.maxPrimaryLength = (storage.getItem(STORAGE_KEY)?.length ?? 0) + 10;
    render(
      <AppStoreProvider storage={storage} now={() => NOW}>
        <Probe />
      </AppStoreProvider>,
    );
    act(() =>
      latestStore()?.dispatch({
        type: 'checkin/add',
        checkin: {
          id: 'c-1',
          at: NOW.toISOString(),
          emotionIds: ['happy'],
          intensity: 3,
          contexts: [],
        },
      }),
    );
    expect(latestStore()?.notice).toBe('save-failed');
    expect(latestStore()?.securityStateWritable()).toBe(false);
    storage.maxPrimaryLength = Infinity;
    act(() => latestStore()?.dispatch({ type: 'sayit/add' }));
    expect(latestStore()?.securityStateWritable()).toBe(true);
  });
});

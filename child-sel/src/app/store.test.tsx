import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY, createEmptyData, createProfile } from '../lib/schema';
import { AppStoreProvider, useAppStore, type AppStore } from './store';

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
});

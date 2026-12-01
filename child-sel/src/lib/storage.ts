import {
  CORRUPT_KEY_PREFIX,
  SCHEMA_VERSION,
  STORAGE_KEY,
  createEmptyData,
  type AppData,
} from './schema';
import { validateAppData } from './validate';

export type LoadNotice = 'corrupt-recovered' | 'storage-unavailable' | 'future-version';

export interface LoadResult {
  data: AppData;
  persist: boolean;
  notice?: LoadNotice;
}

export type SaveResult = { ok: true } | { ok: false; reason: 'quota' | 'unavailable' };

export function getBrowserStorage(): Storage | null {
  try {
    const storage = window.localStorage;
    storage.getItem(STORAGE_KEY);
    return storage;
  } catch {
    return null;
  }
}

function backupCorrupt(storage: Storage, raw: string, now: Date): boolean {
  try {
    storage.setItem(`${CORRUPT_KEY_PREFIX}${now.getTime()}`, raw);
    return true;
  } catch {
    return false;
  }
}

function recovered(storage: Storage, raw: string, now: Date): LoadResult {
  return {
    data: createEmptyData(),
    persist: backupCorrupt(storage, raw, now),
    notice: 'corrupt-recovered',
  };
}

export function loadData(storage: Storage | null, now: Date): LoadResult {
  if (!storage) return { data: createEmptyData(), persist: false, notice: 'storage-unavailable' };
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { data: createEmptyData(), persist: false, notice: 'storage-unavailable' };
  }
  if (raw === null) return { data: createEmptyData(), persist: true };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return recovered(storage, raw, now);
  }
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    'schemaVersion' in parsed &&
    typeof parsed.schemaVersion === 'number' &&
    parsed.schemaVersion > SCHEMA_VERSION
  ) {
    return { data: createEmptyData(), persist: false, notice: 'future-version' };
  }
  const result = validateAppData(parsed, now);
  if (!result.ok) return recovered(storage, raw, now);
  return { data: result.value, persist: true };
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false;
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}

export function saveData(storage: Storage | null, data: AppData): SaveResult {
  if (!storage) return { ok: false, reason: 'unavailable' };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: isQuotaError(error) ? 'quota' : 'unavailable' };
  }
}

export function eraseData(storage: Storage | null): boolean {
  if (!storage) return false;
  try {
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
    for (const key of keys) {
      if (key?.startsWith(CORRUPT_KEY_PREFIX)) storage.removeItem(key);
    }
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Unable to erase local HeartTalk Town data.', error);
    return false;
  }
}

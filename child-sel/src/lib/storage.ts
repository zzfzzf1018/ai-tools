import {
  CORRUPT_KEY_PREFIX,
  SCHEMA_VERSION,
  STORAGE_KEY,
  createEmptyData,
  type AppData,
} from './schema';
import { validateAppData } from './validate';
import { newId } from './ids';

export type LoadNotice =
  | 'corrupt-recovered'
  | 'partial-recovered'
  | 'damaged-notebook-lock'
  | 'damaged-parent-pin'
  | 'damaged-retry-state'
  | 'corrupt-backup-failed'
  | 'storage-unavailable'
  | 'future-version';

export interface LoadResult {
  data: AppData;
  persist: boolean;
  notice?: LoadNotice;
  damagedNotebookProfileIds?: string[];
  damagedParentPin?: boolean;
}

export type SaveResult = { ok: true } | { ok: false; reason: 'quota' | 'unavailable' };

export function canWriteStorage(storage: Storage | null): boolean {
  if (!storage) return false;
  const key = newId('hearttalk-town:probe');
  try {
    if (storage.getItem(key) !== null) return false;
    storage.setItem(key, 'x'.repeat(2048));
    storage.removeItem(key);
    return true;
  } catch (error) {
    console.warn('Unable to verify local storage writes.', error);
    return false;
  }
}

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
  const backedUp = backupCorrupt(storage, raw, now);
  return {
    data: createEmptyData(),
    persist: backedUp,
    notice: backedUp ? 'corrupt-recovered' : 'corrupt-backup-failed',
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
  const result = validateAppData(parsed, now, { preserveFutureDates: true });
  if (!result.ok) return recovered(storage, raw, now);
  if (result.damagedParentPin) {
    return {
      data: result.value,
      persist: false,
      notice: 'damaged-parent-pin',
      damagedParentPin: true,
      damagedNotebookProfileIds: result.damagedNotebookProfileIds,
    };
  }
  if (result.damagedNotebookProfileIds.length) {
    return {
      data: result.value,
      persist: false,
      notice: 'damaged-notebook-lock',
      damagedNotebookProfileIds: result.damagedNotebookProfileIds,
    };
  }
  if (result.damagedRetryState) {
    return { data: result.value, persist: false, notice: 'damaged-retry-state' };
  }
  if (result.dropped > 0) {
    const backedUp = backupCorrupt(storage, raw, now);
    return {
      data: result.value,
      persist: backedUp,
      notice: backedUp ? 'partial-recovered' : 'corrupt-backup-failed',
    };
  }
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

export function hasRecoveryCopies(storage: Storage | null): boolean | null {
  if (!storage) return null;
  try {
    for (let index = 0; index < storage.length; index += 1) {
      if (storage.key(index)?.startsWith(CORRUPT_KEY_PREFIX)) return true;
    }
    return false;
  } catch (error) {
    console.error('Unable to inspect HeartTalk Town recovery copies.', error);
    return null;
  }
}

export function eraseRecoveryCopies(storage: Storage | null): boolean {
  if (!storage) return false;
  try {
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
    for (const key of keys) {
      if (key?.startsWith(CORRUPT_KEY_PREFIX)) storage.removeItem(key);
    }
    return true;
  } catch (error) {
    console.error('Unable to erase HeartTalk Town recovery copies.', error);
    return false;
  }
}

export function eraseData(storage: Storage | null): boolean {
  if (!storage || !eraseRecoveryCopies(storage)) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Unable to erase local HeartTalk Town data.', error);
    return false;
  }
}

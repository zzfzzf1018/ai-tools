import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AppData, Profile } from '../lib/schema';
import {
  canWriteStorage,
  eraseData,
  eraseRecoveryCopies,
  getBrowserStorage,
  hasRecoveryCopies,
  loadData,
  saveData,
  type LoadNotice,
} from '../lib/storage';
import { activeProfile, reducer, type Action } from './actions';

export type StoreNotice =
  LoadNotice | 'save-failed' | 'recovery-copies-block-deletion' | 'recovery-check-failed';

export interface AppStore {
  data: AppData;
  profile: Profile | null;
  dispatch(action: Action): boolean;
  clearLocalData(): boolean;
  clearRecoveryCopies(): boolean;
  damagedNotebookProfileIds: readonly string[];
  damagedParentPin: boolean;
  securityStateWritable(): boolean;
  notice: StoreNotice | null;
  dismissNotice(): void;
  now(): Date;
}

interface StoreState {
  data: AppData;
  notice: StoreNotice | null;
  damagedNotebookProfileIds: readonly string[];
  damagedParentPin: boolean;
}

interface StoreEnvironment {
  storage: Storage | null;
  persist: boolean;
  now: () => Date;
  initial: StoreState;
}

const StoreContext = createContext<AppStore | null>(null);

function systemNow(): Date {
  return new Date();
}

export function AppStoreProvider({
  storage,
  now = systemNow,
  children,
}: {
  storage?: Storage | null;
  now?: () => Date;
  children: ReactNode;
}) {
  const [environment] = useState<StoreEnvironment>(() => {
    const target = storage === undefined ? getBrowserStorage() : storage;
    const loaded = loadData(target, now());
    return {
      storage: target,
      persist: loaded.persist,
      now,
      initial: {
        data: loaded.data,
        notice: loaded.notice ?? null,
        damagedNotebookProfileIds: loaded.damagedNotebookProfileIds ?? [],
        damagedParentPin: loaded.damagedParentPin ?? false,
      },
    };
  });
  const [state, setState] = useState<StoreState>(environment.initial);
  const latest = useRef<StoreState>(environment.initial);
  const persist = useRef(environment.persist);
  const persistedData = useRef(environment.initial.data);

  const commit = useCallback((next: StoreState) => {
    latest.current = next;
    setState(next);
  }, []);

  const dispatch = useCallback(
    (action: Action) => {
      const current = latest.current;
      const data = reducer(current.data, action);
      if (data === current.data) return true;
      let notice = current.notice;
      if (
        action.type === 'data/replace' ||
        action.type === 'parent/pin' ||
        action.type === 'notebook/lock' ||
        action.type === 'notebook/clear' ||
        action.type === 'note/delete' ||
        action.type === 'profile/delete'
      ) {
        if (!persist.current) return false;
        if (
          action.type === 'data/replace' ||
          action.type === 'notebook/clear' ||
          action.type === 'note/delete' ||
          action.type === 'profile/delete'
        ) {
          const copies = hasRecoveryCopies(environment.storage);
          if (copies !== false) {
            commit({
              ...current,
              notice: copies ? 'recovery-copies-block-deletion' : 'recovery-check-failed',
            });
            return false;
          }
        }
        const saved = saveData(environment.storage, data);
        if (!saved.ok) {
          commit({ ...current, notice: 'save-failed' });
          return false;
        }
        persistedData.current = data;
        commit({ ...current, data, notice: notice === 'save-failed' ? null : notice });
        return true;
      }
      if (persist.current) {
        const saved = saveData(environment.storage, data);
        if (!saved.ok) notice = 'save-failed';
        else persistedData.current = data;
        commit({ ...current, data, notice });
        return saved.ok;
      }
      commit({ ...current, data, notice });
      return false;
    },
    [commit, environment],
  );

  const clearLocalData = useCallback(() => {
    if (!eraseData(environment.storage)) return false;
    persist.current = true;
    const data = reducer(latest.current.data, { type: 'data/clear' });
    persistedData.current = data;
    commit({
      data,
      notice: null,
      damagedNotebookProfileIds: [],
      damagedParentPin: false,
    });
    return true;
  }, [commit, environment]);

  const clearRecoveryCopies = useCallback(() => {
    if (!eraseRecoveryCopies(environment.storage)) return false;
    if (
      latest.current.notice === 'recovery-copies-block-deletion' ||
      latest.current.notice === 'recovery-check-failed'
    ) {
      commit({ ...latest.current, notice: null });
    }
    return true;
  }, [commit, environment]);

  const securityStateWritable = useCallback(
    () =>
      persist.current &&
      latest.current.data === persistedData.current &&
      canWriteStorage(environment.storage),
    [environment],
  );

  const dismissNotice = useCallback(() => {
    if (latest.current.notice) commit({ ...latest.current, notice: null });
  }, [commit]);

  const value = useMemo<AppStore>(
    () => ({
      data: state.data,
      profile: activeProfile(state.data),
      dispatch,
      clearLocalData,
      clearRecoveryCopies,
      damagedNotebookProfileIds: state.damagedNotebookProfileIds,
      damagedParentPin: state.damagedParentPin,
      securityStateWritable,
      notice: state.notice,
      dismissNotice,
      now: environment.now,
    }),
    [
      state,
      dispatch,
      clearLocalData,
      clearRecoveryCopies,
      securityStateWritable,
      dismissNotice,
      environment,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useAppStore must be used inside AppStoreProvider');
  return store;
}

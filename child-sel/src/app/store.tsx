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
import { eraseData, getBrowserStorage, loadData, saveData, type LoadNotice } from '../lib/storage';
import { activeProfile, reducer, type Action } from './actions';

export type StoreNotice = LoadNotice | 'save-failed';

export interface AppStore {
  data: AppData;
  profile: Profile | null;
  dispatch(action: Action): void;
  clearLocalData(): boolean;
  notice: StoreNotice | null;
  dismissNotice(): void;
  now(): Date;
}

interface StoreState {
  data: AppData;
  notice: StoreNotice | null;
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
      initial: { data: loaded.data, notice: loaded.notice ?? null },
    };
  });
  const [state, setState] = useState<StoreState>(environment.initial);
  const latest = useRef<StoreState>(environment.initial);
  const persist = useRef(environment.persist);

  const commit = useCallback((next: StoreState) => {
    latest.current = next;
    setState(next);
  }, []);

  const dispatch = useCallback(
    (action: Action) => {
      const current = latest.current;
      const data = reducer(current.data, action);
      if (data === current.data) return;
      let notice = current.notice;
      if (persist.current) {
        const saved = saveData(environment.storage, data);
        if (!saved.ok) notice = 'save-failed';
      }
      commit({ data, notice });
    },
    [commit, environment],
  );

  const clearLocalData = useCallback(() => {
    if (!eraseData(environment.storage)) return false;
    persist.current = true;
    commit({ data: reducer(latest.current.data, { type: 'data/clear' }), notice: null });
    return true;
  }, [commit, environment]);

  const dismissNotice = useCallback(() => {
    if (latest.current.notice) commit({ ...latest.current, notice: null });
  }, [commit]);

  const value = useMemo<AppStore>(
    () => ({
      data: state.data,
      profile: activeProfile(state.data),
      dispatch,
      clearLocalData,
      notice: state.notice,
      dismissNotice,
      now: environment.now,
    }),
    [state, dispatch, clearLocalData, dismissNotice, environment],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useAppStore must be used inside AppStoreProvider');
  return store;
}

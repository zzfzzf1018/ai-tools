import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { SpeechProvider } from '../app/speech';
import { AppStoreProvider } from '../app/store';
import {
  STORAGE_KEY,
  createEmptyData,
  createProfile,
  type AppData,
  type Profile,
} from '../lib/schema';
import { createSpeech, type SpeechController } from '../lib/speech';
import { MemoryStorage } from './memoryStorage';

export const TEST_NOW = new Date('2026-11-30T10:00:00+08:00');

export function makeProfile(
  overrides: Partial<Profile> & { age?: number } = {},
  id = 'p-1',
): Profile {
  const { age = 8, ...rest } = overrides;
  const profile = createProfile({ nickname: '小雨', avatar: '🐼', age }, TEST_NOW, id);
  return { ...profile, ...rest, settings: { ...profile.settings, ...rest.settings } };
}

export function seededStorage(profiles: Profile[] = [makeProfile()]): MemoryStorage {
  const storage = new MemoryStorage();
  const data: AppData = {
    ...createEmptyData(),
    profiles,
    activeProfileId: profiles[0]?.id ?? null,
  };
  storage.items.set(STORAGE_KEY, JSON.stringify(data));
  return storage;
}

export function storedData(storage: MemoryStorage): AppData {
  return JSON.parse(storage.items.get(STORAGE_KEY) ?? 'null') as AppData;
}

export function renderWithStore(
  ui: ReactElement,
  {
    storage = seededStorage(),
    now = () => TEST_NOW,
    speech = createSpeech({}),
  }: { storage?: MemoryStorage | null; now?: () => Date; speech?: SpeechController } = {},
) {
  const result = render(
    <AppStoreProvider storage={storage} now={now}>
      <SpeechProvider controller={speech}>{ui}</SpeechProvider>
    </AppStoreProvider>,
  );
  return { ...result, storage };
}

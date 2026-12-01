import { registerFailure } from '../lib/secret';
import {
  LIMITS,
  createEmptyData,
  type AppData,
  type Band,
  type CheckIn,
  type Note,
  type Profile,
  type ProfileSettings,
  type SecretLock,
  type ToolAfter,
  type ToolUse,
  type TrustedAdult,
} from '../lib/schema';
import { sanitizeShortText } from '../lib/validate';

export type Action =
  | { type: 'profile/create'; profile: Profile }
  | { type: 'profile/select'; id: string | null }
  | {
      type: 'profile/update';
      profileId?: string;
      patch: Partial<Pick<Profile, 'nickname' | 'avatar' | 'band'>>;
    }
  | { type: 'profile/delete'; id: string }
  | { type: 'settings/update'; profileId?: string; patch: Partial<ProfileSettings> }
  | { type: 'mission/step'; missionId: string; step: number }
  | { type: 'mission/complete'; missionId: string; rewardId: string; at: string }
  | { type: 'mission/rate'; missionId: string; rating: 1 | 2 | 3 }
  | { type: 'story/ending'; storyId: string; endingId: string }
  | { type: 'challenge/add'; missionId: string; at: string }
  | { type: 'challenge/done'; missionId: string; at: string }
  | { type: 'checkin/add'; checkin: CheckIn }
  | { type: 'tool/use'; use: ToolUse }
  | { type: 'tool/after'; at: string; after: ToolAfter }
  | { type: 'sayit/add' }
  | { type: 'adults/set'; adults: TrustedAdult[] }
  | { type: 'note/add'; note: Note }
  | { type: 'note/delete'; id: string }
  | { type: 'notebook/lock'; lock: SecretLock | undefined }
  | { type: 'notebook/failure'; now: number }
  | { type: 'notebook/clear' }
  | { type: 'parent/pin'; hash: string; salt: string }
  | { type: 'parent/failure'; now: number }
  | { type: 'parent/success' }
  | { type: 'data/replace'; data: AppData }
  | { type: 'data/clear' };

export function activeProfile(state: AppData): Profile | null {
  return state.profiles.find((profile) => profile.id === state.activeProfileId) ?? null;
}

function updateActive(state: AppData, update: (profile: Profile) => Profile): AppData {
  const current = activeProfile(state);
  if (!current) return state;
  const next = update(current);
  if (next === current) return state;
  return {
    ...state,
    profiles: state.profiles.map((profile) => (profile.id === current.id ? next : profile)),
  };
}

function newestLast<T>(items: T[], limit: number): T[] {
  return items.length > limit ? items.slice(items.length - limit) : items;
}

function setBand(profile: Profile, band: Band | undefined): Profile['band'] {
  return band === 'junior' || band === 'senior' ? band : profile.band;
}

function reduceProfile(profile: Profile, action: Action): Profile {
  switch (action.type) {
    case 'profile/update':
      return {
        ...profile,
        nickname: action.patch.nickname ?? profile.nickname,
        avatar: action.patch.avatar ?? profile.avatar,
        band: setBand(profile, action.patch.band),
      };
    case 'settings/update':
      return { ...profile, settings: { ...profile.settings, ...action.patch } };
    case 'mission/step': {
      const entry = profile.progress[action.missionId] ?? { timesCompleted: 0 };
      return {
        ...profile,
        progress: {
          ...profile.progress,
          [action.missionId]: { ...entry, resumeStep: action.step },
        },
      };
    }
    case 'mission/complete': {
      const entry = profile.progress[action.missionId] ?? { timesCompleted: 0 };
      const { resumeStep: _resume, ...rest } = entry;
      void _resume;
      return {
        ...profile,
        progress: {
          ...profile.progress,
          [action.missionId]: {
            ...rest,
            timesCompleted: entry.timesCompleted + 1,
            completedAt: entry.completedAt ?? action.at,
            lastCompletedAt: action.at,
          },
        },
        collection: profile.collection.includes(action.rewardId)
          ? profile.collection
          : [...profile.collection, action.rewardId],
      };
    }
    case 'mission/rate': {
      const entry = profile.progress[action.missionId] ?? { timesCompleted: 0 };
      return {
        ...profile,
        progress: { ...profile.progress, [action.missionId]: { ...entry, rating: action.rating } },
      };
    }
    case 'story/ending': {
      const seen = profile.endingsSeen[action.storyId] ?? [];
      if (seen.includes(action.endingId)) return profile;
      return {
        ...profile,
        endingsSeen: { ...profile.endingsSeen, [action.storyId]: [...seen, action.endingId] },
      };
    }
    case 'challenge/add':
      if (profile.challenges.some((item) => item.missionId === action.missionId && !item.doneAt)) {
        return profile;
      }
      return {
        ...profile,
        challenges: [...profile.challenges, { missionId: action.missionId, addedAt: action.at }],
      };
    case 'challenge/done':
      return {
        ...profile,
        challenges: profile.challenges.map((item) =>
          item.missionId === action.missionId && !item.doneAt
            ? { ...item, doneAt: action.at }
            : item,
        ),
      };
    case 'checkin/add':
      if (profile.checkins.some((item) => item.id === action.checkin.id)) return profile;
      return {
        ...profile,
        checkins: newestLast([...profile.checkins, action.checkin], LIMITS.checkins),
      };
    case 'tool/use':
      return {
        ...profile,
        toolUses: newestLast([...profile.toolUses, action.use], LIMITS.toolUses),
      };
    case 'tool/after': {
      const index = profile.toolUses.map((use) => use.at).lastIndexOf(action.at);
      if (index < 0) return profile;
      const toolUses = [...profile.toolUses];
      toolUses[index] = { ...toolUses[index], after: action.after };
      return { ...profile, toolUses };
    }
    case 'sayit/add':
      return { ...profile, sayItCount: profile.sayItCount + 1 };
    case 'adults/set': {
      const adults: TrustedAdult[] = [];
      for (const adult of action.adults) {
        const role = sanitizeShortText(adult.role, 12);
        if (!role || adults.some((existing) => existing.role === role)) continue;
        const name = adult.name ? sanitizeShortText(adult.name, LIMITS.adultNameChars) : '';
        adults.push(name ? { role, name } : { role });
      }
      return { ...profile, trustedAdults: adults };
    }
    case 'note/add': {
      if (profile.band !== 'senior') return profile;
      const text = Array.from(action.note.text.trim()).slice(0, LIMITS.noteChars).join('').trim();
      if (
        !text ||
        profile.notes.length >= LIMITS.notes ||
        profile.notes.some((note) => note.id === action.note.id)
      )
        return profile;
      return {
        ...profile,
        notes: [...profile.notes, { ...action.note, text }],
      };
    }
    case 'note/delete':
      return { ...profile, notes: profile.notes.filter((note) => note.id !== action.id) };
    case 'notebook/lock':
      if (!action.lock) {
        const { notebookLock: _lock, ...rest } = profile;
        void _lock;
        return rest;
      }
      return { ...profile, notebookLock: action.lock };
    case 'notebook/failure':
      if (!profile.notebookLock) return profile;
      return { ...profile, notebookLock: registerFailure(profile.notebookLock, action.now) };
    case 'notebook/clear': {
      const { notebookLock: _lock, ...rest } = profile;
      void _lock;
      return { ...rest, notes: [] };
    }
    default:
      return profile;
  }
}

export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'profile/create':
      if (state.profiles.length >= LIMITS.profiles) return state;
      if (state.profiles.some((profile) => profile.id === action.profile.id)) return state;
      return {
        ...state,
        profiles: [...state.profiles, action.profile],
        activeProfileId: action.profile.id,
      };
    case 'profile/select':
      if (action.id !== null && !state.profiles.some((profile) => profile.id === action.id)) {
        return state;
      }
      return { ...state, activeProfileId: action.id };
    case 'profile/delete': {
      if (!state.profiles.some((profile) => profile.id === action.id)) return state;
      return {
        ...state,
        profiles: state.profiles.filter((profile) => profile.id !== action.id),
        activeProfileId: state.activeProfileId === action.id ? null : state.activeProfileId,
      };
    }
    case 'parent/pin':
      return {
        ...state,
        parent: { pinHash: action.hash, pinSalt: action.salt, failedAttempts: 0 },
      };
    case 'parent/failure':
      return { ...state, parent: registerFailure(state.parent, action.now) };
    case 'parent/success': {
      const { lockedUntil: _locked, ...parent } = state.parent;
      void _locked;
      return { ...state, parent: { ...parent, failedAttempts: 0 } };
    }
    case 'data/replace':
      return action.data;
    case 'data/clear':
      return createEmptyData();
    case 'profile/update':
    case 'settings/update': {
      if (action.profileId === undefined)
        return updateActive(state, (profile) => reduceProfile(profile, action));
      if (!state.profiles.some(({ id }) => id === action.profileId)) return state;
      return {
        ...state,
        profiles: state.profiles.map((profile) =>
          profile.id === action.profileId ? reduceProfile(profile, action) : profile,
        ),
      };
    }
    default:
      return updateActive(state, (profile) => reduceProfile(profile, action));
  }
}

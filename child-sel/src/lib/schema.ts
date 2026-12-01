export const SCHEMA_VERSION = 1 as const;
export const STORAGE_KEY = 'hearttalk-town:v1';
export const CORRUPT_KEY_PREFIX = 'hearttalk-town:corrupt-';

export const LIMITS = {
  profiles: 6,
  checkins: 1000,
  toolUses: 500,
  notes: 500,
  noteChars: 500,
  nicknameChars: 12,
  adultNameChars: 8,
  freeTextChars: 30,
  emotionsPerCheckin: 3,
  importBytes: 2 * 1024 * 1024,
} as const;

export type Band = 'junior' | 'senior';

export const CONTEXT_IDS = ['school', 'home', 'friends', 'online', 'body', 'other'] as const;
export type ContextId = (typeof CONTEXT_IDS)[number];
export const CONTEXT_LABELS: Record<ContextId, string> = {
  school: '学校',
  home: '家里',
  friends: '朋友',
  online: '网上',
  body: '身体',
  other: '其他',
};

export const BODY_PART_IDS = [
  'head',
  'face',
  'throat',
  'shoulders',
  'chest',
  'belly',
  'hands',
  'legs',
] as const;
export type BodyPartId = (typeof BODY_PART_IDS)[number];
export const BODY_PART_LABELS: Record<BodyPartId, string> = {
  head: '头',
  face: '脸',
  throat: '喉咙',
  shoulders: '肩膀',
  chest: '胸口',
  belly: '肚子',
  hands: '手',
  legs: '腿',
};

export type ToolAfter = 'better' | 'same' | 'worse';
export const FONT_SCALES = [1, 1.15, 1.3] as const;
export type FontScale = (typeof FONT_SCALES)[number];
export const BREAK_REMINDER_MINUTES = [0, 20, 30, 45] as const;
export type BreakReminderMinutes = (typeof BREAK_REMINDER_MINUTES)[number];

export interface LockState {
  failedAttempts: number;
  lockedUntil?: number;
}

export interface SecretLock extends LockState {
  hash: string;
  salt: string;
}

export interface ProfileSettings {
  autoRead: boolean;
  rate: number;
  fontScale: FontScale;
  reducedMotion: boolean;
  theme: 'light' | 'dark';
  breakReminderMin: BreakReminderMinutes;
}

export interface MissionProgress {
  completedAt?: string;
  lastCompletedAt?: string;
  timesCompleted: number;
  resumeStep?: number;
  rating?: 1 | 2 | 3;
}

export interface CheckIn {
  id: string;
  at: string;
  emotionIds: string[];
  intensity: number;
  contexts: ContextId[];
  bodyParts?: BodyPartId[];
}

export interface ToolUse {
  toolId: string;
  at: string;
  after?: ToolAfter;
}

export interface Challenge {
  missionId: string;
  addedAt: string;
  doneAt?: string;
}

export interface TrustedAdult {
  role: string;
  name?: string;
}

export interface Note {
  id: string;
  at: string;
  text: string;
}

export interface Profile {
  id: string;
  nickname: string;
  avatar: string;
  band: Band;
  createdAt: string;
  settings: ProfileSettings;
  progress: Record<string, MissionProgress>;
  endingsSeen: Record<string, string[]>;
  collection: string[];
  challenges: Challenge[];
  checkins: CheckIn[];
  toolUses: ToolUse[];
  trustedAdults: TrustedAdult[];
  notes: Note[];
  notebookLock?: SecretLock;
  sayItCount: number;
}

export interface ParentState extends LockState {
  pinHash?: string;
  pinSalt?: string;
}

export interface AppData {
  schemaVersion: typeof SCHEMA_VERSION;
  activeProfileId: string | null;
  profiles: Profile[];
  parent: ParentState;
}

export const MIN_RATE = 0.7;
export const MAX_RATE = 1.2;

export function bandForAge(age: number): Band {
  return age <= 9 ? 'junior' : 'senior';
}

export function defaultSettings(band: Band): ProfileSettings {
  return {
    autoRead: band === 'junior',
    rate: 1,
    fontScale: 1,
    reducedMotion: false,
    theme: 'light',
    breakReminderMin: 30,
  };
}

export function createEmptyData(): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: null,
    profiles: [],
    parent: { failedAttempts: 0 },
  };
}

export function createProfile(
  input: { nickname: string; avatar: string; age: number },
  now: Date,
  id: string,
): Profile {
  const band = bandForAge(input.age);
  return {
    id,
    nickname: input.nickname,
    avatar: input.avatar,
    band,
    createdAt: now.toISOString(),
    settings: defaultSettings(band),
    progress: {},
    endingsSeen: {},
    collection: [],
    challenges: [],
    checkins: [],
    toolUses: [],
    trustedAdults: [],
    notes: [],
    sayItCount: 0,
  };
}

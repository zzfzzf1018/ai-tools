import {
  BODY_PART_IDS,
  BREAK_REMINDER_MINUTES,
  CONTEXT_IDS,
  FONT_SCALES,
  LIMITS,
  MAX_RATE,
  MIN_RATE,
  SCHEMA_VERSION,
  defaultSettings,
  type AppData,
  type Band,
  type BodyPartId,
  type Challenge,
  type CheckIn,
  type ContextId,
  type MissionProgress,
  type Note,
  type ParentState,
  type Profile,
  type ProfileSettings,
  type SecretLock,
  type ToolAfter,
  type ToolUse,
  type TrustedAdult,
} from './schema';
import { isFutureBeyondTolerance, isValidDate } from './time';
import { isValidSecretEncoding } from './secret';

export type ValidationResult =
  | {
      ok: true;
      value: AppData;
      dropped: number;
      damagedNotebookProfileIds: string[];
      damagedParentPin: boolean;
      damagedRetryState: boolean;
    }
  | { ok: false; errors: string[] };

type UnknownRecord = Record<string, unknown>;
interface Counter {
  dropped: number;
  damagedNotebookProfileIds: string[];
  damagedParentPin: boolean;
  damagedRetryState: boolean;
}

const TOOL_AFTER: readonly ToolAfter[] = ['better', 'same', 'worse'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isPastDate(value: unknown, now: Date | null): value is string {
  return isValidDate(value) && (now === null || !isFutureBeyondTolerance(value, now));
}

function includes<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value);
}

function charLength(text: string): number {
  return Array.from(text).length;
}

function stripControlCharacters(text: string): string {
  return Array.from(text)
    .filter((character) => {
      const code = character.codePointAt(0) ?? 0;
      return code >= 32 && code !== 127;
    })
    .join('');
}

export function sanitizeNickname(raw: string): string | null {
  const cleaned = stripControlCharacters(raw).replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  const limited = Array.from(cleaned).slice(0, LIMITS.nicknameChars).join('').trim();
  return limited || null;
}

export function sanitizeShortText(raw: string, maxChars: number): string {
  const cleaned = stripControlCharacters(raw).replace(/\s+/g, ' ').trim();
  return Array.from(cleaned).slice(0, maxChars).join('').trim();
}

function keepNewest<T extends { at: string }>(items: T[], limit: number, counter: Counter): T[] {
  const sorted = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => Date.parse(a.item.at) - Date.parse(b.item.at) || a.index - b.index)
    .map(({ item }) => item);
  if (sorted.length <= limit) return sorted;
  counter.dropped += sorted.length - limit;
  return sorted.slice(sorted.length - limit);
}

function validateList<T extends { at: string; id?: string }>(
  raw: unknown,
  validate: (entry: unknown) => T | null,
  limit: number,
  counter: Counter,
): T[] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return [];
  }
  const valid: T[] = [];
  const ids = new Set<string>();
  for (const entry of raw) {
    const value = validate(entry);
    if (!value || (value.id !== undefined && ids.has(value.id))) {
      counter.dropped += 1;
      continue;
    }
    if (value.id !== undefined) ids.add(value.id);
    valid.push(value);
  }
  return keepNewest(valid, limit, counter);
}

function validateSettings(raw: unknown, band: Band, counter: Counter): ProfileSettings {
  const settings = defaultSettings(band);
  if (!isRecord(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return settings;
  }
  if (typeof raw.autoRead === 'boolean') settings.autoRead = raw.autoRead;
  else if (raw.autoRead !== undefined) counter.dropped += 1;
  if (typeof raw.rate === 'number' && raw.rate >= MIN_RATE && raw.rate <= MAX_RATE) {
    settings.rate = Math.round(raw.rate * 10) / 10;
  } else if (raw.rate !== undefined) counter.dropped += 1;
  const fontScale = FONT_SCALES.find((scale) => scale === raw.fontScale);
  if (fontScale !== undefined) settings.fontScale = fontScale;
  else if (raw.fontScale !== undefined) counter.dropped += 1;
  if (typeof raw.reducedMotion === 'boolean') settings.reducedMotion = raw.reducedMotion;
  else if (raw.reducedMotion !== undefined) counter.dropped += 1;
  if (raw.theme === 'light' || raw.theme === 'dark') settings.theme = raw.theme;
  else if (raw.theme !== undefined) counter.dropped += 1;
  const minutes = BREAK_REMINDER_MINUTES.find((value) => value === raw.breakReminderMin);
  if (minutes !== undefined) settings.breakReminderMin = minutes;
  else if (raw.breakReminderMin !== undefined) counter.dropped += 1;
  return settings;
}

function validateProgress(
  raw: unknown,
  now: Date | null,
  counter: Counter,
): Record<string, MissionProgress> {
  const progress: Record<string, MissionProgress> = {};
  if (!isRecord(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return progress;
  }
  for (const [missionId, entry] of Object.entries(raw)) {
    if (!isRecord(entry) || !isIntInRange(entry.timesCompleted, 0, 1_000_000)) {
      counter.dropped += 1;
      continue;
    }
    const value: MissionProgress = { timesCompleted: entry.timesCompleted };
    if (isPastDate(entry.completedAt, now)) value.completedAt = entry.completedAt;
    else if (entry.completedAt !== undefined) counter.dropped += 1;
    if (isPastDate(entry.lastCompletedAt, now)) value.lastCompletedAt = entry.lastCompletedAt;
    else if (entry.lastCompletedAt !== undefined) counter.dropped += 1;
    if (isIntInRange(entry.resumeStep, 0, 50)) value.resumeStep = entry.resumeStep;
    else if (entry.resumeStep !== undefined) counter.dropped += 1;
    if (entry.rating === 1 || entry.rating === 2 || entry.rating === 3) value.rating = entry.rating;
    else if (entry.rating !== undefined) counter.dropped += 1;
    progress[missionId] = value;
  }
  return progress;
}

function uniqueStrings(raw: unknown, counter: Counter): string[] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return [];
  }
  const strings = new Set<string>();
  for (const value of raw) {
    if (!isNonEmptyString(value) || strings.has(value)) counter.dropped += 1;
    else strings.add(value);
  }
  return [...strings];
}

function validateEndings(raw: unknown, counter: Counter): Record<string, string[]> {
  const endings: Record<string, string[]> = {};
  if (!isRecord(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return endings;
  }
  for (const [storyId, list] of Object.entries(raw)) {
    const values = uniqueStrings(list, counter);
    if (values.length) endings[storyId] = values;
  }
  return endings;
}

function validateChallenge(raw: unknown, now: Date | null): (Challenge & { at: string }) | null {
  if (!isRecord(raw) || !isNonEmptyString(raw.missionId) || !isPastDate(raw.addedAt, now)) {
    return null;
  }
  const challenge: Challenge & { at: string } = {
    missionId: raw.missionId,
    addedAt: raw.addedAt,
    at: raw.addedAt,
  };
  if (isPastDate(raw.doneAt, now)) challenge.doneAt = raw.doneAt;
  return challenge;
}

export function validateCheckin(raw: unknown, now: Date | null): CheckIn | null {
  if (!isRecord(raw) || !isNonEmptyString(raw.id) || !isPastDate(raw.at, now)) return null;
  const emotionIds = raw.emotionIds;
  if (
    !Array.isArray(emotionIds) ||
    emotionIds.length < 1 ||
    emotionIds.length > LIMITS.emotionsPerCheckin ||
    !emotionIds.every(isNonEmptyString)
  ) {
    return null;
  }
  if (!isIntInRange(raw.intensity, 1, 5)) return null;
  const contexts = raw.contexts;
  if (!Array.isArray(contexts) || !contexts.every((context) => includes(CONTEXT_IDS, context))) {
    return null;
  }
  const checkin: CheckIn = {
    id: raw.id,
    at: raw.at,
    emotionIds: [...new Set(emotionIds)],
    intensity: raw.intensity,
    contexts: [...new Set(contexts as ContextId[])],
  };
  if (raw.bodyParts !== undefined) {
    const parts = raw.bodyParts;
    if (!Array.isArray(parts) || !parts.every((part) => includes(BODY_PART_IDS, part))) return null;
    checkin.bodyParts = [...new Set(parts as BodyPartId[])];
  }
  return checkin;
}

function validateToolUse(raw: unknown, now: Date | null): ToolUse | null {
  if (!isRecord(raw) || !isNonEmptyString(raw.toolId) || !isPastDate(raw.at, now)) return null;
  const use: ToolUse = { toolId: raw.toolId, at: raw.at };
  if (raw.after !== undefined) {
    if (!includes(TOOL_AFTER, raw.after)) return null;
    use.after = raw.after;
  }
  return use;
}

function validateNote(raw: unknown, now: Date | null): Note | null {
  if (!isRecord(raw) || !isNonEmptyString(raw.id) || !isPastDate(raw.at, now)) return null;
  if (!isNonEmptyString(raw.text) || charLength(raw.text) > LIMITS.noteChars) return null;
  return { id: raw.id, at: raw.at, text: raw.text };
}

function validateAdults(raw: unknown, counter: Counter): TrustedAdult[] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) counter.dropped += 1;
    return [];
  }
  const adults: TrustedAdult[] = [];
  for (const entry of raw) {
    if (!isRecord(entry) || !isNonEmptyString(entry.role)) {
      counter.dropped += 1;
      continue;
    }
    const adult: TrustedAdult = { role: sanitizeShortText(entry.role, 12) };
    if (adult.role !== entry.role) counter.dropped += 1;
    if (typeof entry.name === 'string') {
      const name = sanitizeShortText(entry.name, LIMITS.adultNameChars);
      if (name) adult.name = name;
      if (name !== entry.name) counter.dropped += 1;
    } else if (entry.name !== undefined) counter.dropped += 1;
    if (adult.role && !adults.some((existing) => existing.role === adult.role)) adults.push(adult);
    else counter.dropped += 1;
  }
  return adults;
}

function validateLock(raw: unknown, counter: Counter): SecretLock | null {
  if (
    !isRecord(raw) ||
    typeof raw.hash !== 'string' ||
    typeof raw.salt !== 'string' ||
    !isValidSecretEncoding(raw.hash, raw.salt)
  )
    return null;
  if (
    (raw.failedAttempts !== undefined && !isIntInRange(raw.failedAttempts, 0, 1000)) ||
    (raw.lockedUntil !== undefined &&
      (typeof raw.lockedUntil !== 'number' || !Number.isFinite(raw.lockedUntil)))
  ) {
    counter.damagedRetryState = true;
  }
  const lock: SecretLock = {
    hash: raw.hash,
    salt: raw.salt,
    failedAttempts: isIntInRange(raw.failedAttempts, 0, 1000) ? raw.failedAttempts : 0,
  };
  if (typeof raw.lockedUntil === 'number' && Number.isFinite(raw.lockedUntil)) {
    lock.lockedUntil = raw.lockedUntil;
  }
  return lock;
}

function validateParent(raw: unknown, counter: Counter): ParentState {
  const parent: ParentState = { failedAttempts: 0 };
  if (!isRecord(raw)) {
    if (raw !== undefined) counter.damagedParentPin = true;
    return parent;
  }
  if (raw.pinHash !== undefined || raw.pinSalt !== undefined) {
    if (
      typeof raw.pinHash !== 'string' ||
      typeof raw.pinSalt !== 'string' ||
      !isValidSecretEncoding(raw.pinHash, raw.pinSalt)
    ) {
      counter.damagedParentPin = true;
      return parent;
    }
    parent.pinHash = raw.pinHash;
    parent.pinSalt = raw.pinSalt;
    if (
      (raw.failedAttempts !== undefined && !isIntInRange(raw.failedAttempts, 0, 1000)) ||
      (raw.lockedUntil !== undefined &&
        (typeof raw.lockedUntil !== 'number' || !Number.isFinite(raw.lockedUntil)))
    ) {
      counter.damagedRetryState = true;
    }
  }
  if (isIntInRange(raw.failedAttempts, 0, 1000)) parent.failedAttempts = raw.failedAttempts;
  if (typeof raw.lockedUntil === 'number' && Number.isFinite(raw.lockedUntil)) {
    parent.lockedUntil = raw.lockedUntil;
  }
  return parent;
}

function validateProfile(raw: unknown, now: Date | null, counter: Counter): Profile | null {
  if (!isRecord(raw) || !isNonEmptyString(raw.id)) return null;
  const nickname = typeof raw.nickname === 'string' ? sanitizeNickname(raw.nickname) : null;
  if (!nickname || !isNonEmptyString(raw.avatar) || raw.avatar.length > 16) return null;
  if (raw.band !== 'junior' && raw.band !== 'senior') return null;
  if (!isValidDate(raw.createdAt)) return null;
  const band: Band = raw.band;
  const challenges = validateList(
    raw.challenges,
    (entry) => validateChallenge(entry, now),
    200,
    counter,
  ).map(({ missionId, addedAt, doneAt }) =>
    doneAt ? { missionId, addedAt, doneAt } : { missionId, addedAt },
  );
  const profile: Profile = {
    id: raw.id,
    nickname,
    avatar: raw.avatar,
    band,
    createdAt: raw.createdAt,
    settings: validateSettings(raw.settings, band, counter),
    progress: validateProgress(raw.progress, now, counter),
    endingsSeen: validateEndings(raw.endingsSeen, counter),
    collection: uniqueStrings(raw.collection, counter),
    challenges,
    checkins: validateList(
      raw.checkins,
      (entry) => validateCheckin(entry, now),
      LIMITS.checkins,
      counter,
    ),
    toolUses: validateList(
      raw.toolUses,
      (entry) => validateToolUse(entry, now),
      LIMITS.toolUses,
      counter,
    ),
    trustedAdults: validateAdults(raw.trustedAdults, counter),
    notes: validateList(raw.notes, (entry) => validateNote(entry, now), LIMITS.notes, counter),
    sayItCount: isIntInRange(raw.sayItCount, 0, 1_000_000) ? raw.sayItCount : 0,
  };
  if (raw.notebookLock !== undefined) {
    const lock = validateLock(raw.notebookLock, counter);
    if (lock) profile.notebookLock = lock;
    else {
      counter.dropped += 1;
      counter.damagedNotebookProfileIds.push(profile.id);
      profile.notes = [];
    }
  }
  return profile;
}

export function validateAppData(
  input: unknown,
  now: Date,
  options: { preserveFutureDates?: boolean } = {},
): ValidationResult {
  if (!isRecord(input)) return { ok: false, errors: ['数据不是有效的对象'] };
  if (input.schemaVersion !== SCHEMA_VERSION) return { ok: false, errors: ['不支持的数据版本'] };
  if (!Array.isArray(input.profiles)) return { ok: false, errors: ['缺少档案列表'] };
  if (input.profiles.length > LIMITS.profiles) return { ok: false, errors: ['档案数量超过上限'] };
  const counter: Counter = {
    dropped: 0,
    damagedNotebookProfileIds: [],
    damagedParentPin: false,
    damagedRetryState: false,
  };
  const profiles: Profile[] = [];
  const ids = new Set<string>();
  for (const raw of input.profiles) {
    const profile = validateProfile(raw, options.preserveFutureDates ? null : now, counter);
    if (!profile || ids.has(profile.id)) {
      counter.dropped += 1;
      continue;
    }
    ids.add(profile.id);
    profiles.push(profile);
  }
  const activeProfileId =
    typeof input.activeProfileId === 'string' && ids.has(input.activeProfileId)
      ? input.activeProfileId
      : null;
  return {
    ok: true,
    value: {
      schemaVersion: SCHEMA_VERSION,
      activeProfileId,
      profiles,
      parent: validateParent(input.parent, counter),
    },
    dropped: counter.dropped,
    damagedNotebookProfileIds: counter.damagedNotebookProfileIds,
    damagedParentPin: counter.damagedParentPin,
    damagedRetryState: counter.damagedRetryState,
  };
}

import { getMission } from '../content';
import { LIMITS, SCHEMA_VERSION, type AppData, type Profile } from './schema';
import { validateAppData } from './validate';

function withoutNotebook({ notes, notebookLock, ...rest }: Profile) {
  void notes;
  void notebookLock;
  return rest;
}

export function exportBackup(data: AppData, appVersion: string, now: Date): string {
  return JSON.stringify(
    {
      app: 'hearttalk-town',
      appVersion,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: now.toISOString(),
      data: {
        schemaVersion: SCHEMA_VERSION,
        activeProfileId: data.activeProfileId,
        profiles: data.profiles.map(withoutNotebook),
      },
    },
    null,
    2,
  );
}

type BackupError = 'too-large' | 'not-json' | 'wrong-app' | 'unknown-version' | 'invalid';
type BackupResult =
  { ok: true; data: AppData; dropped: number } | { ok: false; error: BackupError };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseBackup(text: string, byteLength: number, now: Date): BackupResult {
  if (
    byteLength > LIMITS.importBytes ||
    new TextEncoder().encode(text).byteLength > LIMITS.importBytes
  ) {
    return { ok: false, error: 'too-large' };
  }
  let envelope: unknown;
  try {
    envelope = JSON.parse(text);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { ok: false, error: 'not-json' };
  }
  if (!record(envelope) || envelope.app !== 'hearttalk-town')
    return { ok: false, error: 'wrong-app' };
  const raw = envelope.data;
  if (
    envelope.schemaVersion !== SCHEMA_VERSION ||
    (record(raw) && typeof raw.schemaVersion === 'number' && raw.schemaVersion !== SCHEMA_VERSION)
  ) {
    return { ok: false, error: 'unknown-version' };
  }
  if (!record(raw) || !Array.isArray(raw.profiles)) return { ok: false, error: 'invalid' };
  const clean = {
    schemaVersion: raw.schemaVersion,
    activeProfileId: raw.activeProfileId,
    profiles: raw.profiles.map((profile: unknown) =>
      record(profile) ? { ...profile, notes: [], notebookLock: undefined } : profile,
    ),
  };
  const result = validateAppData(clean, now);
  if (!result.ok || (raw.profiles.length > 0 && result.value.profiles.length === 0))
    return { ok: false, error: 'invalid' };
  return { ok: true, data: result.value, dropped: result.dropped };
}

export function previewImport(current: AppData, incoming: AppData, dropped: number) {
  const incomingIds = new Set(incoming.profiles.map(({ id }) => id));
  const notebooks = current.profiles.filter(
    (profile) => profile.notes.length || profile.notebookLock,
  );
  const keptNotebooks = notebooks.filter(({ id }) => incomingIds.has(id)).length;
  return {
    profiles: incoming.profiles.length,
    checkins: incoming.profiles.reduce((sum, profile) => sum + profile.checkins.length, 0),
    completed: incoming.profiles.reduce(
      (sum, profile) =>
        sum +
        Object.entries(profile.progress).filter(
          ([id, entry]) => entry.timesCompleted > 0 && getMission(id),
        ).length,
      0,
    ),
    keptNotebooks,
    removedNotebooks: notebooks.length - keptNotebooks,
    dropped,
  };
}

export function applyImport(current: AppData, incoming: AppData): AppData {
  const profiles = incoming.profiles.map((profile) => {
    const local = current.profiles.find(({ id }) => id === profile.id);
    return {
      ...withoutNotebook(profile),
      notes: local?.notes ?? [],
      ...(local?.notebookLock ? { notebookLock: local.notebookLock } : {}),
    };
  });
  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: profiles.some(({ id }) => id === incoming.activeProfileId)
      ? incoming.activeProfileId
      : (profiles[0]?.id ?? null),
    profiles,
    parent: current.parent,
  };
}

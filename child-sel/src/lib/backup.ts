import { getMission } from '../content';
import { LIMITS, SCHEMA_VERSION, type AppData, type Profile } from './schema';
import { validateAppData } from './validate';

function withoutNotebook({ notes, notebookLock, ...rest }: Profile) {
  void notes;
  void notebookLock;
  return rest;
}

export function exportBackup(data: AppData, appVersion: string, now: Date): string {
  const envelope = {
    app: 'hearttalk-town',
    appVersion,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data: {
      schemaVersion: SCHEMA_VERSION,
      activeProfileId: data.activeProfileId,
      profiles: data.profiles.map(withoutNotebook),
    },
  };
  const plain = JSON.stringify(envelope);
  if (new TextEncoder().encode(plain).byteLength <= LIMITS.importBytes) return plain;
  return JSON.stringify({
    ...envelope,
    encoding: 'compact-v1',
    data: {
      ...envelope.data,
      profiles: envelope.data.profiles.map(({ checkins, toolUses, ...profile }) => ({
        ...profile,
        checkins: checkins.map((entry) => [
          entry.id,
          entry.at,
          entry.emotionIds,
          entry.intensity,
          entry.contexts,
          ...(entry.bodyParts === undefined ? [] : [entry.bodyParts]),
        ]),
        toolUses: toolUses.map((entry) => [
          entry.toolId,
          entry.at,
          ...(entry.after === undefined ? [] : [entry.after]),
        ]),
      })),
    },
  });
}

type BackupError = 'too-large' | 'not-json' | 'wrong-app' | 'unknown-version' | 'invalid';
type BackupResult =
  { ok: true; data: AppData; dropped: number } | { ok: false; error: BackupError };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function unpackProfile(value: unknown): unknown {
  if (!record(value)) return value;
  return {
    ...value,
    checkins: Array.isArray(value.checkins)
      ? value.checkins.map((row: unknown) =>
          Array.isArray(row) && (row.length === 5 || row.length === 6)
            ? {
                id: row[0],
                at: row[1],
                emotionIds: row[2],
                intensity: row[3],
                contexts: row[4],
                ...(row.length === 6 ? { bodyParts: row[5] } : {}),
              }
            : row,
        )
      : value.checkins,
    toolUses: Array.isArray(value.toolUses)
      ? value.toolUses.map((row: unknown) =>
          Array.isArray(row) && (row.length === 2 || row.length === 3)
            ? { toolId: row[0], at: row[1], ...(row.length === 3 ? { after: row[2] } : {}) }
            : row,
        )
      : value.toolUses,
  };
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
  if (envelope.encoding !== undefined && envelope.encoding !== 'compact-v1') {
    return { ok: false, error: 'invalid' };
  }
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
    profiles: raw.profiles.map((entry: unknown) => {
      const profile = envelope.encoding === 'compact-v1' ? unpackProfile(entry) : entry;
      return record(profile) ? { ...profile, notes: [], notebookLock: undefined } : profile;
    }),
  };
  const result = validateAppData(clean, now, { preserveFutureDates: true });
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

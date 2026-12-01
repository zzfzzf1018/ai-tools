import { describe, expect, it } from 'vitest';
import { createEmptyData, createProfile, type AppData, type CheckIn } from './schema';
import { sanitizeNickname, validateAppData } from './validate';

const NOW = new Date('2026-11-30T10:00:00+08:00');

function dataWithProfile(): AppData {
  const data = createEmptyData();
  const profile = createProfile({ nickname: '小雨', avatar: '🐼', age: 8 }, NOW, 'p-1');
  return { ...data, profiles: [profile], activeProfileId: profile.id };
}

function checkin(index: number, at: string): CheckIn {
  return { id: `c-${index}`, at, emotionIds: ['happy'], intensity: 3, contexts: ['school'] };
}

describe('validateAppData', () => {
  it('preserves the latest completion when loading existing progress', () => {
    const data = dataWithProfile();
    data.profiles[0].progress['J-self-1'] = {
      timesCompleted: 2,
      completedAt: '2026-11-01T00:00:00.000Z',
      lastCompletedAt: '2026-11-29T00:00:00.000Z',
    };
    const result = validateAppData(data, NOW);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.profiles[0].progress['J-self-1']).toEqual(
        data.profiles[0].progress['J-self-1'],
      );
    }
  });

  it('accepts fresh data with one profile', () => {
    const result = validateAppData(dataWithProfile(), NOW);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.dropped).toBe(0);
      expect(result.value.profiles[0].nickname).toBe('小雨');
      expect(result.value.activeProfileId).toBe('p-1');
    }
  });

  it('rejects schemaVersion 2', () => {
    const result = validateAppData({ ...dataWithProfile(), schemaVersion: 2 }, NOW);
    expect(result.ok).toBe(false);
  });

  it('rejects non-objects and more than six profiles', () => {
    expect(validateAppData('hello', NOW).ok).toBe(false);
    const data = dataWithProfile();
    const many = Array.from({ length: 7 }, (_, i) => ({ ...data.profiles[0], id: `p-${i}` }));
    expect(validateAppData({ ...data, profiles: many }, NOW).ok).toBe(false);
  });

  it('drops check-ins dated after tomorrow and keeps the newest 1000', () => {
    const data = dataWithProfile();
    const base = Date.parse('2026-01-01T00:00:00+08:00');
    const valid = Array.from({ length: 1002 }, (_, i) =>
      checkin(i, new Date(base + i * 60_000).toISOString()),
    );
    const future = checkin(9999, '2026-12-05T00:00:00+08:00');
    data.profiles[0].checkins = [...valid, future];
    const result = validateAppData(data, NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const kept = result.value.profiles[0].checkins;
    expect(kept).toHaveLength(1000);
    expect(kept.some((entry) => entry.id === 'c-9999')).toBe(false);
    expect(kept[0].id).toBe('c-2');
    expect(kept[kept.length - 1].id).toBe('c-1001');
    expect(result.dropped).toBe(3);
  });

  it('drops intensity 0 and 6 and unknown contexts', () => {
    const data = dataWithProfile();
    data.profiles[0].checkins = [
      { ...checkin(1, '2026-11-29T10:00:00+08:00'), intensity: 0 },
      { ...checkin(2, '2026-11-29T11:00:00+08:00'), intensity: 6 },
      { ...checkin(3, '2026-11-29T12:00:00+08:00'), contexts: ['space'] as never },
      checkin(4, '2026-11-29T13:00:00+08:00'),
    ];
    const result = validateAppData(data, NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.profiles[0].checkins.map((entry) => entry.id)).toEqual(['c-4']);
    expect(result.dropped).toBe(3);
  });

  it('repairs invalid settings and an unknown active profile id', () => {
    const data = dataWithProfile();
    const broken = {
      ...data,
      activeProfileId: 'missing',
      profiles: [{ ...data.profiles[0], settings: { autoRead: 'yes', fontScale: 9 } }],
    };
    const result = validateAppData(broken, NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.activeProfileId).toBeNull();
    expect(result.value.profiles[0].settings.fontScale).toBe(1);
    expect(result.value.profiles[0].settings.autoRead).toBe(true);
  });
});

describe('sanitizeNickname', () => {
  it('trims, limits to 12 code points and rejects blank', () => {
    expect(sanitizeNickname('  小雨  ')).toBe('小雨');
    expect(sanitizeNickname('   ')).toBeNull();
    expect(sanitizeNickname('一二三四五六七八九十甲乙丙')).toBe('一二三四五六七八九十甲乙');
    expect(sanitizeNickname('🐼小雨')).toBe('🐼小雨');
    expect(sanitizeNickname('小  雨')).toBe('小 雨');
  });
});

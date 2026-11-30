import { describe, expect, it } from 'vitest';
import { dayKey, isWithinDays, lastDayKeys, startOfWeek } from './time';

describe('time helpers', () => {
  it('startOfWeek returns the local Monday', () => {
    expect(dayKey(startOfWeek(new Date(2026, 11, 2, 15, 0)))).toBe('2026-11-30');
    expect(dayKey(startOfWeek(new Date(2026, 11, 6, 23, 59)))).toBe('2026-11-30');
    expect(dayKey(startOfWeek(new Date(2026, 10, 30, 0, 1)))).toBe('2026-11-30');
  });

  it('dayKey uses the local calendar date', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('isWithinDays includes today and rejects future or invalid dates', () => {
    const now = new Date(2026, 10, 30, 12, 0);
    expect(isWithinDays(new Date(2026, 10, 30, 8, 0).toISOString(), 7, now)).toBe(true);
    expect(isWithinDays(new Date(2026, 10, 24, 0, 0).toISOString(), 7, now)).toBe(true);
    expect(isWithinDays(new Date(2026, 10, 23, 23, 59).toISOString(), 7, now)).toBe(false);
    expect(isWithinDays(new Date(2026, 10, 30, 13, 0).toISOString(), 7, now)).toBe(false);
    expect(isWithinDays('not a date', 7, now)).toBe(false);
  });

  it('lastDayKeys lists the last n days ending today', () => {
    expect(lastDayKeys(3, new Date(2026, 11, 1, 9, 0))).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
    ]);
  });
});

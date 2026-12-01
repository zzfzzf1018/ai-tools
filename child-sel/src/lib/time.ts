import type { MissionProgress } from './schema';

const DAY_MS = 24 * 60 * 60 * 1000;

export function latestCompletionTime(
  progress: MissionProgress | undefined,
  now: number,
): number | undefined {
  const dates = [progress?.completedAt, progress?.lastCompletedAt]
    .map((at) => Date.parse(at ?? ''))
    .filter((at) => Number.isFinite(at) && at <= now);
  return dates.length ? Math.max(...dates) : undefined;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  const offset = (day.getDay() + 6) % 7;
  return addDays(day, -offset);
}

export function isWithinDays(at: string, days: number, now: Date): boolean {
  const time = Date.parse(at);
  if (Number.isNaN(time) || time > now.getTime()) return false;
  return time >= addDays(startOfDay(now), -(days - 1)).getTime();
}

export function isFutureBeyondTolerance(at: string, now: Date): boolean {
  return Date.parse(at) > now.getTime() + DAY_MS;
}

export function lastDayKeys(days: number, now: Date): string[] {
  const today = startOfDay(now);
  return Array.from({ length: days }, (_, index) => dayKey(addDays(today, index - (days - 1))));
}

export function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value));
}

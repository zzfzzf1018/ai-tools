import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useBreakReminder } from './useBreakReminder';

afterEach(() => vi.useRealTimers());

it('counts only visible minutes and stays quiet when disabled', () => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
  let state: DocumentVisibilityState = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => state);
  const { result, rerender } = renderHook(
    ({ minutes }: { minutes: 0 | 30 }) => useBreakReminder(minutes, Date.now),
    { initialProps: { minutes: 30 } },
  );
  const change = (next: DocumentVisibilityState) => {
    state = next;
    document.dispatchEvent(new Event('visibilitychange'));
  };
  act(() => {
    vi.advanceTimersByTime(20 * 60_000);
    change('hidden');
    vi.advanceTimersByTime(60 * 60_000);
  });
  expect(result.current.show).toBe(false);
  act(() => {
    change('visible');
    vi.advanceTimersByTime(10 * 60_000);
  });
  expect(result.current.show).toBe(true);
  act(() => result.current.dismiss());
  expect(result.current.show).toBe(false);
  rerender({ minutes: 0 });
  act(() => vi.advanceTimersByTime(60 * 60_000));
  expect(result.current.show).toBe(false);
});

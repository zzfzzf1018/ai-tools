import { useEffect, useState } from 'react';
import type { BreakReminderMinutes } from '../lib/schema';

const getTime = () => performance.now();

export function useBreakReminder(minutes: BreakReminderMinutes, now = getTime) {
  const [shownFor, setShownFor] = useState<BreakReminderMinutes | null>(null);
  useEffect(() => {
    if (!minutes) return;
    const period = minutes * 60_000;
    let remaining = period;
    let since: number | null = null;
    let timer: number | undefined;
    function sync() {
      window.clearTimeout(timer);
      const current = now();
      if (since !== null) remaining -= Math.max(0, current - since);
      since = null;
      if (remaining <= 0) {
        setShownFor(minutes);
        remaining = period;
      }
      if (document.visibilityState === 'visible') {
        since = current;
        timer = window.setTimeout(sync, remaining);
      }
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [minutes, now]);
  return { show: minutes > 0 && shownFor === minutes, dismiss: () => setShownFor(null) };
}

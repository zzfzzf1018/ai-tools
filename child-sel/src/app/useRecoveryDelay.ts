import { useCallback, useEffect, useRef, useState } from 'react';
import { LOCK_MS } from '../lib/secret';
import { useAppStore } from './store';

export function useRecoveryDelay() {
  const { now, securityStateWritable } = useAppStore();
  const [deadline, setDeadline] = useState<number | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const [clock, setClock] = useState(() => now().getTime());
  useEffect(() => {
    if (deadline === null) return;
    const timer = window.setInterval(() => {
      const current = now().getTime();
      setClock(current);
      if (current >= deadline) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [deadline, now]);
  const defer = useCallback(() => {
    const current = now().getTime();
    deadlineRef.current = current + LOCK_MS;
    setClock(current);
    setDeadline(deadlineRef.current);
  }, [now]);
  const allow = useCallback(() => {
    if (securityStateWritable()) return true;
    if (deadlineRef.current === null) {
      defer();
      return false;
    }
    return now().getTime() >= deadlineRef.current;
  }, [defer, now, securityStateWritable]);
  return {
    allow,
    defer,
    remaining: deadline === null ? 0 : Math.max(0, Math.ceil((deadline - clock) / 1000)),
  };
}

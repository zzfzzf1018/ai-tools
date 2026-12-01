import { useEffect, useState, type ReactNode } from 'react';
import { STORAGE_KEY } from '../lib/schema';

export function BrowserSeat({ children }: { children: ReactNode }) {
  const locks = navigator.locks;
  const [state, setState] = useState<'waiting' | 'open' | 'unavailable'>(
    locks ? 'waiting' : 'open',
  );
  useEffect(() => {
    if (!locks) return;
    const request = new AbortController();
    let release: (() => void) | undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    void locks
      .request(STORAGE_KEY, { signal: request.signal }, async () => {
        if (request.signal.aborted) return;
        setState('open');
        await held;
      })
      .catch((error: unknown) => {
        if (request.signal.aborted) return;
        console.error('Unable to secure the local profile storage.', error);
        setState('unavailable');
      });
    return () => {
      request.abort();
      release?.();
    };
  }, [locks]);

  if (state === 'open') return children;
  return (
    <main className="app-main">
      <h1>心语小镇</h1>
      <p role="status">
        {state === 'waiting'
          ? '正在等待打开档案。如果小镇已在另一个窗口打开，请关闭那个窗口，避免覆盖记录。'
          : '这个窗口无法安全地打开共享档案。请试试使用 HTTPS 站点或 Windows 版。'}
      </p>
    </main>
  );
}

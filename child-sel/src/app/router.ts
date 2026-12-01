import { useMemo, useSyncExternalStore } from 'react';
import { isAreaId } from '../content/areas';
import type { AreaId } from '../content/types';

export type MeTab = 'calendar' | 'collection' | 'challenges' | 'settings' | 'notebook';
export const ME_TABS: readonly MeTab[] = [
  'calendar',
  'collection',
  'challenges',
  'settings',
  'notebook',
];

export type Route =
  | { name: 'welcome' }
  | { name: 'home' }
  | { name: 'area'; areaId: AreaId }
  | { name: 'mission'; missionId: string }
  | { name: 'checkin' }
  | { name: 'tools'; toolId?: string }
  | { name: 'help' }
  | { name: 'me'; tab: MeTab }
  | { name: 'parent' }
  | { name: 'what-parents-see' }
  | { name: 'not-found'; hash: string };

function decode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

const SIMPLE: Record<string, Route> = {
  welcome: { name: 'welcome' },
  home: { name: 'home' },
  checkin: { name: 'checkin' },
  help: { name: 'help' },
  parent: { name: 'parent' },
  'what-parents-see': { name: 'what-parents-see' },
};

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (!path) return { name: 'home' };
  const notFound: Route = { name: 'not-found', hash };
  const parts = path.split('/').map(decode);
  if (parts.length > 2) return notFound;
  const [head, arg] = parts;
  if (Object.hasOwn(SIMPLE, head)) return arg === undefined ? SIMPLE[head] : notFound;
  switch (head) {
    case 'area':
      return arg && isAreaId(arg) ? { name: 'area', areaId: arg } : notFound;
    case 'mission':
      return arg ? { name: 'mission', missionId: arg } : notFound;
    case 'tools':
      return arg ? { name: 'tools', toolId: arg } : { name: 'tools' };
    case 'me':
      if (arg === undefined) return { name: 'me', tab: 'calendar' };
      return (ME_TABS as readonly string[]).includes(arg)
        ? { name: 'me', tab: arg as MeTab }
        : notFound;
    default:
      return notFound;
  }
}

export function toHash(route: Route): string {
  switch (route.name) {
    case 'area':
      return `#/area/${route.areaId}`;
    case 'mission':
      return `#/mission/${encodeURIComponent(route.missionId)}`;
    case 'tools':
      return route.toolId ? `#/tools/${encodeURIComponent(route.toolId)}` : '#/tools';
    case 'me':
      return route.tab === 'calendar' ? '#/me' : `#/me/${route.tab}`;
    case 'not-found':
      return route.hash;
    default:
      return `#/${route.name}`;
  }
}

export function navigate(route: Route): void {
  const hash = toHash(route);
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = hash;
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function currentHash(): string {
  return window.location.hash;
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, currentHash, () => '');
  return useMemo(() => parseHash(hash), [hash]);
}

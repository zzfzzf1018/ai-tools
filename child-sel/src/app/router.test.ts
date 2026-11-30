import { describe, expect, it } from 'vitest';
import { parseHash, toHash, type Route } from './router';

describe('router', () => {
  it('round-trips every route', () => {
    const routes: Route[] = [
      { name: 'welcome' },
      { name: 'home' },
      { name: 'area', areaId: 'relate' },
      { name: 'mission', missionId: 'J-self-1' },
      { name: 'checkin' },
      { name: 'tools' },
      { name: 'tools', toolId: 'five-finger' },
      { name: 'help' },
      { name: 'me', tab: 'calendar' },
      { name: 'me', tab: 'notebook' },
      { name: 'parent' },
      { name: 'what-parents-see' },
    ];
    for (const route of routes) expect(parseHash(toHash(route))).toEqual(route);
  });

  it('treats an empty hash as home', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#/')).toEqual({ name: 'home' });
    expect(parseHash('#')).toEqual({ name: 'home' });
  });

  it('reports unknown places as not-found', () => {
    expect(parseHash('#/area/nope')).toEqual({ name: 'not-found', hash: '#/area/nope' });
    expect(parseHash('#/me/secret')).toEqual({ name: 'not-found', hash: '#/me/secret' });
    expect(parseHash('#/mission')).toEqual({ name: 'not-found', hash: '#/mission' });
    expect(parseHash('#/elsewhere')).toEqual({ name: 'not-found', hash: '#/elsewhere' });
    expect(parseHash('#/constructor')).toEqual({ name: 'not-found', hash: '#/constructor' });
  });

  it('defaults the me tab to calendar and keeps the short hash', () => {
    expect(parseHash('#/me')).toEqual({ name: 'me', tab: 'calendar' });
    expect(toHash({ name: 'me', tab: 'calendar' })).toBe('#/me');
    expect(toHash({ name: 'me', tab: 'settings' })).toBe('#/me/settings');
  });
});

import { describe, expect, it } from 'vitest';
import { createEmptyData, createProfile, type AppData, type CheckIn } from '../lib/schema';
import { activeProfile, reducer } from './actions';

const NOW = new Date('2026-11-30T10:00:00+08:00');

function withProfile(age = 11): AppData {
  const profile = createProfile({ nickname: '阿木', avatar: '🦊', age }, NOW, 'p-1');
  return { ...createEmptyData(), profiles: [profile], activeProfileId: 'p-1' };
}

function checkin(index: number): CheckIn {
  return {
    id: `c-${index}`,
    at: new Date(Date.parse('2026-01-01T00:00:00Z') + index * 60_000).toISOString(),
    emotionIds: ['happy'],
    intensity: 3,
    contexts: [],
  };
}

describe('reducer', () => {
  it('profile/create adds and activates; the 7th is ignored', () => {
    let state = createEmptyData();
    for (let index = 0; index < 7; index += 1) {
      const profile = createProfile(
        { nickname: `孩子${index}`, avatar: '🐼', age: 8 },
        NOW,
        `p-${index}`,
      );
      state = reducer(state, { type: 'profile/create', profile });
    }
    expect(state.profiles).toHaveLength(6);
    expect(state.activeProfileId).toBe('p-5');
  });

  it('profile/delete removes the profile and clears the active id', () => {
    const state = reducer(withProfile(), { type: 'profile/delete', id: 'p-1' });
    expect(state.profiles).toHaveLength(0);
    expect(state.activeProfileId).toBeNull();
  });

  it('mission/complete increments, keeps the first completedAt, rewards once and clears resume', () => {
    let state = reducer(withProfile(), { type: 'mission/step', missionId: 'S-self-1', step: 3 });
    expect(activeProfile(state)?.progress['S-self-1'].resumeStep).toBe(3);
    state = reducer(state, {
      type: 'mission/complete',
      missionId: 'S-self-1',
      rewardId: 'card-S-self-1',
      at: '2026-11-30T09:00:00.000Z',
    });
    state = reducer(state, {
      type: 'mission/complete',
      missionId: 'S-self-1',
      rewardId: 'card-S-self-1',
      at: '2026-11-30T09:30:00.000Z',
    });
    const profile = activeProfile(state);
    expect(profile?.progress['S-self-1']).toEqual({
      timesCompleted: 2,
      completedAt: '2026-11-30T09:00:00.000Z',
      lastCompletedAt: '2026-11-30T09:30:00.000Z',
    });
    expect(profile?.collection).toEqual(['card-S-self-1']);
  });

  it('mission/rate stores the rating even before completion', () => {
    const state = reducer(withProfile(), {
      type: 'mission/rate',
      missionId: 'S-self-2',
      rating: 2,
    });
    expect(activeProfile(state)?.progress['S-self-2']).toEqual({ timesCompleted: 0, rating: 2 });
  });

  it('story/ending and challenge/add deduplicate', () => {
    let state = withProfile();
    state = reducer(state, { type: 'story/ending', storyId: 's1', endingId: 'e1' });
    state = reducer(state, { type: 'story/ending', storyId: 's1', endingId: 'e1' });
    state = reducer(state, { type: 'challenge/add', missionId: 'm1', at: NOW.toISOString() });
    state = reducer(state, { type: 'challenge/add', missionId: 'm1', at: NOW.toISOString() });
    expect(activeProfile(state)?.endingsSeen).toEqual({ s1: ['e1'] });
    expect(activeProfile(state)?.challenges).toHaveLength(1);
    state = reducer(state, { type: 'challenge/done', missionId: 'm1', at: NOW.toISOString() });
    expect(activeProfile(state)?.challenges[0].doneAt).toBe(NOW.toISOString());
  });

  it('checkin/add ignores a duplicate id and keeps the newest 1000', () => {
    let state = withProfile();
    for (let index = 0; index < 1001; index += 1) {
      state = reducer(state, { type: 'checkin/add', checkin: checkin(index) });
    }
    const before = state;
    state = reducer(state, { type: 'checkin/add', checkin: checkin(1000) });
    expect(state).toBe(before);
    const checkins = activeProfile(state)?.checkins ?? [];
    expect(checkins).toHaveLength(1000);
    expect(checkins[0].id).toBe('c-1');
  });

  it('tool/use keeps the newest 500; tool/after annotates the matching use', () => {
    let state = withProfile();
    for (let index = 0; index < 501; index += 1) {
      state = reducer(state, {
        type: 'tool/use',
        use: { toolId: 'move', at: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString() },
      });
    }
    const uses = activeProfile(state)?.toolUses ?? [];
    expect(uses).toHaveLength(500);
    const last = uses[uses.length - 1];
    state = reducer(state, { type: 'tool/after', at: last.at, after: 'better' });
    const updated = activeProfile(state)?.toolUses ?? [];
    expect(updated[updated.length - 1].after).toBe('better');
    expect(updated[0].after).toBeUndefined();
  });

  it('note/add trims, truncates to 500, ignores blank text and junior profiles', () => {
    let state = withProfile(11);
    state = reducer(state, {
      type: 'note/add',
      note: { id: 'n1', at: NOW.toISOString(), text: '   ' },
    });
    expect(activeProfile(state)?.notes).toHaveLength(0);
    state = reducer(state, {
      type: 'note/add',
      note: { id: 'n2', at: NOW.toISOString(), text: `  ${'字'.repeat(600)}  ` },
    });
    expect(Array.from(activeProfile(state)?.notes[0].text ?? '')).toHaveLength(500);
    let junior = withProfile(8);
    junior = reducer(junior, {
      type: 'note/add',
      note: { id: 'n3', at: NOW.toISOString(), text: '你好' },
    });
    expect(activeProfile(junior)?.notes).toHaveLength(0);
  });

  it('notebook/clear removes notes and lock; parent actions never touch the notebook', () => {
    let state = withProfile(11);
    state = reducer(state, {
      type: 'note/add',
      note: { id: 'n1', at: NOW.toISOString(), text: '秘密' },
    });
    state = reducer(state, {
      type: 'notebook/lock',
      lock: { hash: 'h', salt: 's', failedAttempts: 0 },
    });
    state = reducer(state, { type: 'parent/pin', hash: 'ph', salt: 'ps' });
    state = reducer(state, { type: 'parent/failure', now: 1000 });
    state = reducer(state, { type: 'parent/success' });
    expect(activeProfile(state)?.notes).toHaveLength(1);
    expect(activeProfile(state)?.notebookLock?.hash).toBe('h');
    state = reducer(state, { type: 'notebook/clear' });
    expect(activeProfile(state)?.notes).toHaveLength(0);
    expect(activeProfile(state)?.notebookLock).toBeUndefined();
  });

  it('parent/failure five times locks for 60 seconds', () => {
    let state = withProfile();
    for (let index = 0; index < 5; index += 1) {
      state = reducer(state, { type: 'parent/failure', now: 10_000 });
    }
    expect(state.parent.lockedUntil).toBe(70_000);
    expect(state.parent.failedAttempts).toBe(0);
    state = reducer(state, { type: 'parent/success' });
    expect(state.parent.lockedUntil).toBeUndefined();
  });

  it('data/clear returns empty data', () => {
    expect(reducer(withProfile(), { type: 'data/clear' })).toEqual(createEmptyData());
  });

  it('profile actions with no active profile are no-ops', () => {
    const state = createEmptyData();
    expect(reducer(state, { type: 'settings/update', patch: { autoRead: false } })).toBe(state);
    expect(reducer(state, { type: 'sayit/add' })).toBe(state);
  });

  it('settings/update and adults/set apply to the active profile', () => {
    let state = reducer(withProfile(), { type: 'settings/update', patch: { theme: 'dark' } });
    state = reducer(state, {
      type: 'adults/set',
      adults: [{ role: '妈妈', name: '  一二三四五六七八九  ' }],
    });
    state = reducer(state, { type: 'sayit/add' });
    const profile = activeProfile(state);
    expect(profile?.settings.theme).toBe('dark');
    expect(profile?.trustedAdults).toEqual([{ role: '妈妈', name: '一二三四五六七八' }]);
    expect(profile?.sayItCount).toBe(1);
  });
});

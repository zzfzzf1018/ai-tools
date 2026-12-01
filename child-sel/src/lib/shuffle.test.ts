import { describe, expect, it } from 'vitest';
import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('is deterministic per seed and is a permutation', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'];
    const first = shuffle(items, 'J-self-1-1');
    expect(shuffle(items, 'J-self-1-1')).toEqual(first);
    expect([...first].sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('never returns the original order for two or more items', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      expect(shuffle(['x', 'y', 'z'], seed)).not.toEqual(['x', 'y', 'z']);
      expect(shuffle(['x', 'y'], seed)).toEqual(['y', 'x']);
    }
    expect(shuffle(['only'], 'seed')).toEqual(['only']);
  });
});

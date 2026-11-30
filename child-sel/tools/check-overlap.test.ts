import { describe, expect, it } from 'vitest';
import { findOverlaps } from './check-overlap.mjs';

describe('findOverlaps', () => {
  it('finds a shared 12-character Han run', () => {
    const ours = '今天我们一起去公园里放风筝吧，好开心';
    const theirs = '昨天说好我们一起去公园里放风筝吧结果下雨';
    expect(findOverlaps(ours, theirs)).toEqual(['我们一起去公园里放风筝吧']);
  });

  it('ignores an 11-character run', () => {
    expect(findOverlaps('甲乙丙丁戊己庚辛壬癸子', '甲乙丙丁戊己庚辛壬癸子')).toEqual([]);
  });

  it('ignores punctuation and spaces between Han characters', () => {
    const ours = '我们一起， 去公园 里放风筝吧！';
    const theirs = '我们一起去公园里放风筝吧';
    expect(findOverlaps(ours, theirs)).toHaveLength(1);
  });
});

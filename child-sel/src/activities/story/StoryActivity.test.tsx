import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { StoryActivity } from '../../content/types';
import { storyActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { endingsOf, storyGraphIssues } from './logic';

describe('story logic', () => {
  it('lists endings and accepts the valid fixture', () => {
    expect(endingsOf(storyActivity('st-1'))).toEqual(['e1', 'e2', 'e3']);
    expect(storyGraphIssues(storyActivity('st-1'))).toEqual([]);
  });

  it('reports an unreachable node, a dead end and fewer than three endings', () => {
    const story: StoryActivity = {
      type: 'story',
      id: 'st-2',
      title: '小故事',
      start: 'a',
      nodes: [
        { id: 'a', text: '开始', choices: [{ id: 'x', text: '走', next: 'b', kind: 'mixed' }] },
        { id: 'b', text: '这里没有路了' },
        { id: 'c', text: '没人来', ending: { title: '结局', reflection: '想一想', kind: 'mixed' } },
      ],
    };
    const issues = storyGraphIssues(story);
    expect(issues).toContain('节点 b 是死路');
    expect(issues).toContain('节点 c 无法到达');
    expect(issues).toContain('结局少于 3 个');
  });
});

describe('StoryActivity', () => {
  it('reaches an ending, records it, goes back and tries another branch', async () => {
    const { onDone, events } = renderActivity(storyActivity('st-1'), { endingsSeen: ['e1'] });
    expect(screen.getByText('已看过 1/3 个结局')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '告诉他你的感受' }));
    await userEvent.click(screen.getByRole('button', { name: '一起想办法' }));
    expect(screen.getByText('结局：一起解决')).toBeInTheDocument();
    expect(screen.getByText('说出感受，再一起想办法。')).toBeInTheDocument();
    expect(events).toEqual([{ type: 'story-ending', storyId: 'st-1', endingId: 'e2' }]);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.getByText('已看过 2/3 个结局')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '回到上一个岔路口' }));
    await userEvent.click(screen.getByRole('button', { name: '说没关系就走' }));
    expect(screen.getByText('结局：没说完的话')).toBeInTheDocument();
    expect(screen.getByText('已看过 3/3 个结局')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { ThoughtActivity } from '../../content/types';
import { thoughtActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { trapFeedback } from './logic';

describe('trapFeedback', () => {
  it('splits matched and missed traps', () => {
    const activity: ThoughtActivity = {
      ...thoughtActivity('t-1'),
      trapAnswer: ['mind-reading', 'labeling'],
    };
    expect(trapFeedback(activity, ['mind-reading', 'catastrophizing'])).toEqual({
      matched: ['mind-reading'],
      missed: ['labeling'],
    });
  });
});

describe('ThoughtActivity', () => {
  it('walks event, trap, balanced thought and comparison', async () => {
    const { onDone } = renderActivity(thoughtActivity('t-1'), { band: 'senior' });
    expect(screen.getByText('大家肯定都讨厌我。')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '找找思维陷阱' }));
    await userEvent.click(screen.getByRole('button', { name: /读心术/ }));
    await userEvent.click(screen.getByRole('button', { name: '看看答案' }));
    expect(screen.getByText(/你找到了：读心术/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '换一个想法' }));
    await userEvent.click(screen.getByRole('button', { name: '我再也不发消息了。' }));
    expect(screen.getByText('这样可能会错过朋友。')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '对比一下' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '也许大家在上课，晚点会回。' }));
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '对比一下' }));
    expect(screen.getByText('退出群聊')).toBeInTheDocument();
    expect(screen.getByText('等一等再看')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

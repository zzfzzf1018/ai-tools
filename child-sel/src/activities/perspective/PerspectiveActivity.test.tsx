import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { perspectiveActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { perspectiveDone } from './logic';

describe('perspectiveDone', () => {
  it('needs every view and the final answer', () => {
    const activity = perspectiveActivity('pv-1', 'junior');
    expect(perspectiveDone(new Set(['v1']), true, activity)).toBe(false);
    expect(perspectiveDone(new Set(['v1', 'v2']), false, activity)).toBe(false);
    expect(perspectiveDone(new Set(['v1', 'v2']), true, activity)).toBe(true);
  });
});

describe('PerspectiveActivity', () => {
  async function walkView(who: string) {
    await userEvent.click(screen.getByRole('tab', { name: who }));
    await userEvent.click(screen.getByRole('button', { name: /生气/ }));
    expect(screen.getByText(`${who}当时的心情：难过`)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '想捣乱' }));
    expect(screen.getByText('我没看见，真不好意思。')).toBeInTheDocument();
  }

  it('locks the final question until every view is seen, then finishes on a helpful answer', async () => {
    const { onDone } = renderActivity(perspectiveActivity('pv-1', 'junior'));
    await walkView('我');
    expect(screen.getByText('看完每个人的想法，再回答最后一个问题。')).toBeInTheDocument();
    await walkView('同桌');
    expect(screen.getByText('知道了这些，你会怎么做？')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '马上大声喊' }));
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '先深呼吸一下' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

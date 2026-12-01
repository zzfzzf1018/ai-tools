import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { orderActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { orderDone, placeNext } from './logic';

describe('order logic', () => {
  it('accepts only the next step', () => {
    const activity = orderActivity('o-1');
    expect(placeNext(activity, [], 's1')).toEqual({ accepted: true });
    expect(placeNext(activity, [], 's2')).toEqual({
      accepted: false,
      hint: '先说清楚发生了什么。',
    });
    expect(placeNext(activity, ['s1'], 's2').accepted).toBe(true);
    expect(orderDone(activity, ['s1', 's2'])).toBe(false);
    expect(orderDone(activity, ['s1', 's2', 's3'])).toBe(true);
  });
});

describe('OrderActivity', () => {
  it('places the right next step and keeps others in the pool with a hint', async () => {
    const { onDone } = renderActivity(orderActivity('o-1'));
    await userEvent.click(screen.getByRole('button', { name: '说对不起' }));
    expect(screen.getByRole('status')).toHaveTextContent('先说清楚发生了什么。');
    expect(screen.getByRole('button', { name: '说对不起' })).toBeInTheDocument();
    for (const step of ['说出我做了什么', '说出你的感受', '说对不起']) {
      await userEvent.click(screen.getByRole('button', { name: step }));
    }
    const sequence = screen.getByRole('list', { name: '排好的顺序' });
    expect(
      within(sequence)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['1说出我做了什么', '2说出你的感受', '3说对不起']);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

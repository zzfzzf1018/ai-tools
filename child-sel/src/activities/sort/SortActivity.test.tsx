import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { SortActivity } from '../../content/types';
import { sortActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { placeItem, sortDone } from './logic';

function withAmbiguousItem(): SortActivity {
  const activity = sortActivity('s-1');
  activity.items.push({
    id: 'i3',
    text: '心里有点闷',
    accept: ['inside', 'outside'],
    hint: '两边都说得通。',
  });
  return activity;
}

describe('sort logic', () => {
  it('accepts allowed buckets and explains otherwise', () => {
    const activity = withAmbiguousItem();
    expect(placeItem(activity, 'i1', 'inside')).toEqual({ accepted: true });
    expect(placeItem(activity, 'i1', 'outside')).toEqual({
      accepted: false,
      hint: '这是身体的感觉。',
    });
    expect(placeItem(activity, 'i3', 'outside').accepted).toBe(true);
    expect(sortDone(activity, { i1: 'inside', i2: 'outside' })).toBe(false);
    expect(sortDone(activity, { i1: 'inside', i2: 'outside', i3: 'inside' })).toBe(true);
  });
});

describe('SortActivity', () => {
  it('keeps an item in an accepted bucket and returns it otherwise', async () => {
    const { onDone } = renderActivity(sortActivity('s-1'));
    await userEvent.click(screen.getByRole('button', { name: '下雨了' }));
    await userEvent.click(screen.getByRole('button', { name: /放进「身体里」/ }));
    expect(screen.getByRole('status')).toHaveTextContent('这是外面发生的事。');
    expect(screen.getByRole('button', { name: '下雨了' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '下雨了' }));
    await userEvent.click(screen.getByRole('button', { name: /放进「外面」/ }));
    const outside = screen.getByRole('group', { name: '外面' });
    expect(within(outside).getByText('下雨了')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '手心出汗' }));
    await userEvent.click(screen.getByRole('button', { name: /放进「身体里」/ }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('lets an item with two accepted buckets go in either', async () => {
    renderActivity(withAmbiguousItem());
    await userEvent.click(screen.getByRole('button', { name: '心里有点闷' }));
    await userEvent.click(screen.getByRole('button', { name: /放进「外面」/ }));
    expect(
      within(screen.getByRole('group', { name: '外面' })).getByText('心里有点闷'),
    ).toBeInTheDocument();
  });
});

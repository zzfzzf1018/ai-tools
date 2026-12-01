import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BuilderActivity } from '../../content/types';
import { renderActivity } from '../../test/renderActivity';
import { clampFree, composeSentence } from './logic';

function builder(allowFree = false): BuilderActivity {
  return {
    type: 'builder',
    id: 'b-1',
    scene: '好朋友没等你就先走了。',
    slots: [
      { id: 'feel', lead: '我觉得', chips: ['有点难过', '有点生气'], allowFree },
      { id: 'because', lead: '因为', chips: ['你没等我'] },
      { id: 'hope', lead: '你愿意…吗？', chips: ['下次等等我'] },
    ],
    example: '我觉得有点难过，因为你没等我，你愿意下次等等我吗？',
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('builder logic', () => {
  it('composes leads with picks and fills an inline slot', () => {
    expect(
      composeSentence(builder(), { feel: '有点难过', because: '你没等我', hope: '下次等等我' }),
    ).toBe('我觉得有点难过，因为你没等我，你愿意下次等等我吗？');
    expect(composeSentence(builder(), { feel: '有点生气' })).toBe(
      '我觉得有点生气，因为___，你愿意___吗？',
    );
  });

  it('trims free text and keeps at most 30 characters', () => {
    expect(clampFree('  有点委屈  ')).toBe('有点委屈');
    expect(Array.from(clampFree('字'.repeat(40)))).toHaveLength(30);
  });
});

describe('BuilderActivity', () => {
  it('composes from chips and counts say-it without recording', async () => {
    const getUserMedia = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });
    const { onDone, events } = renderActivity(builder());
    expect(screen.getByRole('button', { name: '我说出来啦' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '有点难过' }));
    await userEvent.click(screen.getByRole('button', { name: '你没等我' }));
    await userEvent.click(screen.getByRole('button', { name: '下次等等我' }));
    expect(
      screen.getByText('我觉得有点难过，因为你没等我，你愿意下次等等我吗？'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '我说出来啦' }));
    expect(events).toEqual([{ type: 'say-it' }]);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it('limits free text to 30 characters', async () => {
    renderActivity(builder(true), { band: 'senior' });
    const input = screen.getByRole('textbox', { name: '自己写：我觉得' });
    await userEvent.type(
      input,
      '  我心里像压了一块大石头一样闷得慌而且一整天都想不明白为什么会这样  ',
    );
    await userEvent.click(screen.getByRole('button', { name: '你没等我' }));
    const sentence = screen.getByTestId('builder-sentence').textContent ?? '';
    const feel = sentence.split('，')[0].replace('我觉得', '');
    expect(Array.from(feel).length).toBeLessThanOrEqual(30);
    expect(feel.startsWith('我心里')).toBe(true);
  });
});

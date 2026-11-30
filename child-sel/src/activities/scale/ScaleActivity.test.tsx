import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { scaleActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';

describe('ScaleActivity', () => {
  it('accepts any value and then explains', async () => {
    const { onDone } = renderActivity(scaleActivity('sc-1'));
    const slider = screen.getByRole('slider', { name: '积木倒了，你的生气有多大？' });
    fireEvent.change(slider, { target: { value: '5' } });
    expect(screen.getByText('5')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '就是这么多' }));
    expect(screen.getByText('每个人的心情音量都不一样。')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

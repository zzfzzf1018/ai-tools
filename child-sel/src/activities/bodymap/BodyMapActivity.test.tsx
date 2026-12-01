import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { bodymapActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { bodymapDone } from './logic';

describe('bodymapDone', () => {
  it('needs at least two marked parts', () => {
    expect(bodymapDone({ chest: '心跳很快' })).toBe(false);
    expect(bodymapDone({ chest: '心跳很快', hands: '手心出汗' })).toBe(true);
  });
});

describe('BodyMapActivity', () => {
  it('unlocks the emotion question after two marks and accepts any emotion', async () => {
    const { onDone } = renderActivity(bodymapActivity('b-1'));
    expect(screen.queryByText('这些感觉可能是哪种心情？')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '头' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '胸口' }));
    await userEvent.click(screen.getByRole('button', { name: '心跳很快' }));
    await userEvent.click(screen.getByRole('button', { name: '手' }));
    await userEvent.click(screen.getByRole('button', { name: '手心出汗' }));
    expect(screen.getByText('这些感觉可能是哪种心情？')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '胸口：心跳很快' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /害怕/ }));
    expect(screen.getByText('身体会先告诉你心情。')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

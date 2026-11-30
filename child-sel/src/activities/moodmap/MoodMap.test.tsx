import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SpeechProvider } from '../../app/speech';
import { createSpeech } from '../../lib/speech';
import { moodmapActivity } from '../../test/fixtures';
import { renderActivity } from '../../test/renderActivity';
import { placeWord, quadrantOf } from './logic';
import { MoodMap } from './MoodMap';

describe('mood map logic', () => {
  it('knows each word quadrant and hints with both axes', () => {
    expect(quadrantOf('angry')).toBe('high-unpleasant');
    expect(placeWord('calm', 'low-pleasant')).toEqual({ accepted: true, hint: '' });
    expect(placeWord('angry', 'low-pleasant')).toEqual({
      accepted: false,
      hint: '它的能量高，感觉不太舒服。',
    });
  });
});

describe('MoodMapActivity (place mode)', () => {
  it('finishes when every word is placed in its quadrant', async () => {
    const { onDone } = renderActivity(moodmapActivity('mm-1', ['happy', 'sad', 'calm', 'angry']), {
      band: 'senior',
    });
    const place = async (word: string, quadrant: string) => {
      await userEvent.click(screen.getByRole('button', { name: new RegExp(word) }));
      await userEvent.click(screen.getByRole('button', { name: quadrant }));
    };
    await place('生气', '能量低 · 愉快');
    expect(screen.getByRole('status')).toHaveTextContent('它的能量高，感觉不太舒服。');
    await place('生气', '能量高 · 不愉快');
    await place('开心', '能量高 · 愉快');
    await place('难过', '能量低 · 不愉快');
    expect(onDone).not.toHaveBeenCalled();
    await place('平静', '能量低 · 愉快');
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe('MoodMap (pick mode)', () => {
  function renderPick(band: 'junior' | 'senior') {
    const onChange = vi.fn();
    render(
      <SpeechProvider controller={createSpeech({})}>
        <MoodMap mode="pick" band={band} max={3} onChange={onChange} />
      </SpeechProvider>,
    );
    return onChange;
  }

  it('returns up to three words and refuses a fourth', async () => {
    const onChange = renderPick('senior');
    await userEvent.click(screen.getByRole('button', { name: '能量高 · 不愉快' }));
    for (const word of ['生气', '烦躁', '紧张']) {
      await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${word}`) }));
    }
    expect(onChange).toHaveBeenLastCalledWith(['angry', 'irritated', 'nervous']);
    await userEvent.click(screen.getByRole('button', { name: /^焦虑/ }));
    expect(screen.getByRole('status')).toHaveTextContent('最多选 3 个');
    expect(onChange).toHaveBeenCalledTimes(3);
    await userEvent.click(screen.getByRole('button', { name: /^生气/ }));
    expect(onChange).toHaveBeenLastCalledWith(['irritated', 'nervous']);
  });

  it('lists only explore words in explore mode', async () => {
    renderPick('junior');
    await userEvent.click(screen.getByRole('button', { name: '能量高 · 不愉快' }));
    expect(screen.getAllByRole('button', { name: /^(生气|害怕|紧张)/ })).toHaveLength(3);
    expect(screen.queryByRole('button', { name: /^焦虑/ })).not.toBeInTheDocument();
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HELP } from '../../content/help';
import { renderWithStore, storedData } from '../../test/render';
import { HelpPage } from './HelpPage';

describe('HelpPage', () => {
  it('lists 110/120/12356/12355 from HELP', () => {
    renderWithStore(<HelpPage />);
    const numbers = HELP.emergency.map((entry) => entry.number);
    expect(numbers).toEqual(['110', '120', '12356', '12355']);
    for (const number of numbers) {
      expect(screen.getByText(number)).toBeInTheDocument();
    }
    expect(screen.getByText(`号码核对于 ${HELP.verifiedAt}`)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^听：/ })).toHaveLength(HELP.openers.length);
  });

  it('saves checked roles with names trimmed to 8', async () => {
    const { storage } = renderWithStore(<HelpPage />);
    await userEvent.click(screen.getByRole('checkbox', { name: '妈妈' }));
    await userEvent.type(
      screen.getByRole('textbox', { name: '妈妈的称呼（可以不填）' }),
      '  我最最最亲爱的妈妈呀 ',
    );
    await userEvent.click(screen.getByRole('checkbox', { name: '老师' }));
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(storedData(storage).profiles[0].trustedAdults).toEqual([
      { role: '妈妈', name: '我最最最亲爱的妈' },
      { role: '老师' },
    ]);
    expect(screen.getByRole('textbox', { name: '妈妈的称呼（可以不填）' })).toHaveValue(
      '我最最最亲爱的妈',
    );
    expect(screen.getByText('已保存。')).toBeInTheDocument();
  });
});

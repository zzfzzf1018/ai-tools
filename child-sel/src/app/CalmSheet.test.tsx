import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Mission } from '../content/types';
import { MissionPlayer } from '../features/mission/MissionPlayer';
import { makeProfile, renderWithStore, seededStorage, storedData } from '../test/render';
import { Layout } from './Layout';

vi.mock('../content', async () => {
  const fixtures = await import('../test/fixtures');
  const junior: Mission = {
    ...fixtures.validJuniorMission(),
    practices: [fixtures.scaleActivity('J-self-1-1'), fixtures.choiceActivity('J-self-1-2')],
  };
  return { getMission: (id: string) => (id === junior.id ? junior : undefined) };
});

function renderPlayer() {
  const profile = makeProfile();
  profile.settings.autoRead = false;
  return renderWithStore(
    <Layout>
      <MissionPlayer missionId="J-self-1" />
    </Layout>,
    { storage: seededStorage([profile]) },
  );
}

async function goToSecondPractice() {
  await userEvent.click(screen.getByRole('button', { name: '开始' }));
  await userEvent.click(screen.getByRole('button', { name: '下一步' }));
  await userEvent.click(screen.getByRole('button', { name: '先跳过' }));
  expect(screen.getByText('第 4 / 6 步')).toBeInTheDocument();
}

function navigateTo(hash: string) {
  act(() => {
    window.history.replaceState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

describe('CalmSheet', () => {
  it('opens over MissionPlayer at practice 2 and after closing the player is still at practice 2', async () => {
    const { storage } = renderPlayer();
    await goToSecondPractice();
    await userEvent.click(screen.getByRole('button', { name: /需要冷静一下/ }));
    const sheet = within(screen.getByRole('dialog', { name: '需要冷静一下' }));
    for (const name of ['热汤呼吸', '感官着陆', '找人说说']) {
      expect(sheet.getByRole('button', { name })).toBeInTheDocument();
    }
    expect(sheet.getByRole('link', { name: '打开冷静工具箱' })).toHaveAttribute('href', '#/tools');
    await userEvent.click(sheet.getByRole('button', { name: '感官着陆' }));
    await userEvent.click(sheet.getByRole('button', { name: '下一步' }));
    await userEvent.click(sheet.getByRole('button', { name: '下一步' }));
    await userEvent.click(sheet.getByRole('button', { name: '做完了' }));
    await userEvent.click(sheet.getByRole('button', { name: '好一点' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('第 4 / 6 步')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '先深呼吸一下' })).toBeInTheDocument();
    const profile = storedData(storage).profiles[0];
    expect(profile.toolUses).toMatchObject([{ toolId: 'grounding', after: 'better' }]);
    expect(profile.progress['J-self-1'].resumeStep).toBe(3);
  });

  it('closes when the page changes and stays closed on coming back', async () => {
    window.history.replaceState(null, '', '#/mission/J-self-1');
    renderPlayer();
    await userEvent.click(screen.getByRole('button', { name: /需要冷静一下/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    navigateTo('#/help');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    navigateTo('#/mission/J-self-1');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is not offered in the parent area', () => {
    window.history.replaceState(null, '', '#/parent');
    renderPlayer();
    expect(screen.queryByRole('button', { name: /需要冷静一下/ })).not.toBeInTheDocument();
    window.history.replaceState(null, '', '#/home');
  });
});

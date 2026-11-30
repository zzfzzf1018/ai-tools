import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Mission } from '../../content/types';
import { makeProfile, renderWithStore, seededStorage } from '../../test/render';
import { AreaPage } from './AreaPage';

vi.mock('../../content', async () => {
  const { validJuniorMission } = await import('../../test/fixtures');
  const missions: Mission[] = ([1, 2, 3, 4] as const).map((order) => ({
    ...validJuniorMission(),
    id: `J-self-${order}`,
    order,
    title: `第${order}关`,
    extension: order === 2,
  }));
  return {
    missionsFor: (band: string, area?: string) =>
      missions.filter((mission) => mission.band === band && (!area || mission.area === area)),
  };
});

describe('AreaPage', () => {
  it('lists the four missions in order with completed marks and nothing locked', () => {
    const profile = makeProfile({ progress: { 'J-self-3': { timesCompleted: 1 } } });
    renderWithStore(<AreaPage areaId="self" />, { storage: seededStorage([profile]) });
    expect(screen.getByRole('heading', { name: '心情博物馆' })).toBeInTheDocument();
    const links = within(screen.getByRole('list', { name: '这里的关卡' })).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#/mission/J-self-1',
      '#/mission/J-self-2',
      '#/mission/J-self-3',
      '#/mission/J-self-4',
    ]);
    expect(links[2]).toHaveTextContent('已完成');
    expect(links[0]).not.toHaveTextContent('已完成');
    expect(links[1]).toHaveTextContent('新玩法');
    expect(links.every((link) => link.getAttribute('aria-disabled') !== 'true')).toBe(true);
  });
});

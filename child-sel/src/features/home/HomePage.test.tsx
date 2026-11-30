import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { validJuniorMission, validSeniorMission } from '../../test/fixtures';
import { makeProfile, renderWithStore, seededStorage } from '../../test/render';
import { HomePage } from './HomePage';

vi.mock('../../content', () => {
  const junior = validJuniorMission();
  const senior = {
    ...validSeniorMission(),
    id: 'S-relate-1',
    order: 1 as const,
    title: '友谊修复',
  };
  return {
    missionsFor: (band: string, area?: string) =>
      [junior, senior].filter((m) => m.band === band && (area === undefined || m.area === area)),
  };
});

describe('HomePage', () => {
  it('shows 小信, five places and 求助站 in explore mode', () => {
    renderWithStore(<HomePage />);
    expect(screen.getByText('小信')).toBeInTheDocument();
    for (const place of ['心情博物馆', '冷静公园', '换位剧场', '友谊广场', '选择路口', '求助站']) {
      expect(screen.getByText(place)).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: '记一记心情' })).toHaveAttribute('href', '#/checkin');
    expect(screen.getByText('记一次心情，小镇就会亮起一扇窗')).toBeInTheDocument();
  });

  it('shows 阿青 and the mood map entry in advanced mode', () => {
    renderWithStore(<HomePage />, { storage: seededStorage([makeProfile({ age: 11 })]) });
    expect(screen.getByText('阿青')).toBeInTheDocument();
    expect(screen.queryByText('小信')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '打开情绪地图' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '友谊修复' })).toHaveAttribute(
      'href',
      '#/mission/S-relate-1',
    );
  });

  it('shows 1/4 for an area after one completed mission', () => {
    const profile = makeProfile({ progress: { 'J-self-1': { timesCompleted: 1 } } });
    renderWithStore(<HomePage />, { storage: seededStorage([profile]) });
    const museum = screen.getByRole('link', { name: /心情博物馆/ });
    expect(museum).toHaveTextContent('已完成 1/4');
    expect(screen.getByRole('link', { name: /冷静公园/ })).toHaveTextContent('已完成 0/4');
  });

  it('marks completed stations in advanced mode', () => {
    const profile = makeProfile({ age: 11, progress: { 'S-relate-1': { timesCompleted: 2 } } });
    renderWithStore(<HomePage />, { storage: seededStorage([profile]) });
    expect(screen.getByRole('link', { name: '友谊修复，已完成' })).toHaveClass('is-done');
  });
});

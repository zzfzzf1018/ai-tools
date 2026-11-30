import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '../../test/memoryStorage';
import { makeProfile, renderWithStore, seededStorage, storedData } from '../../test/render';
import { WelcomePage } from './WelcomePage';

describe('WelcomePage', () => {
  it('creates an explore-mode profile for a 7-year-old and goes home', async () => {
    const storage = new MemoryStorage();
    renderWithStore(<WelcomePage />, { storage });
    await userEvent.type(screen.getByLabelText('你的名字或昵称'), '  小雨  ');
    await userEvent.click(screen.getByRole('button', { name: '7 岁' }));
    expect(screen.getByText('你会进入探索模式（7–9 岁）')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '进入小镇' }));
    const data = storedData(storage);
    expect(data.profiles).toHaveLength(1);
    expect(data.profiles[0]).toMatchObject({ nickname: '小雨', band: 'junior' });
    expect(data.activeProfileId).toBe(data.profiles[0].id);
    expect(window.location.hash).toBe('#/home');
  });

  it('creates an advanced-mode profile at age 10', async () => {
    const storage = new MemoryStorage();
    renderWithStore(<WelcomePage />, { storage });
    await userEvent.type(screen.getByLabelText('你的名字或昵称'), '阿木');
    await userEvent.click(screen.getByRole('button', { name: '10 岁' }));
    await userEvent.click(screen.getByRole('button', { name: '头像 🐯' }));
    await userEvent.click(screen.getByRole('button', { name: '进入小镇' }));
    expect(storedData(storage).profiles[0]).toMatchObject({ band: 'senior', avatar: '🐯' });
  });

  it('asks for a name when it is blank and creates nothing', async () => {
    const storage = new MemoryStorage();
    renderWithStore(<WelcomePage />, { storage });
    await userEvent.type(screen.getByLabelText('你的名字或昵称'), '    ');
    await userEvent.click(screen.getByRole('button', { name: '8 岁' }));
    await userEvent.click(screen.getByRole('button', { name: '进入小镇' }));
    expect(screen.getByRole('alert')).toHaveTextContent('请写一个名字');
    expect(storage.writes).toBe(0);
  });

  it('disables creating a seventh profile', () => {
    const profiles = Array.from({ length: 6 }, (_, index) =>
      makeProfile({ nickname: `孩子${index}` }, `p-${index}`),
    );
    renderWithStore(<WelcomePage />, { storage: seededStorage(profiles) });
    expect(screen.getByRole('button', { name: '进入小镇' })).toBeDisabled();
    expect(screen.getByText('最多 6 个档案')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /孩子/ })).toHaveLength(6);
  });
});

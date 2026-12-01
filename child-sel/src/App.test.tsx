import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from './lib/schema';
import { MemoryStorage } from './test/memoryStorage';
import { makeProfile, seededStorage } from './test/render';
import App from './App';

describe('App', () => {
  it('renders the product name on the welcome page when there is no profile', () => {
    render(<App storage={new MemoryStorage()} />);
    expect(screen.getByRole('heading', { name: /心语小镇/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '新建档案' })).toBeInTheDocument();
  });

  it('applies the senior-dark theme for an advanced profile using the dark theme', () => {
    const profile = makeProfile({ age: 12 });
    profile.settings.theme = 'dark';
    render(<App storage={seededStorage([profile])} />);
    expect(document.documentElement.dataset.theme).toBe('senior-dark');
    expect(screen.getByText('阿青')).toBeInTheDocument();
  });

  it('shows the recovery notice when stored data is corrupt', () => {
    const storage = new MemoryStorage();
    storage.items.set(STORAGE_KEY, '{oops');
    render(<App storage={storage} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      '之前的记录读不出来，已经另存一份，现在从头开始。',
    );
  });

  it('keeps a visible warning when corrupt data cannot be backed up', () => {
    const storage = new MemoryStorage();
    storage.items.set(STORAGE_KEY, '{oops');
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    render(<App storage={storage} />);
    expect(screen.getByRole('status')).toHaveTextContent('也无法另存');
    expect(screen.getByRole('status')).toHaveTextContent('本次的新记录无法保存');
    expect(screen.queryByRole('button', { name: '知道了' })).not.toBeInTheDocument();
    expect(storage.getItem(STORAGE_KEY)).toBe('{oops');
  });

  it('shows the not-found page for unknown places', () => {
    window.location.hash = '#/somewhere';
    render(<App storage={seededStorage()} />);
    expect(screen.getByRole('heading', { name: '没有找到这个地方' })).toBeInTheDocument();
  });

  it('does not expose notebook text when stored lock data is damaged', () => {
    window.history.replaceState(null, '', '#/me/notebook');
    const profile = makeProfile({ age: 11 });
    const storage = seededStorage([profile]);
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    data.profiles[0].notes = [{ id: 'secret', at: new Date().toISOString(), text: '私密原文' }];
    data.profiles[0].notebookLock = { hash: '', salt: 'x', failedAttempts: 0 };
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    const before = storage.getItem(STORAGE_KEY);
    render(<App storage={storage} />);
    expect(screen.queryByText('私密原文')).not.toBeInTheDocument();
    expect(
      screen.getByText('小本子暂时无法打开。原始资料仍在，请联系维护者恢复。'),
    ).toBeInTheDocument();
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    window.history.replaceState(null, '', '#/home');
  });

  it('keeps other profiles’ notebooks readable when one profile has a damaged lock', () => {
    window.history.replaceState(null, '', '#/me/notebook');
    const first = makeProfile({ age: 11 }, 'p-1');
    const second = makeProfile({ age: 11 }, 'p-2');
    const storage = seededStorage([first, second]);
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    data.activeProfileId = 'p-2';
    data.profiles[0].notebookLock = { hash: '', salt: 'x', failedAttempts: 0 };
    data.profiles[1].notes = [
      { id: 'safe', at: new Date().toISOString(), text: '另一位孩子的笔记' },
    ];
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    render(<App storage={storage} />);
    expect(screen.getByText('另一位孩子的笔记')).toBeInTheDocument();
    window.history.replaceState(null, '', '#/home');
  });

  it('does not silently replace a damaged parent PIN', () => {
    window.history.replaceState(null, '', '#/parent');
    const storage = seededStorage([makeProfile()]);
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    data.parent = { pinHash: 'invalid', pinSalt: '!', failedAttempts: 0 };
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    const original = storage.getItem(STORAGE_KEY);
    render(<App storage={storage} />);
    expect(
      screen.getByText('家长密码资料损坏，原始资料仍在。请联系维护者恢复。'),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('请家长设置 4 位密码')).not.toBeInTheDocument();
    expect(storage.getItem(STORAGE_KEY)).toBe(original);
    window.history.replaceState(null, '', '#/home');
  });
});

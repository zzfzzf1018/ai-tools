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

  it('shows the not-found page for unknown places', () => {
    window.location.hash = '#/somewhere';
    render(<App storage={seededStorage()} />);
    expect(screen.getByRole('heading', { name: '没有找到这个地方' })).toBeInTheDocument();
  });
});

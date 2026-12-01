import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { ToolRunner } from './ToolRunner';

describe('ToolRunner', () => {
  it('runner records use and after; 更难受 shows 求助站 link', async () => {
    const { storage } = renderWithStore(<ToolRunner toolId="move" />);
    expect(screen.getByText('第 1 / 3 步')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    await userEvent.click(screen.getByRole('button', { name: '下一步' }));
    expect(storedData(storage).profiles[0].toolUses).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: '做完了' }));
    expect(storedData(storage).profiles[0].toolUses).toEqual([
      { toolId: 'move', at: TEST_NOW.toISOString() },
    ]);
    expect(screen.getByText('现在感觉怎么样？')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '更难受' }));
    expect(storedData(storage).profiles[0].toolUses[0].after).toBe('worse');
    expect(screen.getByRole('link', { name: '去求助站' })).toHaveAttribute('href', '#/help');
  });

  it('refuses a tool from the other mode', () => {
    renderWithStore(<ToolRunner toolId="wave-breath" />, {
      storage: seededStorage([makeProfile({ age: 8 })]),
    });
    expect(screen.getByText('这个工具暂时用不了，换一个试试吧。')).toBeInTheDocument();
  });
});

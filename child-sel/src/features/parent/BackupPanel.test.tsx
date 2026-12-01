import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { exportBackup } from '../../lib/backup';
import { CORRUPT_KEY_PREFIX } from '../../lib/schema';
import {
  TEST_NOW,
  makeProfile,
  renderWithStore,
  seededStorage,
  storedData,
} from '../../test/render';
import { BackupPanel } from './BackupPanel';

function backupFile() {
  const incoming = storedData(seededStorage([makeProfile({ nickname: '导入的档案' }, 'p-2')]));
  const text = exportBackup(incoming, '1.0.0', TEST_NOW);
  const file = new File([text], 'backup.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: async () => text });
  return file;
}

describe('backup restore', () => {
  it('only replaces records after confirmation', async () => {
    const { storage } = renderWithStore(<BackupPanel />);
    const picker = screen.getByLabelText('选择备份文件');
    await userEvent.upload(picker, backupFile());
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: '取消' }),
    );
    expect(storedData(storage).profiles[0].nickname).toBe('小雨');
    await userEvent.upload(picker, backupFile());
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: '替换档案' }),
    );
    expect(storedData(storage).profiles[0].nickname).toBe('导入的档案');
    expect(screen.getByRole('status')).toHaveTextContent('已恢复备份。');
  });

  it('shows failure, not success, and retains existing records when saving the restore fails', async () => {
    const { storage } = renderWithStore(<BackupPanel />);
    await userEvent.upload(screen.getByLabelText('选择备份文件'), backupFile());
    const dialog = within(await screen.findByRole('dialog'));
    storage.failWith = new DOMException('full', 'QuotaExceededError');
    await userEvent.click(dialog.getByRole('button', { name: '替换档案' }));
    expect(storedData(storage).profiles[0].nickname).toBe('小雨');
    expect(screen.getByRole('status')).toHaveTextContent('恢复失败');
    expect(screen.queryByText('已恢复备份。')).not.toBeInTheDocument();
  });

  it('only removes recovery copies after two explicit confirmations', async () => {
    const storage = seededStorage();
    storage.setItem(`${CORRUPT_KEY_PREFIX}1`, '需要谨慎处理的旧资料');
    const before = storedData(storage);
    renderWithStore(<BackupPanel />, { storage });
    await userEvent.click(screen.getByRole('button', { name: '清理旧恢复副本' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '继续' }));
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).not.toBeNull();
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: '删除恢复副本' }),
    );
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}1`)).toBeNull();
    expect(storedData(storage)).toEqual(before);
    expect(screen.getByRole('status')).toHaveTextContent('恢复副本已清理');
  });
});

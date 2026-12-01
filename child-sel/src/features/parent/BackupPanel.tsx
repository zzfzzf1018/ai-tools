import { useRef, useState } from 'react';
import { navigate } from '../../app/router';
import { useAppStore } from '../../app/store';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { applyImport, exportBackup, parseBackup, previewImport } from '../../lib/backup';
import { LIMITS, type AppData } from '../../lib/schema';
import { dayKey } from '../../lib/time';

const ERRORS = {
  'too-large': '文件太大（超过 2 MB）',
  'not-json': '文件内容不完整',
  'wrong-app': '这不是心语小镇的备份文件',
  'unknown-version': '备份来自更新的版本',
  invalid: '文件内容不完整',
};

export function BackupPanel({ exportOnly = false }: { exportOnly?: boolean }) {
  const { data, now, dispatch, clearLocalData, clearRecoveryCopies } = useAppStore();
  const [message, setMessage] = useState('');
  const [incoming, setIncoming] = useState<{ data: AppData; dropped: number } | null>(null);
  const [clear, setClear] = useState(0);
  const [clearRecovery, setClearRecovery] = useState(0);
  const [reading, setReading] = useState(false);
  const confirmed = useRef(false);
  const preview = incoming && previewImport(data, incoming.data, incoming.dropped);

  function download() {
    const date = now();
    const backup = new Blob([exportBackup(data, __APP_VERSION__, date)], {
      type: 'application/json',
    });
    if (backup.size > LIMITS.importBytes) {
      setMessage('这份备份超过 2 MB，无法重新导入，因此没有下载。你的记录没有被修改。');
      return;
    }
    const url = URL.createObjectURL(backup);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = `HeartTalk-Town-backup-${dayKey(date).replaceAll('-', '')}.json`;
      link.click();
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  async function open(file: File) {
    setMessage('');
    setIncoming(null);
    if (file.size > LIMITS.importBytes) {
      setMessage(ERRORS['too-large']);
      return;
    }
    setReading(true);
    try {
      const result = parseBackup(await file.text(), file.size, now());
      if (!result.ok) setMessage(ERRORS[result.error]);
      else {
        confirmed.current = false;
        setIncoming(result);
      }
    } catch (error) {
      console.error('Could not read the backup file.', error);
      setMessage('无法读取文件，请重新选择。');
    } finally {
      setReading(false);
    }
  }

  const recoveryControls = (
    <>
      <button type="button" className="btn btn-quiet" onClick={() => setClearRecovery(1)}>
        清理旧恢复副本
      </button>
      <ConfirmDialog
        open={clearRecovery > 0}
        title={clearRecovery === 1 ? '清理旧恢复副本？' : '确定删除恢复副本？'}
        message="恢复副本可能包含损坏前的私密笔记，删除后无法找回；当前档案不会删除。请先确认不再需要这些副本。"
        confirmLabel={clearRecovery === 1 ? '继续' : '删除恢复副本'}
        onCancel={() => setClearRecovery(0)}
        onConfirm={() => {
          if (clearRecovery === 1) setClearRecovery(2);
          else {
            setClearRecovery(0);
            setMessage(
              clearRecoveryCopies()
                ? '恢复副本已清理。如仍不能保存，请关闭并重新打开小镇。'
                : '无法清理恢复副本，请检查设备存储权限。',
            );
          }
        }}
      />
    </>
  );

  if (exportOnly) {
    return (
      <section className="help-section">
        <h2>先导出备份</h2>
        <p>密码没有保存。可先导出当前档案；备份不包含小本子笔记或密码。</p>
        <button type="button" className="btn btn-secondary" onClick={download}>
          导出备份
        </button>
        {recoveryControls}
        {message && <p role="status">{message}</p>}
      </section>
    );
  }

  return (
    <section className="help-section">
      <h2>备份与恢复</h2>
      <p>备份不包含小本子笔记或密码。恢复会替换档案数据，不会合并。</p>
      <div className="choice-row">
        <button type="button" className="btn btn-secondary" onClick={download}>
          导出备份
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setClear(1)}>
          清空全部资料
        </button>
        {recoveryControls}
      </div>
      <label className="field">
        <span>选择备份文件</span>
        <input
          type="file"
          accept=".json,application/json"
          disabled={reading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void open(file);
          }}
        />
      </label>
      {message && <p role="status">{message}</p>}
      <ConfirmDialog
        open={Boolean(preview)}
        title="恢复备份"
        confirmLabel="替换档案"
        message={
          preview
            ? `档案 ${preview.profiles} 个，签到 ${preview.checkins} 条，已完成关卡 ${preview.completed} 个。保留本机小本子 ${preview.keptNotebooks} 个，移除 ${preview.removedNotebooks} 个。跳过 ${preview.dropped} 条无效记录。`
            : ''
        }
        onCancel={() => setIncoming(null)}
        onConfirm={() => {
          if (!incoming || confirmed.current) return;
          confirmed.current = true;
          const saved = dispatch({ type: 'data/replace', data: applyImport(data, incoming.data) });
          setIncoming(null);
          setMessage(
            saved
              ? '已恢复备份。'
              : '恢复失败：无法保存备份，原有记录没有更改。请检查设备存储空间和权限。',
          );
        }}
      />
      <ConfirmDialog
        open={clear > 0}
        title={clear === 1 ? '清空全部资料？' : '确定永久删除？'}
        message="所有档案、笔记和密码都会从这台设备删除。"
        confirmLabel={clear === 1 ? '继续' : '永久清空'}
        onCancel={() => setClear(0)}
        onConfirm={() => {
          if (clear === 1) setClear(2);
          else {
            setClear(0);
            if (clearLocalData()) navigate({ name: 'welcome' });
            else
              setMessage(
                '无法确认资料已清空。请检查设备的存储权限，或从浏览器设置中清除本站数据。',
              );
          }
        }}
      />
    </section>
  );
}

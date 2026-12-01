import { useState } from 'react';
import { Dialog } from '../components/Dialog';
import { toolById } from '../content/tools';
import { ToolRunner } from '../features/tools/ToolRunner';
import type { Band } from '../lib/schema';
import { useAppStore } from './store';

export function quickTools(band: Band): string[] {
  return [band === 'junior' ? 'soup-breath' : 'wave-breath', 'grounding', 'talk'];
}

export function CalmSheet({ open, onClose }: { open: boolean; onClose(): void }) {
  const { profile } = useAppStore();
  const [toolId, setToolId] = useState<string | null>(null);
  if (!profile) return null;
  const close = () => {
    setToolId(null);
    onClose();
  };
  return (
    <Dialog open={open} title="需要冷静一下" onClose={close} className="calm-sheet">
      {toolId ? (
        <>
          <ToolRunner key={toolId} toolId={toolId} />
          <button type="button" className="btn btn-quiet" onClick={() => setToolId(null)}>
            换一个方法
          </button>
        </>
      ) : (
        <>
          <p>先停一停。选一个方法，我们一起做。</p>
          <div className="calm-choices">
            {quickTools(profile.band).map((id) => {
              const tool = toolById(id);
              return (
                <button
                  key={id}
                  type="button"
                  className="option option-card calm-choice"
                  onClick={() => setToolId(id)}
                >
                  <span className="calm-choice-emoji" aria-hidden="true">
                    {tool?.emoji}
                  </span>
                  {tool?.name}
                </button>
              );
            })}
          </div>
          <a className="calm-more" href="#/tools" onClick={close}>
            打开冷静工具箱
          </a>
        </>
      )}
      <div className="dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={close}>
          回到刚才的地方
        </button>
      </div>
    </Dialog>
  );
}

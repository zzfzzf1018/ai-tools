import { useAppStore } from '../../app/store';
import { toolsFor } from '../../content/tools';
import type { CalmToolKind } from '../../content/types';
import { ToolRunner } from './ToolRunner';

const KIND_LABELS: Record<CalmToolKind, string> = {
  breath: '呼吸',
  ground: '五感',
  muscle: '身体',
  move: '身体',
  'self-talk': '说给自己听',
  game: '小游戏',
  talk: '找人帮忙',
};

export function ToolsPage({ toolId }: { toolId?: string }) {
  const { profile } = useAppStore();
  if (!profile) return null;
  if (toolId) {
    return (
      <section className="page page-narrow tools-page">
        <a className="back-link" href="#/tools">
          回到冷静工具箱
        </a>
        <ToolRunner key={toolId} toolId={toolId} />
      </section>
    );
  }
  return (
    <section className="page tools-page">
      <a className="back-link" href="#/home">
        回到小镇
      </a>
      <h1>冷静工具箱</h1>
      <p className="prose">心情很大的时候，挑一个工具试一试。每个人适合的方法不一样。</p>
      <ul className="tool-grid">
        {toolsFor(profile.band).map((tool) => (
          <li key={tool.id}>
            <a className="tool-card" data-kind={tool.kind} href={`#/tools/${tool.id}`}>
              <span className="tool-card-emoji" aria-hidden="true">
                {tool.emoji}
              </span>
              <span className="tool-card-name">{tool.name}</span>
              <span className="tool-card-kind">{KIND_LABELS[tool.kind]}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

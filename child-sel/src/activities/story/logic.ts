import type { StoryActivity, StoryNode } from '../../content/types';

export function endingsOf(story: StoryActivity): string[] {
  return story.nodes.filter((node) => node.ending).map((node) => node.id);
}

export function nodeById(story: StoryActivity, id: string): StoryNode | undefined {
  return story.nodes.find((node) => node.id === id);
}

export function storyGraphIssues(story: StoryActivity): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const node of story.nodes) {
    if (ids.has(node.id)) issues.push(`重复的节点 ${node.id}`);
    ids.add(node.id);
  }
  if (!ids.has(story.start)) issues.push(`起点 ${story.start} 不存在`);
  for (const node of story.nodes) {
    const choices = node.choices ?? [];
    if (node.ending && choices.length) issues.push(`结局节点 ${node.id} 不应再有选项`);
    if (!node.ending && choices.length === 0) issues.push(`节点 ${node.id} 是死路`);
    for (const choice of choices) {
      if (!ids.has(choice.next)) issues.push(`节点 ${node.id} 指向不存在的 ${choice.next}`);
    }
  }
  const reachable = new Set<string>();
  const queue = ids.has(story.start) ? [story.start] : [];
  while (queue.length) {
    const id = queue.shift() as string;
    if (reachable.has(id)) continue;
    reachable.add(id);
    for (const choice of nodeById(story, id)?.choices ?? []) {
      if (ids.has(choice.next)) queue.push(choice.next);
    }
  }
  for (const node of story.nodes) {
    if (!reachable.has(node.id)) issues.push(`节点 ${node.id} 无法到达`);
  }
  if (endingsOf(story).length < 3) issues.push('结局少于 3 个');
  return issues;
}

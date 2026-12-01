import type { Band, CalmTool } from './types';

export const CALM_TOOLS: CalmTool[] = [
  {
    id: 'five-finger',
    name: '五指呼吸',
    emoji: '🖐️',
    bands: ['junior', 'senior'],
    kind: 'breath',
    steps: [
      '张开一只手，像一颗小星星。',
      '另一只手的食指沿着手指往上爬，同时吸气。',
      '往下滑的时候，慢慢呼气。',
      '五根手指走完，就是五次呼吸。',
    ],
    pattern: {
      visual: 'finger',
      inhale: 4,
      hold: 0,
      exhale: 4,
      rounds: 5,
      cues: { inhale: '手指往上爬，吸气', exhale: '手指往下滑，呼气' },
    },
  },
  {
    id: 'soup-breath',
    name: '热汤呼吸',
    emoji: '🍜',
    bands: ['junior'],
    kind: 'breath',
    steps: [
      '假装手里捧着一碗香香的热汤。',
      '用鼻子慢慢闻一闻，数到四。',
      '再轻轻把汤吹凉，数到六。',
    ],
    pattern: {
      visual: 'soup',
      inhale: 4,
      hold: 0,
      exhale: 6,
      rounds: 5,
      cues: { inhale: '闻一闻香香的热汤', exhale: '轻轻把汤吹凉' },
    },
  },
  {
    id: 'wave-breath',
    name: '波浪呼吸',
    emoji: '🌊',
    bands: ['senior'],
    kind: 'breath',
    steps: [
      '想象海浪一下一下拍到沙滩上。',
      '浪涌上来时吸气四秒，浪退下去时呼气六秒。',
      '呼气比吸气长一点，身体会慢慢松下来。',
    ],
    pattern: {
      visual: 'wave',
      inhale: 4,
      hold: 0,
      exhale: 6,
      rounds: 6,
      cues: { inhale: '浪花涌上来，吸气', exhale: '浪花退下去，呼气' },
    },
  },
  {
    id: 'grounding',
    name: '感官着陆',
    emoji: '👀',
    bands: ['junior', 'senior'],
    kind: 'ground',
    steps: [
      '说出你看到的 5 样东西。',
      '摸一摸身边的 4 样东西，感受它们的软硬。',
      '仔细听，找出 3 种声音。',
      '闻一闻，找出 2 种气味。',
      '说出 1 件此刻让你感觉还不错的事。',
    ],
    juniorSteps: ['找一找：看到的 3 样东西。', '摸一摸：身边的 2 样东西。', '听一听：1 种声音。'],
  },
  {
    id: 'muscle',
    name: '肌肉松一松',
    emoji: '🍋',
    bands: ['junior', 'senior'],
    kind: 'muscle',
    steps: [
      '握紧双拳，数到五，再慢慢松开。',
      '把肩膀耸到耳朵边，停一停，再放下来。',
      '脚趾用力抓地，再放松。',
      '感觉一下：用力和放松有什么不一样？',
    ],
    juniorSteps: [
      '假装两只手各握着一个柠檬。',
      '用力挤！把柠檬汁挤出来。',
      '扔掉柠檬，手松开，甩一甩。',
      '再挤一次，再松开。',
    ],
  },
  {
    id: 'move',
    name: '动一动',
    emoji: '🏃',
    bands: ['junior', 'senior'],
    kind: 'move',
    steps: ['原地踏步 20 下。', '甩甩手，抖抖腿。', '伸一个大大的懒腰。'],
  },
  {
    id: 'self-talk',
    name: '对自己说',
    emoji: '💬',
    bands: ['junior', 'senior'],
    kind: 'self-talk',
    steps: [
      '这种感觉会过去的，我可以先照顾好自己。',
      '一次只做一小步就好。',
      '我可以请别人帮忙，这不丢脸。',
    ],
    juniorSteps: ['我可以慢慢来。', '心情不好也没关系，它会变的。', '我已经在努力了。'],
  },
  {
    id: 'lantern',
    name: '点灯笼',
    emoji: '🏮',
    bands: ['junior', 'senior'],
    kind: 'game',
    steps: [
      '按住按钮吸气，灯笼会慢慢变大。',
      '松开按钮呼气，灯笼升上夜空。',
      '一共放飞 5 盏灯笼。',
    ],
  },
  {
    id: 'talk',
    name: '找人说说',
    emoji: '🗣️',
    bands: ['junior', 'senior'],
    kind: 'talk',
    steps: [
      '想一想：现在谁可以听我说？',
      '走过去说："我有件事想跟你说。"',
      '说说发生了什么，还有你的感受。',
    ],
  },
];

export function toolById(id: string): CalmTool | undefined {
  return CALM_TOOLS.find((tool) => tool.id === id);
}

export function toolsFor(band: Band): CalmTool[] {
  return CALM_TOOLS.filter((tool) => tool.bands.includes(band));
}

export function toolSteps(tool: CalmTool, band: Band): string[] {
  return band === 'junior' && tool.juniorSteps ? tool.juniorSteps : tool.steps;
}

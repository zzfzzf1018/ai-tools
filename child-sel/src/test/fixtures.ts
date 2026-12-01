import type {
  Band,
  BodyMapActivity,
  ChoiceActivity,
  MatchActivity,
  Mission,
  MoodMapActivity,
  OrderActivity,
  PerspectiveActivity,
  ScaleActivity,
  SortActivity,
  StoryActivity,
  ThoughtActivity,
  ToneActivity,
} from '../content/types';

export function choiceActivity(id: string, band: Band = 'junior'): ChoiceActivity {
  const options: ChoiceActivity['options'] = [
    { id: 'a', text: '先深呼吸一下', kind: 'helpful', feedback: '身体慢下来，就更好想办法。' },
    { id: 'b', text: '马上大声喊', kind: 'unhelpful', feedback: '别人可能会被吓到。' },
    { id: 'c', text: '先走开一会儿', kind: 'mixed', feedback: '可以先离开，等会儿再回来说。' },
  ];
  if (band === 'senior') {
    options.push({ id: 'd', text: '找朋友聊聊', kind: 'helpful', feedback: '说出来会轻松一点。' });
  }
  return { type: 'choice', id, prompt: '同桌碰倒了你的水杯。你会先做什么？', options };
}

export function matchActivity(id: string): MatchActivity {
  return {
    type: 'match',
    id,
    prompt: '把表情和名字连起来。',
    pairs: [
      { id: 'p1', left: '😊', right: '开心' },
      { id: 'p2', left: '😢', right: '难过' },
      { id: 'p3', left: '😠', right: '生气' },
    ],
  };
}

export function orderActivity(id: string): OrderActivity {
  return {
    type: 'order',
    id,
    prompt: '道歉的时候，先说哪一句？',
    steps: [
      { id: 's1', text: '说出我做了什么' },
      { id: 's2', text: '说出你的感受' },
      { id: 's3', text: '说对不起' },
    ],
    hint: '先说清楚发生了什么。',
  };
}

export function scaleActivity(id: string): ScaleActivity {
  return {
    type: 'scale',
    id,
    prompt: '积木倒了，你的生气有多大？',
    min: 1,
    max: 5,
    labels: ['一点点', '很大'],
    explain: '每个人的心情音量都不一样。',
  };
}

export function sortActivity(id: string): SortActivity {
  return {
    type: 'sort',
    id,
    prompt: '这些是身体里的感觉，还是外面的事？',
    buckets: [
      { id: 'inside', label: '身体里' },
      { id: 'outside', label: '外面' },
    ],
    items: [
      { id: 'i1', text: '手心出汗', accept: ['inside'], hint: '这是身体的感觉。' },
      { id: 'i2', text: '下雨了', accept: ['outside'], hint: '这是外面发生的事。' },
    ],
  };
}

export function toneActivity(id: string, band: Band): ToneActivity {
  const tones: ToneActivity['tones'] =
    band === 'junior'
      ? ['passive', 'aggressive', 'assertive']
      : ['passive', 'aggressive', 'avoidant', 'assertive'];
  const lines = [
    { id: 'l1', text: '我现在不想借' },
    { id: 'l2', text: '我用完再借你' },
  ];
  const reactions: ToneActivity['reactions'] = [];
  for (const line of lines) {
    for (const toneId of tones) {
      reactions.push({
        lineId: line.id,
        toneId,
        reaction: toneId === 'assertive' ? '他点点头说好。' : '他有点不明白你的意思。',
        kind: toneId === 'assertive' ? 'helpful' : 'mixed',
      });
    }
  }
  return { type: 'tone', id, scene: '同学想借你刚买的彩笔。', lines, tones, reactions };
}

export function storyActivity(id: string): StoryActivity {
  return {
    type: 'story',
    id,
    title: '借书风波',
    start: 'n1',
    nodes: [
      {
        id: 'n1',
        text: '小林弄丢了你借给他的书。',
        choices: [
          { id: 'c1', text: '告诉他你的感受', next: 'n2', kind: 'helpful' },
          { id: 'c2', text: '再也不理他', next: 'e1', kind: 'unhelpful' },
        ],
      },
      {
        id: 'n2',
        text: '小林低下头，说对不起。',
        choices: [
          { id: 'c3', text: '一起想办法', next: 'e2', kind: 'helpful' },
          { id: 'c4', text: '说没关系就走', next: 'e3', kind: 'mixed' },
        ],
      },
      {
        id: 'e1',
        text: '你们好几天没说话。',
        ending: { title: '越走越远', reflection: '不说话，问题还在。', kind: 'unhelpful' },
      },
      {
        id: 'e2',
        text: '你们一起去图书馆问了问。',
        ending: { title: '一起解决', reflection: '说出感受，再一起想办法。', kind: 'helpful' },
      },
      {
        id: 'e3',
        text: '你心里还是有点闷。',
        ending: { title: '没说完的话', reflection: '感受也值得说出来。', kind: 'mixed' },
      },
    ],
  };
}

export function perspectiveActivity(id: string, band: Band): PerspectiveActivity {
  const view = (viewId: string, who: string) => ({
    id: viewId,
    who,
    feelingChoices: ['sad', 'angry', 'nervous'],
    feelingAnswer: ['sad'],
    intentChoices: [
      { id: 'x', text: '不是故意的' },
      { id: 'y', text: '想捣乱' },
    ],
    intentAnswer: 'x',
    inner: '我没看见，真不好意思。',
  });
  const views = [view('v1', '我'), view('v2', '同桌')];
  if (band === 'senior') views.push(view('v3', '旁边的同学'));
  return {
    type: 'perspective',
    id,
    scene: '同桌的胳膊碰到了你的画。',
    views,
    final: { ...choiceActivity(`${id}-final`, band), prompt: '知道了这些，你会怎么做？' },
  };
}

export function bodymapActivity(id: string): BodyMapActivity {
  return {
    type: 'bodymap',
    id,
    prompt: '紧张的时候，身体哪里有感觉？',
    parts: [
      { id: 'chest', sensations: ['心跳很快'] },
      { id: 'hands', sensations: ['手心出汗'] },
    ],
    emotionChoices: ['nervous', 'scared'],
    explain: '身体会先告诉你心情。',
  };
}

export function moodmapActivity(id: string, emotionIds: string[]): MoodMapActivity {
  return {
    type: 'moodmap',
    id,
    prompt: '把词放到地图上。',
    emotionIds,
    explain: '看看能量和舒服程度。',
  };
}

export function thoughtActivity(id: string): ThoughtActivity {
  return {
    type: 'thought',
    id,
    event: '你在群里发了消息，半天没人回。',
    autoThought: '大家肯定都讨厌我。',
    trapChoices: ['mind-reading', 'catastrophizing', 'labeling'],
    trapAnswer: ['mind-reading'],
    balanced: [
      {
        id: 'b1',
        text: '也许大家在上课，晚点会回。',
        kind: 'helpful',
        feedback: '这个想法更接近事实。',
      },
      { id: 'b2', text: '我再也不发消息了。', kind: 'unhelpful', feedback: '这样可能会错过朋友。' },
    ],
    before: { feeling: '难过、慌张', action: '退出群聊' },
    after: { feeling: '有点担心但还好', action: '等一等再看' },
  };
}

function baseMission(id: string, band: Band): Omit<Mission, 'practices'> {
  const [, area, order] = id.split('-');
  return {
    id,
    band,
    area: area as Mission['area'],
    order: Number(order) as Mission['order'],
    title: '测试关卡',
    goal: '学会先停一停。',
    extension: false,
    intro: [{ speaker: 'guide', text: '今天我们来练一练。' }],
    teach: { idea: '先停一停，再做决定。', points: ['深呼吸', '想一想'] },
    apply: { challenge: '今天试着停一停。' },
    reward: {
      id: `card-${id}`,
      title: '停一停',
      text: '我会先停一停。',
      emoji: '🚦',
      ...(band === 'senior' ? { whenToUse: '想马上反应的时候。' } : {}),
    },
    parentTip: '陪孩子一起深呼吸。',
  };
}

export function validJuniorMission(): Mission {
  return {
    ...baseMission('J-self-1', 'junior'),
    practices: [choiceActivity('J-self-1-1'), sortActivity('J-self-1-2')],
  };
}

export function validSeniorMission(): Mission {
  return {
    ...baseMission('S-relate-2', 'senior'),
    practices: [toneActivity('S-relate-2-1', 'senior'), storyActivity('S-relate-2-2')],
  };
}

import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'J-relate-1',
    band: 'junior',
    area: 'relate',
    order: 1,
    title: '我可以一起玩吗',
    goal: '学会礼貌地加入别人的游戏。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '友谊广场上，大家在玩跳房子。' },
      { speaker: 'guide', text: '你也想玩，怎么开口呢？' },
    ],
    teach: {
      idea: '加入游戏，可以分几步走。',
      points: ['看一看，等空档', '问一问，能加入吗', '他们不同意也没关系'],
    },
    practices: [
      {
        type: 'order',
        id: 'J-relate-1-1',
        prompt: '想加入游戏，按顺序排一排。',
        steps: [
          { id: 's1', text: '👀 看看在玩什么' },
          { id: 's2', text: '⏳ 等一个空档' },
          { id: 's3', text: '🙋 问能不能一起玩' },
          { id: 's4', text: '🙂 听他们的回答' },
        ],
        hint: '先看懂游戏，再找机会问。',
      },
      {
        type: 'choice',
        id: 'J-relate-1-2',
        prompt: '你问了，他们说：“人满了。”你可以怎么做？',
        options: [
          {
            id: 'a',
            text: '问下一局能不能加入',
            kind: 'helpful',
            feedback: '下一局也许就有位置了。',
          },
          {
            id: 'b',
            text: '去找别的小朋友玩',
            kind: 'helpful',
            feedback: '找别人玩，也能很开心。',
          },
          {
            id: 'c',
            text: '生气地踢倒他们的东西',
            kind: 'unhelpful',
            feedback: '大家会害怕，以后更不想一起玩了。',
          },
        ],
      },
    ],
    apply: { challenge: '这周试着加入一次别人的游戏。' },
    reward: { id: 'card-J-relate-1', title: '一起玩', text: '我会礼貌地加入游戏。', emoji: '🙋' },
    parentTip: '孩子被拒绝时，先接住他的失望，再一起想下一次怎么做。',
  },
  {
    id: 'J-relate-2',
    band: 'junior',
    area: 'relate',
    order: 2,
    title: '把心里话说出来',
    goal: '用“我觉得、因为、我希望”说出心里话。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '心里话不说出来，别人很难猜到。' },
      { speaker: 'guide', text: '我们来拼一句心里话。' },
    ],
    teach: {
      idea: '说自己的感受，不是指责别人。',
      points: ['我觉得：说心情', '因为：说发生了什么', '我希望：说你想要的'],
    },
    practices: [
      {
        type: 'choice',
        id: 'J-relate-2-1',
        prompt: '妹妹把你的故事书带去幼儿园，弄脏了。哪句话她更容易听进去？',
        options: [
          {
            id: 'a',
            text: '我很心疼，因为书脏了',
            kind: 'helpful',
            feedback: '说出感受，她会知道你在乎这本书。',
          },
          {
            id: 'b',
            text: '你就是个捣蛋鬼！',
            kind: 'unhelpful',
            feedback: '被骂的人，常常只想顶嘴。',
          },
          {
            id: 'c',
            text: '算了，不说了',
            kind: 'mixed',
            feedback: '不说出来，她下次可能还会这样。',
          },
        ],
      },
      {
        type: 'builder',
        id: 'J-relate-2-2',
        scene: '好朋友答应等你一起放学，却先走了。',
        slots: [
          { id: 'feel', lead: '我觉得', chips: ['有点难过', '有点生气', '很失望'] },
          { id: 'because', lead: '因为', chips: ['你没等我', '我等了好久'] },
          { id: 'hope', lead: '我希望', chips: ['下次等等我', '你先告诉我一声'] },
        ],
        example: '我觉得有点难过，因为你没等我，我希望下次等等我。',
      },
    ],
    apply: { challenge: '今天用“我觉得”说一次你的心情。' },
    reward: { id: 'card-J-relate-2', title: '心里话', text: '我会把心里话说出来。', emoji: '💌' },
    parentTip: '孩子用“我觉得”开口时，先复述一遍：“你觉得……是吗？”',
  },
  {
    id: 'J-relate-3',
    band: 'junior',
    area: 'relate',
    order: 3,
    title: '对不起的四个步骤',
    goal: '学会真诚地道歉，修好友谊。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '不小心伤到朋友时，要怎么修补？' },
      { speaker: 'guide', text: '道歉有四个步骤。' },
    ],
    teach: {
      idea: '好的道歉，让对方感到被在乎。',
      points: ['说清做了什么', '说出对方的感受', '说对不起，问怎么弥补'],
    },
    practices: [
      {
        type: 'order',
        id: 'J-relate-3-1',
        prompt: '你不小心弄坏了嘉嘉的风筝。按顺序道歉。',
        steps: [
          { id: 's1', text: '我弄坏了你的风筝' },
          { id: 's2', text: '你一定很心疼' },
          { id: 's3', text: '对不起' },
          { id: 's4', text: '我帮你一起修好吗' },
        ],
        hint: '先说清楚发生了什么。',
      },
      {
        type: 'story',
        id: 'J-relate-3-2',
        title: '风筝修好了吗',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '你道歉后，嘉嘉还是嘟着嘴，不说话。',
            choices: [
              { id: 'c1', text: '再等一等，陪着她', next: 'n2', kind: 'helpful' },
              { id: 'c2', text: '说“我都道歉了还想怎样”', next: 'e1', kind: 'unhelpful' },
            ],
          },
          {
            id: 'n2',
            text: '过了一会儿，嘉嘉说：“我最喜欢那只风筝了。”',
            choices: [
              { id: 'c3', text: '说“我们一起修好它”', next: 'e2', kind: 'helpful' },
              { id: 'c4', text: '送她一个新的', next: 'e3', kind: 'mixed' },
            ],
          },
          {
            id: 'e1',
            text: '嘉嘉更生气了，扭头走了。',
            ending: {
              title: '越说越僵',
              reflection: '对方需要一点时间，催她会让她更难受。',
              kind: 'unhelpful',
            },
          },
          {
            id: 'e2',
            text: '你们找来胶带，一起把风筝补好了。',
            ending: {
              title: '一起修好',
              reflection: '一起弥补，比只说对不起更暖心。',
              kind: 'helpful',
            },
          },
          {
            id: 'e3',
            text: '嘉嘉收下了，可她还是想要原来那只。',
            ending: {
              title: '不一样的风筝',
              reflection: '东西能换，心里的在乎要说出来。',
              kind: 'mixed',
            },
          },
        ],
      },
    ],
    apply: { challenge: '如果今天伤到了别人，试着用四步道歉。' },
    reward: { id: 'card-J-relate-3', title: '四步道歉', text: '我会真诚地道歉。', emoji: '🪁' },
    parentTip: '大人也可以向孩子道歉，示范“说清做了什么、说出你的感受”。',
  },
  {
    id: 'J-relate-4',
    band: 'junior',
    area: 'relate',
    order: 4,
    title: '不想要，就好好说',
    goal: '不想要的时候，清楚又友好地拒绝。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '拒绝别人，也可以很友好。' },
      { speaker: 'guide', text: '语气不一样，结果也不一样。' },
    ],
    teach: {
      idea: '拒绝时，声音清楚，看着对方。',
      points: ['说出“我不想”', '可以给一个别的办法'],
    },
    practices: [
      {
        type: 'tone',
        id: 'J-relate-4-1',
        scene: '同学让你把作业给他抄，你不想。',
        lines: [
          { id: 'l1', text: '我不想给你抄' },
          { id: 'l2', text: '我可以讲给你听' },
        ],
        tones: ['passive', 'aggressive', 'assertive'],
        reactions: [
          {
            lineId: 'l1',
            toneId: 'passive',
            reaction: '他没听清，又把作业本拿走了。',
            kind: 'unhelpful',
          },
          {
            lineId: 'l1',
            toneId: 'aggressive',
            reaction: '他吓了一跳，有点生气地走开了。',
            kind: 'mixed',
          },
          {
            lineId: 'l1',
            toneId: 'assertive',
            reaction: '他愣了一下，说：“好吧。”',
            kind: 'helpful',
          },
          {
            lineId: 'l2',
            toneId: 'passive',
            reaction: '他以为你同意了，伸手来拿作业。',
            kind: 'unhelpful',
          },
          {
            lineId: 'l2',
            toneId: 'aggressive',
            reaction: '他觉得你在凶他，不想听了。',
            kind: 'mixed',
          },
          {
            lineId: 'l2',
            toneId: 'assertive',
            reaction: '他点点头：“那你讲给我听吧。”',
            kind: 'helpful',
          },
        ],
      },
      {
        type: 'choice',
        id: 'J-relate-4-2',
        prompt: '朋友让你一起按别人家的门铃就跑，你不想。你会怎么说？',
        options: [
          {
            id: 'a',
            text: '我不想玩这个，去踢球吧',
            kind: 'helpful',
            feedback: '拒绝加一个新主意，朋友也好接受。',
          },
          {
            id: 'b',
            text: '低着头不说话',
            kind: 'mixed',
            feedback: '他可能以为你同意了，要说出来。',
          },
          {
            id: 'c',
            text: '你真讨厌，不跟你玩了',
            kind: 'unhelpful',
            feedback: '拒绝这件事，不用拒绝这个朋友。',
          },
        ],
      },
    ],
    apply: { challenge: '今天练一次：清清楚楚地说“我不想”。' },
    reward: { id: 'card-J-relate-4', title: '好好拒绝', text: '我会清楚地说不。', emoji: '✋' },
    parentTip: '在家里允许孩子说“不”，并和他练习用友好的语气说。',
  },
];

import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'J-others-1',
    band: 'junior',
    area: 'others',
    order: 1,
    title: '看懂小信号',
    goal: '从脸、身体和发生的事，猜别人的心情。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '换位剧场的演员不说话。' },
      { speaker: 'guide', text: '你能看出他们的心情吗？' },
    ],
    teach: {
      idea: '看脸、看身体、看发生了什么。',
      points: ['三个线索合起来猜', '猜不准，就问一问'],
    },
    practices: [
      {
        type: 'choice',
        id: 'J-others-1-1',
        multi: true,
        prompt: '阿杰低着头，书包拖在地上，考卷上有好多红圈。哪些是线索？',
        options: [
          { id: 'a', text: '他低着头', kind: 'helpful', feedback: '低头，常常是心情不太好。' },
          {
            id: 'b',
            text: '书包拖在地上',
            kind: 'helpful',
            feedback: '没力气拖着走，可能有点难过。',
          },
          {
            id: 'c',
            text: '考卷上的红圈',
            kind: 'helpful',
            feedback: '发生的事，也是猜心情的线索。',
          },
        ],
      },
      {
        type: 'choice',
        id: 'J-others-1-2',
        prompt: '你猜阿杰有点难过。接下来怎么做最好？',
        options: [
          {
            id: 'a',
            text: '轻轻问：你还好吗？',
            kind: 'helpful',
            feedback: '问一问，才知道你猜得准不准。',
          },
          {
            id: 'b',
            text: '告诉大家他考砸了',
            kind: 'unhelpful',
            feedback: '他会很难为情，更难过了。',
          },
          {
            id: 'c',
            text: '假装没看见',
            kind: 'mixed',
            feedback: '可以不打扰，但他也许需要陪伴。',
          },
        ],
      },
    ],
    apply: { challenge: '今天猜一猜家人的心情，再问问猜得准不准。' },
    reward: { id: 'card-J-others-1', title: '读懂信号', text: '我会看懂别人的心情。', emoji: '👀' },
    parentTip: '看绘本或动画时暂停，问孩子“他现在心情怎么样？从哪看出来的？”',
  },
  {
    id: 'J-others-2',
    band: 'junior',
    area: 'others',
    order: 2,
    title: '换个位置看看',
    goal: '站在别人的位置，想想他的感受。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '今天的戏有两个主角。' },
      { speaker: 'guide', text: '换个位置看，故事就不一样了。' },
    ],
    teach: {
      idea: '同一件事，每个人的感受可能不同。',
      points: ['先想想自己的感受', '再想想对方的感受'],
    },
    practices: [
      {
        type: 'perspective',
        id: 'J-others-2-1',
        scene: '课间，豆豆跑过去，撞翻了乐乐的水杯，水洒了一桌。',
        views: [
          {
            id: 'v1',
            who: '乐乐',
            feelingChoices: ['angry', 'sad', 'calm'],
            feelingAnswer: ['angry', 'sad'],
            intentChoices: [
              { id: 'x', text: '他是故意撞我的' },
              { id: 'y', text: '我的作业本湿了' },
            ],
            intentAnswer: 'y',
            inner: '作业本全湿了，我好着急，有点生气。',
          },
          {
            id: 'v2',
            who: '豆豆',
            feelingChoices: ['scared', 'happy', 'nervous'],
            feelingAnswer: ['nervous'],
            intentChoices: [
              { id: 'x', text: '我闯祸了，怎么办' },
              { id: 'y', text: '撞翻了真好玩' },
            ],
            intentAnswer: 'x',
            inner: '我不是故意的，乐乐会不会生我的气？',
          },
        ],
        final: {
          type: 'choice',
          id: 'J-others-2-1-final',
          prompt: '如果你是豆豆，接下来怎么做？',
          options: [
            {
              id: 'a',
              text: '说对不起，帮忙擦桌子',
              kind: 'helpful',
              feedback: '道歉又帮忙，乐乐会好受很多。',
            },
            {
              id: 'b',
              text: '赶紧跑开',
              kind: 'unhelpful',
              feedback: '跑开了，乐乐会以为你是故意的。',
            },
            {
              id: 'c',
              text: '说“又不是故意的”',
              kind: 'mixed',
              feedback: '先说对不起，再解释会更好。',
            },
          ],
        },
      },
      {
        type: 'choice',
        id: 'J-others-2-2',
        prompt: '乐乐很着急，大声说：“你赔我！”豆豆可以怎么想？',
        options: [
          {
            id: 'a',
            text: '乐乐着急了，我先道歉',
            kind: 'helpful',
            feedback: '想到他的着急，就不会跟着生气。',
          },
          {
            id: 'b',
            text: '他凶我，我也凶他',
            kind: 'unhelpful',
            feedback: '两个人都凶，事情会越来越乱。',
          },
        ],
      },
    ],
    apply: { challenge: '今天有小摩擦时，想一想对方心里在想什么。' },
    reward: { id: 'card-J-others-2', title: '换个位置', text: '我会想想别人的感受。', emoji: '🎭' },
    parentTip: '孩子和别人起冲突时，先听他说完，再问“你觉得他是怎么想的”。',
  },
  {
    id: 'J-others-3',
    band: 'junior',
    area: 'others',
    order: 3,
    title: '他需要帮忙吗',
    goal: '注意到别人需要帮忙，先问一问。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '帮忙之前，有个小秘诀。' },
      { speaker: 'guide', text: '先看一看，再问一问。' },
    ],
    teach: {
      idea: '帮忙前先问：“需要我帮忙吗？”',
      points: ['有的人想自己来', '问一问更尊重人'],
    },
    practices: [
      {
        type: 'choice',
        id: 'J-others-3-1',
        prompt: '星星的彩色珠子撒了一地，她蹲着一颗一颗地捡。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '问她：要我帮你捡吗？',
            kind: 'helpful',
            feedback: '先问一问，她会觉得被尊重。',
          },
          {
            id: 'b',
            text: '直接抢过来帮她捡',
            kind: 'mixed',
            feedback: '想帮忙很好，先问会更舒服。',
          },
          {
            id: 'c',
            text: '在旁边笑她',
            kind: 'unhelpful',
            feedback: '被笑会更难为情，心里更难受。',
          },
        ],
      },
      {
        type: 'order',
        id: 'J-others-3-2',
        prompt: '帮助别人的四个小步骤，按顺序排一排。',
        steps: [
          { id: 's1', text: '👀 看一看' },
          { id: 's2', text: '🗣️ 问一问' },
          { id: 's3', text: '👂 听回答' },
          { id: 's4', text: '🤝 一起做' },
        ],
        hint: '先看清楚，再开口问。',
      },
    ],
    apply: { challenge: '今天主动问一个人：“需要帮忙吗？”' },
    reward: { id: 'card-J-others-3', title: '先问一问', text: '我会先问再帮忙。', emoji: '🤝' },
    parentTip: '孩子帮倒忙时，先肯定他的好心，再教他先问一句。',
  },
  {
    id: 'J-others-4',
    band: 'junior',
    area: 'others',
    order: 4,
    title: '不一样也很好',
    goal: '知道每个人喜欢的不一样，都可以。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '小镇里住着各种各样的人。' },
      { speaker: 'guide', text: '大家喜欢的都不一样。' },
    ],
    teach: {
      idea: '喜欢的不一样，不代表谁不好。',
      points: ['可以说“我不喜欢”', '不用说“真难看”'],
    },
    practices: [
      {
        type: 'sort',
        id: 'J-others-4-1',
        prompt: '这些话，哪些听起来友好，哪些会伤人？',
        buckets: [
          { id: 'kind', label: '😊 友好的话' },
          { id: 'hurt', label: '😣 伤人的话' },
        ],
        items: [
          {
            id: 'i1',
            text: '我爱吃辣，你爱吃甜',
            accept: ['kind'],
            hint: '说出不同，没有说谁不好。',
          },
          { id: 'i2', text: '你的鞋子好土', accept: ['hurt'], hint: '这句话会让人难为情。' },
          {
            id: 'i3',
            text: '你会说两种话，好厉害',
            accept: ['kind'],
            hint: '欣赏别人的不同，很暖心。',
          },
          {
            id: 'i4',
            text: '你家的饭菜真奇怪',
            accept: ['hurt'],
            hint: '每个家的饭菜都不同，都很好。',
          },
          {
            id: 'i5',
            text: '一起玩你家乡的游戏吧',
            accept: ['kind'],
            hint: '一起试试新东西，很友好。',
          },
        ],
      },
      {
        type: 'choice',
        id: 'J-others-4-2',
        prompt: '新同学小禾说话口音不一样，有人学她说话。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '不跟着学，和她一起玩',
            kind: 'helpful',
            feedback: '你的友好会让她安心。',
          },
          {
            id: 'b',
            text: '跟着一起学，好好笑',
            kind: 'unhelpful',
            feedback: '被学着说话，她会很难过。',
          },
          {
            id: 'c',
            text: '告诉老师有人学她',
            kind: 'helpful',
            feedback: '一直有人取笑她时，可以告诉老师。',
          },
        ],
      },
    ],
    apply: { challenge: '今天找一个和你不一样的地方，夸一夸别人。' },
    reward: { id: 'card-J-others-4', title: '各不一样', text: '不一样也很好。', emoji: '🌈' },
    parentTip: '在家多说“每个人都不一样”，不拿孩子和别人比。',
  },
];

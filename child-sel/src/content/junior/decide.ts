import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'J-decide-1',
    band: 'junior',
    area: 'decide',
    order: 1,
    title: '停-想-选',
    goal: '遇到麻烦时，先想出两个以上的办法。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '选择路口有好几条路。' },
      { speaker: 'guide', text: '先停下来，看看每条路通向哪里。' },
    ],
    teach: {
      idea: '办法不止一个，多想几个再选。',
      points: ['停：先冷静', '想：至少两个办法', '选：对大家都好的'],
    },
    practices: [
      {
        type: 'order',
        id: 'J-decide-1-1',
        prompt: '遇到麻烦，按顺序排一排。',
        steps: [
          { id: 's1', text: '🛑 停一停' },
          { id: 's2', text: '💭 想办法' },
          { id: 's3', text: '✅ 选一个' },
        ],
        hint: '先冷静，才能想出好办法。',
      },
      {
        type: 'choice',
        id: 'J-decide-1-2',
        prompt: '课间只有一根长跳绳，你和大海都想先玩。哪个办法对你们俩都好？',
        options: [
          {
            id: 'a',
            text: '石头剪刀布，轮流玩',
            kind: 'helpful',
            feedback: '轮流很公平，两个人都能玩。',
          },
          {
            id: 'b',
            text: '一起叫大家跳大绳',
            kind: 'helpful',
            feedback: '一起玩，人越多越热闹。',
          },
          {
            id: 'c',
            text: '抢过来自己先玩',
            kind: 'unhelpful',
            feedback: '抢东西会吵架，谁都玩不好。',
          },
        ],
      },
    ],
    apply: { challenge: '今天遇到小麻烦时，说出两个办法再选。' },
    reward: { id: 'card-J-decide-1', title: '停想选', text: '我会多想几个办法。', emoji: '🧭' },
    parentTip: '孩子求助时，先问“你能想到几个办法”，再一起比一比。',
  },
  {
    id: 'J-decide-2',
    band: 'junior',
    area: 'decide',
    order: 2,
    title: '告状还是求助',
    goal: '分清哪些事一定要告诉大人。',
    extension: true,
    intro: [{ speaker: 'guide', text: '有些事可以自己解决，有些事一定要找大人。' }],
    teach: {
      idea: '有人受伤或有危险，马上告诉大人。',
      points: ['小事可以先自己试试', '危险的事不算告状'],
    },
    practices: [
      {
        type: 'sort',
        id: 'J-decide-2-1',
        prompt: '这些事，哪些要马上告诉大人？',
        buckets: [
          { id: 'adult', label: '🚨 马上告诉大人' },
          { id: 'self', label: '🙂 先自己试试' },
        ],
        items: [
          {
            id: 'i1',
            text: '有人从高处摔下来',
            accept: ['adult'],
            hint: '有人受伤，一定要马上找大人。',
          },
          {
            id: 'i2',
            text: '同学不肯借我橡皮',
            accept: ['self'],
            hint: '借东西的小事，可以先自己商量。',
          },
          {
            id: 'i3',
            text: '有人一直推我打我',
            accept: ['adult'],
            hint: '被打不是小事，要告诉大人。',
          },
          {
            id: 'i4',
            text: '陌生人要带我走',
            accept: ['adult'],
            hint: '陌生人要带你走，马上找大人。',
          },
          {
            id: 'i5',
            text: '朋友玩游戏不守规则',
            accept: ['self', 'adult'],
            hint: '先说出来，说不通再找大人帮忙。',
          },
        ],
      },
      {
        type: 'choice',
        id: 'J-decide-2-2',
        prompt: '有人在楼梯上推人玩，你觉得很危险。你会怎么做？',
        options: [
          { id: 'a', text: '马上告诉老师', kind: 'helpful', feedback: '这是为了安全，不是告状。' },
          {
            id: 'b',
            text: '假装没看见',
            kind: 'unhelpful',
            feedback: '有人可能会摔伤，要说出来。',
          },
          {
            id: 'c',
            text: '自己冲过去推他',
            kind: 'unhelpful',
            feedback: '你也可能受伤，先找大人。',
          },
        ],
      },
    ],
    apply: { challenge: '和家人说说遇到危险找谁，也可以去求助站看看。', linkHelp: true },
    reward: { id: 'card-J-decide-2', title: '会求助', text: '危险时我会找大人。', emoji: '🚨' },
    parentTip: '告诉孩子：说出危险和伤害不是告状，大人一定会认真听。',
  },
  {
    id: 'J-decide-3',
    band: 'junior',
    area: 'decide',
    order: 3,
    title: '网上的小秘密',
    goal: '知道哪些信息不能告诉网上的人。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '网上的朋友，我们看不见他是谁。' },
      { speaker: 'guide', text: '有些信息要保护好。' },
    ],
    teach: {
      idea: '名字、学校、住址、密码和照片，不发给网上的人。',
      points: ['拿不准就先问大人'],
    },
    practices: [
      {
        type: 'sort',
        id: 'J-decide-3-1',
        prompt: '这些信息，能告诉网上不认识的人吗？',
        buckets: [
          { id: 'no', label: '🔒 要保密' },
          { id: 'ok', label: '🙂 可以说' },
        ],
        items: [
          { id: 'i1', text: '我家的住址', accept: ['no'], hint: '住址要保密，保护你和家人。' },
          { id: 'i2', text: '我喜欢的颜色', accept: ['ok'], hint: '喜欢的颜色不会让人找到你。' },
          {
            id: 'i3',
            text: '游戏账号的密码',
            accept: ['no'],
            hint: '密码谁都不能告诉，好朋友也不行。',
          },
          { id: 'i4', text: '我的学校和班级', accept: ['no'], hint: '学校和班级会让人找到你。' },
          { id: 'i5', text: '我穿校服的照片', accept: ['no'], hint: '照片里的信息很多，不要发。' },
          { id: 'i6', text: '我喜欢的动画片', accept: ['ok'], hint: '聊爱好可以，但不说你是谁。' },
        ],
      },
      {
        type: 'choice',
        id: 'J-decide-3-2',
        prompt: '游戏里有人说：“告诉我你家在哪，我寄礼物给你。”你会怎么做？',
        options: [
          {
            id: 'a',
            text: '不回答，告诉爸爸妈妈',
            kind: 'helpful',
            feedback: '不给信息，还告诉大人，最安全。',
          },
          {
            id: 'b',
            text: '告诉他，想要礼物',
            kind: 'unhelpful',
            feedback: '陌生人知道住址，可能会有危险。',
          },
          {
            id: 'c',
            text: '只说是哪个城市',
            kind: 'mixed',
            feedback: '城市也是线索，最好一点都不说。',
          },
        ],
      },
    ],
    apply: {
      challenge: '和家人一起看看：你的游戏账号安全吗？也可以去求助站看看。',
      linkHelp: true,
    },
    reward: {
      id: 'card-J-decide-3',
      title: '网络小卫士',
      text: '我会保护好自己的信息。',
      emoji: '🛡️',
    },
    parentTip: '和孩子约定：网上有人要照片、住址或见面，一定先告诉家长。',
  },
  {
    id: 'J-decide-4',
    band: 'junior',
    area: 'decide',
    order: 4,
    title: '看到有人被欺负',
    goal: '看到有人被欺负，用安全的办法帮忙。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '看到别人被欺负，心里会很不舒服。' },
      { speaker: 'guide', text: '帮忙也要注意安全。' },
    ],
    teach: {
      idea: '安全地帮忙：陪伴、找大人、不起哄。',
      points: ['不跟着笑', '不自己动手', '告诉信任的大人'],
    },
    practices: [
      {
        type: 'choice',
        id: 'J-decide-4-1',
        prompt: '有几个同学围着朵朵，抢她的帽子。哪个是安全的帮忙？',
        options: [
          {
            id: 'a',
            text: '去告诉老师',
            kind: 'helpful',
            feedback: '老师能安全地处理，这样最好。',
          },
          {
            id: 'b',
            text: '冲上去和他们打',
            kind: 'unhelpful',
            feedback: '打起来，你和朵朵都可能受伤。',
          },
          {
            id: 'c',
            text: '站在旁边跟着笑',
            kind: 'unhelpful',
            feedback: '跟着笑，会让欺负人的人更起劲。',
          },
        ],
      },
      {
        type: 'story',
        id: 'J-decide-4-2',
        title: '朵朵的帽子',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '老师处理完了，朵朵一个人坐在台阶上。',
            choices: [
              { id: 'c1', text: '走过去陪她坐一会儿', next: 'n2', kind: 'helpful' },
              { id: 'c2', text: '去玩自己的', next: 'e1', kind: 'mixed' },
            ],
          },
          {
            id: 'n2',
            text: '朵朵小声说：“他们老是这样。”',
            choices: [
              { id: 'c3', text: '说“我们一起告诉老师”', next: 'e2', kind: 'helpful' },
              { id: 'c4', text: '说“别理他们就好”', next: 'e3', kind: 'mixed' },
            ],
          },
          {
            id: 'e1',
            text: '你去玩了，朵朵还是一个人。',
            ending: {
              title: '她还一个人',
              reflection: '一句关心，也能让人好受很多。',
              kind: 'mixed',
            },
          },
          {
            id: 'e2',
            text: '你陪朵朵去找老师，老师说会一直关注。',
            ending: {
              title: '有人撑腰',
              reflection: '一直被欺负，要让信任的大人知道。',
              kind: 'helpful',
            },
          },
          {
            id: 'e3',
            text: '朵朵点点头，可她还是很害怕。',
            ending: {
              title: '还是害怕',
              reflection: '一直被欺负时，光忍着不够，要找大人。',
              kind: 'mixed',
            },
          },
        ],
      },
    ],
    apply: { challenge: '如果看到有人被欺负，记得找大人，也可以去求助站看看。', linkHelp: true },
    reward: {
      id: 'card-J-decide-4',
      title: '勇敢小帮手',
      text: '我会安全地帮助别人。',
      emoji: '🦸',
    },
    parentTip: '告诉孩子：保护自己是第一位，找大人帮忙就是勇敢。',
  },
];

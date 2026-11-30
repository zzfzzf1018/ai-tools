import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'S-others-1',
    band: 'senior',
    area: 'others',
    order: 1,
    title: '三个视角',
    goal: '从当事人、对方和旁观者三个角度看同一件事，分清本意和影响。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '一件事发生时，每个人站的位置不一样，看到的也不一样。' },
      { speaker: 'guide', text: '有时候一个人没有恶意，却还是伤到了别人。' },
    ],
    teach: {
      idea: '“本意”是他想做什么，“影响”是别人实际感受到了什么。两者都要看。',
      points: ['不是故意的，也可以道歉', '看到影响，才知道怎么弥补'],
    },
    practices: [
      {
        type: 'perspective',
        id: 'S-others-1-1',
        scene: '体育课分组，队长晓峰笑着说：“小林跑得慢，放最后一个吧。”大家都笑了，小林没有说话。',
        views: [
          {
            id: 'v1',
            who: '晓峰',
            feelingChoices: ['amused', 'confident', 'guilty'],
            feelingAnswer: ['amused'],
            intentChoices: [
              { id: 'x', text: '只是开个玩笑，活跃一下气氛' },
              { id: 'y', text: '故意让小林难堪' },
            ],
            intentAnswer: 'x',
            inner: '我就是随口一说，大家都笑了，应该没什么吧。',
          },
          {
            id: 'v2',
            who: '小林',
            feelingChoices: ['embarrassed', 'wronged', 'happy'],
            feelingAnswer: ['embarrassed', 'wronged'],
            intentChoices: [
              { id: 'x', text: '大家是不是都觉得我很差劲' },
              { id: 'y', text: '这个玩笑挺好笑的' },
            ],
            intentAnswer: 'x',
            inner: '当着所有人这么说，我好想找个地方躲起来。',
          },
          {
            id: 'v3',
            who: '旁边的同学',
            feelingChoices: ['nervous', 'amused', 'calm'],
            feelingAnswer: ['nervous'],
            intentChoices: [
              { id: 'x', text: '笑一下，不想显得不合群' },
              { id: 'y', text: '觉得小林就该排最后' },
            ],
            intentAnswer: 'x',
            inner: '我也跟着笑了，可看到小林的脸，心里有点不舒服。',
          },
        ],
        final: {
          type: 'choice',
          id: 'S-others-1-1-final',
          prompt: '知道了三个人的想法，你觉得晓峰接下来怎么做最好？',
          options: [
            {
              id: 'a',
              text: '私下跟小林说：“刚才那句话不好笑，对不起。”',
              kind: 'helpful',
              feedback: '承认影响，比解释本意更能修复关系。',
            },
            {
              id: 'b',
              text: '说“开个玩笑而已，别这么小气”',
              kind: 'unhelpful',
              feedback: '这否认了小林的感受，会让他更受伤。',
            },
            {
              id: 'c',
              text: '下次分组时第一个邀请小林',
              kind: 'helpful',
              feedback: '用行动弥补，小林会感觉被尊重。',
            },
            {
              id: 'd',
              text: '什么也不做，过两天就忘了',
              kind: 'mixed',
              feedback: '大家可能会忘，但小林心里可能还记着。',
            },
          ],
        },
      },
      {
        type: 'choice',
        id: 'S-others-1-2',
        prompt: '你无意间说了一句话，同学听了很不高兴，而你本来没有恶意。你会怎么说？',
        options: [
          {
            id: 'a',
            text: '我不是那个意思，但那句话让你不舒服了，对不起。',
            kind: 'helpful',
            feedback: '既说清本意，也承认了影响，这是成熟的道歉。',
          },
          {
            id: 'b',
            text: '我又不是故意的，你想太多了。',
            kind: 'unhelpful',
            feedback: '只强调本意，会让对方觉得感受被忽视。',
          },
          {
            id: 'c',
            text: '你能告诉我哪句话让你不舒服吗？',
            kind: 'helpful',
            feedback: '先弄清影响，才能好好弥补。',
          },
        ],
      },
    ],
    apply: { challenge: '这周遇到误会时，同时想想：我的本意是什么？对方感受到了什么？' },
    reward: {
      id: 'card-S-others-1',
      title: '三个视角',
      text: '我会同时看本意和影响，换三个角度看事情。',
      emoji: '🎭',
      whenToUse: '和别人起冲突、觉得“我又不是故意的”的时候。',
    },
    parentTip: '孩子说“我不是故意的”时，先认可他的本意，再问：“那他感觉怎么样？”',
  },
  {
    id: 'S-others-2',
    band: 'senior',
    area: 'others',
    order: 2,
    title: '文字里的语气',
    goal: '知道文字消息容易被误会，学会把话写清楚。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '聊天时看不到表情，也听不到语气。' },
      { speaker: 'guide', text: '同一句话，在对方屏幕上可能是完全不同的意思。' },
    ],
    teach: {
      idea: '文字消息缺少表情和语气，容易被往坏处想。',
      points: [
        '回复太短，容易显得冷淡',
        '拿不准就直接问，不要乱猜',
        '重要的事，最好当面或打电话说',
      ],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-others-2-1',
        prompt: '你约好朋友周末去图书馆，她只回了一个字：“哦。”你会怎么想、怎么做？',
        options: [
          {
            id: 'a',
            text: '她可能在忙，回头再确认时间就好',
            kind: 'helpful',
            feedback: '给对方的回复多想一种可能，不急着下结论。',
          },
          {
            id: 'b',
            text: '她肯定不想去，我也不去了',
            kind: 'unhelpful',
            feedback: '一个“哦”字，说明不了她的真实想法。',
          },
          {
            id: 'c',
            text: '直接问：“你是不是不太想去？没关系的。”',
            kind: 'helpful',
            feedback: '平和地问清楚，比自己猜更好。',
          },
          {
            id: 'd',
            text: '也回她一个“哦”',
            kind: 'mixed',
            feedback: '这样可能让两个人都更误会。',
          },
        ],
      },
      {
        type: 'sort',
        id: 'S-others-2-2',
        prompt: '这些消息，哪些清楚友好，哪些容易被误会？',
        buckets: [
          { id: 'clear', label: '清楚友好' },
          { id: 'confusing', label: '容易被误会' },
        ],
        items: [
          { id: 'i1', text: '随便', accept: ['confusing'], hint: '“随便”可能被理解成不在乎。' },
          {
            id: 'i2',
            text: '我今天有点累，明天再聊好吗？',
            accept: ['clear'],
            hint: '说清原因和打算，对方就不会多想。',
          },
          { id: 'i3', text: '呵呵', accept: ['confusing'], hint: '很多人会把“呵呵”理解成冷笑。' },
          {
            id: 'i4',
            text: '好呀，四点我在门口等你！',
            accept: ['clear'],
            hint: '有时间、有地点，清楚又热情。',
          },
          {
            id: 'i5',
            text: '你自己看着办吧',
            accept: ['confusing'],
            hint: '这句话听起来像在生气。',
          },
          {
            id: 'i6',
            text: '刚才那句我没说清楚，我的意思是……',
            accept: ['clear'],
            hint: '主动澄清，能及时化解误会。',
          },
        ],
      },
    ],
    apply: { challenge: '今天发消息前多读一遍：对方看到会怎么理解？' },
    reward: {
      id: 'card-S-others-2',
      title: '文字语气',
      text: '发消息前想一想，把话说清楚、说友好。',
      emoji: '💬',
      whenToUse: '在群里或私聊里，担心对方误会的时候。',
    },
    parentTip: '孩子因为一条消息难过时，先帮他想想“对方还可能是什么意思”。',
  },
  {
    id: 'S-others-3',
    band: 'senior',
    area: 'others',
    order: 3,
    title: '被冷落的人',
    goal: '察觉身边被冷落的人，并用合适的方式邀请。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '在一群人中，总有人站在边上，不知道怎么加入。' },
      { speaker: 'guide', text: '一个小小的邀请，可能会改变他的一整天。' },
    ],
    teach: {
      idea: '留意那个总是一个人的同学，用不让他尴尬的方式邀请。',
      points: ['先观察，他可能需要什么', '私下邀请比当众喊他更自然', '他拒绝也没关系，下次再问'],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-others-3-1',
        prompt: '小组讨论时，转学生嘉怡一直没说话，几次想开口都被打断了。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '等大家说完，问她：“你怎么看？”',
            kind: 'helpful',
            feedback: '给她一个说话的空间，她会感觉被看见。',
          },
          {
            id: 'b',
            text: '觉得她不想说，就不管了',
            kind: 'mixed',
            feedback: '她可能是插不上话，而不是不想说。',
          },
          {
            id: 'c',
            text: '大声说：“嘉怡你怎么一句话都不说？”',
            kind: 'unhelpful',
            feedback: '当众点名会让她更尴尬。',
          },
        ],
      },
      {
        type: 'story',
        id: 'S-others-3-2',
        title: '午饭时间',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '午饭时，嘉怡端着餐盘站在食堂中间，好像不知道该坐哪里。你和朋友们坐在一起。',
            choices: [
              { id: 'c1', text: '招手示意她过来坐', next: 'n2', kind: 'helpful' },
              { id: 'c2', text: '低头吃饭，假装没看见', next: 'e1', kind: 'mixed' },
            ],
          },
          {
            id: 'n2',
            text: '嘉怡坐过来了，可是大家聊的都是她不知道的事，她又沉默了。',
            choices: [
              { id: 'c3', text: '换个话题，问问她以前的学校', next: 'e2', kind: 'helpful' },
              { id: 'c4', text: '继续聊我们的，她听着就好', next: 'e3', kind: 'mixed' },
            ],
          },
          {
            id: 'e1',
            text: '嘉怡最后一个人坐在角落，很快就吃完走了。',
            ending: {
              title: '没有发出的邀请',
              reflection: '你不需要做很多，一个手势就可能让她不再孤单。',
              kind: 'mixed',
            },
          },
          {
            id: 'e2',
            text: '嘉怡讲起以前学校的趣事，大家听得哈哈大笑。',
            ending: {
              title: '多了一个朋友',
              reflection: '邀请她坐下是第一步，让她能参与进来更重要。',
              kind: 'helpful',
            },
          },
          {
            id: 'e3',
            text: '嘉怡坐在旁边，一直插不上话，有点不自在。',
            ending: {
              title: '坐在一起，却还是一个人',
              reflection: '真正的接纳，是让对方也能参与进来。',
              kind: 'mixed',
            },
          },
        ],
      },
    ],
    apply: { challenge: '这周留意一次：有没有谁总是一个人？试着邀请他一次。' },
    reward: {
      id: 'card-S-others-3',
      title: '看见边上的人',
      text: '我会留意被冷落的人，给他一个加入的机会。',
      emoji: '👋',
      whenToUse: '分组、吃饭、课间活动时，看到有人落单的时候。',
    },
    parentTip: '可以和孩子聊聊：你有没有被冷落过？当时希望别人怎么做？',
  },
  {
    id: 'S-others-4',
    band: 'senior',
    area: 'others',
    order: 4,
    title: '不同的家，不同的规矩',
    goal: '尊重不同家庭的习惯和规矩。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '每个家都有自己的规矩：几点睡觉、吃什么、能不能玩手机。' },
      { speaker: 'guide', text: '不同，不代表谁好谁坏。' },
    ],
    teach: {
      idea: '尊重别人家的规矩，也可以大方说出自己家的不同。',
      points: ['先了解，再评价', '不嘲笑别人的家庭习惯', '去别人家做客，遵守他们的规矩'],
    },
    practices: [
      {
        type: 'perspective',
        id: 'S-others-4-1',
        scene: '你去同学子涵家玩，到了八点半，她妈妈说：“该收手机了。”你家平时可以玩到九点半。',
        views: [
          {
            id: 'v1',
            who: '你',
            feelingChoices: ['disappointed', 'irritated', 'calm'],
            feelingAnswer: ['disappointed'],
            intentChoices: [
              { id: 'x', text: '还没玩够，有点扫兴' },
              { id: 'y', text: '她家的规矩太奇怪了' },
            ],
            intentAnswer: 'x',
            inner: '我还想再玩一会儿，不过这是在她家。',
          },
          {
            id: 'v2',
            who: '子涵',
            feelingChoices: ['embarrassed', 'calm', 'proud'],
            feelingAnswer: ['embarrassed'],
            intentChoices: [
              { id: 'x', text: '担心朋友觉得我家管得严' },
              { id: 'y', text: '觉得朋友在嘲笑我' },
            ],
            intentAnswer: 'x',
            inner: '我家一直是这样的，希望她不会觉得没意思。',
          },
          {
            id: 'v3',
            who: '子涵妈妈',
            feelingChoices: ['calm', 'angry', 'warm'],
            feelingAnswer: ['calm', 'warm'],
            intentChoices: [
              { id: 'x', text: '希望孩子们早点休息' },
              { id: 'y', text: '不欢迎客人' },
            ],
            intentAnswer: 'x',
            inner: '明天还要上学，早点休息对两个孩子都好。',
          },
        ],
        final: {
          type: 'choice',
          id: 'S-others-4-1-final',
          prompt: '这时你怎么做最好？',
          options: [
            {
              id: 'a',
              text: '说“好的阿姨”，和子涵一起玩桌游',
              kind: 'helpful',
              feedback: '尊重她家的规矩，还能一起找别的乐子。',
            },
            {
              id: 'b',
              text: '说“我家可以玩到九点半”',
              kind: 'mixed',
              feedback: '可以分享不同，但这时说出来像在讨价还价。',
            },
            {
              id: 'c',
              text: '小声跟子涵说“你妈妈管得好严”',
              kind: 'unhelpful',
              feedback: '这会让子涵很尴尬，也不尊重她的家人。',
            },
          ],
        },
      },
      {
        type: 'choice',
        id: 'S-others-4-2',
        prompt: '同学说：“你家过年居然不吃饺子？好奇怪！”你可以怎么回应？',
        options: [
          {
            id: 'a',
            text: '我家吃汤圆，你想听听我们怎么过年吗？',
            kind: 'helpful',
            feedback: '大方分享不同，还能让对方了解你。',
          },
          {
            id: 'b',
            text: '你才奇怪呢！',
            kind: 'unhelpful',
            feedback: '互相说“奇怪”，只会让两个人都不舒服。',
          },
          {
            id: 'c',
            text: '每个地方习惯不一样，你家吃什么呀？',
            kind: 'helpful',
            feedback: '把话题变成互相了解，大家都舒服。',
          },
        ],
      },
    ],
    apply: { challenge: '问问一个朋友：你家有什么特别的规矩或习惯？' },
    reward: {
      id: 'card-S-others-4',
      title: '尊重不同',
      text: '每个家都有自己的规矩，我会尊重这些不同。',
      emoji: '🏠',
      whenToUse: '去别人家做客，或听到不一样的习惯的时候。',
    },
    parentTip: '和孩子聊别人家的规矩时，少评价“谁家好”，多聊“为什么会这样”。',
  },
];

import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'S-decide-1',
    band: 'senior',
    area: 'decide',
    order: 1,
    title: '勇敢站出来',
    goal: '看到有人被起外号或被欺负时，用安全的方式站出来。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '看到别人被欺负，大多数人会选择沉默。' },
      { speaker: 'guide', text: '站出来不一定要很勇猛，安全的小行动也很有力量。' },
    ],
    teach: {
      idea: '旁观者也有力量：不跟着笑、私下安慰、告诉老师。安全永远第一。',
      points: ['不跟着起哄，就是在帮忙', '私下关心被欺负的人', '一直发生时，一定告诉信任的大人'],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-decide-1-1',
        prompt: '班上有几个人一直给俊杰起难听的外号，大家都在笑。哪个做法既安全又有帮助？',
        options: [
          {
            id: 'a',
            text: '不跟着笑，下课后私下问俊杰还好吗',
            kind: 'helpful',
            feedback: '你的关心会让他知道，不是所有人都站在对面。',
          },
          {
            id: 'b',
            text: '当场和起外号的人打起来',
            kind: 'unhelpful',
            feedback: '动手可能让你和俊杰都受伤，事情也会更糟。',
          },
          {
            id: 'c',
            text: '跟着大家一起笑，免得被针对',
            kind: 'unhelpful',
            feedback: '跟着笑，会让起外号的人觉得大家都支持他们。',
          },
          {
            id: 'd',
            text: '把情况告诉班主任',
            kind: 'helpful',
            feedback: '一直发生的欺负，需要大人出面处理。',
          },
        ],
      },
      {
        type: 'story',
        id: 'S-decide-1-2',
        title: '外号风波',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '课间，又有人喊俊杰的外号。俊杰低着头，假装没听见。你就站在旁边。',
            choices: [
              { id: 'c1', text: '平静地说：“别这么叫他了。”', next: 'n2', kind: 'helpful' },
              { id: 'c2', text: '走开，假装什么都没看到', next: 'e1', kind: 'mixed' },
            ],
          },
          {
            id: 'n2',
            text: '起外号的人愣了一下：“关你什么事？”周围的人都看着你。',
            choices: [
              { id: 'c3', text: '不争吵，拉着俊杰去打球', next: 'e2', kind: 'helpful' },
              { id: 'c4', text: '和他吵起来：“就关我的事！”', next: 'n3', kind: 'mixed' },
            ],
          },
          {
            id: 'n3',
            text: '你们越吵越凶，眼看就要动手了。',
            choices: [
              { id: 'c5', text: '停下来，去找值班老师', next: 'e3', kind: 'helpful' },
              { id: 'c6', text: '继续吵下去', next: 'e4', kind: 'unhelpful' },
            ],
          },
          {
            id: 'e1',
            text: '你走开了，俊杰一个人站在那里，外号还在继续。',
            ending: {
              title: '沉默的旁观',
              reflection: '你不需要冲上去，但可以事后关心他，或者告诉老师。',
              kind: 'mixed',
            },
          },
          {
            id: 'e2',
            text: '你们去打球了，俊杰小声说了句“谢谢”。之后你把这件事告诉了班主任。',
            ending: {
              title: '安全地站出来',
              reflection: '不吵架、带他离开，再告诉老师，这是既勇敢又安全的做法。',
              kind: 'helpful',
            },
          },
          {
            id: 'e3',
            text: '老师来了，处理了这件事，也找俊杰聊了聊。',
            ending: {
              title: '及时找大人',
              reflection: '情况快失控时，停下来找大人，是最安全的选择。',
              kind: 'helpful',
            },
          },
          {
            id: 'e4',
            text: '你们推搡起来，两个人都被叫到了办公室，俊杰的事反而没人关心了。',
            ending: {
              title: '越吵越乱',
              reflection: '和欺负人的人硬碰硬，可能让你也受伤，问题也没解决。',
              kind: 'unhelpful',
            },
          },
        ],
      },
    ],
    apply: {
      challenge: '如果你看到有人一直被欺负，记得告诉信任的大人，也可以去求助站看看。',
      linkHelp: true,
    },
    reward: {
      id: 'card-S-decide-1',
      title: '勇敢站出来',
      text: '我能用安全的方式，站在被欺负的人身边。',
      emoji: '🛡️',
      whenToUse: '看到有人被起外号、被孤立或被欺负的时候。',
    },
    parentTip: '告诉孩子：保护自己永远第一，告诉大人不是打小报告，而是在帮忙。',
  },
  {
    id: 'S-decide-2',
    band: 'senior',
    area: 'decide',
    order: 2,
    title: '群聊风波',
    goal: '在群聊里遇到伤害别人的内容时，做出负责任的选择。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '群聊里的一条消息，几秒钟就能传给很多人。' },
      { speaker: 'guide', text: '转发之前，想想屏幕那头的人。' },
    ],
    teach: {
      idea: '网上伤人的内容，转发一次就多伤一次。不转发、私下关心、告诉大人。',
      points: ['截图留证据，但不扩散', '私下安慰被伤害的人', '让信任的大人知道'],
    },
    practices: [
      {
        type: 'story',
        id: 'S-decide-2-1',
        title: '一张糗照',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '班级群里有人发了一张诗琪摔倒的糗照，下面已经有十几个“哈哈哈”。',
            choices: [
              { id: 'c1', text: '转发到别的群，大家都在笑', next: 'e1', kind: 'unhelpful' },
              { id: 'c2', text: '不转发，也不跟着发表情', next: 'n2', kind: 'helpful' },
            ],
          },
          {
            id: 'n2',
            text: '照片还在被转来转去，诗琪一直没有说话。',
            choices: [
              {
                id: 'c3',
                text: '私聊诗琪：“你还好吗？需要我做什么吗？”',
                next: 'n3',
                kind: 'helpful',
              },
              { id: 'c4', text: '在群里说：“别发了，这样不好。”', next: 'e2', kind: 'mixed' },
            ],
          },
          {
            id: 'n3',
            text: '诗琪回复：“我好难受，可是不敢跟老师说。”',
            choices: [
              { id: 'c5', text: '“我陪你一起去跟老师说吧。”', next: 'e3', kind: 'helpful' },
              { id: 'c6', text: '“别理他们，过几天就好了。”', next: 'e4', kind: 'mixed' },
            ],
          },
          {
            id: 'e1',
            text: '照片传得更远了，第二天诗琪没有来上学。',
            ending: {
              title: '多了一次伤害',
              reflection: '转发会让伤害扩散到更多地方，很难收回。',
              kind: 'unhelpful',
            },
          },
          {
            id: 'e2',
            text: '有人回你“开个玩笑而已”，但也有人默默撤回了表情。',
            ending: {
              title: '说出来了',
              reflection: '公开说出来需要勇气，还可以私下关心诗琪，或者告诉老师。',
              kind: 'mixed',
            },
          },
          {
            id: 'e3',
            text: '老师知道后，请发照片的同学删除并道歉，也提醒了全班。',
            ending: {
              title: '一起找大人',
              reflection: '陪伴受伤的人，并让大人介入，问题才真正被解决。',
              kind: 'helpful',
            },
          },
          {
            id: 'e4',
            text: '照片过了几天才慢慢没人提，诗琪还是有些躲着大家。',
            ending: {
              title: '还没被解决',
              reflection: '“过几天就好”不一定是真的，持续的伤害需要大人帮忙。',
              kind: 'mixed',
            },
          },
        ],
      },
      {
        type: 'choice',
        id: 'S-decide-2-2',
        prompt:
          '网上一个不认识的人加你好友，说你很可爱，想要你的照片，还说“别告诉你爸妈”。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '不回复，截图，告诉爸爸妈妈',
            kind: 'helpful',
            feedback: '“别告诉爸妈”是危险信号，一定要告诉信任的大人。',
          },
          {
            id: 'b',
            text: '发一张没露脸的照片',
            kind: 'unhelpful',
            feedback: '照片里的信息可能暴露你，对方的要求本身就不安全。',
          },
          {
            id: 'c',
            text: '直接删除，谁也不告诉',
            kind: 'mixed',
            feedback: '删除能挡住一次，但告诉大人才能防止对方再找你。',
          },
          {
            id: 'd',
            text: '问他为什么要照片',
            kind: 'unhelpful',
            feedback: '和这样的人多聊，可能让你陷入更危险的处境。',
          },
        ],
      },
    ],
    apply: {
      challenge:
        '和家人约定：网上有人让你保密、要照片或要见面，第一时间告诉家人，也可以去求助站看看。',
      linkHelp: true,
    },
    reward: {
      id: 'card-S-decide-2',
      title: '群聊守护',
      text: '不转发伤人的内容，看到危险信号就告诉大人。',
      emoji: '📵',
      whenToUse: '在网上看到伤害别人的内容，或被陌生人纠缠的时候。',
    },
    parentTip: '和孩子约定：网上遇到让他不舒服的事，告诉家长不会被没收手机，也不会被批评。',
  },
  {
    id: 'S-decide-3',
    band: 'senior',
    area: 'decide',
    order: 3,
    title: '真的假的',
    goal: '分辨可靠和不可靠的信息，不转发谣言。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '网上每天都有很多“惊人消息”。' },
      { speaker: 'guide', text: '有些是真的，有些只是为了吸引你点开。' },
    ],
    teach: {
      idea: '转发前问三个问题：谁说的？有证据吗？其他可靠的来源怎么说？',
      points: ['标题越夸张，越要小心', '拿不准就不转发', '可以问问老师和家长'],
    },
    practices: [
      {
        type: 'sort',
        id: 'S-decide-3-1',
        prompt: '这些消息，哪些比较可靠，哪些需要小心？',
        buckets: [
          { id: 'reliable', label: '比较可靠' },
          { id: 'careful', label: '需要小心' },
        ],
        items: [
          {
            id: 'i1',
            text: '学校官网发布的放假通知',
            accept: ['reliable'],
            hint: '来自学校的官方渠道，比较可靠。',
          },
          {
            id: 'i2',
            text: '“紧急！转发给十个人，不然会倒霉！”',
            accept: ['careful'],
            hint: '用吓唬让你转发的，多半是谣言。',
          },
          {
            id: 'i3',
            text: '班主任在家长群里发的考试安排',
            accept: ['reliable'],
            hint: '老师直接发布的，比较可靠。',
          },
          {
            id: 'i4',
            text: '“听说下周全市停课”，没有任何来源',
            accept: ['careful'],
            hint: '没有来源的“听说”，要等官方消息。',
          },
          {
            id: 'i5',
            text: '一个视频说喝某种饮料能变聪明',
            accept: ['careful'],
            hint: '夸张的说法要多查证，不要轻信。',
          },
          {
            id: 'i6',
            text: '图书馆公告栏上的开放时间',
            accept: ['reliable'],
            hint: '来自图书馆的正式公告，比较可靠。',
          },
        ],
      },
      {
        type: 'choice',
        id: 'S-decide-3-2',
        prompt: '有同学在群里说“小王偷了班费”，大家都在讨论，可你没看到任何证据。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '不转发，也不跟着评论',
            kind: 'helpful',
            feedback: '没有证据的话不传，就是在保护别人。',
          },
          {
            id: 'b',
            text: '转发给好朋友，问问是真是假',
            kind: 'mixed',
            feedback: '你是想求证，但转发也会让谣言传得更远。',
          },
          {
            id: 'c',
            text: '提醒大家：“没有证据，先别乱说。”',
            kind: 'helpful',
            feedback: '这需要一点勇气，能让大家冷静下来。',
          },
          {
            id: 'd',
            text: '跟着说“我早就觉得他不对劲”',
            kind: 'unhelpful',
            feedback: '这会让谣言更像真的，伤害小王。',
          },
        ],
      },
    ],
    apply: { challenge: '下次想转发一条消息前，先问自己：谁说的？有证据吗？别的来源怎么说？' },
    reward: {
      id: 'card-S-decide-3',
      title: '辨别真假',
      text: '转发前先想三个问题，我不做谣言的传声筒。',
      emoji: '🔎',
      whenToUse: '看到夸张的消息、想转发之前。',
    },
    parentTip: '看到网上的惊人消息时，和孩子一起查查来源，比直接说“别信”更有效。',
  },
  {
    id: 'S-decide-4',
    band: 'senior',
    area: 'decide',
    order: 4,
    title: '好秘密和坏秘密',
    goal: '分清好秘密和坏秘密，知道坏秘密要告诉信任的大人。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '有些秘密让人开心，比如给妈妈准备的生日惊喜。' },
      { speaker: 'guide', text: '有些秘密却让你不安、害怕，这种秘密不应该守着。' },
    ],
    teach: {
      idea: '好秘密会在某个时候揭开，让人开心；坏秘密让你不舒服，还要你一直瞒着大人。',
      points: [
        '让你不安、害怕的秘密，要说出来',
        '被要求“谁都不许告诉”时要特别警惕',
        '说出来不是背叛，是保护自己',
      ],
    },
    practices: [
      {
        type: 'sort',
        id: 'S-decide-4-1',
        prompt: '这些是好秘密，还是要告诉大人的坏秘密？',
        buckets: [
          { id: 'good', label: '好秘密' },
          { id: 'tell', label: '要告诉大人' },
        ],
        items: [
          {
            id: 'i1',
            text: '和爸爸一起给妈妈准备生日惊喜',
            accept: ['good'],
            hint: '这个秘密会在生日那天揭开，让人开心。',
          },
          {
            id: 'i2',
            text: '有人碰了你不舒服的地方，还让你别说',
            accept: ['tell'],
            hint: '这是坏秘密，一定要马上告诉信任的大人。',
          },
          {
            id: 'i3',
            text: '朋友告诉你她喜欢哪个明星',
            accept: ['good'],
            hint: '这是朋友之间的小秘密，可以替她保守。',
          },
          {
            id: 'i4',
            text: '网上有人让你别告诉父母你们在聊天',
            accept: ['tell'],
            hint: '要你瞒着父母，是危险信号。',
          },
          {
            id: 'i5',
            text: '同学说想伤害自己，让你别告诉别人',
            accept: ['tell'],
            hint: '这关系到他的安全，一定要告诉大人，这是在保护他。',
          },
          {
            id: 'i6',
            text: '几个人偷偷排练节目，想给全班一个惊喜',
            accept: ['good'],
            hint: '惊喜会在表演那天揭开，是好秘密。',
          },
        ],
      },
      {
        type: 'choice',
        id: 'S-decide-4-2',
        prompt:
          '一个大人送你礼物，然后说：“这是我们之间的秘密，不许告诉你爸妈。”你心里有点不舒服。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '回家告诉爸爸妈妈',
            kind: 'helpful',
            feedback: '要你瞒着父母的秘密，一定要说出来，这不是背叛。',
          },
          {
            id: 'b',
            text: '收下礼物，替他保密',
            kind: 'unhelpful',
            feedback: '要求孩子对父母保密，是需要警惕的信号。',
          },
          {
            id: 'c',
            text: '告诉老师或其他信任的大人',
            kind: 'helpful',
            feedback: '找任何一个你信任的大人都可以。',
          },
          {
            id: 'd',
            text: '自己把礼物还回去，不告诉别人',
            kind: 'mixed',
            feedback: '你很有主见，但这件事需要让大人知道。',
          },
        ],
      },
    ],
    apply: {
      challenge: '想一想：遇到坏秘密时，你会告诉哪位信任的大人？把他加到求助站里。',
      linkHelp: true,
    },
    reward: {
      id: 'card-S-decide-4',
      title: '坏秘密要说',
      text: '让我不安的秘密，我会告诉信任的大人。',
      emoji: '🔐',
      whenToUse: '有人要你保守一个让你不安或害怕的秘密的时候。',
    },
    parentTip: '告诉孩子：无论秘密是什么，告诉你都不会被责怪，你会和他一起面对。',
  },
];

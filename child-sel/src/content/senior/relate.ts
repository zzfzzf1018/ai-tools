import type { Mission } from '../types';

export const missions: Mission[] = [
  {
    id: 'S-relate-1',
    band: 'senior',
    area: 'relate',
    order: 1,
    title: '友谊修复',
    goal: '被朋友误会后，学会澄清、倾听与和好。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '友谊里出现误会，很正常。' },
      { speaker: 'guide', text: '重要的是，误会出现后你们怎么把话说开。' },
    ],
    teach: {
      idea: '修复友谊的三步：冷静下来、听对方说、说出自己的感受。',
      points: ['先听完，不急着辩解', '用“我”开头说感受', '一起想以后怎么避免'],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-relate-1-1',
        prompt: '你听说好朋友雨桐以为你在背后说她坏话，她今天都没理你。你会先做什么？',
        options: [
          {
            id: 'a',
            text: '找个两个人的时间，问问她听到了什么',
            kind: 'helpful',
            feedback: '先弄清她听到了什么，才知道误会在哪里。',
          },
          {
            id: 'b',
            text: '在群里发消息，说自己没有说过',
            kind: 'mixed',
            feedback: '公开解释可能让更多人知道，私下说更好。',
          },
          {
            id: 'c',
            text: '她不理我，我也不理她',
            kind: 'unhelpful',
            feedback: '僵着不说，误会会越积越深。',
          },
          {
            id: 'd',
            text: '找到传话的人，跟他大吵一架',
            kind: 'unhelpful',
            feedback: '吵架会让事情更复杂，雨桐也更难相信你。',
          },
        ],
      },
      {
        type: 'story',
        id: 'S-relate-1-2',
        title: '和雨桐说开',
        start: 'n1',
        nodes: [
          {
            id: 'n1',
            text: '放学后，你约雨桐在操场边聊聊。她抱着胳膊说：“你还有什么好说的？”',
            choices: [
              {
                id: 'c1',
                text: '先问：“你愿意告诉我你听到了什么吗？”',
                next: 'n2',
                kind: 'helpful',
              },
              { id: 'c2', text: '马上说：“我根本没说过，你别冤枉我！”', next: 'n3', kind: 'mixed' },
            ],
          },
          {
            id: 'n2',
            text: '雨桐说，有人告诉她你笑话她的新发型。你确实说过“她换了发型”，但没有笑话她。',
            choices: [
              {
                id: 'c3',
                text: '“我说过你换了发型，可能被传歪了。我没笑你，让你难过了，对不起。”',
                next: 'e1',
                kind: 'helpful',
              },
              { id: 'c4', text: '“这都是别人乱传的，跟我没关系。”', next: 'e2', kind: 'mixed' },
            ],
          },
          {
            id: 'n3',
            text: '雨桐更生气了：“你看，你都不听我说！”',
            choices: [
              {
                id: 'c5',
                text: '停一停：“对不起，我太急了。你先说吧。”',
                next: 'n2',
                kind: 'helpful',
              },
              { id: 'c6', text: '“随便你信不信。”转身就走', next: 'e3', kind: 'unhelpful' },
            ],
          },
          {
            id: 'e1',
            text: '雨桐松开了胳膊：“原来是这样，我也应该先问问你的。”你们一起去买了奶茶。',
            ending: {
              title: '把话说开',
              reflection: '先听，再说清楚，并承认对方的难过，误会就能慢慢解开。',
              kind: 'helpful',
            },
          },
          {
            id: 'e2',
            text: '雨桐将信将疑，你们虽然说话了，但还是有点别扭。',
            ending: {
              title: '还有点别扭',
              reflection: '只说“跟我没关系”，对方的难过没有被看见。',
              kind: 'mixed',
            },
          },
          {
            id: 'e3',
            text: '你们好几天都没说话，误会还在。',
            ending: {
              title: '误会还在',
              reflection: '急着离开，让和好的机会也溜走了。',
              kind: 'unhelpful',
            },
          },
        ],
      },
    ],
    apply: { challenge: '如果最近和朋友有误会，试着约一个时间，先听对方说。' },
    reward: {
      id: 'card-S-relate-1',
      title: '友谊修复',
      text: '误会来了，我先听，再把话说开。',
      emoji: '🧩',
      whenToUse: '和朋友闹别扭、被误会的时候。',
    },
    parentTip: '孩子和朋友闹矛盾时，先别急着评判，帮他想想“你希望这段友谊变成什么样”。',
  },
  {
    id: 'S-relate-2',
    band: 'senior',
    area: 'relate',
    order: 2,
    title: '同伴压力怎么说“不”',
    goal: '面对同伴压力，用坚定又友好的语气拒绝。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '朋友一起起哄时，说“不”特别难。' },
      { speaker: 'guide', text: '但真正的朋友，会尊重你的选择。' },
    ],
    teach: {
      idea: '坚定友好的拒绝：清楚地说“不”，给一个理由或替代方案，同时保持友好。',
      points: ['声音平稳，看着对方', '不需要长篇大论地解释', '可以提议一起做别的事'],
    },
    practices: [
      {
        type: 'tone',
        id: 'S-relate-2-1',
        scene: '几个同学在群里起哄，让你一起给班上一个同学的照片配搞笑字，再转发出去。',
        lines: [
          { id: 'l1', text: '我不参与这个' },
          { id: 'l2', text: '这样她会难过的，我们聊点别的吧' },
        ],
        tones: ['passive', 'aggressive', 'avoidant', 'assertive'],
        reactions: [
          {
            lineId: 'l1',
            toneId: 'passive',
            reaction: '你的话说得太轻，大家没注意到，有人已经把图转出去了。',
            kind: 'unhelpful',
          },
          {
            lineId: 'l1',
            toneId: 'aggressive',
            reaction: '大家觉得你在训他们，有人说你“装什么好人”。',
            kind: 'mixed',
          },
          {
            lineId: 'l1',
            toneId: 'avoidant',
            reaction: '你一直没回，大家以为你默认了，还特意提醒你看。',
            kind: 'unhelpful',
          },
          {
            lineId: 'l1',
            toneId: 'assertive',
            reaction: '有人回“好吧，不勉强”，起哄的人少了一些。',
            kind: 'helpful',
          },
          {
            lineId: 'l2',
            toneId: 'passive',
            reaction: '你的话被淹没在一堆表情里，没人看到。',
            kind: 'unhelpful',
          },
          {
            lineId: 'l2',
            toneId: 'aggressive',
            reaction: '你的语气太冲，大家觉得没面子，反而更起劲了。',
            kind: 'mixed',
          },
          {
            lineId: 'l2',
            toneId: 'avoidant',
            reaction: '你说完就退出了群聊，大家还在继续。',
            kind: 'mixed',
          },
          {
            lineId: 'l2',
            toneId: 'assertive',
            reaction: '有两个同学跟着说“算了吧”，话题慢慢转开了。',
            kind: 'helpful',
          },
        ],
      },
      {
        type: 'choice',
        id: 'S-relate-2-2',
        prompt: '好朋友说：“我们都要逃掉课外班去商场，就你不去，太不够意思了！”你会怎么回应？',
        options: [
          {
            id: 'a',
            text: '“我不去，被发现了更麻烦。周末我们一起去吧。”',
            kind: 'helpful',
            feedback: '说清不去，还给了替代方案，既坚定又不伤感情。',
          },
          {
            id: 'b',
            text: '“好吧……”然后跟着去了',
            kind: 'unhelpful',
            feedback: '违背自己的想法，事后可能会更后悔。',
          },
          {
            id: 'c',
            text: '“你们这样太幼稚了。”',
            kind: 'mixed',
            feedback: '拒绝的方式太冲，可能会伤到朋友。',
          },
          {
            id: 'd',
            text: '“我不去。真朋友不会因为这个生气的。”',
            kind: 'helpful',
            feedback: '坚持自己，也相信真正的友谊。',
          },
        ],
      },
    ],
    apply: { challenge: '想一个你可能会遇到的同伴压力，提前想好你的坚定友好的回答。' },
    reward: {
      id: 'card-S-relate-2',
      title: '坚定说不',
      text: '面对起哄，我能坚定又友好地说“不”。',
      emoji: '🧱',
      whenToUse: '朋友起哄、劝你做你不想做的事的时候。',
    },
    parentTip: '可以和孩子演练拒绝：大人演起哄的朋友，让孩子练习坚定友好的语气。',
  },
  {
    id: 'S-relate-3',
    band: 'senior',
    area: 'relate',
    order: 3,
    title: '四步沟通',
    goal: '用“观察、感受、需要、请求”四步，把不满说清楚。',
    extension: false,
    intro: [
      { speaker: 'guide', text: '不满憋在心里会越来越大，一说出口又容易变成吵架。' },
      { speaker: 'guide', text: '四步沟通法能帮你把话说得又清楚又不伤人。' },
    ],
    teach: {
      idea: '四步沟通：我看到……我感到……因为我在意……你愿意……吗？',
      points: [
        '观察：只说看到的事实，不加评价',
        '感受和需要：说出情绪和你在意的东西',
        '请求：提一个对方做得到的具体请求',
      ],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-relate-3-1',
        prompt: '哪一句是“观察”，而不是“评价”？',
        options: [
          {
            id: 'a',
            text: '这周你有三次没有按时还我的书。',
            kind: 'helpful',
            feedback: '这是具体的事实，对方很难反驳。',
          },
          {
            id: 'b',
            text: '你这个人总是不守信用。',
            kind: 'unhelpful',
            feedback: '这是评价，对方听了只想辩解。',
          },
          {
            id: 'c',
            text: '你从来不在乎我的东西。',
            kind: 'unhelpful',
            feedback: '“从来”是夸大，也是一种评价。',
          },
        ],
      },
      {
        type: 'builder',
        id: 'S-relate-3-2',
        scene: '同桌经常不打招呼就用你的文具，用完也不放回原处。',
        slots: [
          {
            id: 'observe',
            lead: '我看到',
            chips: ['这周你三次没问我就用了我的尺子', '我的笔用完没有放回笔袋'],
            allowFree: true,
          },
          { id: 'feel', lead: '我感到', chips: ['有点烦躁', '有点着急'], allowFree: true },
          {
            id: 'need',
            lead: '因为我在意',
            chips: ['上课时能马上找到自己的东西', '我的东西被好好对待'],
            allowFree: true,
          },
          {
            id: 'request',
            lead: '你愿意…吗？',
            chips: ['以后用之前先问我一声', '用完放回笔袋里'],
            allowFree: true,
          },
        ],
        example:
          '我看到这周你三次没问我就用了我的尺子，我感到有点烦躁，因为我在意上课时能马上找到自己的东西，你愿意以后用之前先问我一声吗？',
      },
    ],
    apply: { challenge: '这周用四步沟通，说一件让你不满的小事。' },
    reward: {
      id: 'card-S-relate-3',
      title: '四步沟通',
      text: '我能把不满说清楚：观察、感受、需要、请求。',
      emoji: '🗣️',
      whenToUse: '心里有不满、又不想吵架的时候。',
    },
    parentTip: '家长也可以用四步沟通说孩子的问题，比如“我看到……我感到……”。',
  },
  {
    id: 'S-relate-4',
    band: 'senior',
    area: 'relate',
    order: 4,
    title: '为自己说话',
    goal: '在被误会或需要帮助时，向老师和家长说出自己的需要。',
    extension: true,
    intro: [
      { speaker: 'guide', text: '为自己说话不是顶嘴，而是让大人了解你的真实情况。' },
      { speaker: 'guide', text: '说得清楚、有礼貌，大人更愿意听。' },
    ],
    teach: {
      idea: '为自己说话：说事实、说感受、说需要，语气平和。',
      points: ['找一个合适的时间', '先说事实，不急着下结论', '提一个具体的请求'],
    },
    practices: [
      {
        type: 'choice',
        id: 'S-relate-4-1',
        prompt:
          '老师以为你没交作业，在全班面前批评了你。其实你交了，可能被压在别人的本子下面了。你会怎么做？',
        options: [
          {
            id: 'a',
            text: '课后找老师：“老师，我交了，能帮我找找吗？”',
            kind: 'helpful',
            feedback: '课后平静地说明，老师更容易听进去。',
          },
          {
            id: 'b',
            text: '当场大声说：“我交了！你冤枉我！”',
            kind: 'mixed',
            feedback: '你有权利说明，但当众顶撞可能让事情更僵。',
          },
          {
            id: 'c',
            text: '什么也不说，觉得算了',
            kind: 'mixed',
            feedback: '委屈憋着会更难受，你值得被公平对待。',
          },
          {
            id: 'd',
            text: '回家告诉家长，请家长帮忙联系老师',
            kind: 'helpful',
            feedback: '一时说不出口时，请家长帮忙也是好办法。',
          },
        ],
      },
      {
        type: 'builder',
        id: 'S-relate-4-2',
        scene: '最近作业很多，你每天写到很晚，睡眠不够。你想和爸爸妈妈商量一下。',
        slots: [
          {
            id: 'fact',
            lead: '最近',
            chips: ['我每天作业要写到十点多', '我早上起不来，上课犯困'],
            allowFree: true,
          },
          { id: 'feel', lead: '我觉得', chips: ['很累', '有点撑不住了'], allowFree: true },
          {
            id: 'need',
            lead: '我希望',
            chips: ['我们一起想想怎么安排时间', '周末能多睡一会儿'],
            allowFree: true,
          },
        ],
        example: '最近我每天作业要写到十点多，我觉得很累，我希望我们一起想想怎么安排时间。',
      },
    ],
    apply: { challenge: '想一件你一直没说出口的需要，找个合适的时间，平和地告诉一个大人。' },
    reward: {
      id: 'card-S-relate-4',
      title: '为自己说话',
      text: '我能平和、清楚地说出自己的需要。',
      emoji: '📣',
      whenToUse: '被误会、压力太大、需要大人帮忙的时候。',
    },
    parentTip: '孩子来为自己说话时，先谢谢他愿意说，再一起想办法。',
  },
];

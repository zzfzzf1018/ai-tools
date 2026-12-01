import type { FamilyCard } from '../types';

export const SENIOR_FAMILY_CARDS: FamilyCard[] = [
  {
    id: 'fc-senior-self',
    band: 'senior',
    area: 'self',
    practice: '这周每天睡前，用情绪地图给自己的一天定一次位。',
    questions: [
      '今天哪个时刻的情绪最强烈？它在地图的哪个区域？',
      '有没有一个更准确的词，能说出你今天的感受？',
    ],
    parentTip: '先分享你自己的情绪词，孩子会更愿意说。',
  },
  {
    id: 'fc-senior-manage',
    band: 'senior',
    area: 'manage',
    practice: '一起找出一件拖了很久的事，拆成三小步，完成第一步。',
    questions: [
      '最近有没有一个想法让你很难受？它像哪种思维陷阱？',
      '压力大的时候，什么方法对你最管用？',
    ],
    parentTip: '先别急着给建议，听孩子把话说完。',
  },
  {
    id: 'fc-senior-others',
    band: 'senior',
    area: 'others',
    practice: '一起看一段新闻或视频，从三个角度聊聊里面的人。',
    questions: ['里面的人，本意和造成的影响一样吗？', '如果你是被影响的那个人，你会希望怎样？'],
    parentTip: '允许孩子有和你不一样的看法。',
  },
  {
    id: 'fc-senior-relate',
    band: 'senior',
    area: 'relate',
    practice: '用四步沟通说一件家里的小不满，大人和孩子各试一次。',
    questions: ['最近有没有和朋友闹别扭？后来怎么样了？', '你觉得什么时候最难说“不”？'],
    parentTip: '孩子用四步沟通提意见时，先认可他的表达方式。',
  },
  {
    id: 'fc-senior-decide',
    band: 'senior',
    area: 'decide',
    practice: '一起约定：网上遇到让人不舒服的事，第一时间告诉家人。',
    questions: ['你会怎么判断一条消息是真是假？', '如果有人要你保守一个让你不安的秘密，你会找谁？'],
    parentTip: '让孩子知道：说出来不会被没收手机，也不会被批评。',
  },
];

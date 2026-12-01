import type { FamilyCard } from '../types';

export const JUNIOR_FAMILY_CARDS: FamilyCard[] = [
  {
    id: 'fc-junior-self',
    band: 'junior',
    area: 'self',
    practice: '这周每天晚饭时，每人说一种今天的心情。',
    questions: ['今天什么时候你最开心？', '有没有哪个时候，心里有好几种心情？'],
    parentTip: '大人先说自己的心情，孩子更愿意开口。',
  },
  {
    id: 'fc-junior-manage',
    band: 'junior',
    area: 'manage',
    practice: '全家一起做一次五指呼吸，或者一起挤柠檬。',
    questions: ['你心情很大的时候，身体有什么感觉？', '哪个冷静办法最适合你？'],
    parentTip: '在孩子平静时练习，激动时才用得上。',
  },
  {
    id: 'fc-junior-others',
    band: 'junior',
    area: 'others',
    practice: '一起看一集动画，暂停猜一猜角色的心情。',
    questions: ['他为什么会有这种心情？', '如果你是他，希望别人怎么做？'],
    parentTip: '猜得不准没关系，重点是愿意去想别人的感受。',
  },
  {
    id: 'fc-junior-relate',
    band: 'junior',
    area: 'relate',
    practice: '用“我觉得、因为、我希望”说一件家里的小事。',
    questions: ['最近有没有想说却没说出口的话？', '你希望家人怎么听你说话？'],
    parentTip: '孩子说出来时，先认真听完，再回应。',
  },
  {
    id: 'fc-junior-decide',
    band: 'junior',
    area: 'decide',
    practice: '一起列出遇到危险时，可以找的大人。',
    questions: ['什么事一定要马上告诉大人？', '遇到小麻烦，你会先想几个办法？'],
    parentTip: '让孩子知道：说出危险，大人一定会帮忙，不会怪他。',
  },
];

import type { HelpContent } from './types';

export const HELP: HelpContent = {
  roles: ['爸爸', '妈妈', '爷爷奶奶', '外公外婆', '老师', '班主任', '心理老师', '其他'],
  openers: [
    { situation: '想找人聊聊', text: '我有件事想跟你说，你现在有空吗？' },
    { situation: '心里很难受', text: '我最近心里有点难受，想请你听我说说。' },
    { situation: '被人欺负了', text: '有人一直欺负我，我需要你帮帮我。' },
    { situation: '网上遇到奇怪的事', text: '网上有人让我做我不想做的事，我有点害怕。' },
    { situation: '不知道怎么开口', text: '我不知道怎么说，你可以先陪我待一会儿吗？' },
  ],
  emergency: [
    { number: '110', label: '报警', note: '有人伤害你，或者你遇到危险的时候' },
    { number: '120', label: '急救', note: '有人受伤、身体突然很不舒服的时候' },
    { number: '12356', label: '全国心理援助热线', note: '心里非常难受、需要有人倾听的时候' },
    { number: '12355', label: '青少年服务台', note: '遇到烦恼、想找人咨询的时候' },
  ],
  verifiedAt: '2026-11-30',
};

export const HOTLINE_NUMBERS: readonly string[] = HELP.emergency.map((entry) => entry.number);

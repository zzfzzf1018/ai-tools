import type { AreaId, Mission } from '../content/types';
import { CONTEXT_LABELS, type Profile } from './schema';
import { topContexts } from './stats';
import { latestCompletionTime } from './time';

const AREA_QUESTIONS: Record<AreaId, string> = {
  self: '最近有什么心情是你以前没发现的？',
  manage: '心情很大的时候，什么能让你舒服一点？',
  others: '如果换成对方，你想听别人怎么说？',
  relate: '最近和朋友相处时，哪一刻你想再聊聊？',
  decide: '有一件你想慢慢想清楚的事吗？',
};

export function conversationStarters(
  profile: Profile,
  missions: Mission[],
  now: Date,
): [string, string, string] {
  const latest = missions
    .map((mission) => ({
      mission,
      at: latestCompletionTime(profile.progress[mission.id], now.getTime()) ?? NaN,
    }))
    .filter(({ at }) => at <= now.getTime())
    .sort((a, b) => b.at - a.at)[0];
  const context = topContexts(profile.checkins, 14, now)[0];
  return [
    latest ? AREA_QUESTIONS[latest.mission.area] : '你想从小镇里的哪一件事说起？',
    context
      ? `最近提到「${CONTEXT_LABELS[context.context]}」，那里有什么想跟我说的？`
      : '这一周哪一件小事让你印象最深？',
    '你希望我怎么陪你聊这件事？',
  ];
}

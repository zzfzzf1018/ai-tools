import { expect, test, type Locator, type Page } from '@playwright/test';
import { getMission } from '../../src/content';
import { QUADRANT_LABELS, emotionById } from '../../src/content/emotions';
import type { Activity, ActivityType, ChoiceActivity } from '../../src/content/types';
import { BODY_PART_LABELS } from '../../src/lib/schema';

const junior = [
  'J-self-1',
  'J-self-2',
  'J-self-3',
  'J-manage-1',
  'J-manage-2',
  'J-manage-3',
  'J-relate-2',
  'J-relate-4',
  'J-decide-4',
];
const senior = ['S-self-1', 'S-self-3', 'S-others-1'];

async function choice(container: Locator, activity: ChoiceActivity) {
  const option = activity.options.find(({ kind }) => kind === 'helpful');
  if (!option) throw new Error(`No helpful option in ${activity.id}`);
  await container.getByRole('button', { name: option.text, exact: true }).click();
  if (activity.multi) await container.getByRole('button', { name: '选好了' }).click();
}

async function playActivity(page: Page, activity: Activity) {
  const host = page.locator('.activity');
  await expect(host).toHaveAttribute('data-activity-type', activity.type);
  switch (activity.type) {
    case 'choice':
      await choice(host, activity);
      break;
    case 'match':
      for (const pair of activity.pairs) {
        await host
          .getByRole('list', { name: '左边' })
          .getByRole('button', { name: pair.left, exact: true })
          .click();
        await host
          .getByRole('list', { name: '右边' })
          .getByRole('button', { name: pair.right, exact: true })
          .click();
      }
      break;
    case 'sort':
      for (const item of activity.items) {
        const bucket = activity.buckets.find(({ id }) => item.accept.includes(id));
        if (!bucket) throw new Error(`No bucket for ${item.id}`);
        await host.getByRole('button', { name: item.text, exact: true }).click();
        await host.getByRole('button', { name: `放进「${bucket.label}」` }).click();
      }
      break;
    case 'order':
      for (const step of activity.steps)
        await host.getByRole('button', { name: step.text, exact: true }).click();
      break;
    case 'scale':
      await host.getByRole('button', { name: '就是这么多' }).click();
      break;
    case 'bodymap':
      for (const part of activity.parts.slice(0, 2)) {
        await host.getByRole('button', { name: BODY_PART_LABELS[part.id], exact: true }).click();
        await host.getByRole('button', { name: part.sensations[0], exact: true }).click();
      }
      await host.locator('.body-panel .chip').first().click();
      break;
    case 'moodmap':
      for (const id of activity.emotionIds) {
        const emotion = emotionById(id);
        if (!emotion) throw new Error(`Unknown emotion ${id}`);
        await host
          .getByRole('list', { name: '待放的词' })
          .getByRole('button', { name: `${emotion.emoji} ${emotion.name}`, exact: true })
          .click();
        await host
          .getByRole('button', { name: QUADRANT_LABELS[emotion.quadrant].label, exact: true })
          .click();
      }
      break;
    case 'thought':
      await host.getByRole('button', { name: '找找思维陷阱' }).click();
      await host.locator('.thought-step .option').first().click();
      await host.getByRole('button', { name: '看看答案' }).click();
      await host.getByRole('button', { name: '换一个想法', exact: true }).click();
      await host.locator('button[data-kind="helpful"]').first().click();
      await host.getByRole('button', { name: '对比一下' }).click();
      break;
    case 'perspective':
      for (const view of activity.views) {
        await host.getByRole('tab', { name: view.who }).click();
        await host.getByRole('tabpanel').locator('.chip').first().click();
        await host.getByRole('tabpanel').locator('.option').first().click();
      }
      await choice(host.locator('.perspective-final'), activity.final);
      break;
    case 'tone':
      await host.getByRole('button', { name: activity.lines[0].text, exact: true }).click();
      await host.getByRole('button', { name: '清楚又友好', exact: true }).click();
      break;
    case 'builder':
      for (const slot of activity.slots) {
        await host
          .locator('fieldset')
          .filter({ has: page.getByText(slot.lead, { exact: true }) })
          .getByRole('button', { name: slot.chips[0], exact: true })
          .click();
      }
      await host.getByRole('button', { name: '我说出来啦' }).click();
      break;
    case 'story': {
      let node = activity.nodes.find(({ id }) => id === activity.start);
      for (let steps = 0; node && !node.ending && steps < activity.nodes.length; steps++) {
        const option = node.choices?.find(({ kind }) => kind === 'helpful') ?? node.choices?.[0];
        if (!option) throw new Error(`No choice at ${node.id}`);
        await host.getByRole('button', { name: option.text, exact: true }).click();
        node = activity.nodes.find(({ id }) => id === option.next);
      }
      if (!node?.ending) throw new Error(`Story ${activity.id} did not reach an ending`);
      break;
    }
    case 'breathe':
      await host.getByRole('button', { name: '开始', exact: true }).click();
      await host.getByRole('button', { name: '结束', exact: true }).click();
      break;
    case 'calmplay':
      await host.getByRole('button', { name: '按住吸气' }).click();
      await expect(host.getByRole('button', { name: '结束' })).toBeVisible({ timeout: 12_000 });
      await host.getByRole('button', { name: '结束' }).click();
      break;
  }
}

async function playMission(page: Page, id: string) {
  const mission = getMission(id);
  if (!mission) throw new Error(`Unknown mission ${id}`);
  await page.evaluate((missionId) => {
    location.hash = `#/mission/${missionId}`;
  }, id);
  await expect(page.getByRole('heading', { name: mission.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: '开始', exact: true }).click();
  await page.getByRole('button', { name: '下一步', exact: true }).click();
  for (const activity of mission.practices) {
    await playActivity(page, activity);
    const next = page.getByRole('button', { name: '下一步', exact: true });
    await expect(next, `${id}: ${activity.type}`).toBeEnabled();
    await next.click();
  }
  await page.getByRole('button', { name: '下一步', exact: true }).click();
  await page.getByRole('button', { name: '完成', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/area/${mission.area}$`));
}

test('real junior missions complete all foundational engines without skipping', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto('/');
  await page.getByLabel('你的名字或昵称').fill('小雨');
  await page.getByRole('button', { name: '8 岁' }).click();
  await page.getByRole('button', { name: '进入小镇' }).click();
  for (const id of junior) await playMission(page, id);
});

test('real senior missions complete mood maps, thought and perspective', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.getByLabel('你的名字或昵称').fill('小林');
  await page.getByRole('button', { name: '11 岁' }).click();
  await page.getByRole('button', { name: '进入小镇' }).click();
  for (const id of senior) await playMission(page, id);
});

test('the chosen missions collectively cover all fourteen activity types', () => {
  const types = new Set<ActivityType>();
  for (const id of [...junior, ...senior]) {
    const mission = getMission(id);
    if (!mission) throw new Error(`Unknown mission ${id}`);
    for (const activity of mission.practices) types.add(activity.type);
  }
  expect(types.size).toBe(14);
});

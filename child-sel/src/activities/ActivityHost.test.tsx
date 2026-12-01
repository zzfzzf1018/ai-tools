import { describe, expect, it } from 'vitest';
import {
  choiceActivity,
  matchActivity,
  orderActivity,
  scaleActivity,
  sortActivity,
} from '../test/fixtures';
import { renderActivity } from '../test/renderActivity';

describe('ActivityHost', () => {
  it('renders the engine for each type with its data attribute', () => {
    for (const activity of [
      choiceActivity('x-1'),
      matchActivity('x-2'),
      sortActivity('x-3'),
      orderActivity('x-4'),
      scaleActivity('x-5'),
    ]) {
      const { container, unmount } = renderActivity(activity);
      expect(container.querySelector(`[data-activity-type="${activity.type}"]`)).not.toBeNull();
      unmount();
    }
  });
});

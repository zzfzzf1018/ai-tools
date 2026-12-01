import { expect, it } from 'vitest';
import { shouldRegisterServiceWorker } from './sw';

it.each([
  ['http:', true],
  ['https:', true],
  ['file:', false],
  ['app:', false],
] as const)('registers on %s only in a PWA build', (protocol, canRegister) => {
  expect(shouldRegisterServiceWorker(protocol, true)).toBe(canRegister);
  expect(shouldRegisterServiceWorker(protocol, false)).toBe(false);
});

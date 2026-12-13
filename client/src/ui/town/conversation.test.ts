import { expect, it, vi } from 'vitest';
import { speaker, conversations } from './conversation';

it('lets the first speaker finish before the reply and stops at departure', () => {
  expect([-1, 0, 1, 1.36, 1.4, 2.6, 2.8].map((t) => speaker(t, 1.4))).toEqual([0, -1, -1, 0, 1, 1, 0]);
});

it('limits dialogue to visible pairs and keeps nearby speech boxes apart', () => {
  const fillText = vi.fn();
  const c = new Proxy(
    { fillText, measureText: () => ({ width: 90 }) },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  for (const enabled of [false, true]) {
    const chat = conversations(c, 1, 0, 0, 300, 240, enabled);
    chat.say('court', 0, 30, 80);
    chat.say('park', 1, 360, 80);
    chat.say('garden', -1, 70, 80);
    chat.say('football', 1, 75, 90);
    chat.say('bench', 1, 120, 190);
    chat.paint();
    expect(fillText).toHaveBeenCalledTimes(enabled ? 2 : 0);
  }
  expect(fillText.mock.calls[0][0]).not.toBe(fillText.mock.calls[1][0]);
});

import { it, expect } from 'vitest';
import * as fx from '../../vendor/portal';
const clips = [
  'snow',
  'rain',
  'leaves',
  'fireflies',
  'butterfly',
  'bat',
  'slime',
  'fish',
  'strike',
  'guard',
  'potion',
] as const;
it.each(clips)('renders visible PixelFX pixels for %s', (name) => {
  const mod = fx[name];
  const {
    size: [w, h],
    origin: [x, y],
  } = mod.meta;
  const frame = fx.createFrame(w, h, -x, -y);
  const effect = fx.createFx(mod);
  effect.update(mod.meta.duration * 0.24);
  effect.draw(frame);
  const data = new Uint8ClampedArray(w * h * 4);
  fx.composite(frame, data);
  expect(data.some((v, i) => i % 4 === 3 && v > 0)).toBe(true);
});

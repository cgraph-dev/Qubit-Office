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

import { validSheet, manifest, describeClip } from '../../art/town/fxManifest';
it('rejects invalid sheets and unknown clips before allocating a texture', () => {
  expect(manifest.size).toBe(12);
  for (const clip of manifest.values()) expect(clip?.trigger).toBeTruthy();
  expect(describeClip('__proto__' as never)).toBeUndefined();
  expect(validSheet([64,64],[12,1],12,24,[32,32])).toBe(true);
  for (const n of [0,-1,NaN,Infinity,1.3,4097]) expect(validSheet([n,64],[1,1],1,24,[0,0])).toBe(false);
  expect(validSheet([4096,4096],[1,1],1,24,[0,0])).toBe(false);
  expect(validSheet([64,64],[1,1],2,24,[0,0])).toBe(false);
  expect(validSheet([64,64],[1,1],1,24,[65,0])).toBe(false);
});

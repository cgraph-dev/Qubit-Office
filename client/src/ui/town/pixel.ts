import * as fx from '../../vendor/portal';

import { manifest, type Clip } from './fxManifest';

// Reuse a single pair of buffers per species, independent of screen size and uptime.
function surface(mod: typeof fx.portal) {
  const {
    size: [w, h],
    origin: [x, y],
  } = mod.meta;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return {
    canvas,
    ctx,
    frame: fx.createFrame(w, h, -x, -y),
    pixels: ctx.createImageData(w, h),
    index: -1,
    effect: fx.createFx(mod),
  };
}
const cache = new Map<Clip, ReturnType<typeof surface>>();
export function pixelClip(
  ctx: CanvasRenderingContext2D,
  name: Clip,
  x: number,
  y: number,
  time: number,
  sx = 1,
  sy = sx,
) {
  const clip = manifest.get(name);
  if (!clip) return;
  const mod = fx[name];
  const {
    duration,
    loop,
    size: [w, h],
    origin: [ox, oy],
  } = mod.meta;
  if (!Number.isFinite(time) || time < 0 || (!loop && time >= duration)) return;
  const fps = clip.fps;
  const index = Math.floor((time % duration) * fps);
  let tile = cache.get(name);
  if (!tile) {
    tile = surface(mod);
    cache.set(name, tile);
  }
  if (tile.index !== index) {
    if (index < tile.index) {
      tile.effect = fx.createFx(mod);
      tile.index = -1;
    }
    tile.effect.update((index - Math.max(0, tile.index)) / fps);
    tile.frame.color.fill(0);
    tile.frame.light.fill(0);
    tile.effect.draw(tile.frame);
    fx.composite(tile.frame, tile.pixels.data);
    tile.ctx.putImageData(tile.pixels, 0, 0);
    tile.index = index;
  }
  ctx.drawImage(tile.canvas, x - ox * sx, y - oy * sy, w * sx, h * sy);
}

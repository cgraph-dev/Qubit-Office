import { validSheet, manifest } from "./fxManifest";
// MIT engines and pinned sources listed in public/assets/city-notices.txt.
import { Flipbook, frameAt } from '../../vendor/sakuga-player';
import { createFrame, createFx, composite, portal } from '../../vendor/portal';

// Draw each phase once, shared between both entrances and all zoom levels.
const phases = new Map<number, HTMLCanvasElement>();
export function gateway(c: CanvasRenderingContext2D, time: number, height: number) {
  const {
    size: [w, h],
    origin: [x, y],
    duration,
  } = portal.meta;
  if (!manifest.get("portal") || !Number.isFinite(time) || time < 0) return;
  const phase = frameAt(time, 15, Math.round(duration * 15), true);
  let tile = phases.get(phase);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    const g = tile.getContext('2d')!;
    const pixels = g.createImageData(w, h);
    const frame = createFrame(w, h, -x, -y);
    const effect = createFx(portal);
    effect.update(phase / 15);
    effect.draw(frame);
    composite(frame, pixels.data);
    g.putImageData(pixels, 0, 0);
    phases.set(phase, tile);
  }
  const scale = Math.min(2.2, height / 74);
  c.drawImage(tile, -x * scale, -y * scale, w * scale, h * scale);
}

function paintImpact() {
  if (!validSheet([64,64], [12,1], 12, 24, [32,32])) return;
  const image = document.createElement('canvas');
  image.width = 64 * 12;
  image.height = 64;
  const g = image.getContext('2d')!;
  for (let i = 0; i < 12; i++) {
    const u = i / 12;
    g.save();
    g.translate(i * 64 + 32, 32);
    g.globalAlpha = 1 - u * u;
    g.strokeStyle = i < 3 ? '#fffad1' : '#69efff';
    g.lineWidth = 3 * (1 - u);
    g.beginPath();
    g.ellipse(0, 0, 7 + 21 * u, 4 + 12 * u, -0.24, 0, Math.PI * 2);
    g.stroke();
    for (let n = 0; n < 10; n++) {
      g.rotate(Math.PI / 5);
      g.fillStyle = n % 2 ? '#ffba47' : '#fffbe6';
      g.beginPath();
      g.moveTo(5 + 21 * u, 0);
      g.lineTo(13 + 14 * u, 2 * (1 - u));
      g.lineTo(22 + 8 * u - (n % 3) * 3, 0);
      g.lineTo(13 + 14 * u, -2 * (1 - u));
      g.fill();
    }
    g.restore();
  }
  return new Flipbook({
    image,
    meta: { frames: 12, fps: 24, grid: [12, 1], cell: [64, 64] },
  });
}
let clip: Flipbook | undefined;
export function impact(c: CanvasRenderingContext2D, x: number, y: number, age: number, scale = 1) {
  if (age < 0 || age >= 0.5) return;
  clip ??= paintImpact();
  if (!clip) return;
  clip.time = age;
  clip.draw(c, x, y, scale);
}

import { entryLight } from './lamplight';
import {
  ambientAt,
  effectiveHour,
  parseHourParam,
  rgbCss,
  type DaylightMode,
} from '../../world/render/daylight';
import { pixelClip } from './pixel';
const override = parseHourParam(typeof location === 'undefined' ? null : location.search);
export function cityAmbient(mode: DaylightMode) {
  return ambientAt(effectiveHour(mode, override, new Date()));
}
export function cityLight(
  c: CanvasRenderingContext2D,
  mode: DaylightMode,
  lots: Record<string, number[]>,
  a = cityAmbient(mode),
) {
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = rgbCss(a.outside);
  c.globalAlpha = 0.37;
  const view = c.getTransform();
  c.fillRect(-view.e / view.a, -view.f / view.d, c.canvas.width / view.a, c.canvas.height / view.d);
  if (a.night > 0.01) {
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.73 * a.night;
    for (const [id, lot] of Object.entries(lots)) {
      if (
        [
          'forest',
          'garden',
          'farm',
          'court',
          'football',
          'park',
          'cave',
          'cemetery',
          'beach',
          'marina',
          'pool',
          'dungeon',
          'trailers',
        ].includes(id)
      )
        continue;
      const { x, y, radius } = entryLight(id, lot);
      if ((x + radius) * view.a + view.e < 0 || (x - radius) * view.a + view.e > c.canvas.width ||
          (y + radius) * view.d + view.f < 0 || (y - radius) * view.d + view.f > c.canvas.height) continue;
      const glow = c.createRadialGradient(x, y, 2, x, y, radius);
      glow.addColorStop(0, ['redstreet', 'cabaret', 'arcade', 'alley'].includes(id) ? '#ff3382' : '#ffa544');
      glow.addColorStop(1, '#ffb45100');
      c.fillStyle = glow;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  c.restore();
}
// PixelFX rain depth layers and snow gusts. Attribution in city-notices.txt.
export function weather(c: CanvasRenderingContext2D, mode: string, clock: number, quiet: boolean) {
  if (mode !== 'rain' && mode !== 'snow' && mode !== 'fireflies' && mode !== 'leaves') return;
  c.save();
  c.resetTransform();
  const { width: w, height: h } = c.canvas;
  if (mode === 'rain' || mode === 'snow') {
    c.fillStyle = mode === 'snow' ? '#bbdcff20' : '#18375a39';
    c.fillRect(0, 0, w, h);
  }
  // Weather lives in screen pixels. Offset each band to avoid vertical columns.
  c.imageSmoothingEnabled = false;
  c.globalAlpha = mode === 'rain' ? 0.62 : 0.8;
  const scale = mode === 'rain' ? 0.75 : 1;
  for (let row = 0; row * 180 * scale < h; row++) {
    const shift = (row * 124) % 320;
    for (let x = -shift; x * scale < w; x += 320) {
      pixelClip(c, mode, (x + 160) * scale, (row * 180 + 170) * scale, quiet ? 0 : clock, scale);
    }
  }
  c.restore();
}

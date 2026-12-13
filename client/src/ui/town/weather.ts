import {
  ambientAt,
  effectiveHour,
  parseHourParam,
  rgbCss,
  type DaylightMode,
} from '../../world/render/daylight';
import { frameAt } from './effects';
const override = parseHourParam(typeof location === 'undefined' ? null : location.search);
export function cityLight(c: CanvasRenderingContext2D, mode: DaylightMode, lots: Record<string, number[]>) {
  const a = ambientAt(effectiveHour(mode, override, new Date()));
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = rgbCss(a.outside);
  c.globalAlpha = 0.37;
  const view = c.getTransform();
  c.fillRect(-view.e / view.a, -view.f / view.d, c.canvas.width / view.a, c.canvas.height / view.d);
  if (a.night > 0.01) {
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.73 * a.night;
    for (const [id, [x, y, w]] of Object.entries(lots)) {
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
        ].includes(id)
      )
        continue;
      const glow = c.createRadialGradient(x, y - 8, 2, x, y - 8, w * 0.29);
      glow.addColorStop(0, ['cabaret', 'arcade', 'alley'].includes(id) ? '#ff3382' : '#ffa544');
      glow.addColorStop(1, '#ffb45100');
      c.fillStyle = glow;
      c.fillRect(x - w * 0.3, y - w * 0.3 - 8, w * 0.6, w * 0.6);
    }
  }
  c.restore();
}
// PixelFX rain depth layers and snow gusts. Attribution in city-notices.txt.
export function weather(c: CanvasRenderingContext2D, mode: string, clock: number, quiet: boolean) {
  if (!mode) return;
  c.save();
  c.resetTransform();
  const { width: w, height: h } = c.canvas;
  const snow = mode === 'snow',
    t = quiet ? 0 : frameAt(clock, 30, 360, true) / 30;
  c.fillStyle = snow ? '#bbdcff20' : '#18375a39';
  c.fillRect(0, 0, w, h);
  const gust = 10 * Math.sin((t * Math.PI) / 6 + 0.6) + 4 * Math.sin((t * Math.PI) / 3 + 2.1);
  const count = Math.min(540, Math.ceil((w * h) / 2100));
  for (let i = 0; i < count; i++) {
    const layer = i % (snow ? 3 : 4),
      fall = (i * 0.618 + (t * (snow ? 1 + layer : 12 + layer * 5)) / 12) % 1;
    const y = Math.floor(fall * h),
      x = Math.floor(
        (i * 137.51 + (snow ? gust * (layer + 1) + 7 * Math.sin((t * Math.PI) / 3 + i) : -0.2 * y) + w * 4) %
          w,
      );
    c.globalAlpha = 0.32 + 0.16 * layer;
    if (snow) {
      c.fillStyle = '#f6ffff';
      c.fillRect(x, y, 1 + layer, 1 + layer);
    } else {
      const len = [2, 4, 7, 13][layer];
      c.fillStyle = '#a5d9ff';
      for (let j = 0; j < len; j += 4) c.fillRect(x + Math.floor(j * 0.2), y - j, 1, 3);
      c.fillStyle = '#e6ffff';
      c.fillRect(x, y, 1, 2);
    }
  }
  c.restore();
}

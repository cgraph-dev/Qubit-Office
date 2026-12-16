import type { Place } from '../layout/grounds';
import type { SeasonalTheme } from '../api';

import { paths } from '../layout/venuePalette';

// Inlaid markings only. Seats, entrance and door clearance stay on the Office grid.
export function paintPromenade(
  c: CanvasRenderingContext2D,
  place: Place,
  w: number,
  h: number,
  theme: SeasonalTheme,
) {
  const [style, base, accent] = paths[place];
  const y = h / 2;
  function line(x: number, j: number, width: number, height: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y + j, width, height);
  }
  function diamond(x: number, j: number, size: number, color: string) {
    for (let d = -size; d <= size; d++) {
      const r = size - Math.abs(d);
      line(x - r, j + d, 2 * r + 1, 1, color);
    }
  }
  const light = '#fff1ce',
    shade = '#17152c66';
  line(0, -16, w, 34, shade);
  line(0, -16, w, 32, base);
  for (let x = 0; x < w; x += 32) {
    if (style === 'tile' || style === 'marble') {
      for (const [u, v] of [
        [0, -16],
        [16, 0],
      ])
        line(x + u, v, 16, 16, style === 'tile' ? accent : '#ffffff16');
      line(x, -16, 1, 32, shade);
      line(x, 0, 32, 1, shade);
      if (style === 'marble') {
        diamond(x + 16, 0, 7, accent);
        diamond(x + 16, 0, 4, base);
      }
    } else if (style === 'stripe' || style === 'track') {
      for (const s of [-1, 1]) {
        for (let d = 0; d < 6; d++) line(x + 10 - d, s * d, 4, 1, accent);
        if (style === 'stripe') for (let d = 0; d < 5; d++) line(x + d, s * (10 + d), 14, 1, accent);
        else line(x + 17, s * 4, 11, 1, light);
      }
    } else if (style === 'boardwalk' || style === 'leaf') {
      for (let j = -15; j < 15; j += 8) {
        line(x, j, 32, 1, shade);
        line(x, j + 1, 32, 1, '#ffffff3d');
        line(x + ((j + 15) % 16), j, 1, 8, shade);
      }
      if (style === 'leaf') {
        for (let i = 0; i < 5; i++) {
          line(x + 9 + i, -6 + i, i + 2, 2, accent);
          line(x + 16 - i, 6 - i, i + 2, 2, accent);
        }
      } else for (const i of [-11, 11]) line(x + 4, i, 2, 2, shade);
    } else if (style === 'circuit') {
      const j = x % 64 ? 5 : -5;
      line(x, j, 32, 2, accent);
      line(x, -5, 2, 12, accent);
      line(x + 12, j - 3, 8, 8, accent);
      line(x + 14, j - 1, 4, 4, base);
    } else if (style === 'cross') {
      line(x + 13, -8, 6, 16, accent);
      line(x + 8, -3, 16, 6, accent);
    } else if (style === 'sport') {
      line(x, -1, 18, 2, accent);
      if (x % 128 === 64) {
        c.strokeStyle = accent;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x + 9, y, 9, 0, Math.PI * 2);
        c.stroke();
      }
    } else {
      diamond(x + 16, 0, 8, accent);
      if (style === 'star') {
        line(x + 5, -1, 23, 3, accent);
        line(x + 15, -11, 3, 23, accent);
        diamond(x + 16, 0, 3, light);
      } else {
        diamond(x + 16, 0, 5, base);
        diamond(x + 16, 0, 2, light);
      }
      if (style === 'crystal') diamond(x, 0, 3, accent);
    }
  }
  for (const s of [-1, 1]) {
    line(0, s * 15, w, 1, accent);
    line(0, s * 13, w, 1, '#ffffff62');
    if (theme !== 'none')
      for (let x = 16; x < w; x += 32) {
        const holiday = theme === 'christmas';
        diamond(x, s * 15, 4, holiday ? '#225143' : '#54305c');
        diamond(x, s * 15, 2, holiday ? (x % 64 === 16 ? '#ff6469' : '#ffeeb1') : '#ffa039');
      }
  }
}

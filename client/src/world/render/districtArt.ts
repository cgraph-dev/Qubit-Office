import { TILE, type WallStyle } from '../../art/api';
import type { AreaLayout } from '../layout/types';
import { districtStyle, finishes, roomStyle, type Finish } from '../layout/roomStyle';
import { venueDye } from './venueCrests';

// The district supplies the architecture. A clinic in a theatre keeps the
// theatre's masonry while using the clinic's fabric, glass and task lights.
export const houses = {
  coast: { base: '#8dc5cb', pattern: 'tiles', motif: [0, 8, 20, 34, 73, 20, 34], beam: 23 },
  grove: { base: '#9cad85', pattern: 'wood_panel', motif: [3, 15, 29, 59, 54, 24, 32], beam: 38 },
  theatre: { base: '#945073', pattern: 'stripes', motif: [65, 99, 119, 127, 62, 28, 8], beam: -28 },
  studio: { base: '#7896bf', pattern: 'tiles', motif: [8, 28, 42, 73, 42, 28, 8], beam: 0 },
  crystal: { base: '#9782bf', pattern: 'marble', motif: [62, 85, 127, 42, 42, 20, 8], beam: -41 },
  transit: { base: '#778b9c', pattern: 'brick', motif: [68, 34, 17, 8, 17, 34, 68], beam: 12 },
  civic: { base: '#b5b1a3', pattern: 'marble', motif: [8, 28, 62, 127, 42, 42, 127], beam: 29 },
  hearth: { base: '#d59778', pattern: 'wood_panel', motif: [8, 12, 22, 55, 107, 93, 62], beam: -15 },
} as const satisfies Record<
  Finish,
  { base: string; pattern: WallStyle['pattern']; motif: readonly number[]; beam: number }
>;

export function houseStyle(a: AreaLayout, place?: string): Finish {
  return place ? districtStyle(place) : roomStyle(a);
}

export function panel(style: WallStyle, house: Finish): WallStyle {
  if (style.pattern === 'glass') return style;
  const { base, pattern } = houses[house];
  return { ...style, base, pattern, trim: finishes[house][0] };
}

type C = CanvasRenderingContext2D;
export function motif(c: C, house: Finish, x: number, y: number, color: string) {
  c.fillStyle = color;
  const rows = houses[house].motif;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (rows[i] & (64 >> j)) c.fillRect(x + j, y + i, 1, 1);
}

// Draw only into the floor cache, before carpets, walls and furniture.
// Outdoor ground and scenic stages have their own painted surfaces.
export function mosaic(c: C, a: AreaLayout, house: Finish, place?: string) {
  if (a.feature || a.id.endsWith('/scene')) return;
  const [ink, mid, gold] = finishes[house];
  const dye = venueDye(place);
  const silk = dye ? '#' + dye.slice(0, 6) : mid;
  const { x, y, w, h } = a.rect;
  const width = w * TILE,
    height = h * TILE;
  c.save();
  c.translate(x * TILE, y * TILE);
  if (a.ground && a.kind !== 'corridor') {
    // Keep terrain readable. Set small enamel markers into the two side rails.
    for (const u of [9, width - 18]) {
      for (const v of [40, height - 38]) {
        c.fillStyle = ink;
        c.fillRect(u, v, 9, 9);
        motif(c, house, u + 1, v + 1, gold);
      }
    }
  } else if (a.kind === 'corridor') {
    for (const v of [10, height - 20]) {
      c.fillStyle = ink;
      c.fillRect(0, v, width, 10);
      c.fillStyle = silk;
      c.fillRect(0, v + 2, width, 6);
      c.fillStyle = gold;
      c.fillRect(0, v + 1, width, 1);
      for (let u = 12; u < width - 7; u += 32) motif(c, house, u, v + 2, gold);
    }
  } else if (width >= 96 && height >= 112) {
    // Lacquered corner pieces leave the central approach and door mat free.
    const top = 36,
      bottom = height - 22;
    c.fillStyle = silk + '23';
    c.fillRect(10, top, width - 20, bottom - top);
    for (const v of [top, bottom - 12]) {
      for (const u of [11, width - 24]) {
        c.fillStyle = ink;
        c.fillRect(u, v, 13, 13);
        c.fillStyle = gold;
        c.fillRect(u + 1, v + 1, 11, 11);
        c.fillStyle = silk;
        c.fillRect(u + 2, v + 2, 9, 9);
        motif(c, house, u + 3, v + 3, '#fff5cf');
        const left = u === 11;
        for (let i = 0; i < 3; i++) {
          const length = 23 - 6 * i;
          c.fillStyle = i === 1 ? gold : ink;
          c.fillRect(left ? u + 13 : u - length, v + (v === top ? 1 + i : 11 - i), length, 1);
        }
      }
    }
    c.globalAlpha = 0.22;
    for (let v = top + 20; v < bottom - 18; v += 32)
      for (let u = 34 + (v % 64 === 24 ? 16 : 0); u < width - 30; u += 48) motif(c, house, u, v, ink);
  }
  c.restore();
}

// Miniatures for uncommissioned wall frames. Never paint over custom artwork.
export function miniature(c: C, house: Finish, x: number, y: number) {
  const [ink, mid, gold, light] = finishes[house];
  const r = (u: number, v: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x + u, y + v, w, h);
  };
  r(0, 0, 22, 13, ink);
  switch (house) {
    case 'coast':
      r(0, 0, 22, 7, '#ef917c');
      r(15, 2, 4, 4, '#ffe7a4');
      r(0, 7, 22, 6, mid);
      for (let i = 0; i < 5; i++) r(8 - i, 2 + i, 1 + i, 1, '#fff6d0');
      r(4, 8, 7, 1, ink);
      r(5, 9, 5, 1, ink);
      for (let i = 0; i < 3; i++) r(14 + i, 7 + i * 2, 6 - i * 2, 1, gold);
      break;
    case 'grove':
      r(0, 0, 22, 10, light);
      for (const u of [0, 6, 14]) {
        r(u + 3, 4, 2, 8, ink);
        r(u, 3, 7, 4, mid);
        r(u + 1, 1, 5, 4, '#f693b1');
        r(u + 2, 1, 2, 1, '#fff4d7');
      }
      r(7, 11, 6, 1, gold);
      break;
    case 'theatre':
      for (let i = 0; i < 6; i++) for (const u of [i, 21 - i]) r(u, 0, 1, 12 - i * 2, i % 2 ? mid : '#ac2c5b');
      r(0, 11, 22, 2, gold);
      motif(c, house, x + 8, y + 2, light);
      break;
    case 'transit':
      r(0, 8, 22, 1, gold);
      r(1, 3, 17, 5, '#fff5ce');
      r(18, 5, 2, 3, '#fff5ce');
      for (let i = 0; i < 4; i++) r(2 + i * 4, 4, 3, 2, mid);
      r(2, 10, 10, 1, light);
      r(14, 10, 6, 1, light);
      break;
    case 'hearth':
      r(3, 3, 16, 9, mid);
      r(5, 5, 12, 7, ink);
      for (let i = 0; i < 5; i++) r(6 + i * 2, 9 - (i % 3), 2, 3 + (i % 3), i % 2 ? gold : light);
      r(2, 2, 18, 1, gold);
      break;
    case 'studio':
      for (let i = 0; i < 7; i++) {
        const h = 3 + ((7 * i) % 9);
        r(i * 3, 13 - h, 2, h, mid);
        r(i * 3, 13 - h, 2, 1, light);
      }
      r(15, 1, 3, 3, gold);
      break;
    case 'crystal':
      for (const u of [0, 7, 14]) motif(c, house, x + u, y + (u === 7 ? 1 : 5), u === 7 ? gold : light);
      break;
    case 'civic':
      r(2, 11, 18, 1, gold);
      r(3, 5, 16, 1, light);
      for (let i = 0; i < 4; i++) r(4 + i * 4, 6, 2, 5, mid);
      for (let i = 0; i < 4; i++) r(10 - 2 * i, 1 + i, 2 + i * 4, 1, gold);
  }
}

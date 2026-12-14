import type { Cue } from './repertoire';

// Props live only for this visit. A council plan uses its own table route.
export const transfers = {
  'hotel/key': 'key',
  'hotel/carry': 'case',
  'airport/meet': 'case',
  'airport/ticket': 'boarding',
  'station/ticket': 'pass',
  'alley/return': 'wallet',
  'police/return': 'bag',
  'police/report': 'form',
  'hospital/check': 'chart',
  'prison/lend': 'book',
  'school/quiz': 'quiz',
  'hall/honor': 'medal',
  'tech/debug': 'tablet',
  'exchange/pitch': 'plot',
  'brokerage/chart': 'plot',
  'base/read': 'list',
  'market/sell': 'apple',
  'farm/pack': 'basket',
  'restaurant/serve': 'ramen',
  'homes/cook': 'cookies',
  'park/picnic': 'sandwich',
  'port/stamp': 'manifest',
  'port/load': 'crate',
  'beach/shell': 'shell',
  'cinema/pop': 'popcorn',
  'cafe/brew': 'cup',
} as const;
type Item = (typeof transfers)[keyof typeof transfers];
export function transferFor(cue: Cue): Item | undefined {
  const key = cue[0] + '/' + cue[4];
  return transfers[key as keyof typeof transfers];
}
const ease = (n: number) => {
  const x = Math.min(1, Math.max(0, n));
  return x * x * (3 - 2 * x);
};
export function exchangeAt(p: number) {
  // At contact the agents stand 24px apart. The object stays attached
  // to the giver's near hand until the receiver reaches the same pixel.
  const approach = ease((p - 0.12) / 0.28);
  const retreat = ease((p - 0.56) / 0.29);
  const reach = approach - retreat;
  const left = 168 + 12 * reach;
  const right = 384 - left;
  const passed = p >= 0.48;
  return {
    left,
    right,
    passed,
    walking: reach > 0 && reach < 1,
    x: passed ? right - 12 : left + 12,
    y: 140 - reach,
    lift: ease(p / 0.12) - ease((p - 0.88) / 0.12),
  };
}
export function drawTransfer(c: CanvasRenderingContext2D, item: Item, p: number) {
  const { x, y, lift, passed } = exchangeAt(p);
  const ink = '#241936',
    paper = '#fff4d8',
    gold = '#ffc548',
    jade = '#63e4ca',
    red = '#e84556';
  function r(u: number, v: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(Math.round(u), Math.round(v), w, h);
  }
  function box(u: number, v: number, w: number, h: number, col: string) {
    r(u, v, w, h, ink);
    r(u + 1, v + 1, w - 2, h - 2, col);
  }
  c.save();
  c.translate(Math.round(x), Math.round(y + 4 * (1 - lift)));
  c.globalAlpha *= lift;
  switch (item) {
    case 'key':
      box(-6, -3, 6, 6, gold);
      r(-4, -1, 2, 2, ink);
      r(-1, -1, 8, 2, gold);
      r(5, 1, 2, 2, gold);
      r(2, 1, 1, 2, gold);
      break;
    case 'case':
    case 'bag':
    case 'wallet': {
      const small = item === 'wallet';
      if (!small) box(-3, -8, 6, 5, paper);
      box(-7, -4, 14, small ? 8 : 11, item === 'case' ? '#598ccd' : '#ac5636');
      r(-6, -3, 12, 2, '#ffecaf88');
      r(2, -1, 4, 3, gold);
      if (item === 'case')
        for (const u of [-5, 4]) {
          r(u, 7, 2, 2, ink);
          r(u, -3, 1, 9, jade);
        }
      break;
    }
    case 'pass':
    case 'boarding':
      box(-7, -4, 15, 9, paper);
      r(-6, -3, 9, 2, item === 'pass' ? jade : red);
      for (const u of [3, 5, 6]) r(u, -3, 1, 7, ink);
      r(-5, 1, 5, 1, ink);
      if (passed) r(-3, -2, 3, 4, '#359376');
      break;
    case 'book':
    case 'tablet':
    case 'plot':
    case 'quiz':
    case 'manifest':
    case 'form':
    case 'list':
    case 'chart':
      box(-7, -6, 14, 13, item === 'tablet' ? ink : paper);
      if (item === 'book') {
        r(-1, -5, 2, 11, '#b86f57');
        r(3, -5, 2, 5, red);
      } else if (item === 'plot')
        for (let j = 0; j < 4; j++) r(j * 3 - 5, 3 - j * 2, 2, 3 + j * 2, j === 1 ? red : '#25927c');
      else {
        r(-5, -4, 10, 2, item === 'chart' ? red : '#528bc0');
        for (let j = 0; j < 3; j++) r(-5, -1 + 2 * j, 8 - j, 1, item === 'tablet' ? jade : ink);
        if (item === 'quiz') {
          r(2, 0, 3, 4, gold);
          r(3, 5, 1, 1, ink);
        }
        if (item === 'list' || item === 'form') r(-2, -7, 5, 3, gold);
        if (passed) r(2, 1, 4, 4, item === 'manifest' ? red : '#23a487');
      }
      break;
    case 'medal':
      for (let j = 0; j < 7; j++) for (const d of [-1, 1]) r(d * (5 - j * 0.7) - 1, j - 7, 3, 2, red);
      box(-4, -1, 9, 8, gold);
      r(-1, 0, 2, 5, paper);
      break;
    case 'crate':
    case 'basket':
    case 'apple':
      if (item !== 'apple') {
        box(-8, -4, 16, 11, '#a76439');
        for (let j = 0; j < 3; j++) r(-7, -3 + 3 * j, 14, 1, '#ffcf85');
      }
      if (item === 'crate') {
        for (let j = 0; j < 12; j++) r(j - 6, j * 0.65 - 3, 2, 2, paper);
      } else
        for (const u of item === 'apple' ? [0] : [-5, 0, 5]) {
          const v = item === 'apple' ? 0 : -5;
          box(u - 3, v - 2, 7, 7, u === 0 ? red : gold);
          r(u, v - 4, 4, 2, '#72bf45');
          r(u - 1, v, 1, 1, paper);
        }
      break;
    case 'shell':
      for (let j = -3; j <= 3; j++)
        r(j * 2, -5 + Math.abs(j), 2, 11 - 2 * Math.abs(j), j % 2 ? paper : '#ff9c8b');
      r(-3, 4, 7, 2, '#ec8268');
      break;
    case 'cup':
    case 'ramen':
      if (item === 'cup') box(3, -2, 5, 6, paper);
      box(-6, -3, 12, 8, paper);
      r(-5, -2, 10, 2, item === 'cup' ? '#753b34' : '#e79128');
      if (item === 'ramen') {
        r(-5, 1, 10, 2, red);
        r(-3, -3, 3, 2, jade);
        r(2, -4, 3, 3, gold);
      }
      for (let j = 0; j < 2; j++)
        r(-3 + 5 * j + Math.sin(17 * p + j), -6 - ((p * 9 + j * 2) % 4), 2, 3, '#fff9ecbd');
      break;
    case 'cookies':
      box(-8, 0, 16, 4, paper);
      for (const u of [-6, -1, 4]) {
        r(u, -4, 4, 5, gold);
        r(u + 1, -3, 1, 2, ink);
      }
      break;
    case 'sandwich':
      box(-7, -4, 14, 9, gold);
      r(-7, -1, 14, 2, '#5baf39');
      r(-6, 1, 12, 1, red);
      break;
    case 'popcorn':
      box(-5, -4, 11, 11, red);
      for (const u of [-3, 0, 3]) {
        r(u, -3, 1, 9, paper);
        r(u - 1, -6, 4, 4, gold);
        r(u, -7, 2, 3, paper);
      }
      break;
  }
  if (p > 0.45 && p < 0.55) {
    r(7, -10, 1, 5, paper);
    r(5, -8, 5, 1, paper);
  }
  c.restore();
}

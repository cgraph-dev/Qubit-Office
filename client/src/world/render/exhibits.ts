import type { FurnitureSprites } from '../../art/api';
import type { Exhibit } from '../layout/venue';

// Small displays are furniture, so the existing depth sort, shadows, day/night
// lighting and construction animation all follow the room's lifecycle.
export function exhibitSprite(item: Exhibit, compact = false): FurnitureSprites {
  const canvas = document.createElement('canvas');
  canvas.width = 48;
  canvas.height = 44;
  const c = canvas.getContext('2d')!;
  const ink = '#30273b',
    wood = '#91533e',
    light = '#efb874',
    gold = '#ffd069',
    white = '#fff0ce',
    green = '#5ba368',
    blue = '#467591',
    cyan = '#70e2dc',
    red = '#d55758',
    plum = '#75466f';
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 1, y + 1, w - 2, 1, '#ffffff60');
    r(x + 1, y + h - 3, w - 2, 2, '#24133342');
  }
  function dot(x: number, y: number, color: string) {
    r(x - 1, y - 2, 3, 5, color);
    r(x - 2, y - 1, 5, 3, color);
    r(x - 1, y - 1, 1, 1, white);
  }
  r(1, 38, 46, 6, '#25193555');
  box(3, 17, 42, 25, wood);
  for (const x of [5, 18, 31]) {
    box(x, 32, 12, 8, '#784439');
    r(x + 4, 34, 4, 1, gold);
  }
  box(1, 10, 46, 22, light);
  for (let y = 14; y < 30; y += 5) r(2, y, 44, 1, '#653a3138');
  switch (item) {
    case 'boats':
    case 'fish':
    case 'lanes':
    case 'surf':
      box(2, 7, 44, 24, blue);
      for (let j = 0; j < 13; j++) r(5 + ((j * 13) % 34), 11 + ((j * 7) % 17), 4, 1, cyan);
      if (item === 'boats') {
        box(10, 21, 28, 5, red);
        r(22, 3, 1, 18, ink);
        for (let i = 0; i < 14; i++) r(24, 5 + i, 1 + i, 1, white);
      } else if (item === 'fish') {
        for (const x of [6, 17, 32]) {
          const y = 14 + (x % 9);
          r(x, y, 3, 4, red);
          r(x + 3, y - 1, 7, 6, gold);
          r(x + 8, y, 1, 1, ink);
          r(x + 3, y - 5, 1, 2, white);
        }
      } else
        for (const x of [8, 17, 26, 35]) {
          if (item === 'lanes') for (let j = 0; j < 5; j++) r(x, 10 + j * 4, 2, 3, j % 2 ? white : red);
          else {
            box(x, 3, 6, 24, x % 2 ? gold : red);
            r(x + 2, 5, 2, 17, white);
          }
        }
      break;
    case 'flowers':
    case 'trees':
    case 'beds':
    case 'produce':
      for (const y of [12, 22]) {
        box(3, y, 42, 9, wood);
        for (let x = 8; x < 44; x += 8) {
          const h = item === 'trees' ? 11 : 5;
          r(x, y - h + 3, 2, h, wood);
          dot(x - 2, y - h + 2, green);
          dot(x + 2, y - h, green);
          dot(x, y - h - 2, item === 'flowers' ? (x % 3 ? red : gold) : item === 'produce' ? red : '#9cc759');
        }
      }
      break;
    case 'camp':
    case 'model':
      box(2, 10, 44, 21, green);
      for (const x of [5, 19, 32]) {
        box(x, 14, 11, 11, item === 'camp' ? gold : white);
        for (let i = 0; i < 7; i++) r(x + 5 - i, 8 + i, 2 * i + 1, 1, x === 19 ? blue : red);
        r(x + 4, 19, 3, 6, ink);
      }
      break;
    case 'books':
    case 'files':
    case 'gold':
    case 'cargo':
    case 'crates':
      box(2, 3, 44, 28, wood);
      for (const y of [6, 18]) {
        r(4, y, 40, 10, ink);
        for (let x = 5; x < 42; x += 5) {
          const color =
            item === 'gold'
              ? gold
              : item === 'crates'
                ? light
                : item === 'cargo'
                  ? blue
                  : [green, red, plum, gold][(x + y) % 4];
          r(x, y + 1, 4, 9, color);
          r(x, y + 3, 4, 1, white);
        }
      }
      break;
    case 'coffee':
    case 'cake':
    case 'drinks':
    case 'candles':
      for (const x of [5, 19, 33]) {
        const y = x === 19 ? 10 : 16;
        if (item === 'coffee') {
          box(x + 6, y + 2, 6, 6, white);
          box(x, y, 9, 10, white);
          r(x + 1, y + 1, 7, 2, wood);
          r(x + 4, y - 5, 1, 4, white);
        }
        if (item === 'candles') {
          box(x, y, 6, 13, white);
          dot(x + 2, y - 3, gold);
          r(x + 2, y - 6, 1, 4, red);
        }
        if (item === 'cake') {
          box(x, y, 10, 11, red);
          r(x, y, 10, 4, white);
          dot(x + 4, y - 2, red);
        }
        if (item === 'drinks') {
          box(x + 1, y - 6, 5, 8, green);
          box(x, y, 8, 11, green);
          r(x + 1, y + 4, 6, 4, gold);
        }
      }
      break;
    case 'curtain':
    case 'screen':
    case 'film':
    case 'monitor':
    case 'chart':
    case 'mixer':
    case 'games':
      box(2, 1, 44, 24, ink);
      r(5, 4, 38, 17, blue);
      for (let x = 6; x < 42; x += 4) {
        const h = 3 + ((x * 5) % 13);
        r(x, 21 - h, 3, h, item === 'chart' || item === 'monitor' ? (x % 3 ? cyan : red) : '#34435a');
      }
      if (item === 'curtain')
        for (let i = 0; i < 6; i++)
          r(i < 3 ? 4 + i * 4 : 20 + i * 4, 2, 4, 21 - (i % 3) * 3, i % 2 ? red : '#8f3049');
      if (item === 'screen') dot(32, 8, gold);
      if (item === 'film')
        for (const x of [15, 32]) {
          dot(x, 13, white);
          dot(x, 14, ink);
        }
      for (let i = 0; i < 8; i++) r(6 + i * 5, 26, 3, 3, i % 2 ? cyan : plum);
      if (item === 'games')
        for (const x of [10, 33]) {
          r(x, 21, 1, 6, ink);
          dot(x, 20, red);
        }
      if (item === 'mixer') for (let i = 0; i < 7; i++) r(6 + i * 5, 8 + (i % 4) * 3, 4, 3, white);
      break;
    case 'piano':
      box(2, 7, 44, 24, ink);
      for (let x = 4; x < 44; x += 4) {
        r(x, 14, 3, 14, white);
        if (x % 3) r(x + 2, 14, 2, 8, ink);
      }
      break;
    case 'pitch':
    case 'net':
    case 'hoops':
      box(1, 9, 46, 22, item === 'pitch' ? green : item === 'net' ? blue : wood);
      r(23, 10, 1, 19, white);
      r(4, 12, 40, 1, white);
      r(4, 27, 40, 1, white);
      for (const x of [5, 37]) box(x, 15, 6, 10, white);
      if (item === 'net') box(21, 5, 4, 24, cyan);
      dot(29, 17, item === 'hoops' ? red : white);
      break;
    case 'runway':
    case 'train':
    case 'trucks':
      box(1, 10, 46, 21, '#485368');
      for (let x = 4; x < 44; x += 6) r(x, 20, 3, 1, white);
      if (item === 'runway') {
        r(9, 18, 29, 4, white);
        r(20, 9, 5, 20, white);
        r(10, 13, 4, 13, cyan);
      } else
        for (const x of [4, 24]) {
          box(x, 12, 19, 12, item === 'train' ? cyan : red);
          for (let j = 0; j < 3; j++) r(x + 2 + j * 5, 15, 4, 4, ink);
          dot(x + 4, 24, ink);
          dot(x + 14, 24, ink);
        }
      break;
    case 'firstaid':
      box(16, 3, 16, 7, ink);
      box(6, 7, 36, 22, white);
      r(21, 10, 6, 15, red);
      r(16, 15, 16, 5, red);
      break;
    case 'clock':
    case 'globe':
      box(12, 1, 24, 24, ink);
      box(14, 3, 20, 20, item === 'clock' ? white : blue);
      if (item === 'clock') {
        r(23, 6, 2, 8, ink);
        r(23, 13, 6, 2, ink);
      } else {
        dot(20, 9, green);
        dot(22, 13, green);
        dot(28, 16, green);
      }
      break;
    case 'gems':
    case 'tools':
      for (let i = 0; i < 5; i++) {
        const x = 6 + i * 8,
          y = 8 + (i % 3) * 4;
        if (item === 'tools') {
          r(x, y, 2, 14, ink);
          box(x - 3, y, 8, 5, blue);
        } else {
          box(x - 2, y, 6, 10, i % 2 ? cyan : plum);
          r(x, y + 1, 1, 6, white);
        }
      }
      break;
    default: {
      const unsupported: never = item;
      throw new Error(unsupported);
    }
  }
  if (compact) {
    const display = document.createElement('canvas');
    display.width = 32;
    display.height = 24;
    const g = display.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.drawImage(canvas, 0, 0, 48, 34, 0, 0, 32, 24);
    return { base: { canvas: display, ax: 16, ay: 24 } };
  }
  return { base: { canvas, ax: 24, ay: 44 } };
}

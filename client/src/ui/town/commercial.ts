import { crown, ledge } from '../../art/town/roofForms';
import { tools } from '../../world/render/drawingTools';
import { cutPane } from './windows';

type C = CanvasRenderingContext2D;
const ink = '#293149',
  stone = '#e9d8b5',
  brass = '#efb95b',
  copper = '#287678';

// Local elevations share the existing 100-unit facade transform. The ridge
// can use the sprite's upper padding but never projects into the next lot.
export function commercialRoof(c: C, id: string) {
  const { box: r } = tools(c);
  function bay(x: number, y: number, w: number, h: number, warm = false) {
    r(x - 1, y - 1, w + 2, h + 2, ink);
    r(x, y, w, h, warm ? brass : '#8dc9dc');
    cutPane(c, x, y, w, h, warm, true);
    r(x, y, w, 1, '#e1ffff');
    r(x + w / 2 - 0.4, y, 0.8, h, ink);
    r(x, y + h - 1, w, 1, '#29314985');
  }
  function pier(x: number, y: number, h: number, metal: string) {
    r(x, y, 4, h, ink);
    r(x + 0.6, y, 2.6, h, metal);
    r(x + 0.6, y, 0.7, h, stone);
    for (const v of [y + 1, y + h - 3]) r(x - 0.4, v, 4.8, 1, brass);
  }

  if (id === 'exchange') {
    // Double setback trading hall with a recessed clerestory.
    r(4, 10, 92, 12, ink);
    r(5, 11, 90, 10, '#35506a');
    r(22, 0, 56, 15, ink);
    ledge(c, 20, 1, 60, 5, copper, brass);
    for (let i = 0; i < 6; i++) bay(24 + 9 * i, 4, 7, 7, i === 1 || i === 4);
    ledge(c, 18, 14, 64, 2, '#495978', stone);
    for (const x of [6, 81]) {
      r(x, 5, 13, 16, ink);
      r(x + 1, 6, 11, 14, '#49647c');
      for (let j = 0; j < 4; j++) r(x + 2, 9 + j * 2, 9, 1, ink);
      ledge(c, x - 1, 6, 15, 4, '#567b84', brass);
    }
    for (const x of [4, 19, 77, 92]) pier(x, 10, 11, '#aa7241');
    ledge(c, 2, 20, 96, 4, '#306378', stone);
  } else if (id === 'market') {
    // Copper market hall. Leave the two end dormers to neighbourhood().
    r(4, 15, 92, 9, ink);
    for (let j = 0; j < 16; j++) {
      const left = 12 - j * 0.5;
      r(left - 1, 1 + j, 102 - 2 * left, 1.1, ink);
      r(left, 1 + j, 100 - 2 * left, 1.1, j < 5 ? '#5ea094' : copper);
      for (let i = -4; i <= 4; i++) r(50 + i * (9 + j / 8), 1 + j, 0.75, 1.1, '#123b4c');
    }
    r(30, 3, 40, 17, ink);
    for (let i = 0; i < 5; i++) bay(32 + i * 7.5, 6, 6, 11, i % 2 === 0);
    crown(c, 26, -6, 48, 11, '#ae5850', brass);
    ledge(c, 2, 22, 96, 4, '#8a493b', brass);
    for (const x of [4, 92]) pier(x, 24, 36, '#a24d37');
  } else if (id === 'arcade') {
    // Stepped marquee with a pixel invader between the two wire supports.
    r(4, 12, 92, 12, ink);
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 11,
        y = 8 - i * 5;
      r(x, y, 100 - 2 * x, 17, ink);
      r(x + 1, y + 1, 98 - 2 * x, 14, '#55254f');
      r(x + 1, y + 1, 98 - 2 * x, 1.3, i === 1 ? '#5de4dc' : '#ff699f');
    }
    const rows = ['001000100', '000101000', '001111100', '011010110', '111111111', '101000101', '000101000'];
    rows.forEach((row, j) =>
      [...row].forEach((on, i) => {
        if (on === '1') r(41 + i * 2, -0.5 + j * 1.6, 2, 1.6, j < 4 ? stone : '#68eee8');
      }),
    );
    ledge(c, 2, 23, 96, 3, '#762d53', '#fb789c');
  } else if (id === 'tech') {
    r(4, 12, 92, 12, ink);
    for (const x of [6, 78]) {
      r(x, 5, 16, 16, '#375878');
      for (let j = 0; j < 4; j++) r(x + 2, 9 + 2 * j, 12, 1, ink);
      ledge(c, x - 1, 6, 18, 4, '#54889a', stone);
    }
    // Glazed research gallery and central raised ridge.
    r(23, 1, 54, 21, ink);
    for (let i = 0; i < 6; i++) bay(25 + i * 8.5, 4, 7, 12, i === 4);
    // Sawtooth north lights over three laboratory bays.
    for (let i = 0; i < 3; i++) {
      const left = 23 + i * 18;
      for (let j = 0; j < 7; j++) {
        r(left, 2 - j, 18 - j * 2, 1.1, ink);
        r(left + 0.75, 2 - j, 16 - j * 2, 1.1, j === 6 ? stone : '#398c94');
        r(left + 2, 2 - j, 2, 1.1, '#87d8d6');
      }
    }
    for (const x of [21, 75]) pier(x, 2, 18, copper);
    ledge(c, 2, 21, 96, 4, '#35618b', '#94f3ed');
  }
}

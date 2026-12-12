import { tr } from '../../../../shared/i18n';

export const landmarks = () =>
  [
    ['forest', tr('Bosque dos vaga-lumes')],
    ['zoo', tr('Zoológico')],
    ['cave', tr('Caverna de cristal')],
    ['castle', tr('Castelo assombrado')],
    ['cemetery', tr('Cemitério')],
    ['dungeon', tr('Masmorra')],
    ['court', tr('Quadra de basquete')],
    ['school', tr('Escola')],
    ['hall', tr('Prefeitura')],
    ['hospital', tr('Hospital')],
    ['police', tr('Polícia')],
    ['prison', tr('Prisão')],
    ['hotel', tr('Hotel')],
    ['cafe', tr('Café da praça')],
    ['square', tr('Praça central')],
    ['bank', tr('Banco')],
    ['studio', tr('Estúdio')],
    ['tech', tr('Tecnologia')],
    ['fire', tr('Bombeiros')],
    ['depot', tr('Garagem')],
    ['market', tr('Mercado')],
    ['homes', tr('Residências')],
    ['port', tr('Porto')],
    ['beach', tr('Praia')],
  ] as const;

// Street and click geometry use the same grid at both aspect ratios.
const W = 128,
  H = 100;
export function cityMap(parent: HTMLElement, enter: (id: string, name: string) => void) {
  const map = document.createElement('div');
  map.className = 'town-map';
  parent.append(map);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  map.append(canvas);
  const sites = landmarks();
  const buttons = sites.map(([id, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.place = id;
    const label = document.createElement('span');
    label.textContent = name;
    b.append(label);
    b.onclick = () => enter(id, name);
    map.append(b);
    return b;
  });
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  function layout() {
    const cols = portrait.matches ? 4 : 6,
      rows = sites.length / cols;
    canvas.width = W * cols;
    canvas.height = H * rows;
    map.style.setProperty('--ratio', String(canvas.width / canvas.height));
    const c = canvas.getContext('2d')!;
    const ink = '#293347',
      cream = '#ffedbd',
      teal = '#297675',
      sun = '#ffbd57',
      red = '#cb5547';
    function rect(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function box(x: number, y: number, w: number, h: number, color: string) {
      rect(x, y, w, h, ink);
      rect(x + 1, y + 1, w - 2, h - 2, color);
      rect(x + 2, y + 1, w - 4, 1, '#ffffff50');
      rect(x + 1, y + h - 3, w - 2, 2, '#12162e36');
    }
    function tree(x: number, y: number) {
      rect(x - 6, y, 15, 3, '#151c3438');
      box(x - 2, y - 9, 5, 11, '#aa6549');
      for (let j = 0; j < 3; j++) {
        const w = 9 - j * 2;
        rect(x - w, y - 12 - j * 4, w * 2, 10, '#205957');
        rect(x - w + 1, y - 13 - j * 4, w * 2 - 2, 8, ['#33825b', '#53a75c', '#8cc75c'][j]);
        rect(x - w + 3, y - 12 - j * 4, 4, 2, '#acd76a');
      }
    }
    function car(x: number, y: number, color: string) {
      rect(x + 1, y + 2, 23, 10, '#1b2438');
      box(x, y, 23, 10, color);
      box(x + 4, y - 1, 13, 11, '#58879b');
      rect(x + 7, y, 7, 8, color);
      rect(x + 20, y + 2, 2, 2, cream);
      rect(x + 20, y + 6, 2, 2, cream);
    }
    function landmark(id: string, i: number) {
      const wild = i < 6,
        shore = i >= 22,
        green = wild || id === 'court';
      const roof = [teal, '#ac4f4b', '#6275a0', '#376987', '#904f6b'][i % 5];
      rect(0, 0, W, H, '#45495a');
      for (let x = 0; x < W; x += 16) rect(x, 91, 9, 1, '#e1ddc2');
      for (let y = 2; y < 80; y += 13) rect(126, y, 1, 6, '#e1ddc2');
      for (let j = 0; j < 5; j++) rect(104, 83 + 4 * j, 8, 2, '#e6e1d5');
      box(2, 1, 118, 81, green ? '#659851' : shore ? '#e4bc73' : '#d7c8ac');
      if (!green) for (let y = 6; y < 81; y += 9) rect(3, y, 116, 1, '#2d334314');
      if (wild) {
        for (let j = 0; j < 11; j++) tree(9 + j * 10, 21 + (j % 3) * 3);
        rect(53, 38, 16, 43, '#c49b62');
      }
      if (shore) {
        rect(3, 3, 116, 34, '#3b99ad');
        for (let j = 0; j < 28; j++) rect(5 + ((j * 37) % 105), 6 + ((j * 7) % 30), 6, 1, '#83decd');
      }
      if (id === 'forest') {
        for (let j = 0; j < 6; j++) tree(17 + j * 16, 50 + (j % 2) * 9);
        box(39, 29, 44, 26, '#ab6947');
        box(35, 21, 52, 10, '#e18e4a');
        box(55, 39, 12, 16, ink);
        for (let j = 0; j < 4; j++) rect(54, 56 + j * 3, 14, 2, cream);
      } else if (id === 'cave' || id === 'dungeon') {
        for (let j = 0; j < 6; j++)
          box(15 + j * 6, 49 - j * 7, 92 - 12 * j, 14, id === 'cave' ? '#757990' : '#664e73');
        box(46, 33, 30, 30, ink);
        box(51, 26, 20, 13, ink);
        if (id === 'dungeon') {
          for (let x = 49; x < 75; x += 6) rect(x, 32, 2, 29, '#c29b75');
          for (const x of [37, 81]) box(x, 40, 5, 12, sun);
        } else
          for (const x of [23, 32, 74, 83])
            for (let j = 0; j < 16; j++)
              rect(x + Math.floor(j / 4), 61 - j, 8 - Math.floor(j / 2), 1, '#72ebee');
      } else if (id === 'cemetery') {
        for (const x of [22, 38, 79, 95])
          for (const y of [26, 46]) {
            box(x, y, 9, 13, '#abb4bc');
            rect(x + 4, y + 2, 1, 8, ink);
            rect(x + 2, y + 5, 5, 1, ink);
          }
        box(48, 17, 28, 30, '#5e5678');
        box(55, 29, 14, 18, ink);
        for (let j = 0; j < 15; j++) rect(44 + j, 20 - j, 36 - 2 * j, 2, '#393951');
      } else if (id === 'court') {
        box(18, 9, 87, 53, '#bf7057');
        rect(61, 11, 1, 49, cream);
        for (const x of [21, 86]) {
          box(x, 25, 15, 20, cream);
          rect(x + 2, 27, 11, 16, '#bd674d');
        }
        for (let a = 0; a < 64; a++)
          rect(61 + Math.round(9 * Math.cos(a / 10)), 35 + Math.round(9 * Math.sin(a / 10)), 1, 1, cream);
        box(70, 46, 6, 6, sun);
      } else if (id === 'square' || id === 'zoo') {
        box(22, 16, 78, 43, '#948881');
        box(26, 19, 70, 36, '#54b7ce');
        for (let j = 0; j < 12; j++) rect(30 + ((j * 13) % 56), 22 + ((j * 11) % 32), 5, 1, '#9bede0');
        if (id === 'square') {
          box(56, 15, 11, 31, cream);
          box(42, 14, 39, 8, cream);
          box(57, 4, 9, 10, sun);
          for (const x of [12, 103]) box(x, 28, 8, 23, wood);
        } else
          for (const x of [33, 52, 74]) {
            box(x, 27, 11, 17, ink);
            rect(x + 2, 33, 7, 9, cream);
            rect(x + 4, 31, 4, 2, sun);
          }
      } else if (id === 'beach') {
        for (const x of [32, 83]) {
          rect(x, 38, 2, 21, ink);
          box(x - 12, 31, 26, 10, x === 32 ? red : teal);
          rect(x - 4, 32, 8, 8, cream);
          box(x - 9, 46, 6, 13, cream);
        }
      } else if (id === 'port') {
        for (const x of [18, 37, 56, 75]) box(x, 44, 20, 15, x % 2 ? red : teal);
        box(34, 7, 7, 38, sun);
        box(24, 7, 63, 7, sun);
        rect(73, 14, 2, 14, ink);
        box(67, 28, 15, 9, '#dc8853');
      } else {
        const high = ['hotel', 'tech', 'homes', 'castle'].includes(id),
          y = high ? 9 : 22;
        const wall =
          id === 'castle'
            ? '#75628b'
            : id === 'hospital'
              ? '#dce4ef'
              : id === 'hotel'
                ? '#e2af78'
                : i % 2
                  ? '#e3bf91'
                  : '#c37a59';
        rect(26, y + 5, 84, 59 - y, '#2e2f4240');
        box(20, y, 82, 60 - y, wall);
        for (let v = y + 9; v < 46; v += 13)
          for (let x = 25; x < 100; x += 15) {
            box(x, v, 11, 10, '#45738b');
            rect(x + 2, v + 2, 6, 3, '#aad8da');
            rect(x + 5, v + 1, 1, 7, cream);
          }
        box(16, y - 3, 90, 10, roof);
        box(53, 44, 17, 16, teal);
        rect(61, 45, 1, 14, ink);
        box(49, 59, 25, 4, cream);
        if (['market', 'cafe'].includes(id))
          for (let j = 0; j < 14; j++) box(19 + j * 6, 37, 7, 9, j % 2 ? cream : red);
        if (['bank', 'hall', 'school'].includes(id)) {
          for (let j = 0; j < 11; j++) rect(15 + j * 4, 20 - j, 92 - j * 8, 2, roof);
          for (const x of [23, 43, 75, 95]) box(x, 28, 5, 31, cream);
          box(55, 12, 13, 13, cream);
          rect(61, 14, 1, 6, ink);
          rect(61, 19, 4, 1, ink);
        }
        if (id === 'hospital') {
          box(49, 7, 24, 24, cream);
          rect(58, 10, 6, 18, red);
          rect(52, 16, 18, 6, red);
        }
        if (id === 'police' || id === 'fire' || id === 'depot') {
          box(27, 36, 29, 24, ink);
          car(30, 53, id === 'fire' ? red : '#7496c6');
          box(52, 10, 18, 18, id === 'police' ? '#5074a5' : red);
          rect(59, 13, 4, 11, sun);
        }
        if (id === 'castle' || id === 'prison') {
          for (const x of [15, 87]) {
            box(x, 12, 20, 48, wall);
            box(x + 5, 30, 10, 16, ink);
            for (let j = 0; j < 4; j++) box(x + j * 5, 7, 5, 8, wall);
            if (id === 'castle')
              for (let j = 0; j < 11; j++) rect(x - 1 + j, 14 - j, 22 - 2 * j, 2, '#463354');
          }
        }
        if (id === 'hotel') {
          for (let x = 37; x <= 85; x += 12) {
            rect(x - 3, 9, 7, 2, sun);
            rect(x, 7, 1, 7, sun);
          }
        }
        if (id === 'studio' || id === 'tech') {
          box(42, y + 1, 38, 19, ink);
          for (let x = 0; x < 8; x++) rect(46 + x * 4, y + 14 - (x % 4) * 3, 2, 3 + (x % 4) * 3, '#68e0db');
        }
      }
      tree(11, 58);
      tree(110, 55);
      for (const x of [11, 107]) {
        rect(x, 63, 2, 13, ink);
        box(x - 2, 61, 6, 7, sun);
      }
      if (i % 3 !== 1) car(12 + ((i * 23) % 64), 84, [sun, red, '#74bfb6', '#9bb9dc'][i % 4]);
    }
    const wood = '#a96147';
    sites.forEach(([id], i) => {
      const x = i % cols,
        y = Math.floor(i / cols);
      c.save();
      c.translate(x * W, y * H);
      landmark(id, i);
      c.restore();
      Object.assign(buttons[i].style, {
        left: (x * 100) / cols + '%',
        top: (y * 100) / rows + '%',
        width: 94 / cols + '%',
        height: 82 / rows + '%',
      });
    });
  }
  layout();
  portrait.addEventListener('change', layout);
  return { map, buttons, dispose: () => portrait.removeEventListener('change', layout) };
}

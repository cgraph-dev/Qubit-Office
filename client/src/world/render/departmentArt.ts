import { finishStation } from './stationTrim';
import type { FurnitureSprites } from '../../art/api';
import type { Department } from '../layout/departments';
import { exhibitSprite } from './exhibits';

// Six tiles wide. Draw at native pixel resolution, cached by furnitureSprites.
export function departmentArt(d: Department): FurnitureSprites {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 58;
  const c = canvas.getContext('2d')!;
  const ink = '#191334',
    silver = '#bfc8ed',
    navy = '#283469',
    blue = '#377ec4',
    ice = '#6afff0',
    gold = '#ffd276',
    red = '#b62354',
    pink = '#ff78bc',
    plum = '#651844',
    white = '#fff7e2',
    olive = '#35655c',
    khaki = '#d7ae71',
    oak = '#99493e';
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 1, '#ffffff77');
    const bevel = Math.min(3, h - 2);
    r(x + 1, y + h - bevel - 1, w - 2, bevel, '#170c385e');
    if (w >= 12 && h >= 10) {
      r(x + 1, y + 2, 1, h - 4, '#fff6db55');
      r(x + w - 3, y + 2, 2, h - 3, '#1e0a4055');
      r(x + 2, y + 1, 3, 1, '#fff5cb');
    }
  }
  function lights(x: number, y: number, n: number, color: string) {
    for (let i = 0; i < n; i++) {
      r(x + 6 * i - 1, y - 1, 4, 4, color + '40');
      r(x + 6 * i, y, 2, 2, color);
    }
  }
  function plane(x: number, y: number) {
    r(x - 1, y - 7, 3, 14, white);
    for (let i = 0; i < 8; i++) r(x - i, y - 3 + Math.floor(i / 2), i * 2 + 1, 2, white);
    r(x - 4, y + 5, 9, 2, white);
  }
  function board() {
    box(4, 4, 88, 31, navy);
    box(7, 7, 20, 24, blue);
    plane(17, 19);
    for (let j = 0; j < 4; j++) {
      const y = 9 + 6 * j;
      for (let i = 0; i < 9; i++) r(30 + i * 4, y, ((j + i) % 3) + 1, 3, i < 3 ? gold : white);
      r(70, y, 16, 3, j === 1 ? red : ice);
    }
  }
  function curtain() {
    box(1, 3, 94, 47, plum);
    for (let i = 0; i < 6; i++) {
      const w = 17 - i * 2;
      for (const x of [3 + i * 3, 90 - i * 3]) r(x, 5, 3, 24 + w, i % 2 ? '#9b1848' : '#dd3a64');
    }
    box(0, 0, 96, 7, red);
    lights(5, 2, 15, gold);
    box(0, 45, 96, 10, oak);
  }
  r(2, 47, 92, 11, '#1c172a45');
  switch (d) {
    case 'pavilion':
      box(5, 48, 86, 10, oak);
      for (const x of [11, 23, 69, 81]) {
        box(x, 21, 5, 30, oak);
        r(x + 1, 25, 1, 23, gold);
      }
      for (const x of [17, 74]) {
        box(x, 28, 6, 10, red);
        r(x + 2, 29, 2, 7, gold);
        r(x + 2, 38, 1, 4, red);
      }
      for (let y = 0; y < 19; y++) {
        const half = 6 + Math.floor(y * 1.8 + (y * y) / 40);
        r(48 - half, y + 5, half * 2, 1, ink);
        r(50 - half, y + 5, half - 2, 1, '#1e8984');
        r(48, y + 5, half - 2, 1, '#14526b');
        for (const k of [-0.56, 0, 0.56]) r(47 + Math.round(half * k), y + 5, 2, 1, gold);
      }
      box(42, 0, 12, 6, gold);
      box(1, 23, 94, 5, oak);
      r(3, 24, 90, 1, gold);
      box(31, 31, 34, 24, '#4d2840');
      box(34, 32, 28, 10, oak);
      r(43, 33, 10, 7, white);
      r(48, 33, 1, 7, khaki);
      for (let i = 0; i < 14; i++) {
        r(34 + i * 2, 43, 2, 5, white);
        if (![2, 6].includes(i % 7)) r(35 + i * 2, 43, 1, 3, ink);
      }
      r(44, 52, 8, 2, gold);
      break;
    case 'picnic':
      for (const x of [7, 77]) box(x, 25, 10, 32, oak);
      box(2, 44, 92, 7, oak);
      box(4, 17, 88, 23, oak);
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 3; j++) r(17 + 6 * i, 18 + j * 7, 6, 7, (i + j) % 2 ? white : red);
      box(32, 10, 22, 16, gold);
      box(38, 6, 10, 6, oak);
      for (const x of [22, 58, 68]) box(x, 17, 6, 11, '#7db285');
      break;
    case 'orchard':
    case 'pasture':
    case 'aviary':
      for (const x of [2, 34, 66]) {
        box(x + 11, 17, 7, 33, oak);
        for (let i = 0; i < 12; i++) {
          const u = x + 10 + Math.round(9 * Math.sin(i * 2.4));
          const v = 12 + Math.round(11 * Math.cos(i * 2.4));
          r(u, v, 10, 10, '#275345');
          r(u + 1, v, 8, 6, i % 2 ? '#579752' : '#91bc4b');
          if (d === 'orchard') r(u + 2, v + 3, 3, 4, i % 3 ? red : gold);
        }
      }
      if (d === 'pasture')
        for (const x of [12, 50]) {
          for (const u of [3, 21]) box(x + u, 39, 5, 15, khaki);
          box(x, 26, 29, 18, white);
          r(x + 4, 27, 9, 8, ink);
          box(x + 17, 21, 16, 16, white);
          r(x + 20, 25, 2, 3, ink);
          r(x + 28, 25, 2, 3, ink);
          r(x + 20, 31, 10, 4, pink);
        }
      box(0, 47, 96, 6, oak);
      for (const x of [3, 45, 87]) box(x, 41, 5, 17, oak);
      if (d === 'aviary')
        for (const x of [13, 33, 54, 74]) {
          const plumage = x % 2 ? blue : red;
          box(x, 29, 12, 18, plumage);
          r(x + 2, 37, 6, 12, '#65c783');
          r(x + 7, 32, 3, 3, white);
          r(x + 8, 32, 2, 2, ink);
          r(x + 11, 35, 4, 4, gold);
        }
      break;
    case 'rescue':
      for (const x of [21, 69]) box(x, 29, 6, 29, oak);
      box(12, 10, 72, 30, white);
      box(7, 6, 82, 8, red);
      box(8, 38, 80, 5, red);
      for (const x of [17, 58]) box(x, 16, 21, 18, blue);
      r(45, 18, 6, 14, red);
      r(41, 22, 14, 6, red);
      for (let x = 0; x < 3; x++) box(34 - x * 2, 43 + 5 * x, 28 + x * 4, 5, oak);
      break;
    case 'lanterns':
      for (const x of [6, 72]) {
        box(x + 7, 9, 5, 44, oak);
        box(x, 50, 19, 7, silver);
        box(x, 6, 19, 22, red);
        box(x - 3, 4, 25, 5, ink);
        r(x + 5, 11, 9, 13, gold);
      }
      for (let i = 0; i < 9; i++) {
        const y = Math.round(4 + 8 * Math.sin((i * Math.PI) / 8));
        box(21 + i * 6, y, 6, 9, i % 2 ? red : gold);
      }
      break;
    case 'bleachers':
      for (let j = 0; j < 3; j++) {
        box(2, 13 + j * 17, 92, 10, silver);
        for (let i = 0; i < 6; i++) box(5 + i * 15, 5 + j * 17, 11, 13, i < 3 ? blue : red);
      }
      break;
    case 'kiln':
      box(36, 0, 24, 18, oak);
      for (let j = 0; j < 5; j++) {
        const x = 22 - j * 4;
        box(x, 9 + j * 8, 96 - 2 * x, 10, '#bc5945');
        for (let i = x + 8; i < 94 - x; i += 13) r(i, 10 + j * 8, 1, 8, ink);
      }
      box(23, 26, 50, 23, ink);
      for (let i = 0; i < 7; i++) {
        const h = 8 + ((i * 7) % 10);
        r(27 + i * 6, 47 - h, 5, h, '#ff782f');
        r(28 + i * 6, 52 - h, 3, h - 5, gold);
      }
      box(0, 48, 96, 9, silver);
      break;
    case 'gate':
    case 'platform':
      box(1, 1, 94, 44, blue);
      for (let y = 3; y < 34; y++) r(3, y, 90, 1, y < 21 ? '#67bcea' : '#c3eeed');
      r(2, 33, 92, 7, navy);
      if (d === 'gate') {
        r(16, 21, 59, 6, white);
        r(71, 23, 9, 4, white);
        r(16, 13, 6, 10, navy);
        for (let i = 0; i < 11; i++) r(33 + i, 12 + i, 7, 1, white);
        lights(26, 22, 8, navy);
        r(19, 26, 52, 2, red);
      } else {
        box(4, 14, 88, 23, silver);
        r(5, 29, 86, 4, red);
        for (let i = 9; i < 87; i += 13) box(i, 17, 10, 9, navy);
      }
      for (const x of [24, 48, 72]) r(x, 2, 2, 40, navy);
      box(0, 40, 96, 13, silver);
      r(2, 42, 92, 2, gold);
      break;
    case 'checkin':
    case 'flight':
      board();
      if (d === 'checkin') {
        for (const x of [4, 35, 66]) {
          box(x, 35, 27, 20, silver);
          box(x + 1, 39, 25, 11, blue);
          box(x + 5, 29, 15, 10, navy);
          r(x + 8, 31, 9, 2, ice);
        }
      } else {
        box(0, 35, 96, 19, navy);
        for (let i = 4; i < 90; i += 18) box(i, 38, 15, 10, blue);
        lights(6, 49, 14, gold);
      }
      break;
    case 'bags':
      box(2, 15, 92, 37, silver);
      box(5, 17, 86, 29, ink);
      for (let x = 6; x < 88; x += 4) r(x, 18, 2, 26, '#56586a');
      box(18, 23, 60, 14, silver);
      // Hard-shell luggage with brass buckles and a paper tag.
      for (const [i,x] of [9,40,67].entries()) {
        const y=i===1 ? 14 : 27;
        box(x+7,y-4,9,6,khaki);
        box(x,y,22,15,[blue,red,olive][i]);
        for (const dx of [4,16]) r(x+dx,y+1,2,13,gold);
        r(x+11,y+4,4,6,white);
        r(x+11,y+7,3,1,ink);
      }
      break;
    case 'guard':
    case 'sport':
      for (let x = 3; x < 88; x += 18) {
        box(x, 7, 18, 46, d === 'guard' ? olive : blue);
        for (let i = 0; i < 3; i++) r(x + 4, 13 + i * 3, 10, 1, ink);
        r(x + 3, 31, 2, 6, silver);
        r(x + 6, 25, 6, 3, khaki);
      }
      if (d === 'guard') {
        box(15, 34, 66, 21, olive);
        r(17, 36, 62, 4, khaki);
        box(36, 24, 24, 15, ink);
        lights(39, 28, 3, ice);
        r(39, 32, 14, 2, '#68be85');
      }
      break;
    case 'bunks':
    case 'beds':
    case 'suite':
      for (const x of [4, 51]) {
        const cloth = d === 'bunks' ? olive : d === 'beds' ? blue : plum;
        for (const y of d === 'bunks' ? [31, 9] : [14]) {
          box(x, y, 41, 21, silver);
          box(x + 2, y + 2, 37, 14, white);
          box(x + 4, y + 3, 8, 10, '#dddac7');
          box(x + 14, y + 1, 26, 15, cloth);
          r(x + 16, y + 2, 3, 13, khaki);
          if (d !== 'bunks') box(x, y + 18, 41, 13, cloth);
        }
        for (const xx of [x, x + 39]) r(xx, 8, 2, 46, ink);
        if (d === 'bunks') {
          for (const xx of [x + 22, x + 32]) r(xx, 23, 2, 31, khaki);
          for (let y = 26; y < 52; y += 6) r(x + 22, y, 11, 2, khaki);
        }
      }
      break;
    case 'supply':
    case 'tools':
    case 'archive':
    case 'library':
    case 'vault':
      for (const x of [2, 48]) {
        box(x, 5, 45, 49, d === 'supply' ? olive : oak);
        for (const y of [10, 30]) {
          r(x + 2, y, 41, 18, ink);
          if (d === 'supply' || d === 'tools')
            for (const xx of [x + 3, x + 23]) {
              box(xx, y + 2, 19, 16, d === 'tools' ? blue : khaki);
              r(xx + 3, y + 5, 13, 7, olive);
              r(xx + 7, y + 6, 5, 3, white);
            }
          else if (d === 'vault')
            for (const xx of [x + 4, x + 16, x + 28]) {
              box(xx, y + 9, 12, 8, gold);
              box(xx + 2, y + 2, 9, 7, '#ebac42');
            }
          else if (d === 'archive') {
            for (let i = 0; i < 5; i++) {
              const u = x + 3 + i * 8;
              r(u, y + 1, 7, 17, i === 0 ? red : i % 2 ? blue : silver);
              r(u + 1, y + 3, 5, 6, white);
              r(u + 2, y + 5, 3, 1, ink);
              r(u + 2, y + 13, 3, 2, ink);
            }
          } else
            for (let i = 0; i < 8; i++) {
              const h = 11 + ((i * 3 + y) % 6);
              r(x + 3 + 5 * i, y + 18 - h, 4, h, [red, blue, olive, khaki][(i + y) % 4]);
              r(x + 3 + 5 * i, y + 10, 4, 1, white);
            }
        }
      }
      break;
    case 'brief':
    case 'data':
    case 'trade':
      box(2, 2, 92, 43, ink);
      r(5, 5, 86, 36, d === 'brief' ? olive : navy);
      for (let x = 6; x < 90; x += 7) r(x, 5, 1, 36, '#ffffff25');
      for (let y = 6; y < 41; y += 7) r(5, y, 86, 1, '#ffffff25');
      if (d === 'brief') {
        for (let i = 0; i < 30; i++) {
          const x = 15 + Math.round(6 * Math.sin(i / 4)) + i;
          r(x, 8 + i, 7, 1, '#81b5c3');
          if (i % 6 === 0) r(33 + i, 34 - i, 4, 4, gold);
        }
        for (const x of [12, 47, 67]) box(x, 10 + (x % 17), 8, 7, khaki);
      } else if (d === 'data') {
        r(17, 21, 62, 2, ice);
        for (const x of [13, 43, 73]) {
          r(x + 4, 10, 2, 24, ice);
          for (const y of [8, 27]) {
            box(x - 3, y, 16, 10, blue);
            r(x, y + 3, 8, 1, ice);
            lights(x, y + 5, 2, gold);
          }
        }
      } else
        for (let i = 0; i < 19; i++) {
          const y = 30 - i + Math.round(6 * Math.sin(i));
          r(9 + i * 4, y, 3, 5, i % 3 ? ice : red);
        }
      box(7, 40, 82, 15, d === 'brief' ? oak : silver);
      for (const x of [15, 43, 70]) {
        box(x,42,10,8,white);
        if(d==='brief')r(x+4,43,1,6,khaki);
        if(d==='data')for(let j=0;j<3;j++)r(x+2,43+j*2,6,1,navy);
        if(d==='trade'){
          box(x-3,40,16,10,ink);
          r(x,43,10,2,x===43 ? red : ice);r(x,46,6,1,gold);
        }
      }
      break;
    case 'velvet':
    case 'stage':
    case 'screen':
    case 'shrine':
      curtain();
      if (d === 'velvet') {
        box(28, 6, 40, 38, ink);
        for (let i = 0; i < 10; i++) {
          r(27 + i, 6 + i, 2, 33 - i, gold);
          r(67 - i, 6 + i, 2, 33 - i, gold);
        }
        box(36, 17, 24, 23, plum);
        r(47, 17, 2, 23, gold);
        r(32, 45, 32, 9, red);
      }
      if (d === 'stage') {
        box(24, 37, 49, 10, red);
        r(48, 17, 2, 20, silver);
        box(45, 14, 8, 6, ink);
        lights(28, 40, 7, gold);
      }
      if (d === 'screen') {
        box(13, 6, 70, 37, navy);
        r(15, 8, 66, 33, '#badcef');
        r(57, 12, 9, 9, gold);
        for (let i = 0; i < 21; i++) {
          r(37 - i, 20 + i, 2 * i + 1, 1, blue);
          r(58 - i, 24 + i, 2 * i + 1, 1, navy);
        }
      }
      if (d === 'shrine')
        for (let x = 26; x <= 66; x += 10) {
          box(x, 26, 6, 19, white);
          r(x + 2, 20, 2, 7, gold);
        }
      break;
    case 'vanity':
    case 'booth':
      if (d === 'vanity') {
        for (let x = 3; x < 91; x += 30) {
          box(x, 4, 28, 34, plum);
          box(x + 4, 8, 20, 25, '#b5b4db');
          for (let y = 9; y < 34; y += 6) {
            r(x + 1, y, 3, 3, gold);
            r(x + 24, y, 3, 3, gold);
          }
          r(x + 9, 10, 2, 17, white);
        }
        box(0, 34, 96, 17, oak);
        r(1, 35, 94, 6, '#edbbbd');
        for (let x = 8; x < 90; x += 13) box(x, 29 + (x % 6), 5, 8, red);
      } else {
        curtain();
        for (let x = 9; x < 88; x += 16) {
          box(x, 18, 16, 24, red);
          r(x + 7, 27, 2, 2, gold);
          box(x, 36, 16, 13, pink);
        }
        box(30, 40, 36, 14, oak);
      }
      break;
    case 'bar':
    case 'bakery':
    case 'dining':
    case 'tickets':
    case 'office':
    case 'clinic':
      box(3, 5, 90, 43, d === 'bar' ? plum : oak);
      if (d === 'bar') {
        for (const y of [10, 23]) {
          r(5, y, 86, 12, ink);
          for (let x = 8; x < 88; x += 8) {
            r(x + 1, y, 2, 6, white);
            r(x, y + 4, 5, 7, [ice, red, gold, pink, olive][(x + y) % 5]);
            r(x, y + 7, 5, 2, white);
          }
        }
      } else if (d === 'tickets' || d === 'office') {
        for (const x of [6, 35, 64]) {
          box(x, 9, 26, 28, d === 'tickets' ? plum : blue);
          if (d === 'tickets') {
            r(x + 5, 12, 16, 8, gold);
            r(x + 5, 15, 2, 2, plum);
            r(x + 19, 15, 2, 2, plum);
            for (let j = 12; j < 20; j += 2) r(x + 15, j, 1, 1, plum);
          } else {
            // Service terminals show appointments, a floor plan and a queue.
            box(x+2,12,22,16,navy);
            if(x===6){
              for(let i=0;i<4;i++) for(let j=0;j<3;j++)
                r(x+5+4*i,15+3*j,3,2,i===j ? gold : ice);
            } else if(x===35){
              r(x+6,15,12,9,blue);r(x+8,17,8,5,navy);
              r(x+10,15,1,8,ice);r(x+14,18,3,3,gold);
            } else {
              for(let j=0;j<3;j++){
                r(x+5,15+j*3,2,2,j===0 ? gold : ice);
                r(x+9,15+j*3,10-j*2,1,white);
              }
            }
            r(x+11,28,4,4,ink);r(x+7,31,12,2,silver);
          }
        }
        lights(7, 6, 14, gold);
      } else if (d === 'clinic') {
        r(6, 7, 84, 29, white);
        r(42, 8, 11, 26, red);
        r(34, 16, 27, 10, red);
        box(8,11,23,17,navy);
        for(const [i,y] of [0,0,1,-1,0,0,-2,-5,4,1,0,0,-1,0,0,0].entries())
          r(11+i,18+Math.min(y,0),1,Math.abs(y)+1,ice);
        r(16,28,6,6,silver);
        for (const x of [68,75,82]){
          box(x,17,6,14,silver);
          r(x+1,15,4,4,x===75 ? red : blue);r(x+1,23,4,3,white);
        }
      } else
        for (const x of [0, 48]) {
          if (d === 'bakery') c.drawImage(exhibitSprite('cake').base.canvas, x, 1);
          else {
            box(x + 21, 10, 6, 6, gold);
            for (let j = 0; j < 16; j++) {
              const w = Math.round(Math.sqrt(256 - (15 - j) ** 2));
              r(x + 24 - w, 15 + j, w * 2, 1, silver);
              r(x + 24 - w, 15 + j, Math.ceil(w / 2), 1, white);
              r(x + 24 + Math.floor(w * 0.6), 15 + j, Math.ceil(w * 0.4), 1, '#697894');
            }
            box(x + 5, 30, 38, 5, white);
          }
        }
      box(0, 35, 96, 20, d === 'bar' ? plum : oak);
      r(1, 36, 94, 4, d === 'bar' ? pink : gold);
      lights(6, 46, 14, gold);
      break;
    case 'garden':
      for (let i = 0; i < 3; i++) {
        const x = 3 + i * 30,
          y = i === 1 ? 4 : 12;
        box(x, y, 29, 53 - y, '#497d6d');
        box(x + 3, y + 3, 23, 34 - y, '#9ccfbb');
        r(x + 13, y + 3, 2, 34 - y, ink);
        r(x + 3, y + 10, 23, 2, ink);
        for (let j = 0; j < 4; j++) {
          const u = x + 5 + j * 6,
            v = 25 + ((i * 3 + j * 5) % 9);
          r(u, v, 2, 40 - v, olive);
          r(u - 2, v + 5, 6, 3, '#488654');
          r(u - 2, v, 6, 4, [pink, gold, white][i]);
          r(u, v - 1, 2, 6, [pink, gold, white][i]);
          r(u, v + 1, 2, 2, red);
        }
        box(x, 38, 29, 14, oak);
        r(x + 2, 41, 25, 2, khaki);
        r(x + 9, 44, 11, 4, white);
      }
      break;
    case 'camp':
      for (let i = 0; i < 31; i++) {
        const w = i + 1;
        r(35 - w, 8 + i, 2 * w, 1, ink);
        if (i > 1) r(36 - w, 8 + i, 2 * w - 2, 1, i % 6 === 0 ? '#d48b47' : gold);
        r(35, 8 + i, w - 1, 1, '#b65138');
        if (i > 9) r(35 - Math.floor((i - 9) / 2), 8 + i, i - 9, 1, navy);
      }
      box(3, 38, 65, 6, oak);
      box(58, 30, 31, 11, olive);
      box(72, 10, 9, 16, ink);
      r(74, 13, 5, 9, gold);
      for (let i = 0; i < 8; i++)
        box(
          68 + Math.round(17 * Math.cos((i * Math.PI) / 4)),
          44 + Math.round(6 * Math.sin((i * Math.PI) / 4)),
          8,
          6,
          silver,
        );
      break;
    case 'water':
      box(4, 5, 88, 49, navy);
      box(7, 10, 82, 35, blue);
      r(9, 12, 78, 2, ice);
      for (let i = 0; i < 77; i++) {
        const h = 3 + ((i * 37) % 5);
        r(9 + i, 43 - h, 1, h, khaki);
        if (i % 9 < 3) r(9 + i, 32 + (i % 7), 1, 8, '#286f65');
      }
      lights(38, 48, 4, ice);
      break;
    case 'boats':
      box(3, 30, 90, 23, '#26768b');
      for (let i = 0; i < 3; i++) {
        const x = 7 + i * 28;
        r(x + 11, 6 + i * 3, 2, 27 - i * 3, ink);
        for (let j = 0; j < 18; j++) {
          r(x + 13, 11 + j, 1 + Math.floor(j / 2), 1, [white, gold, pink][i]);
          r(x + 10 - Math.floor(j / 2), 13 + j, 1 + Math.floor(j / 2), 1, white);
        }
        for (let j = 0; j < 6; j++) r(x + j, 32 + j, 24 - j * 2, 1, j === 0 ? white : navy);
        r(x + 4, 39, 17, 1, ice);
      }
      break;
    case 'surf':
      box(7, 29, 82, 9, oak);
      for (let i = 0; i < 5; i++) {
        const x = 16 + i * 16;
        for (let j = 0; j < 46; j++) {
          const w = Math.round(6 * Math.sqrt(1 - ((j - 23) / 23) ** 2));
          r(x - w, 5 + j, 2 * w + 1, 1, ink);
          if (w > 1) r(x - w + 1, 5 + j, 2 * w - 1, 1, j % 19 < 4 ? white : [blue, gold, red, ice, pink][i]);
        }
        r(x, 7, 1, 41, '#ffffffaa');
      }
      box(5, 42, 86, 7, oak);
      break;
    case 'produce':
      box(4, 12, 88, 41, oak);
      for (let i = 0; i < 6; i++) {
        const x = 6 + (i % 3) * 28,
          y = i < 3 ? 15 : 32;
        box(x, y, 27, 17, khaki);
        r(x + 2, y + 2, 23, 11, ink);
        for (let j = 0; j < 8; j++) {
          const u = x + 3 + (j % 4) * 5,
            v = y + (j < 4 ? 3 : 8);
          r(u, v, 4, 4, [red, gold, '#70ae59', plum, '#f77e32', pink][i]);
          r(u + 1, v, 2, 1, white);
          r(u + 2, v - 1, 2, 1, olive);
        }
      }
      for (let i = 0; i < 11; i++) box(4 + 8 * i, 5, 8, 9, i % 2 ? white : '#508953');
      break;
    case 'play':
      for (let i = 0; i < 3; i++) {
        const x = 4 + i * 30;
        box(x, 6, 27, 48, [plum, navy, red][i]);
        box(x + 3, 14, 21, 19, ink);
        lights(x + 6, 10, 3, gold);
        box(x - 1, 35, 29, 7, blue);
        r(x + 6, 32, 2, 6, ink);
        r(x + 5, 31, 4, 3, red);
        lights(x + 14, 37, 2, gold);
        box(x + 9, 44, 9, 6, ink);
      }
      break;
    case 'sound':
      box(5, 6, 80, 30, navy);
      box(9, 9, 72, 23, ink);
      for (const [i,v] of [3,6,4,8,7,3,2,5,8,9,6,7,3,4,2,1].entries()) {
        r(13+4*i,20-v,2,2*v, i<8 ? ice : pink);
        r(13+4*i,19-v,2,1,white);
      }
      r(41,10,1,20,gold);
      box(3, 34, 90, 19, silver);
      for (let i = 0; i < 12; i++) {
        const u = 9 + 7 * i;
        r(u, 37, 2, 12, ink);
        r(u - 1, 38 + ((i * 3) % 8), 4, 3, i % 3 ? navy : red);
      }
      break;
    case 'gallery':
    case 'gems':
      for (let i = 0; i < 3; i++) {
        const x = 5 + i * 30,
          y = i === 1 ? 5 : 12;
        box(x, y, 26, 45 - y, navy);
        r(x + 2, y + 2, 22, 40 - y, '#416785');
        if (d === 'gallery') {
          box(x + 4, y + 6, 18, 19, gold);
          r(x + 6, y + 8, 14, 14, [plum, blue, olive][i]);
          r(x + 8 + i * 3, y + 10, 5, 5, white);
          r(x + 6, y + 18, 14, 4, oak);
        } else {
          for (let j = -10; j <= 10; j++) {
            const w = 10 - Math.abs(j);
            r(x + 13 - w, y + 15 + j, w, 1, [pink, gold, ice][i]);
            r(x + 13, y + 15 + j, w, 1, [plum, oak, blue][i]);
          }
        }
        box(x - 1, 42, 28, 11, oak);
        r(x + 7, 45, 12, 4, gold);
      }
      break;
  }
  finishStation(c,d);
  return { base: { canvas, ax: 48, ay: 58 } };
}

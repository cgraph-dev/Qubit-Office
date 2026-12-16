import { caravan } from './campground';
import { nightLobby, recital } from './performance';
import { fairground } from '../../art/town/greenway';
import { cavern, cavernFloor } from './cavern';
import { animals } from './habitats';
import { exhibits } from '../layout/venue';
import type { AreaLayout } from '../layout/types';
import type { Place } from '../layout/grounds';
import { exhibitSprite } from './exhibits';
import { departmentArt } from './departmentArt';
import type { Department } from '../layout/departments';
import { TILE } from '../constants';

type C = CanvasRenderingContext2D;
const ink = '#272b45',
  cream = '#fff1cc',
  wood = '#95543d',
  gold = '#ffc45f',
  teal = '#388c90',
  red = '#bc4157';
function brush(c: C) {
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 2, y + 2, w - 4, h - 4, color);
    r(x + 2, y + 2, w - 4, 2, '#ffffff50');
    r(x + 2, y + h - 5, w - 4, 3, '#20142755');
  }
  function oval(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fill();
  }
  function tree(x: number, y: number) {
    oval(x + 3, y, 13, 4, '#1d362c52');
    r(x - 2, y - 14, 5, 14, wood);
    for (const [u, v] of [
      [-6, -14],
      [6, -15],
      [0, -22],
    ]) {
      oval(x + u, y + v, 9, 10, '#24483e');
      oval(x + u, y + v - 2, 8, 8, '#418454');
      oval(x + u - 2, y + v - 5, 5, 4, '#79b85b');
      r(x + u - 4, y + v - 7, 4, 2, '#bdd863');
    }
  }
  return { r, box, oval, tree };
}
export function paintGround(c: C, a: AreaLayout) {
  const t = a.ground;
  if (!t) return;
  const { r, box, tree } = brush(c),
    w = a.rect.w * TILE,
    h = a.rect.h * TILE;
  const path = a.kind === 'corridor';
  if (t === 'rock') {
    cavernFloor(c, w, h, path);
    return;
  }
  const colors = {
    sand: '#efc687',
    pier: '#bc8456',
    grass: '#79a558',
    court: '#589078',
    stone: '#b5afa0',
    rock: '#595572',
    pool: '#86b8c2',
  };
  r(0, 0, w, h, colors[t]);
  if (t === 'pier' || t === 'stone' || t === 'pool') {
    const step = t === 'pier' ? 9 : 16;
    for (let y = 0; y < h; y += step) {
      r(0, y, w, 1, '#362a414a');
      r(0, y + 1, w, 1, '#ffffff48');
      for (let x = ((y / step) % 2) * 16; x < w; x += t === 'pier' ? 64 : 32) {
        r(x, y, 1, step, '#23273855');
        r(x + 3, y + 3, 2, 2, '#fff6d34d');
        r(x+1,y+2,1,step-3,'#ffffff2e');
        if(t==='pier') r(x+7,y+4,16+(x+y)%17,1,'#542c322b');
        if(t==='pool') r(x+2,y+2,28,12,(x+y)%3?'#c3fcff2a':'#276fa42a');
      }
    }
  } else {
    for (let i = 0; i < (w * h) / 92; i++) {
      const x = (i * 173 + 42) % w,
        y = (i * 47 + Math.floor((i * i) / 19)) % h;
      r(x, y, 3, 1, '#384a3340');
      r(x + 2, y - 2, 2, 2, '#fffaaf73');
      if (i % 11 === 0 && t === 'grass') {
        r(x - 1, y - 2, 5, 2, cream);
        r(x, y - 3, 2, 4, gold);
      }
    }
  }
  const paving = t === 'pool' ? '#d7e8e5' : '#e4be8b';
  function lane(x: number, y: number, width: number, height: number) {
    for (let d=5;d>0;d--) r(x-d,y-d,width+d*2,height+d*2,'#483c2910');
    r(x, y, width, height, '#593e4155');
    r(x + 2, y + 2, width - 4, height - 4, paving);
    c.save();
    c.beginPath();c.rect(x+2,y+2,width-4,height-4);c.clip();
    for(let j=y+2;j<y+height;j+=12){
      const offset=((j-y-2)/12)%2?12:0;
      for(let i=x+2-offset;i<x+width;i+=24){
        r(i,j,23,11,'#fffcdd38');
        r(i+1,j+1,22,10,(i+j)%5?'#602d2811':'#fff4c425');
        r(i,j+11,24,1,'#57392b38');
        r(i+23,j,1,11,'#57392b30');
        r(i+5,j+4,3,1,'#fffbea37');
      }
    }
    c.restore();
  }
  if (path) {
    lane(0, 0, w, h);
    return;
  }
  // Match the opening to the navigation grid, including the wider entrance.
  const door = a.door ?? { x: a.rect.x + 6, y: a.rect.y + 11, w: 4 };
  const northEntry = door.y === a.rect.y;
  lane((door.x - a.rect.x) * TILE, northEntry ? -4 : h - 42, door.w * TILE, northEntry ? 152 : 46);
  if (!a.feature) {
    // Patios follow the same footprints as the fixtures in the collision grid.
    const planks = t === 'pier' || t === 'sand';
    for (const pad of a.blocked ?? []) {
      const x = (pad.x - a.rect.x) * TILE,
        y = (pad.y - a.rect.y) * TILE;
      const width = pad.w * TILE,
        height = pad.h * TILE + 26;
      if (t === 'grass') {
        // Keep green space continuous around the actual reservable fixtures.
        const { oval } = brush(c);
        oval(x + width / 2, y + 38, width / 2 + 5, 28, '#476a4245');
        for (const edge of [x + 4, x + width - 18]) {
          for (let j = 0; j < 5; j++) {
            const u = edge + j * 3, v = y + 3 + j % 3;
            oval(u, v, 4, 3, '#365933');
            oval(u, v - 2, 3, 2, '#559745');
            r(u, v - 4, 2, 2, j % 2 ? cream : '#fa8798');
          }
        }
        for (let v = y + height; v < 132; v += 9) {
          oval(x + width / 2 + (v % 2 ? 3 : -3), v, 9, 5, '#666a42');
          oval(x + width / 2 + (v % 2 ? 3 : -3), v - 1, 8, 4, '#dfc18d');
        }
        continue;
      }
      box(x - 4, y - 5, width + 8, height + 6, planks ? '#b87e53' : '#758199');
      for (let v = y; v < y + height - 4; v += 8) {
        r(x - 1, v, width + 2, 1, '#fff2b875');
        r(x, v + 1, width, 1, '#31233365');
        r(x + 4, v + 3, 2, 2, ink);
        r(x + width - 6, v + 3, 2, 2, ink);
      }
      if (y + height < 135) lane(x + width / 2 - 13, y + height, 26, 138 - y - height);
    }
  }
  lane(10, 131, w - 20, 36);
  for (const y of [10, h - 9]) {
    const gap = door && (door.y === a.rect.y) === (y === 10) ? door : undefined;
    for (let x = 0; x < w; x += 16) {
      if (!a.door && y !== 10) continue;
      if (gap && x >= (gap.x - a.rect.x) * TILE && x < (gap.x - a.rect.x + gap.w) * TILE) continue;
      if (t === 'grass' || t === 'court') {
        box(x, y - 4, 17, 10, '#356449');
        r(x + 2, y - 4, 13, 4, '#83ba59');
        r(x + 4, y - 5, 3, 3, x % 48 ? cream : '#e88998');
      } else {
        r(x, y, 16, 3, ink);
        r(x, y - 1, 16, 2, cream);
        box(x, y - 5, 6, 12, wood);
      }
    }
  }
  if (t === 'grass') {
    tree(13, 36);
    tree(w - 14, 36);
  }
}

// Each indoor hall has a functional backdrop, a signature pair of props and
// its own materials. Keep stage furniture clear of the two side aisles.
const halls = {
  cinema: ['screen', '#43214d'],
  theatre: ['stage', '#861d3e'],
  studio: ['sound', '#2c4966'],
  alley: ['sound', '#64246e'],
  cabaret: ['stage', '#8b2156'],
  redstreet: ['booth', '#742140'],
  vice: ['clinic', '#295463'],
  borough: ['tools', '#84523a'],
  hospital: ['beds', '#208593'],
  prison: ['guard', '#424753'],
  police: ['data', '#33497c'],
  fire: ['supply', '#b83939'],
  base: ['brief', '#485438'],
  depot: ['tools', '#445666'],
  airport: ['gate', '#256798'],
  station: ['platform', '#265558'],
  bank: ['vault', '#614a31'],
  exchange: ['trade', '#154445'],
  brokerage: ['trade', '#37487b'],
  hall: ['office', '#625075'],
  school: ['library', '#863f33'],
  tech: ['data', '#294878'],
  hotel: ['suite', '#804450'],
  homes: ['dining', '#91462e'],
  suburb: ['garden', '#40754b'],
  cafe: ['bakery', '#7a4331'],
  restaurant: ['dining', '#83302d'],
  market: ['produce', '#487943'],
  arcade: ['play', '#5c3088'],
  castle: ['shrine', '#563561'],
  cave: ['gems', '#463884'],
  dungeon: ['vault', '#513653'],
  trailers: ['camp', '#74563a'],
  port: ['supply', '#595977'],
  island: ['suite', '#20787b'],
} as const satisfies Partial<Record<Place, readonly [Department, string]>>;
export function paintFeature(c: C, id: Place) {
  const { r, box, oval, tree } = brush(c);
  c.imageSmoothingEnabled = false;
  const [family, left, right] = exhibits[id];
  function prop(item: typeof left | typeof right, x: number, y: number) {
    c.drawImage(exhibitSprite(item).base.canvas, x, y);
  }
  if (id === 'fair') {
    box(0, 0, 192, 80, '#467860');
    for (let x = 1; x < 190; x += 8) {
      r(x, 58, 8, 21, (x-1)%16 ? '#c57856' : '#dc9868');
      r(x, 2, 6, 3, (x-1)%16 ? cream : '#ee526b');
    }
    for (const x of [30,76,141,174]) oval(x,52,16,6,'#264e49');
    return;
  }
  if (id === 'court' || id === 'football' || id === 'pingpong') {
    const pitch = id === 'football',
      table = id === 'pingpong';
    box(0, 0, 192, 80, table ? '#287177' : pitch ? '#33704d' : '#93493a');
    for (let i = 0; i < 12; i++) r(6 + 15 * i, 5, 15, 68, i % 2 ? '#ffffff0e' : '#ffe99521');
    if (table) {
      box(34, 8, 124, 62, '#2464a2');
      r(37, 39, 118, 2, cream);
      r(95, 4, 3, 70, ink);
      r(94, 4, 2, 70, cream);
      for (const x of [18, 174]) {
        r(x, 41, 4, 14, gold);
        oval(x, 35, 9, 11, ink);
        oval(x, 34, 8, 9, x === 18 ? red : teal);
      }
      return;
    }
    c.strokeStyle = cream;
    c.lineWidth = 2;
    c.strokeRect(10, 7, 172, 66);
    r(95, 7, 2, 66, cream);
    c.beginPath();
    c.ellipse(96, 40, 15, 13, 0, 0, Math.PI * 2);
    c.stroke();
    for (const x of [10, 182]) {
      c.strokeRect(x === 10 ? 10 : 158, 24, 24, 32);
      if (pitch) {
        box(x - 5, 22, 10, 36, '#98b7ac');
        for (let y = 24; y < 56; y += 4) r(x - 4, y, 8, 1, cream);
      } else {
        box(x - 4, 24, 8, 31, '#b3dce7');
        oval(x === 10 ? 17 : 175, 40, 6, 6, '#ef5933');
        oval(x === 10 ? 17 : 175, 40, 4, 4, ink);
      }
    }
    return;
  }
  if (
    id === 'marina' ||
    id === 'beach' ||
    id === 'pool' ||
    id === 'zoo' ||
    id === 'park' ||
    id === 'forest' ||
    id === 'square'
  ) {
    const pool = id === 'pool',
      sea = id === 'marina' || id === 'beach';
    if (sea || pool) {
      box(0, 0, 192, 80, '#208fa7');
      for (let y = 5; y < 74; y += 7) for (let x = y % 13; x < 180; x += 23) r(x, y, 11, 2, '#60d6cc');
    }
    if (pool) {
      for (const y of [20, 40, 60]) for (let x = 5; x < 185; x += 6) r(x, y, 5, 2, x % 4 === 1 ? cream : red);
      for (let i = 0; i < 4; i++) {
        box(1, i * 19 + 5, 10, 11, cream);
        box(181, i * 19 + 5, 10, 11, cream);
      }
    } else if (sea) {
      for (let x = 0; x < 192; x += 12) {
        r(x, 55, 11, 22, '#bb8356');
        r(x, 55, 11, 2, '#ffdc84');
        box(x, 71, 5, 9, wood);
      }
      prop(left, 12, 21);
      prop(right, 135, 27);
    } else if (id === 'square') {
      for (const radius of [37, 27, 15]) {
        oval(96, 40, radius + 8, radius, ink);
        oval(96, 39, radius + 6, radius - 1, cream);
        oval(96, 38, radius + 3, radius - 4, teal);
      }
      tree(22, 51);
      tree(168, 51);
    } else {
      oval(108, 43, 60, 32, '#48664c');
      oval(108, 41, 58, 31, '#dfba78');
      oval(108, 41, 53, 28, '#399ead');
      for (let i = 0; i < 5; i++) {
        oval(81 + i * 16, 51 + (i % 2) * 9, 6, 3, '#80ba65');
        r(80 + i * 16, 47 + (i % 2) * 9, 4, 3, '#ffbdcc');
      }
      for (const x of [12, 35, 173, 184]) tree(x, 32 + (x % 23));
      if (id === 'forest') prop('camp', 12, 33);
      if (id === 'park') {
        for (let y = 7; y < 76; y += 6) box(80, y, 32, 7, '#c28b56');
      }
      if (id === 'zoo') {
        for (let x = 4; x < 187; x += 15) box(x, 65, 6, 14, wood);
        r(4, 69, 183, 3, wood);
      }
    }
    return;
  }
  if (id === 'garden' || id === 'farm' || id === 'cemetery') {
    for (const x of [4, 108])
      for (const y of [3, 42]) {
        box(x, y, 80, 34, id === 'cemetery' ? '#47684b' : '#86492d');
        for (let j = 0; j < 4; j++) {
          const u = x + 9 + j * 18;
          if (id === 'cemetery') {
            box(u, y + 5, 12, 19, '#9b95ab');
            r(u + 3, y + 10, 6, 2, ink);
            r(u + 5, y + 7, 2, 9, ink);
            r(u - 2, y + 24, 16, 4, '#72687e');
          } else
            for (const v of [y + 10, y + 23]) {
              oval(u + 4, v, 8, 5, '#345732');
              oval(u + 2, v - 2, 6, 4, '#82b945');
              oval(u + 5, v - 3, 4, 3, id === 'farm' ? '#ff8b38' : [cream, red, '#e995cc', gold][j]);
            }
        }
      }
    return;
  }
  if (id === 'cave' || id === 'dungeon') return cavern(c, id === 'dungeon');
  const [fixture, accent] = halls[id];
  function display(d: Department, x: number, y: number) {
    c.drawImage(departmentArt(d).base.canvas, x, y);
  }
  function lights(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      r(x + i * 10, y, 6, 3, ink);
      r(x + i * 10 + 1, y, 4, 2, gold);
    }
  }
  function post(x: number) {
    box(x, 7, 12, 65, cream);
    box(x - 3, 3, 18, 8, gold);
    box(x - 3, 68, 18, 8, wood);
  }
  function carpet() {
    box(0, 6, 192, 74, accent);
    for (let i = 0; i < 6; i++) r(4, 12 + 11 * i, 184, 1, '#ffffff28');
  }
  if (id === 'airport' || id === 'station') {
    box(0, 0, 192, 80, '#3f5161');
    if (id === 'airport') {
      for (let x = 6; x < 190; x += 16) r(x, 56, 9, 2, cream);
      for (const x of [18, 140]) {
        const y = x === 18 ? 10 : 17;
        box(x + 13, y, 10, 46, cream);
        r(x + 16, y + 3, 4, 4, teal);
        for (let i = 0; i < 14; i++) r(x + i, y + 28 - i, 36 - 2 * i, 3, cream);
        r(x + 7, y + 39, 22, 4, red);
      }
      display('gate', 48, 0);
    } else {
      for (let x = 1; x < 190; x += 9) r(x, 42, 5, 36, wood);
      for (const y of [48, 70]) r(0, y, 192, 3, '#9bafbf');
      for (const x of [1, 65, 129]) {
        box(x, 16, 62, 47, cream);
        r(x + 2, 46, 58, 8, teal);
        for (let j = 5; j < 58; j += 14) box(x + j, 24, 12, 18, '#52829a');
        for (const u of [10, 51]) oval(x + u, 63, 5, 5, ink);
      }
    }
    lights(4, 74, 19);
    return;
  }
  if (id === 'port' || id === 'depot' || id === 'base' || id === 'fire' || id === 'borough') {
    box(0, 0, 192, 80, '#565462');
    for (let y = 5; y < 78; y += 18) r(2, y, 188, 1, '#ffffff33');
    if (id === 'port') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= i; j++) {
          const x = 3 + i * 62,
            y = 54 - j * 23;
          box(x, y, 60, 22, [teal, red, wood][(i + j) % 3]);
          for (let k = 6; k < 57; k += 6) r(x + k, y + 3, 2, 16, '#0000004a');
        }
    } else {
      display(fixture, 1, 1);
      if (id === 'base' || id === 'borough') display(id === 'base' ? 'bunks' : 'sound', 96, 17);
      else {
        for (const x of [100, 145]) {
          r(x - 1, 4, 2, 70, gold);
          box(x + 6, 10, 32, 55, id === 'fire' ? red : teal);
          box(x + 9, 17, 26, 14, '#49647b');
          r(x + 11, 34, 22, 24, cream);
          if (id === 'fire') for (let j = 0; j < 7; j++) r(x + 14, 35 + j * 3, 16, 2, ink);
          for (const j of [9, 28]) r(x + j, 12, 7, 3, gold);
        }
      }
      for (let i = 0; i < 9; i++) r(i * 11 + 3, 68, 7, 6, gold);
    }
    return;
  }
  if (id === 'redstreet') return nightLobby(c, 0);
  if (id === 'cinema' || id === 'studio' || (family === 'stage' && id !== 'arcade')) {
    carpet();
    for (let x = 0; x < 192; x += 12) r(x, 56, 11, 22, wood);
    if(id==='cabaret'||id==='theatre'){
      box(36,0,120,56,id==='cabaret'?'#42205a':'#60182f');
      for(let x=39;x<153;x+=9) r(x,4,5,49,'#15092262');
    } else display(fixture, 48, 0);
    if (id === 'studio' || id === 'alley') {
      for (const x of [6, 150]) {
        box(x, 3, 36, 62, ink);
        for (const y of [18, 45]) {
          oval(x + 18, y, 13, 13, '#6a6279');
          oval(x + 18, y, 8, 8, ink);
          oval(x + 18, y, 4, 4, teal);
        }
      }
    } else {
      for (let i = 0; i < 8; i++)
        for (const x of [i * 5, 187 - i * 5]) r(x, 2, 5, 64 - i * 5, i % 2 ? red : '#781435');
      for (let j = 12; j < 190; j += 24) oval(j, 5, 11, 5, gold);
    }
    lights(5, 71, 19);
    return;
  }
  if (id === 'hospital' || id === 'vice' || id === 'prison') {
    box(0, 0, 192, 80, id === 'prison' ? '#565769' : '#94c3be');
    display(fixture, 0, 0);
    display(id === 'prison' ? 'bunks' : id === 'hospital' ? 'clinic' : 'supply', 96, 17);
    if (id === 'prison') for (let i = 4; i < 90; i += 9) r(i, 0, 3, 78, ink);
    else {
      r(24, 56, 7, 21, red);
      r(17, 63, 21, 7, red);
    }
    return;
  }
  if (id === 'bank' || id === 'police' || id === 'hall' || id === 'castle') {
    carpet();
    for (const x of [5, 30, 150, 175]) post(x);
    display(fixture, 48, 1);
    for (let j = 0; j < 4; j++) box(50 - j * 6, 56 + j * 5, 92 + j * 12, 6, cream);
    return;
  }
  if (id === 'arcade' || id === 'exchange' || id === 'brokerage' || id === 'tech' || id === 'school') {
    carpet();
    display(fixture, 0, 0);
    display(
      id === 'arcade'
        ? 'screen'
        : id === 'school'
          ? 'play'
          : id === 'tech'
            ? 'tools'
            : id === 'exchange'
              ? 'data'
              : 'brief',
      96,
      17,
    );
    lights(6, 66, 8);
    return;
  }
  if(id==='trailers'){
    for(const x of [37,150])oval(x,47,37,8,'#34423459');
    caravan(c,6,45,'#bc5634');
    caravan(c,120,45,'#257881');
    for(const x of [73,85,97,109])box(x,33,10,25,'#bb8151');
    box(70,36,51,6,wood);box(71,37,49,1,cream);
    for(const x of [10,144]){
      box(x,62,38,7,wood);r(x+1,63,36,1,gold);
      for(let j=0;j<4;j++)r(x+2+j*10,66,2,9,wood);
    }
    return;
  }
  if (id === 'island' || id === 'suburb' || id === 'homes') {
    for (const x of [17, 166]) tree(x, 44);
    display(fixture, 45, 2);
    for (let x = 5; x < 190; x += 14) box(x, 62, 7, 17, cream);
    r(4, 68, 184, 4, wood);
    return;
  }
  carpet();
  display(fixture, 0, 10);
  display(
    id === 'hotel' ? 'office' : id === 'market' ? 'bakery' : id === 'restaurant' ? 'bar' : 'dining',
    96,
    10,
  );
  for (let i = 0; i < 16; i++) {
    r(i * 12, 0, 12, 9, i % 2 ? cream : accent);
    oval(i * 12 + 6, 9, 6, 4, i % 2 ? cream : accent);
  }
}

// Draw only the moving parts. A ball is put in play by an occupied practice spot,
// never by an absent visitor or an agent still on the way onto the field.
export function animateFeature(c: C, id: Place, t: number, visitor: number | null) {
  const { r, oval } = brush(c);
  if(id==='trailers'){
    oval(95,49,15,6,'#392831');
    for(let i=0;i<8;i++){
      const f=(t*1.1+i*.127)%1;
      r(92+Math.sin(t*4+i)*4,48-f*14,5-4*f,6-4*f,i%2?'#ffc341':'#ff7138');
      r(95+Math.sin(f*9+i)*6,37-f*19,1,2,'#ffeeb1');
    }
    return;
  }
  if (id === 'fair') {
    c.save();
    c.beginPath();
    c.rect(0,0,192,80);
    c.clip();
    c.scale(.69,.69);
    c.translate(-169,127);
    fairground(c,t);
    c.restore();
    return;
  }
  const wave = Math.sin(t * 3);
  if (id === 'zoo') {
    for (let i = 0; i < 2; i++) {
      c.save();
      c.translate(i * 96 + 1, 7);
      c.scale(0.52, 0.62);
      animals(c, i === 0 ? 0 : 3, t, visitor !== null && visitor < 96 === (i === 0) ? 0.8 : 0);
      c.restore();
    }
  } else if (id === 'football' || id === 'court' || id === 'pingpong') {
    const left = visitor !== null && visitor < 96;
    const p = visitor === null ? 0.5 : (1 - Math.cos(t * 2.7)) / 2;
    const x = visitor === null ? 96 : visitor + ((left ? 175 : 17) - visitor) * p;
    const y = 40;
    const height = (id === 'football' ? 5 : 30) * 4 * p * (1 - p);
    oval(x, y + 2, 5, 2, '#192e4455');
    const radius = id === 'pingpong' ? 3 : 5;
    oval(x, y - height, radius + 1, radius + 1, ink);
    oval(x, y - height, radius, radius, id === 'court' ? '#ff8b38' : cream);
    r(x - 2, y - height - 3, 2, 2, '#ffffff');
    if (id === 'football') r(x - 1, y - height - 1, 3, 3, ink);
  } else if (id === 'square') {
    for (let i = -4; i <= 4; i++) {
      const p = (t * 1.1 + Math.abs(i) * 0.19) % 1;
      r(95 + i * 7 * p, 36 - 92 * p * (1 - p) + i * i * 0.5, 3, 4, '#a4fcff');
    }
  } else if (['pool', 'park', 'marina', 'forest', 'beach'].includes(id)) {
    const pool = id === 'pool',
      pond = id === 'park' || id === 'forest';
    for (let i = 0; i < 12; i++) {
      const x = ((t * 11 + i * 37) % (pond ? 37 : 166)) + (pond ? (i % 2 ? 108 : 53) : 7);
      r(x, 11 + ((i * 19) % (pool ? 60 : 34)) + wave, 6, 1, '#e1ffffab');
    }
    if (pond) {
      const x = 124 + Math.sin(t * 0.6) * 15;
      oval(x, 38, 7, 4, cream);
      oval(x + 4, 34, 4, 4, cream);
      r(x + 6, 34, 4, 2, gold);
      r(x + 4, 33, 1, 1, ink);
    }
  } else if (id === 'cinema' || id === 'studio') {
    r(58, 12, 76, 31, '#30365e');
    oval(114, 23, 7, 7, gold);
    for (let i = 0; i < 38; i++) {
      const h = Math.round(12 + 6 * Math.sin(t + i * 0.27) + 4 * Math.cos(i * 0.52 + t));
      r(58 + i * 2, 43 - h, 2, h, '#527e98');
      r(58 + i * 2, 43 - h, 2, 2, '#ffecaf');
    }
  } else if (id === 'cave' || id === 'dungeon') {
    for (let j = 0; j < 5; j++) {
      const x = id === 'cave' ? 24 + j * 35 : j % 2 ? 36 : 156;
      const y = 30 + Math.round(Math.sin(t + j) * 8) - j * 3;
      r(x - 2, y, 5, 1, cream);
      r(x, y - 2, 1, 5, id === 'cave' ? '#87ffff' : gold);
    }
  } else if (id === 'redstreet') {
    nightLobby(c, t);
  } else if (['theatre', 'cabaret', 'alley'].includes(id)) {
    if (id === 'cabaret') revue(c,t);
    else recital(c,t,id==='alley');
    for (let j = 0; j < 15; j++)
      r(6 + j * 10, 71, 4, 2, (Math.floor(t * 5) + j) % 5 === 0 ? '#fffbd9' : '#f3a955');
  } else if (id === 'airport' || id === 'station' || id === 'base') {
    for(let i=0;i<19;i++) r(4+i*10,74,5,2,(i-Math.floor(t*6))%6===0?'#fffacf':'#598fb4');
  } else if (id in halls) {
    const u=30+Math.round(65*(1+Math.sin(t*.72)));
    r(u,14,1,4,'#fffbd398');r(u-2,15,5,1,'#fffbd398');
  } else {
    for (let j = 0; j < 5; j++) r(15 + j * 39, 24 + Math.sin(t + j) * 8, 3, 2, '#ffe9a7');
  }
}

// Stage coordinates are local to the raised boards, below the curtain rail.
function revue(c:C,t:number) {
  const {oval,r}=brush(c);
  for (const side of [-1,1]) {
    const beat=t*3.1+side*.4;
    const x=96+side*(28+Math.round(Math.sin(beat)*7));
    const lamp=96-side*39;
    c.fillStyle=side<0?'#ffc29439':'#e5acff44';
    c.beginPath();c.moveTo(lamp,8);c.lineTo(x-19,66);c.lineTo(x+19,66);c.fill();
    oval(x,66,19,4,'#ffecbc60');
    oval(x,66,10,2,'#321c36a0');
    c.save();
    c.translate(x,66);c.scale(side,1);
    const bob=Math.round(Math.cos(beat*2)*2);
    const velvet=side<0?'#bc275f':'#593498';
    const skin=side<0?'#ffcd99':'#b96b4a';
    function limb(x1:number,y1:number,x2:number,y2:number,color:string){
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
      c.lineWidth=5;c.strokeStyle=ink;c.stroke();
      c.lineWidth=3;c.strokeStyle=color;c.stroke();
    }
    for(const d of [-1,1]){
      const lift=Math.max(0,d*Math.sin(beat));
      limb(2*d,-13+bob,d*(4+6*lift),-2-9*lift,skin);
      r(d*(4+6*lift)-2,-2-9*lift,5,2,ink);
      limb(d*4,-23+bob,d*11,-24+bob+10*Math.sin(beat*d),skin);
    }
    c.translate(0,bob);
    oval(0,-29,7,8,ink); oval(1,-29,5,5,skin);
    oval(-1,-33,6,3,side<0?'#663341':'#341e3c');
    r(2,-30,1,2,ink); r(4,-27,2,1,red);
    const hair=side<0?'#80273f':'#39213f';
    oval(-7,-27+Math.sin(beat)*2,4,7,hair);
    r(-8,-32,2,6,'#ef978a');
    r(-5,-24,10,11,ink);r(-4,-24,8,11,skin);
    for(const d of [-1,1]){
      r(3*d,-25,1,5,velvet);oval(2*d,-22,3,2,velvet);
      r(2*d,-23,2,1,'#ffb6cd');
      r(5*d-1,-16,3,2,gold);
    }
    r(-5,-20,10,1,gold);r(-5,-16,10,2,velvet);r(-3,-14,6,2,velvet);
    r(0,-22,1,2,gold);r(-4,-16,8,1,gold);
    r(-6,-32,2,4,gold);
    c.restore();
  }
}

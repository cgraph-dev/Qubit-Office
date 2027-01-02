import {roomSprite} from './roomImpact';
import { tools } from '../../world/render/drawingTools';
import { appearanceFromSeed, characterSprite } from '../../art';
import type { AgentInfo } from '../../../../shared/types';

const ink = '#1c3441',
  glass = '#adf6eb',
  gold = '#ffc864';
const galleries = ['supplies', 'aviary', 'tunnel', 'aviary', 'tunnel'];

export function keeperWalk(index: number, p: number) {
  const back = index === 4;
  return { gallery: galleries[index], x: Math.round(20 + 344 * (back ? 1 - p : p)), y: 172, back };
}

export function paintPassage(
  c: CanvasRenderingContext2D,
  t: number,
  index: number,
  p: number,
  a?: AgentInfo,
  mark?: (x: number, y: number) => void,
) {
  const { box: r, oval, stroke } = tools(c);
  const { gallery, x, y, back } = keeperWalk(index, p);
  const tank = gallery === 'tunnel';
  const birds = gallery === 'aviary';
  c.save();
  r(0, 0, 384, 224, tank ? '#124869' : birds ? '#7bc6bd' : '#4b7f7e');
  if (tank) {
    for (let j = 0; j < 20; j++) {
      const u = ((j * 47 + t * 6) % 420) - 30;
      r(u, 0, 14, 144, '#84ffe619');
      r(u + 16, 0, 3, 140, '#a4edff22');
      oval(u, 135 - ((17 * t + 31 * j) % 124), 2, 2, '#acffff88');
    }
    for (let j = 0; j < 13; j++) {
      const u = 409 - ((j * 93 + t * (16 + j)) % 434),
        v = 23 + ((37 * j) % 90) + 4 * Math.sin(t * 3 + j);
      const pigment = [gold, '#ff8366', glass][j % 3];
      oval(u, v, 11, 6, ink);
      oval(u, v, 10, 5, pigment);
      r(u - 2, v - 5, 3, 10, '#fffada');
      r(u - 7, v - 2, 2, 2, ink);
      for (let k = 0; k < 6; k++) r(u+8+k,v-k+Math.sin(t*8+j)*k*.6,1,1+2*k,pigment);
      oval(u+2,v+2,3,1.5+Math.sin(t*8+j),ink);
      r(u-5,v-4,4,1,'#fffee0');
    }
    for (let j = 0; j < 4; j++) {
      const u = j * 112 - 45;
      const arc = 'M' + u + ' 145v-48a102 84 0 0 1 204 0v48';
      stroke(arc, 8, ink);
      stroke(arc, 4, '#529abe');
      stroke(arc, 1, glass);
    }
  } else if (birds) {
    for (let i = 0; i < 32; i++) {
      const u = i * 13;
      oval(u, 125 - (i % 4) * 6, 20, 19, '#236257');
      oval(u, 115 - (i % 4) * 6, 16, 15, '#58a85f');
      r(u, 114 - (i % 3) * 8, 4, 3, gold);
    }
    for (const u of [26, 120, 240, 336]) {
      r(u, 71, 7, 70, '#613a35');
      r(u - 13, 70, 34, 6, '#945e46');
    }
    for (let j = 0; j < 4; j++) {
      const phase = (t + j * 2) % 12;
      const f = Math.max(0, Math.sin(((phase - 6) * Math.PI) / 6));
      const u = [26, 120, 240, 336][j] + (j % 2 ? -72 : 72) * f,
        v = 64 - 41 * f;
      const col = ['#dc4955', '#3ba582', '#44579d', '#ff8d44'][j];
      oval(u, v, 9, 7, ink);
      oval(u, v, 8, 6, col);
      oval(u + 4, v - 6, 5, 5, col);
      r(u + 5, v - 8, 2, 2, ink);
      r(u + 8, v - 5, 6, 3, gold);
      const wing=v-f*7*Math.sin(16*t);
      for(let k=0;k<3;k++) r(u-13-k,v+k,9,1,k===1?gold:ink);
      oval(u-4,wing,6,4,ink);
      oval(u-4,wing,5,3,gold);
      oval(u-6,wing+1,3,1.6,col);
      r(u+5,v-8,1,1,'#fff');
      r(u+7,v-2,3,2,'#ea8733');
    }
    for (let i = 0; i < 384; i += 10) r(i, 0, 1, 140, '#193d4244');
    for (let i = 0; i < 140; i += 10) r(0, i, 384, 1, '#193d4233');
  } else {
    for (let u = 0; u < 384; u += 16) r(u, 0, 1, 140, '#ffffff33');
    for (const u of [24, 246]) {
      r(u, 24, 112, 107, ink);
      r(u + 4, 28, 104, 97, '#61453d');
      for (let j = 0; j < 3; j++) {
        const v = 53 + j * 31;
        r(u, v, 112, 5, '#c7814b');
        for (let i = 0; i < 5; i++) {
          const h = u + 10 + i * 20;
          r(h, v - 16, 14, 16, [gold, '#df7364', '#82bf7c'][j]);
          r(h - 1, v - 19, 16, 4, ink);
          r(h + 2, v - 11, 10, 6, '#fdf1da');
        }
      }
    }
    r(154, 22, 76, 108, ink);
    r(158, 26, 68, 104, '#bc7342');
    r(170, 38, 44, 40, glass);
    r(213, 97, 5, 6, gold);
  }
  for (let v = 140; v < 224; v += 8) {
    r(0, v, 384, 8, '#855645');
    r(0, v, 384, 6, v % 16 === 4 ? '#dca66d' : '#edc48c');
  }
  if (tank || birds) {
    for (let u = 0; u <= 384; u += 24) r(u, 124, 5, 24, ink);
    r(0, 123, 384, 7, ink);
    r(0, 124, 384, 2, gold);
  }
  if (!a) return;
  const sprite = characterSprite({
    appearance: appearanceFromSeed(a.seed, { look: a?.look, parts: a?.parts, sub: a?.kind === 'sub' }),
    pose: 'walk',
    dir: back ? 'left' : 'right',
    frame: Math.floor(t * 8),
  });
  oval(x, y, 9, 3, '#15193155');
  roomSprite(c,a.id,sprite,x,y);
  const bucket = x + (back ? -14 : 7);
  r(bucket, y - 12, 9, 10, ink);
  r(bucket + 1, y - 11, 7, 8, gold);
  r(bucket - 1, y - 12, 11, 2, glass);
  mark?.(x, y);
  c.restore();
}

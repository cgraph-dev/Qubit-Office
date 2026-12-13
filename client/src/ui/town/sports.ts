import { speaker } from './conversation';
import { appearanceFromSeed, characterSprite, poseFrameDuration, type Pose, type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { propSprite } from '../../world/render/props';
import { impact } from './clips';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const blend = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
type C = CanvasRenderingContext2D;
const ink = '#293347',
  white = '#fff4d8';
function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function hoop(c: C, end: number, soccer: boolean) {
  c.save();
  c.translate(192, end ? 273 : 31);
  const r = rect.bind(null, c);
  if (soccer) {
    r(-32, -13, 64, 16, '#192e4455');
    for (let i = -30; i <= 30; i += 5) r(i, -14, 1, 16, '#e3f5e49a');
    for (let i = -14; i <= 2; i += 4) r(-30, i, 60, 1, '#e3f5e49a');
    for (const x of [-32, 30]) r(x, -14, 3, 18, white);
    r(-32, -15, 65, 3, white);
  } else {
    r(-3, -8, 6, 16, ink);
    r(-1, -6, 2, 13, '#8894ab');
    r(-19, -20, 38, 19, ink);
    r(-17, -18, 34, 15, end ? '#768696' : '#dce4da');
    r(-9, -12, 18, 9, ink);
    r(-7, -10, 14, 7, '#8eb3b9');
    if (!end) {
      for (let i = -6; i <= 6; i += 3) r(i, -1, 1, 9, white);
      r(-6, 6, 13, 1, white);
      r(-9, -3, 19, 3, '#da4835');
    }
  }
  c.restore();
}
const gardens = new Map<boolean, HTMLCanvasElement>();
function grounds(soccer: boolean) {
  const old = gardens.get(soccer);
  if (old) return old;
  const tile = document.createElement('canvas');
  tile.width = 384;
  tile.height = 304;
  const c = tile.getContext('2d')!,
    r = rect.bind(null, c);
  r(0, 0, 384, 304, '#559b5e');
  for (let j = 0; j < 1800; j++) r((j * 173) % 384, (j * j * 13) % 307, 2, 1, j % 2 ? '#7aba67' : '#438858');
  for (const x of [85, 298]) {
    for (let y = 26; y < 282; y += 4) r(x, y, 3, 3, ink);
    for (const y of [63, 121, 191]) {
      r(x - 10, y, 22, 47, ink);
      for (let j = 0; j < 4; j++) r(x - 9 + j * 5, y + 2, 4, 43, j % 2 ? '#c48055' : '#f3b573');
      for (const k of [6, 37]) r(x - 10, y + k, 22, 3, '#664354');
    }
    for (const y of [43, 283]) {
      r(x - 2, y - 31, 5, 32, ink);
      r(x - 14, y - 34, 29, 14, ink);
      for (let i = 0; i < 8; i++) r(x - 12 + (i % 4) * 7, y - 32 + Math.floor(i / 4) * 6, 4, 4, white);
    }
  }
  r(103, 21, 178, 262, ink);
  r(105, 23, 174, 258, soccer ? '#58a147' : '#b96c57');
  for (let j = 0; j < 12; j++)
    r(107, 26 + j * 21, 170, 21, j % 2 ? (soccer ? '#81bd52' : '#c37c5f') : soccer ? '#71ad4e' : '#c87f60');
  c.strokeStyle = white;
  c.lineWidth = 2;
  c.strokeRect(112, 31, 160, 242);
  r(111, 151, 162, 2, white);
  c.beginPath();
  c.arc(192, 152, 23, 0, 2 * Math.PI);
  c.stroke();
  for (const end of [0, 1]) {
    c.save();
    c.translate(192, end ? 273 : 31);
    if (end) c.scale(1, -1);
    if (soccer) {
      c.strokeRect(-58, 0, 116, 43);
      c.strokeRect(-34, 0, 68, 16);
      r(-1, 30, 3, 3, white);
    } else {
      r(-25, 1, 50, 53, '#698d91');
      c.strokeRect(-25, 0, 50, 54);
      c.beginPath();
      c.arc(0, 54, 18, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(0, 18, 68, 0, Math.PI);
      c.stroke();
      for (const x of [-68, 68]) r(x - 1, 1, 2, 18, white);
    }
    c.restore();
  }
  hoop(c, 0, soccer);
  gardens.set(soccer, tile);
  return tile;
}
// Time is in seconds. Use one ball for the carry, pass, return, shot and recovery.
export function playAt(s: number, football: boolean) {
  const t = clamp(s / 6) * 6,
    run = clamp(t / 1.6),
    back = clamp((t - 4.6) / 1.4);
  const x = blend(192, 150, run - back),
    y = blend(287, 118, run - back);
  const flight = clamp((t - 3.1) / 0.9),
    jump = football || t >= 3.4 ? 0 : Math.sin(Math.PI * clamp((t - 2.8) / 0.6)) * 10;
  const rimX = football ? 212 : 192,
    rimY = football ? 25 : 29;
  const hand = football ? 4 : 14;
  let bx = x + 8,
    by = y - hand + (football ? 0 : Math.abs(Math.sin(t * Math.PI * 5)) * 10);
  if (t >= 1.6 && t < 2.8) {
    const pass = 1 - Math.abs(t - 2.2) / 0.6;
    bx = blend(158, 236, pass);
    by = blend(118, 166, pass) - hand - (football ? 0 : Math.sin(pass * Math.PI) * 14);
  } else if (t >= 2.8 && t < 3.1) {
    by = 118 - hand - (football ? 0 : clamp((t - 2.8) / 0.3) * 20);
  } else if (t >= 3.1) {
    bx = blend(158, rimX, flight);
    by = blend(football ? 114 : 84, rimY, flight) - Math.sin(Math.PI * flight) * (football ? 9 : 35);
    if (t > 4) {
      const f = clamp((t - 4) / 0.6);
      bx = blend(rimX, 158, f);
      by = blend(rimY, 118 - hand, f) - (football ? 0 : Math.abs(Math.sin(f * Math.PI * 2)) * 13);
    }
    if (t >= 4.6) {
      bx = x + 8;
      by = y - hand;
    }
  }
  return { x, y, jump, bx, by };
}
export function sports(
  c: C,
  football: boolean,
  t: number,
  agent?: AgentInfo,
  partner?: AgentInfo,
  actorSize = 1,
  rest?: { seat: number; time: number; friend?: AgentInfo },
  say?: (side: number, x: number, y: number) => void,
) {
  c.clearRect(0, 0, 384, 304);
  c.save();
  c.beginPath();
  c.roundRect(0, 0, 384, 304, 28);
  c.clip();
  c.drawImage(grounds(football), 0, 0);
  c.restore();
  // Keep the seat rows and court clear as the tree crowns sway.
  for (const x of [24, 55, 329, 360])
    for (let y = 12; y <= 340; y += 31) {
      const tree = propSprite({ kind: x === 24 || x === 360 ? 'pine' : 'tree', x, y, seed: x + y });
      c.save();
      c.translate(x, y);
      c.transform(1, 0, Math.sin(t * 1.7 + x * 0.07 + y * 0.04) * 0.045, 1, 0, 0);
      c.drawImage(tree.canvas, -tree.ax, -tree.ay);
      c.restore();
    }
  const r = rect.bind(null, c),
    { x, y, bx, by, jump } = playAt(t, football);
  function actor(a: AgentInfo | undefined, seed: number, x: number, y: number, pose: Pose, dir: Dir, j = 0) {
    const s = characterSprite({
      appearance: appearanceFromSeed(a?.seed ?? seed, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      }),
      pose,
      dir,
      seated: pose === 'talk' || pose === 'sit',
      frame: Math.floor((t * 1000) / poseFrameDuration(pose)),
    });
    r(x - 7, y - 2, 15, 4, '#21233b52');
    c.save();
    c.translate(Math.round(x), Math.round(y - j));
    c.scale(actorSize, actorSize);
    c.drawImage(s.canvas, -s.ax, -s.ay);
    c.restore();
  }
  if (rest) {
    const col = rest.seat % 2 ? 85 : 298,
      row = [89, 147, 217][Math.floor(rest.seat / 2) % 3];
    const f = Math.min(1, rest.time / 1.5, (6 - rest.time) / 1.5);
    const facing = col === 85 ? 'right' : 'left';
    for (const d of [-1, 1]) {
      if (d === 1 && !partner) break;
      const talking = partner && d === speaker(rest.time - 1.5, 1.5);
      if (talking && f === 1) say?.(d, col, row + d * 14);
      actor(
        d === 1 ? partner : agent,
        55 + d,
        192 + (col - 192) * f,
        282 + (row - 282) * f + (partner ? d * 14 : 0),
        f < 1 ? 'walk' : talking ? 'talk' : 'sit',
        f < 1 ? ((col === 85) === rest.time < 3 ? 'left' : 'right') : facing,
      );
    }
    r(190, 149, 5, 5, white);
    return;
  }
  const cheer = t > 4 && t < 4.6;
  for (const x of [85, 298])
    for (const y of [90, 215])
      actor(undefined, x + y, x, y, cheer ? 'cheer' : 'sit', x < 192 ? 'right' : 'left');
  if (football)
    actor(
      undefined,
      65,
      192 - 19 * Math.sin(Math.PI * clamp((t - 3.2) / 1.4)),
      58,
      t > 3.2 && t < 4.6 ? 'run' : 'stand',
      'down',
    );
  actor(partner, 18, 244, 166, cheer ? 'cheer' : t > 1.8 && t < 2.6 ? 'use' : 'stand', 'left');
  actor(
    agent,
    41,
    x,
    y,
    t < 1.6 || t > 4.6 ? 'run' : cheer ? 'cheer' : t > 2.8 && !football ? 'raise_hand' : 'use',
    t > 4.6 ? 'down' : t > 1.6 && t < 2.8 ? 'right' : 'up',
    jump,
  );
  c.beginPath();
  c.arc(bx, by, 5, 0, 7);
  c.fillStyle = football ? white : '#ff9236';
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1;
  c.stroke();
  if (football) {
    r(bx - 2, by - 2, 4, 4, ink);
    r(bx + 2, by + 2, 2, 2, ink);
  } else {
    r(bx - 4, by, 9, 1, ink);
    r(bx, by - 4, 1, 9, ink);
    if (t >= 4 && t < 4.09) r(183, 28, 19, 2, '#ee5039');
  }
  impact(c, football ? 212 : 192, football ? 25 : 29, t - 4);
  impact(c, 244, 134, t - 4.1, 0.48);
  hoop(c, 1, football);
}

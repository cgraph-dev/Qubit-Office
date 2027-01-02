import {roomSprite} from './roomImpact';
import { expedition, patrol, vaultPath } from './vaultRoute';
import { visitLength } from './excursions';
import { zooVisit } from './zoo';
import { outdoors, outdoorsScene } from './outdoors';
import { sports } from './sports';
import { appearanceFromSeed, characterSprite, poseFrameDuration, type Pose } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { frameAt, ghostOffset } from './effects';

export const stops = [
  'cafe',
  'square',
  'court',
  'zoo',
  'forest',
  'cave',
  'castle',
  'cemetery',
  'dungeon',
  ...outdoors,
] as const;
export type Stop = (typeof stops)[number];
// The stage is 24 × 14 Office tiles. Actors and props share world pixels.
export function paint(
  c: CanvasRenderingContext2D,
  id: Stop,
  t: number,
  elapsed: number,
  agent?: AgentInfo,
  football = false,
  partner?: AgentInfo,
  zooChoice = 0,
  head?: (index: number, x: number, y: number) => void,
  secondsToExit = Infinity,
) {
  const mark = (actor: string, x: number, y: number) => head?.(actor === agent?.id ? 0 : 1, x, y - 28);
  if (id === 'zoo') return zooVisit(c, t, elapsed, zooChoice, agent, (x, y) => head?.(0, x, y - 28));
  if (outdoors.some((o) => o === id))
    return outdoorsScene(c, id, t, elapsed, agent, false, undefined, undefined, partner, undefined, 0, mark);
  if (id === 'court') return sports(c, football, Number.isFinite(elapsed) ? elapsed % 6 : 0, agent, partner, 1, undefined, undefined, 1, false, mark);
  const dark = ['castle', 'cemetery', 'dungeon', 'cave'].includes(id);
  const indoor = ['cafe', 'castle', 'dungeon', 'cave'].includes(id);
  const ink = '#283047',
    gold = '#ffd07e',
    light = '#fff0c8',
    blue = '#6fc9dc';
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 1, '#ffffff55');
    r(x + 1, y + h - 3, w - 2, 2, '#15193144');
  }
  function tree(x: number, y: number) {
    r(x - 12, y, 25, 4, '#141a3440');
    box(x - 3, y - 17, 7, 18, '#935944');
    for (let j = 0; j < 3; j++) {
      const w = 18 - 4 * j;
      box(
        x - w,
        y - 24 - j * 10,
        w * 2,
        17,
        dark ? ['#274054', '#365368', '#487170'][j] : ['#26715e', '#44965d', '#7db653'][j],
      );
      r(x - w + 4, y - 21 - j * 10, 5, 3, '#bdd87155');
    }
  }
  function spark(x: number, y: number, color: string) {
    r(x - 2, y, 5, 1, color);
    r(x, y - 2, 1, 5, color);
  }
  const beat = frameAt(t, 8, 16, true),
    p = frameAt(elapsed, 24, 48, false) / 48,
    active = p >= 0 && p < 1;
  r(0, 0, 384, 224, dark ? '#242039' : indoor ? '#604050' : '#609354');
  for (let y = 0; y < 224; y += 16)
    for (let x = 0; x < 384; x += 16) {
      if (indoor)
        r(x, y, 15, 15, dark ? ((x + y) % 32 ? '#444060' : '#393953') : (x + y) % 32 ? '#cf9162' : '#d99e6c');
      else {
        r(x + ((y * 7 + x) % 13), y + ((x * y + 5) % 13), 3, 2, dark ? '#404061' : '#87b759');
        if ((x + y * 5) % 144 === 0) spark(x + 3, y + 5, dark ? '#786696' : '#f5cb86');
      }
    }
  if (indoor) {
    r(0, 0, 384, 50, ink);
    for (let y = 0; y < 48; y += 8)
      for (let x = -16; x < 384; x += 32) r(x + (y % 16 ? 16 : 0), y, 31, 7, dark ? '#565276' : '#a85e47');
    for (const x of [22, 102, 246, 326]) {
      box(x, 6, 36, 37, '#704655');
      box(x + 3, 9, 30, 30, dark ? '#292944' : '#90d6dd');
      r(x + 17, 10, 2, 28, ink);
      r(x + 4, 23, 28, 2, ink);
      r(x + 5, 10, 8, 3, light);
    }
    for (const x of [0, 376]) box(x, 0, 8, 224, '#72617a');
  } else {
    r(150, 0, 84, 224, dark ? '#524463' : '#dabb8b');
    r(0, 124, 384, 44, dark ? '#524463' : '#dabb8b');
    for (let x = 11; x < 390; x += 31) if (x < 140 || x > 246) tree(x, 44 + (x % 7));
    for (const x of [20, 57, 326, 364]) tree(x, 212);
  }
  const pulse = active ? Math.sin(p * Math.PI) : 0;
  if (id === 'cafe') {
    for (let x = 20; x < 370; x += 44) {
      box(x, 53, 43, 21, '#825242');
      box(x + 4, 56, 35, 13, '#b06946');
      r(x + 18, 60, 6, 2, gold);
    }
    box(17, 45, 350, 13, '#e6bd8b');
    for (const x of [38, 119, 255, 330]) {
      box(x, 33, 16, 15, '#426752');
      for (let j = 0; j < 3; j++) r(x + 2 + j * 5, 25 + j * 2, 4, 10, '#88bd61');
    }
    for (const x of [49, 282])
      for (const y of [100, 167]) {
        for (const a of [-15, 55]) box(x + a, y + 5, 13, 16, '#864846');
        box(x, y, 54, 30, '#f5ddaa');
        r(x + 22, y + 1, 9, 26, '#bd6553');
        for (const a of [6, 36]) box(x + a, y + 7, 11, 11, light);
      }
    box(134, 164, 116, 43, '#975449');
    box(130, 159, 124, 14, '#eac48a');
    box(212, 141, 25, 21, '#69748a');
    box(216, 145, 17, 8, ink);
    for (let j = 0; j < 3; j++)
      r(218 + j * 4 + Math.sin(t * 5 + j) * 2, 135 - ((beat + j * 5) % 16), 2, 5, light);
  } else if (id === 'square') {
    box(100, 58, 184, 55, '#82899b');
    box(106, 63, 172, 43, '#52a9c5');
    for (let i = 0; i < 18; i++) r(110 + ((i * 29 + beat) % 152), 68 + ((i * 13) % 36), 7, 1, '#a4edd8');
    box(182, 33, 20, 58, '#b7b6ab');
    box(156, 31, 72, 13, '#8e9da8');
    for (let i = 0; i < 12; i++) {
      const f = ((i * 3 + beat) % 16) / 16;
      r(192 + (i % 2 ? 1 : -1) * 62 * f, 31 + f * f * 52 - Math.sin(f * Math.PI) * 28, 3, 5, blue);
    }
    if (active && p < 0.55) box(190, 118 - p * 72 - 54 * Math.sin((Math.PI * p) / 0.55), 5, 5, gold);
    if (active && p >= 0.55)
      for (let i = 0; i < 6; i++)
        r(174 + i * 7, 77 - Math.sin(p * 7 + i) * 4, 4, 2, light);
  } else if (id === 'forest') {
    for (const x of [14, 131, 247, 369]) tree(x, 91);
    // Keep the crossing and the route back to the gate clear. The high
    // cabin has its own ladder and viewing platform above the undergrowth.
    function cabin(x: number, y: number) {
      for (let j = 0; j < 8; j++) box(x, y + j * 6, 74, 7, '#ac694d');
      box(x + 11, y + 15, 22, 33, '#603546');
      r(x + 26, y + 31, 3, 3, gold);
      box(x + 41, y + 14, 23, 21, '#ffd786');
      r(x + 51, y + 14, 2, 20, ink);
      r(x + 41, y + 23, 22, 2, ink);
      for (let j = 0; j < 8; j++)
        box(x - 7 + j * 4, y - 3 - j * 3, 88 - 8 * j, 6, '#377371');
    }
    cabin(39, 59);
    box(300, 58, 21, 60, '#895038');
    tree(279, 110);
    tree(343, 117);
    cabin(274, 28);
    box(258, 76, 108, 8, '#b97647');
    for (const u of [263, 280]) box(u, 82, 5, 40, '#bd8850');
    for (let j = 0; j < 6; j++) r(266, 85 + j * 6, 15, 3, gold);
    // Caravan with a striped awning and a folding step.
    box(231, 173, 83, 36, '#f4e3bf');
    box(242, 178, 21, 30, '#af5e45');
    box(273, 180, 32, 15, blue);
    for (let i = 0; i < 10; i++) r(232 + i * 8, 170, 8, 7, i % 2 ? light : '#df6844');
    box(237, 209, 31, 5, '#817486');
    for (const u of [282, 297]) box(u, 204, 11, 11, '#575367');
    // Flames, embers and a pair of rabbits waiting at the trail edge.
    for (let j = 0; j < 10; j++)
      box(105 + Math.cos(j * .63) * 19, 192 + Math.sin(j * .63) * 8, 9, 6, '#85818d');
    for (let j = 0; j < 7; j++) {
      const h = 12 + Math.sin(t * 7 + j) * 5 + 9 * Math.sin(j * .5);
      r(98 + j * 3, 194 - h, 4, h, j % 2 ? '#f27038' : gold);
      spark(100 + j * 3, 165 - ((j * 17 + 22 * t) % 25), gold);
    }
    for (const d of [-1, 1]) {
      const u = 192 + d * (62 + 12 * Math.cos(t * 1.6));
      const v = 109 - Math.abs(Math.sin(t * 4)) * 6;
      box(u - 7, v, 14, 10, light);
      box(u - 5 * d - 5, v - 4, 10, 9, light);
      for (const offset of [-3, 2]) box(u - 5 * d + offset, v - 10, 4, 8, light);
      r(u - 7 * d, v - 1, 2, 2, ink);
    }
    for (let i = 0; i < 15; i++)
      spark(192 + (i * 17 - 117) * (1 - 0.8 * pulse), 80 + 30 * pulse + Math.sin(i + t * 2) * 22, gold);
  } else if (id === 'cave') {
    r(0, 0, 384, 57, '#20233c');
    for (let i = 0; i < 24; i++) box(i * 16, 0, 16, 20 + ((i * 19) % 45), '#444364');
    for (const x of [0, 272]) {
      box(x, 102, 112, 112, '#21496a');
      for (let j = 0; j < 20; j++) r(x + 5 + ((j * 13) % 91), 109 + ((j * 17) % 94), 8, 2, '#4393af');
    }
    for (const x of [34, 67, 93, 154, 182, 214, 287, 323, 348]) {
      const y = x > 120 && x < 240 ? 83 : 120,
        h = 24 + (x % 37);
      for (let j = 0; j < h; j++) {
        const w = Math.min(9, Math.ceil((h - j) / 2));
        r(x - w, y - j, w * 2, 1, pulse > 0.4 ? '#cefff7' : '#4a8ba9');
        r(x, y - j, w, 1, pulse > 0.4 ? '#51e9ef' : '#365785');
      }
      if (pulse > 0.2) spark(x, y - h - 5, light);
    }
  } else {
    if (id === 'cemetery')
      for (let x = 50; x < 366; x += 62) {
        box(x, 65, 21, 35, '#9089a4');
        r(x + 5, 75, 11, 2, ink);
        r(x + 10, 70, 2, 13, ink);
      }
    else {
      box(154, 12, 76, 84, '#73678c');
      box(163, 19, 58, 77, '#211934');
      if (id === 'dungeon') {
        const bottom = 92 - Math.round(64 * pulse);
        for (let x = 166; x < 222; x += 9) box(x, 19, 5, bottom - 19, '#9b95a6');
        box(163, bottom - 5, 58, 6, '#ac754e');
        for (const x of [22, 257]) for (let y = 116; y < 212; y += 16) box(x, y, 105, 14, '#742e37');
      } else
        for (let j = 0; j < 24; j++) {
          const a = (j * Math.PI) / 12 + t;
          r(
            192 + (22 + 20 * pulse) * Math.cos(a),
            57 + (31 + 10 * pulse) * Math.sin(a),
            3 + 4 * pulse,
            3 + 4 * pulse,
            j % 2 ? blue : '#b284fd',
          );
        }
      for (const x of [45, 105, 279, 339]) {
        box(x - 8, 80, 16, 26, '#76728e');
        r(x - 3, 69, 6, 13, gold);
        r(x - 1, 65 - (beat % 4), 3, 11, light);
      }
    }
    if (id === 'castle' || id === 'cemetery') {
      const a = ghostOffset(t),
        x = 243 + a.x - 35 * pulse,
        y = 128 + a.y;
      box(x, y, 20, 22, '#bbf5db');
      r(x + 3, y - 3, 14, 5, '#bbf5db');
      for (let k = 0; k < 4; k++) r(x + k * 5, y + 20, 4, 3 + ((k + beat) % 3), '#bbf5db');
      for (const k of [5, 13]) r(x + k, y + 6, 3, 5, ink);
    }
  }
  const vault = id === 'cave' || id === 'dungeon';
  // The checkpoint and the entrance share the central open aisle in both rooms.
  const result = vault && agent ? expedition(id === 'cave', elapsed) : undefined;
  const path = vault ? vaultPath(agent?.seed ?? 0) : [];
  const step = id === 'forest'
    ? forestWalk(elapsed, agent ? visitLength('forest') : 18)
    : result && patrol(path, elapsed, result.after, !result.state.boss, secondsToExit);
  const feet = step?.y ?? 142;
  const col = step?.x ?? 192;
  if (vault) {
    for (let i=1;i<path.length;i++) {
      const [x,y]=path[i-1], [u,v]=path[i];
      for(let j=0;j<5;j++) {
        const a=x+(u-x)*j/5, b=y+(v-y)*j/5;
        r(a-10,b-4,20,8,'#292442');
        r(a-8,b-3,16,6, j%2?'#534b68':'#655775');
        if (result && result.after >= 2 && i<5) r(a-1,b,2,2,gold);
      }
    }
    for (const x of [144, 240]) {
      box(x - 6, 190, 13, 6, '#917763');
      box(x - 2, 175, 5, 16, '#856364');
      box(x - 6, 166, 13, 13, '#ffb249');
      r(x - 2, 168, 5, 8, '#fff5b4');
      r(x - 7, 164, 15, 3, ink);
      r(x - 4, 161, 9, 3, ink);
    }
  }
  const pose: Pose = step ? step.moving ? 'walk' : id === 'forest' ? 'wait' : result!.after >= 1 && result!.after < 2 ? 'use' : 'stand'
    : active ? (id === 'cafe' ? 'drink' : 'raise_hand') : 'stand';
  if (!agent) return;
  const appearance = appearanceFromSeed(agent.seed, {
    look: agent?.look,
    sub: agent?.kind === 'sub',
    parts: agent?.parts,
  });
  const sprite = characterSprite({
    appearance,
    pose,
    dir: step?.dir ?? 'down',
    frame: Math.floor(((active ? elapsed : t) * 1000) / poseFrameDuration(pose)),
    held: pose === 'drink' ? 'coffee' : 'none',
  });
  head?.(0, col, feet - 28);
  r(col - 9, feet - 1, 18, 3, '#19193155');
  roomSprite(c,agent.id,sprite,col,feet,pose==='wait');
  if (active && !vault && id !== 'forest')
    for (let j = 0; j < 10; j++) {
      const a = j * 0.628 + p;
      spark(192 + Math.cos(a) * p * 61, 121 + Math.sin(a) * p * 40, dark ? blue : gold);
    }
}


// Walk up the clear centre aisle, watch the rabbits, pause by the fire,
// then retrace the same steps before the next courtyard visit.
export function forestWalk(elapsed: number, duration: number) {
  const age = Math.max(0, Math.min(elapsed, duration));
  const back = age > duration / 2;
  const time = Math.min(age, duration - age);
  const x = Math.round(192 - 72 * Math.max(0, Math.min(1, (time - 4) / 2)));
  const y = Math.round(216 - 74 * Math.min(1, time / 2));
  const moving = time < 2 || (time >= 4 && time < 6);
  const dir = time < 2 ? (back ? 'down' : 'up') : time < 4 ? 'up'
    : time < 6 ? (back ? 'right' : 'left') : 'down';
  return {x, y, dir, moving} as const;
}

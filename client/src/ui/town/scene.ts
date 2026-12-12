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
] as const;
export type Stop = (typeof stops)[number];
// The stage is 24 × 14 Office tiles. Actors and props share world pixels.
export function paint(c: CanvasRenderingContext2D, id: Stop, t: number, elapsed: number, agent?: AgentInfo) {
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
  } else if (id === 'court') {
    box(67, 36, 250, 156, '#bf7154');
    for (const x of [75, 307, 191]) r(x, 44, 2, 140, light);
    for (const y of [43, 184]) r(75, y, 234, 2, light);
    for (let i = 0; i < 100; i++)
      r(192 + 23 * Math.sin(i * 0.063), 114 + 23 * Math.cos(i * 0.063), 2, 2, light);
    for (const x of [87, 297]) {
      box(x - 3, 73, 6, 46, '#535571');
      box(x - 17, 61, 34, 21, light);
      box(x - 9, 73, 18, 8, '#d9443c');
      r(x - 6, 75, 12, 3, ink);
    }
  } else if (id === 'square' || id === 'zoo') {
    box(100, 58, 184, 55, '#82899b');
    box(106, 63, 172, 43, '#52a9c5');
    for (let i = 0; i < 18; i++) r(110 + ((i * 29 + beat) % 152), 68 + ((i * 13) % 36), 7, 1, '#a4edd8');
    if (id === 'square') {
      box(182, 33, 20, 58, '#b7b6ab');
      box(156, 31, 72, 13, '#8e9da8');
      for (let i = 0; i < 12; i++) {
        const f = ((i * 3 + beat) % 16) / 16;
        r(192 + (i % 2 ? 1 : -1) * 62 * f, 31 + f * f * 52 - Math.sin(f * Math.PI) * 28, 3, 5, blue);
      }
    } else
      for (let j = 0; j < 4; j++) {
        const x = 120 + 39 * j + Math.sin(t * 3 + j) * 5 + (1.5 - j) * pulse * 18,
          y = 68 + Math.cos(t * 4 + j) * 5;
        box(x, y, 16, 21, ink);
        r(x + 3, y + 7, 10, 12, light);
        r(x + 6, y + 5, 4, 3, gold);
        r(x + 2, y + 20, 5, 2, gold);
        r(x + 10, y + 20, 5, 2, gold);
      }
    if (active && p < 0.55) box(190, 118 - p * 72 - 54 * Math.sin((Math.PI * p) / 0.55), 5, 5, gold);
    if (active && p >= 0.55)
      for (let i = 0; i < 6; i++)
        r(174 + i * 7, 77 - Math.sin(p * 7 + i) * 4, 4, 2, id === 'zoo' ? gold : light);
  } else if (id === 'forest') {
    for (let x = 70; x < 316; x += 40) tree(x, 87 + (x % 3) * 7);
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
  const jump =
    active && id === 'court' ? Math.max(0, Math.sin((p - 0.1) * Math.PI * 5)) * Number(p < 0.3) : 0;
  const pose: Pose = active
    ? id === 'cafe'
      ? 'drink'
      : id === 'court' && p > 0.6
        ? 'cheer'
        : 'raise_hand'
    : 'stand';
  const appearance = appearanceFromSeed(agent?.seed ?? 41, {
    look: agent?.look,
    sub: agent?.kind === 'sub',
    parts: agent?.parts,
  });
  const sprite = characterSprite({
    appearance,
    pose,
    dir: id === 'court' ? 'right' : 'down',
    frame: Math.floor(((active ? elapsed : t) * 1000) / poseFrameDuration(pose)),
    held: pose === 'drink' ? 'coffee' : 'none',
  });
  r(183, 141, 18, 3, '#19193155');
  c.drawImage(sprite.canvas, 192 - sprite.ax, 142 - sprite.ay - Math.round(jump * 8));
  if (id === 'court') {
    const f = active ? Math.min(1, Math.max(0, (p - 0.2) * 2.5)) : 0;
    const x = 205 + 92 * f,
      y =
        active && p > 0.6
          ? 77 + Math.abs(Math.sin((p - 0.6) * Math.PI * 2.5)) * 54
          : 120 - 43 * f - 54 * Math.sin(f * Math.PI);
    if (!active || p < 0.95) {
      box(x - 5, y - 5, 11, 11, '#ff9944');
      r(x, y - 4, 1, 9, ink);
    }
  }
  if (active && id !== 'court')
    for (let j = 0; j < 10; j++) {
      const a = j * 0.628 + p;
      spark(192 + Math.cos(a) * p * 61, 121 + Math.sin(a) * p * 40, dark ? blue : gold);
    }
}

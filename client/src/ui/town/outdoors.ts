import { seat, grounds } from './horticulture';
import { tide } from './waterfront';
import { appearanceFromSeed, characterSprite, poseFrameDuration, type Pose, type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { propSprite } from '../../world/render/props';
import type { ExteriorProp } from '../../world/layout/types';
import { frameAt, ghostOffset } from './effects';

export const outdoors = ['beach', 'pool', 'marina', 'park', 'garden', 'farm'] as const;
export function outdoorsScene(
  c: CanvasRenderingContext2D,
  id: string,
  t: number,
  elapsed: number,
  a?: AgentInfo,
  onMap = false,
  size?: readonly [number, number],
) {
  const ink = '#393246',
    cream = '#fff0c8';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function prop(kind: ExteriorProp['kind'], x: number, y: number) {
    const s = propSprite({ kind, x, y, seed: x + y });
    c.save();
    c.translate(x, y);
    if (kind === 'tree' || kind === 'pine') c.transform(1, 0, 0.045 * Math.sin(x + t * 1.7), 1, 0, 0);
    c.drawImage(s.canvas, -s.ax, -s.ay);
    c.restore();
  }
  function actor(x: number, y: number, pose: Pose, dir: Dir, who = a) {
    const s = characterSprite({
      appearance: appearanceFromSeed(who?.seed ?? 44, {
        look: who?.look,
        parts: who?.parts,
        sub: who?.kind === 'sub',
      }),
      pose,
      dir,
      frame: Math.floor((t * 1000) / poseFrameDuration(pose)),
    });
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (size) c.scale(size[0], size[1]);
    c.drawImage(s.canvas, -s.ax, -s.ay);
    c.restore();
  }
  const u = Math.min(1, elapsed / 5),
    walk = Math.sin(Math.PI * u),
    active = u < 1;
  function waves(y: number) {
    const g = c.createLinearGradient(0, y, 0, 224);
    g.addColorStop(0, '#2cbdbf');
    g.addColorStop(1, '#0e99c7');
    c.fillStyle = g;
    c.fillRect(0, y, 384, 224 - y);
    c.save();
    c.translate(0, y);
    tide(c, 384, 224 - y, t);
    c.restore();
    for (let j = 0; j < 180; j++) {
      const x = (j * 71 + Math.floor(t * 8)) % 384;
      r(x, y + ((j * 19) % (224 - y)), (j % 7) + 2, 1, j % 2 ? '#62c6ca' : '#2486ab');
    }
  }
  function palm(x: number, y: number) {
    for (let j = 0; j < 10; j++) {
      r(x + j / 2, y - j * 4, 7, 5, '#80543c');
      r(x + j / 2 + 1, y - j * 4, 4, 3, '#c38b54');
    }
    for (const d of [-1, 1])
      for (let l = 0; l < 3; l++)
        for (let j = 0; j < 24; j++) {
          const h = y - 36 - Math.sin(j * 0.13) * (8 + l * 4) + j * (0.43 - l * 0.48);
          r(x + 6 + d * j, h + j * 0.1 * Math.sin(t * 2 + x), 2, 6, '#336049');
          r(
            x + 6 + d * j,
            h + j * 0.1 * Math.sin(t * 2 + x),
            2,
            j % 4 ? 4 : 2,
            l % 2 ? '#7db745' : '#56a052',
          );
        }
  }
  if (id === 'beach') {
    r(0, 0, 384, onMap ? 167 : 224, '#edbb73');
    if (!onMap) waves(167);
    for (let x = 0; x < 384; x += 3) {
      const y = 178 + 9 * Math.sin(x / 38 + t * 0.7) + 4 * Math.cos(x / 12);
      r(x, 167, 3, Math.max(1, Math.round(y - 162)), '#efbd76');
      r(x, y, 3, 4, cream);
      r(x, y + 4, 3, 6, '#7fdbd3');
    }
    for (let j = 0; j < 260; j++) r((j * 53) % 384, (j * 31) % 166, 3, 1, j % 2 ? '#ffd88e' : '#d99b61');
    for (const x of [44, 178]) r(x, 31, 2, 113, '#ea7951');
    for (const y of [31, 143]) r(44, y, 136, 2, '#ea7951');
    for (const x of [34, 189]) r(x, 58, 4, 37, ink);
    for (let y = 59; y < 83; y += 5) r(35, y, 156, 1, cream);
    for (let x = 37; x < 192; x += 6) r(x, 59, 1, 22, cream);
    r(34, 58, 159, 3, '#ffffff');
    for (const x of [12, 204, 360]) palm(x, 60);
    r(252, 29, 81, 63, ink);
    r(256, 33, 73, 55, '#ac663c');
    r(259, 39, 67, 26, '#513442');
    for (let i = 0; i < 19; i++) {
      r(242 + i * 5, 12, 6, 25 + (i % 4), '#83472b');
      r(242 + i * 5, 10, 5, 21 + (i % 4), i % 2 ? '#e1ae55' : '#f0ca77');
    }
    for (let i = 0; i < 7; i++) r(267 + i * 8, 54, 4, 9, i % 2 ? '#bcdf92' : '#fc9562');
    r(249, 63, 88, 5, '#ffc47f');
    for (const x of [266, 290, 314]) {
      r(x, 86, 6, 13, ink);
      r(x - 4, 83, 14, 7, '#cd9051');
    }
    prop('parasol', 235, 150);
    prop('parasol', 336, 147);
    for (const x of [220, 321]) {
      r(x, 142, 24, 14, '#dc6072');
      r(x + 4, 142, 3, 14, cream);
    }
    const f = active ? Math.min(1, elapsed / 2.5) : 0;
    const h = Math.sin(f * Math.PI);
    actor(99, 138, f < 0.14 && active ? 'cheer' : 'stand', 'up');
    const other = characterSprite({
      appearance: appearanceFromSeed(902),
      pose: active && f > 0.43 && f < 0.6 ? 'cheer' : 'stand',
      dir: 'down',
      frame: 0,
    });
    c.drawImage(other.canvas, 141 - other.ax, 49 - other.ay);
    const x = 106 + 31 * h,
      y = 121 - 93 * h - 34 * Math.abs(Math.sin(2 * Math.PI * f));
    r(x - 5, y - 4, 10, 9, ink);
    r(x - 4, y - 3, 8, 7, cream);
    r(x - 2, y - 3, 3, 7, '#ef7043');
  } else if (id === 'pool') {
    r(0, 0, 384, 224, '#deccad');
    for (let i = 0; i < 16; i++) r(i * 24, 0, 1, 224, '#b29b8d');
    for (const x of [46, 125, 236, 319]) prop('parasol', x, 43);
    r(22, 51, 340, 154, ink);
    r(24, 53, 336, 150, cream);
    r(30, 59, 324, 138, '#42b5ce');
    for (let j = 0; j < 4; j++) {
      r(42, 72 + j * 34, 299, 2, '#208097');
      for (let x = 32; x < 354; x += 7) r(x, 90 + j * 34, 6, 3, x % 2 ? cream : '#e65c61');
    }
    for (let i = 0; i < 175; i++)
      r(32 + ((i * 137 + Math.floor(t * 9)) % 314), 60 + ((i * 31) % 134), 6, 1, '#93e4e6');
    const x = 55 + 270 * walk;
    c.save();
    c.beginPath();
    c.rect(30, 80, 324, 31);
    c.clip();
    actor(x, 128, 'stand', u < 0.5 ? 'right' : 'left');
    c.restore();
    for (let j = 0; j < 9; j++) r(x - 13 + j * 3, 111 + Math.sin(j + t * 8) * 2, 4, 2, cream);
  } else if (id === 'marina') {
    if (!onMap) waves(0);
    for (let j = 0; j < 13; j++) {
      r(0, j * 7, 143, 6, '#b5794e');
      r(2, j * 7, 135, 1, '#e1a868');
    }
    for (const x of [11, 66, 120]) r(x, 74, 9, 24, ink);
    const x = 107 + 210 * walk,
      y = 130 + ghostOffset(t).y;
    r(x, y - 62, 3, 63, ink);
    for (let i = 0; i < 36; i++) r(x + 4, y - 57 + i, 1 + i, 1, cream);
    actor(x - 11, y, 'stand', u < 0.5 ? 'right' : 'left');
    for (let j = 0; j < 9; j++) r(x - 36 + j, y + j, 80 - j * 2, 1, j < 3 ? '#eb8064' : ink);
    for (let j = 0; j < 4; j++) prop('rock', 42 + j * 85, 193 + (j % 2) * 13);
  } else {
    grounds(c, id);
    for (let x = 11; x < 384; x += 33) {
      if (x < 159 || x > 222) prop('tree', x, 34);
      if (x < 159 || x > 222) prop('pine', x, 232);
    }
    for (const x of [26, 76, 293, 352]) {
      seat(c, x, 186);
      prop('lamp', x + 16, 186);
    }
    if (id === 'farm') {
      r(222, 47, 131, 72, ink);
      r(225, 50, 125, 66, '#aa463b');
      for (let i = 0; i < 22; i++) r(226 + i * 6, 49, 1, 68, '#732e35');
      for (let j = 0; j < 40; j++)
        r(226 - j / 4, 18 + j, 124 + Math.floor(j / 2), 1, j % 6 === 0 ? ink : '#445262');
      r(263, 68, 49, 51, cream);
      r(266, 71, 43, 45, '#723937');
      for (let k = 0; k < 43; k++) {
        r(266 + k, 71 + k, 2, 2, cream);
        r(308 - k, 71 + k, 2, 2, cream);
      }
      for (let j = 0; j < 4; j++) {
        const row = 45 + 20 * j;
        r(16, row, 132, 18, '#523c3d');
        r(17, row + 1, 130, 16, '#a55d3c');
        r(17, row + 1, 130, 2, '#dc9b56');
        r(19, row + 3, 126, 11, '#754633');
        r(18, row + 14, 128, 1, '#eca567');
        for (let i = 0; i < 42; i++) r(20 + ((i * 43) % 122), row + 4 + ((i * 7) % 9), 2, 1, '#a67045');
        for (let i = 0; i < 8; i++) {
          const x = 26 + i * 15,
            y = 50 + j * 20;
          r(x - 1, y + 4, 11, 3, '#493538');
          for (const d of [-1, 1]) {
            r(x + 2 + d * 4, y - 1, 5, 6, '#275738');
            r(x + 3 + d * 4, y - 2, 3, 5, '#72b743');
            r(x + 3 + d * 4, y - 2, 2, 2, '#c7e765');
          }
          if (i !== 5 || j !== 3 || walk < 0.8) {
            r(x + 1, y, 7, 5, ['#bc352e', '#90478b', '#d7d88d', '#df6625'][j]);
            r(x + 2, y - 1, 5, 5, ['#ec5943', '#b76ab3', '#effab0', '#ffb441'][j]);
            r(x + 3, y, 2, 1, cream);
          }
        }
      }
    } else if (id === 'garden') {
      for (let j = 0; j < 14; j++) {
        const a = t * 1.6 + j * 2.4;
        r(287 + Math.cos(a) * 20, 80 + Math.sin(j * 8) * 14, 4, 1, '#b4ffff');
      }
      r(285, 74, 9, 8, '#446a75');
      r(286, 73, 6, 7, '#e1cea8');
      r(282, 71, 14, 3, cream);
      for (let i = 0; i < 10; i++) {
        const f = (t * 1.3 + i / 10) % 1;
        r(288 + (i % 2 ? 1 : -1) * 15 * f, 70 + 12 * f - 16 * Math.sin(f * Math.PI), 2, 3, '#daffff');
      }
      for (let i = 0; i < 5; i++) {
        const a = 40 + i * 19 + Math.sin(t + i) * 11,
          b = 54 + i * 13 + Math.cos(t * 2 + i) * 6;
        const wing = 1 + Math.round(Math.abs(Math.cos(t * 9 + i)) * 2);
        r(a - wing, b, wing * 2 + 1, 2, i % 2 ? '#fffad1' : '#ffa467');
        r(a, b, 1, 3, ink);
      }
    } else {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 6; i++) prop(j % 2 ? 'bush' : 'flowers', 26 + i * 22, 55 + j * 21);
      for (const x of [244, 332]) prop('tree', x, 97);
      for (let j = 0; j < 3; j++) {
        r(231 + j * 10, 90 + j * 7, 114 - 20 * j, 17, '#867d80');
        r(234 + j * 10, 91 + j * 7, 108 - j * 20, 13, '#6dc8cf');
      }
      for (let j = 0; j < 13; j++) {
        const f = (frameAt(t, 16, 24, true) + j) % 24;
        r(287 + Math.sin(j) * f, 94 - 34 * Math.sin(f / 8), 2, 3, cream);
      }
    }
    const x = 189 - 84 * walk;
    actor(
      x,
      149,
      walk > 0.94 && id !== 'park' ? 'use' : active ? 'walk' : 'stand',
      walk > 0.94 ? 'up' : u < 0.5 ? 'left' : 'right',
    );
    if (walk > 0.94 && id === 'garden')
      for (let j = 0; j < 12; j++) r(91 + j * 2, 117 + ((t * 42 + j * 5) % 11), 2, 3, '#84e8ff');
    if (walk > 0.94 && id === 'farm') r(101, 107, 8, 8, '#ffb735');
  }
}

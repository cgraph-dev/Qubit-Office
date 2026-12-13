import { seat, grounds, tools } from './horticulture';
import { tide } from './waterfront';
import { appearanceFromSeed, characterSprite, poseFrameDuration, type Pose, type Dir } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { propSprite } from '../../world/render/props';
import type { ExteriorProp } from '../../world/layout/types';
import { parkLife } from './greenway';
import { ghostOffset } from './effects';

// One transparent scenery layer per site, kept separate from animated tree
// crowns, residents and the hand-picked carrot. Only three IDs reach here.
const scenery = new Map<string, HTMLCanvasElement>();
function landscape(id: string) {
  const cached = scenery.get(id);
  if (cached) return cached;
  const sprite = document.createElement('canvas');
  sprite.width = 384;
  sprite.height = 224;
  const c = sprite.getContext('2d')!;
  const { box: r, oval, stroke } = tools(c);
  const ink = '#393246',
    cream = '#fff0c8';
  const farm = id === 'farm';
  function rail(x: number, y: number, width: number) {
    for (const dy of [-7, -3]) {
      r(x, y + dy, width, 3, '#5b3739');
      r(x, y + dy, width, 1, '#e2af6c');
    }
    for (let i = 0; i <= width; i += 12) {
      r(x + i - 2, y - 11, 5, 12, ink);
      r(x + i - 1, y - 11, 3, 11, '#aa6340');
      r(x + i - 1, y - 11, 3, 2, '#ffdb93');
      r(x + i, y - 7, 1, 1, ink);
    }
  }
  function roses(x: number, y: number, length: number, kind: number) {
    for (let i = 0; i < length; i += 6) {
      const a = x + i,
        b = y + Math.round(Math.sin(i) * 2);
      oval(a, b + 2, 7, 5, '#214c42');
      oval(a, b, 6, 5, '#468738');
      oval(a - 2, b - 2, 4, 3, '#8dc64c');
      const petal = ['#f95575', '#ffac30', '#a576ef'][kind];
      r(a - 1, b - 4, 3, 5, petal);
      r(a - 2, b - 3, 5, 3, petal);
      r(a - 1, b - 3, 2, 1, cream);
      r(a, b - 2, 1, 1, '#ffda56');
    }
  }
  // Leave the central approach and all bench fronts clear.
  for (const x of [26, 76, 293, 352]) seat(c, x, 186);
  rail(3, 211, 144);
  rail(237, 211, 144);
  for (const x of [6, 64, 126, 236, 295, 352]) roses(x, 211, 28, x % 3);
  if (id !== 'park') {
    // Finish the missing paving at the junction, plus individual inlaid stones.
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 5; i++) {
        r(168 + i * 9, 130 + j * 6, i === 4 ? 6 : 9, 6, '#cb9559');
        r(168 + i * 9, 130 + j * 6, i === 4 ? 5 : 8, 5, (i + j) % 3 ? '#edbf85' : '#f6d69d');
      }
    }
    for (let i = 0; i < 27; i++) {
      const x = 5 + i * 14;
      if (x < 165 || x > 211) {
        r(x, 133, 4, 1, '#fff1c8');
        r(x + 4, 161, 4, 1, '#b67e50');
      }
    }
    for (const x of [163, 215])
      for (const y of [63, 94, 125, 181, 207]) {
        oval(x, y + 2, 4, 3, '#275e43');
        oval(x, y, 4, 4, '#598f3e');
        oval(x - 1, y - 2, 2, 2, '#aad555');
      }
  }
  if (farm) {
    // Worn apron and split rails either side of the barn doors.
    for (let i = 0; i < 6; i++) oval(238 + i * 19, 123, 20, 7, '#c79855');
    for (let i = 0; i < 52; i++)
      r(226 + ((i * 67) % 114), 119 + ((i * 13) % 9), 2, 1, i % 2 ? '#eeca82' : '#a66d44');
    rail(222, 127, 24);
    rail(331, 127, 36);
    r(222, 47, 131, 72, ink);
    r(225, 50, 125, 66, '#aa463b');
    for (let i = 0; i < 22; i++) r(226 + i * 6, 49, 1, 68, '#732e35');
    for (let j = 0; j < 40; j++)
      r(226 - j / 4, 18 + j, 124 + Math.floor(j / 2), 1, j % 6 === 0 ? ink : '#445262');
    // A slatted loft vent, glazed stalls and sill shadows break up the barn wall.
    for (const x of [234, 320]) {
      r(x - 2, 72, 23, 26, ink);
      r(x, 73, 19, 21, cream);
      r(x + 2, 75, 15, 16, '#54859a');
      r(x + 2, 75, 15, 5, '#335069');
      r(x + 9, 75, 1, 16, cream);
      r(x + 2, 83, 15, 1, cream);
      r(x - 3, 93, 25, 3, '#e4b47d');
    }
    r(272, 27, 30, 31, ink);
    r(274, 29, 26, 27, '#c24f39');
    for (let j = 0; j < 5; j++) r(277, 32 + j * 4, 20, 2, '#613c39');
    r(269, 55, 36, 3, cream);
    for (const x of [224, 348]) r(x, 58, 3, 59, cream);
    r(263, 68, 49, 51, cream);
    r(266, 71, 43, 45, '#723937');
    for (let k = 0; k < 43; k++) {
      r(266 + k, 71 + k, 2, 2, cream);
      r(308 - k, 71 + k, 2, 2, cream);
    }

    for (const x of [222, 237, 330]) {
      r(x, 108, 14, 11, '#804e28');
      r(x + 1, 108, 12, 9, '#d9932f');
      r(x + 1, 108, 12, 3, '#fadb73');
      for (const d of [3, 10]) r(x + d, 108, 1, 10, '#724634');
      r(x + 5, 113, 3, 1, '#ffe493');
    }
    // Shaded ridge, roof seams and a vane support fixed above the hayloft.
    for (let i = 0; i < 5; i++) {
      const x = 231 + i * 28;
      stroke('M' + x + ' 19l' + (i - 2) * 4 + ' 37', 1, '#8894a8');
    }
    r(216, 57, 144, 3, '#4e3037');
    r(216, 57, 144, 1, cream);
    r(285, 6, 3, 22, ink);
    r(286, 7, 1, 17, '#e2b363');
    // Keep both sides of the irrigation furrows inside their timber borders.
    r(15, 41, 135, 84, '#653c2d');
    for (let j = 0; j < 4; j++) {
      r(16, 60 + j * 20, 132, 3, '#553b34');
      r(16, 61 + j * 20, 132, 1, '#be854f');
    }
    for (const x of [10, 151]) {
      r(x, 39, 4, 85, '#584134');
      for (let y = 37; y < 128; y += 14) {
        r(x - 1, y, 6, 9, ink);
        r(x, y, 4, 7, '#a86641');
        r(x, y, 4, 2, '#ffd18a');
      }
    }
    for (let j = 0; j < 4; j++) {
      const row = 44 + 20 * j;
      for (let a = 0; a < 32; a++) {
        const v = row + ((a * 7 + j) % 3);
        r(18 + a * 4, v, 4, 17, '#73442d');
        r(18 + a * 4, v, 4, 2, '#c38d51');
        r(18 + a * 4, v + 4, 4, 9, '#985f38');
        r(18 + a * 4, v + 14, 4, 1, '#b67b45');
        r(18 + a * 4, v + ((a * 7) % 12), 2, 1, '#e1a868');
      }
      for (let i = 0; i < 8; i++) {
        const x = 28 + i * 15 + ((i * j) % 3),
          y = row + 10 + ((i * 5 + j) % 3);
        r(x - 5, y + 2, 11, 2, '#583728');
        for (const d of [-1, 1]) {
          for (let k = 0; k < 5; k++) {
            const u = x + d * k;
            r(u, y - k, 2, 4, '#255739');
            r(u, y - k, 1, 2, '#90cc39');
            r(u + d, y - k - 5, 2, 3, '#36783c');
            r(u, y - k - 6, 1, 2, '#b3da44');
          }
        }
        if (i === 5 && j === 3) continue;
        if (j === 0) {
          for (const a of [-3, 2]) {
            r(x + a - 1, y - 4 + a / 3, 4, 4, '#a42d26');
            r(x + a - 1, y - 4 + a / 3, 3, 3, '#ff5537');
            r(x + a, y - 4 + a / 3, 1, 1, cream);
          }
        } else if (j === 1) {
          for (let k = 0; k < 6; k++) r(x - 3 + k / 2, y - k, 5 - k * 0.4, 1, '#702664');
          r(x - 1, y - 4, 2, 4, '#c060bc');
          r(x, y - 5, 3, 2, '#72b240');
        } else if (j === 2) {
          for (let k = -3; k <= 3; k++) {
            const width = 9 - Math.abs(k) * 2;
            r(x - width / 2, y - 2 + k, width, 1, k < 0 ? '#d7ef81' : '#7ec450');
          }
          r(x - 1, y - 4, 1, 4, '#549544');
        } else {
          for (let k = 0; k < 6; k++) r(x - 3 + k / 2, y - 3 + k, 7 - k, 1, k < 3 ? '#ffb03f' : '#fc7331');
          r(x - 1, y - 9, 2, 6, '#80c84e');
        }
      }
    }

    for (let i = 0; i < 4; i++) {
      const y = 43 + i * 20;
      r(15, y, 4, 17, '#997149');
      r(16, y, 1, 17, '#d9b677');
      r(146, y, 4, 17, '#997149');
      r(147, y, 1, 17, '#d9b677');
    }
    rail(13, 42, 132);
    // Produce stall beside the lane, with a striped scalloped awning.
    for (const x of [107, 152]) r(x, 174, 3, 19, '#673c32');
    r(105, 185, 52, 9, '#5a3739');
    for (let i = 0; i < 10; i++) {
      r(106 + i * 5, 186, 4, 7, '#be7145');
      r(106 + i * 5, 180, 4, 5, ['#f5b534', '#88c541', '#e95436'][i % 3]);
      r(106 + i * 5, 180, 3, 1, cream);
    }
    for (let i = 0; i < 8; i++) {
      const x = 103 + i * 7;
      r(x, 166, 7, 11, i % 2 ? cream : '#e85736');
      r(x, 174, 7, 4, i % 2 ? '#dca364' : '#ae3342');
      r(x + 1, 178, 5, 1, ink);
    }
  } else if (id === 'garden') {
    // Raised, staggered stone beds with flowering cushions of different heights.
    for (const x of [29, 93])
      for (let i = 0; i < 3; i++) {
        const y = 67 + i * 27;
        r(x - 1, y - 16, 46, 19, '#33603d');
        r(x, y - 15, 44, 16, '#65412f');
        for (let j = 0; j < 5; j++) {
          r(x + j * 9, y - 4, 8, 6, '#ab7862');
          r(x + j * 9, y - 4, 8, 2, '#f7cea1');
          r(x + j * 9 + 1, y - 1, 4, 1, '#c8926c');
        }
        roses(x + 5, y - 12, 36, (i + x) % 3);
        roses(x + 8, y - 9, 31, (i + 1 + x) % 3);
      }
    // Rose arbor over the far end of the garden walk.
    for (const x of [62, 100]) {
      r(x, 25, 5, 23, ink);
      r(x + 1, 26, 3, 21, '#dfa668');
      r(x - 2, 44, 9, 4, '#935648');
    }
    stroke('M64 37C64 8 103 8 103 37', 6, '#5a4239');
    stroke('M64 37C64 8 103 8 103 37', 3, '#ffcd81');
    for (let i = 0; i <= 6; i++) roses(63 + i * 7, 26 - Math.sin(i * 0.52) * 12, 5, i % 2);
    for (const x of [267, 308]) {
      for (let j = 0; j < 4; j++) {
        const a = x + (j % 2) * 4,
          b = 116 + j * 4;
        oval(a, b, 6, 3, '#776452');
        oval(a, b - 1, 5, 2, '#dfba8a');
      }
    }
    for (const x of [222, 339]) roses(x, 122, 33, 0);
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * i) / 8;
      oval(289 + 41 * Math.cos(angle), 80 + 32 * Math.sin(angle), 2, 1.5, '#bc906a');
    }
    oval(289, 80, 10, 5, '#186781');
    oval(289, 79, 9, 4, '#eab783');
    oval(289, 78, 8, 3, cream);
  } else {
    // Rushes follow the pond edge without obstructing the bridge approaches.
    for (const [x, y] of [
      [43, 115],
      [58, 127],
      [144, 122],
      [155, 109],
      [129, 71],
      [61, 75],
    ]) {
      for (let j = 0; j < 4; j++) {
        const a = x + j * 2,
          b = y - 4 - (j % 3) * 3;
        r(a, b, 1, y - b, '#365341');
        r(a - 1, b - 4, 2, 5, '#86482b');
        r(a - 1, b - 4, 2, 1, '#ffc252');
      }
      oval(x + 3, y, 6, 2, '#476a35');
    }
    // Upright piano and stool in the music pavilion.
    r(275, 89, 22, 16, '#372638');
    r(276, 90, 20, 6, '#7c3e36');
    for (let i = 0; i < 10; i++) {
      r(276 + i * 2, 96, 2, 4, cream);
      if (i % 4) r(276 + i * 2, 96, 1, 2, ink);
    }
    r(280, 102, 12, 5, ink);
    r(281, 102, 10, 3, '#c54e45');
    for (const x of [263, 305]) {
      r(x, 87, 1, 6, ink);
      oval(x, 94, 3, 4, '#d6893c');
      oval(x, 93, 2, 3, cream);
    }
    for (const x of [222, 336]) roses(x, 84, 12, 0);
  }
  scenery.set(id, sprite);
  return sprite;
}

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
    if (kind === 'pine') c.scale(0.65, 0.65);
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
      if (id !== 'park' && (x < 159 || x > 222)) prop('tree', x, 41);
      if (x < 159 || x > 222) prop('pine', x, 224);
    }
    for (const x of [26, 76, 293, 352]) {
      prop('lamp', x + 16, 186);
    }
    c.drawImage(landscape(id), 0, 0);
    if (id === 'farm') {
      // Wind vane, galvanized blades and a brass hub.
      c.save();
      c.translate(286, 10);
      c.rotate(t * 1.1);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI * 0.5);
        r(-1, 0, 2, 10, ink);
        r(-2, 3, 4, 7, '#b9d1d6');
        r(-2, 3, 1, 7, cream);
      }
      r(-2, -2, 4, 4, '#c98646');
      r(-1, -1, 2, 2, cream);
      c.restore();
      for (let i = 0; i < 12; i++) {
        const x = 27 + (i % 8) * 15,
          y = 44 + 20 * (i % 4);
        r(x + Math.sin(t * 2 + i) * 2, y, 3, 1, '#c4de61');
      }
      // Hens peck at the grassy strip between the barn and the lane.
      for (let j = 0; j < 3; j++) {
        const a = t * 0.7 + j * 2,
          x = 237 + 42 * j + 12 * Math.sin(a),
          y = 126 + 3 * Math.sin(a * 2);
        const d = Math.cos(a) > 0 ? 1 : -1,
          head = y - (Math.cos(3 * a) > 0.65 ? 2 : 9);
        r(x - 6, y, 13, 2, '#40354566');
        r(x - 3, y - 3, 1, 3, '#c27934');
        r(x + 2, y - 3, 1, 3, '#c27934');
        r(x - 5, y - 7, 10, 6, '#ab7447');
        r(x - 4, y - 8, 8, 6, cream);
        r(x - 6 * d - 1, y - 9, 3, 5, '#efe6cb');
        r(x + 4 * d - 2, head - 3, 5, 6, cream);
        r(x + 4 * d - 1, head - 4, 3, 2, '#bc3b41');
        r(x + 5 * d, head - 1, 1, 1, ink);
        r(x + 7 * d - 1, head + 1, 2, 1, '#ffb63e');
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
      for (const x of [14, 74, 144, 164, 212, 280, 298, 370]) prop('tree', x, 45);
      parkLife(c, t);
      for (let i = 0; i < 8; i++) {
        const x = 225 + i * 16,
          y = 78 + Math.sin(i + t * 2) * 4;
        r(x, y, 2, 2, '#fff291');
      }
      // Enter at the actual park gate, walk to mid-bridge, pause to watch
      // the ducklings, then retrace the same paths to the street.
      const distance = Math.min(1, Math.min(u, 1 - u) / 0.41) * 209;
      const x = 190 - Math.min(95, Math.max(0, distance - 60));
      const y = 209 - Math.min(distance, 60) - Math.max(0, distance - 155);
      const watching = distance >= 209;
      const horizontal = distance > 60 && distance < 155;
      const dir = horizontal ? (u < 0.5 ? 'left' : 'right') : u < 0.5 ? 'up' : 'down';
      actor(x, y, watching || !active ? 'stand' : 'walk', watching ? 'right' : dir);
      return;
    }
    const x = 189 - 84 * walk;
    actor(
      x,
      149,
      walk > 0.94 ? 'use' : active ? 'walk' : 'stand',
      walk > 0.94 ? 'up' : u < 0.5 ? 'left' : 'right',
    );
    if (walk > 0.94 && id === 'garden') {
      r(89, 127, 11, 7, ink);
      r(90, 128, 9, 5, '#4594b0');
      r(86, 125, 5, 3, '#87d5ea');
      for (let j = 0; j < 10; j++) {
        const p = (t * 2 + j / 10) % 1;
        r(87 + 11 * p, 125 - 11 * Math.sin(p * Math.PI) - 6 * p, 1, 2, '#affaff');
      }
    }
    if (id === 'farm') {
      // The picked carrot travels from the actual row to the agent's hand.
      const lift = Math.max(0, Math.min(1, (walk - 0.87) / 0.09));
      const bx = 103 + (x - 12 - 103) * lift,
        by = 112 + 15 * lift;
      r(bx - 1, by - 5, 3, 5, '#75bf43');
      for (let i = 0; i < 6; i++) r(bx - 3 + i * 0.5, by + i, 7 - i, 1, i < 3 ? '#ffb03f' : '#fc7331');
    }
  }
}

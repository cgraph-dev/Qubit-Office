import type { Pose, HeldItem, Dir, FurnitureKind } from '../../art/api';
import { carSprite } from '../../world/render/props';
import { drawScreen } from '../../art';

type Stage = {
  c: CanvasRenderingContext2D;
  r: (x: number, y: number, w: number, h: number, color: string) => void;
  box: Stage['r'];
  line: (x: number, y: number, u: number, v: number, color: string, w?: number) => void;
  disc: (x: number, y: number, r: number, color: string) => void;
  person: (index: number, x: number, y: number, pose: Pose, dir?: Dir, item?: HeldItem) => void;
  prop: (kind: FurnitureKind, x: number, y: number) => void;
  wall: string;
  accent: string;
  t: number;
  p: number;
  approach: number;
  walking: boolean;
  active: boolean;
};
// All positions in the same 384 x 224 stage as the other venue performances.
// p runs from first contact to release. On recall nothing persists offstage.
export function sideRoom(act: string, stage: Stage) {
  const { c, r, box, line, disc, person, prop, wall, accent, t, p, approach: a, walking, active } = stage;
  const ink = '#201d37',
    paper = '#ffedcd',
    gold = '#f9b84c',
    red = '#de4865',
    aqua = '#6fded6',
    wood = '#925339';
  const colors = [aqua, red, gold, '#a9a0ff', paper];
  const progress = (start: number, length: number) => Math.max(0, Math.min(1, (p - start) / length));
  const beat = Math.sin(p * Math.PI);
  function pair(pose: Pose = 'talk', other: Pose = 'read', item: HeldItem = 'none', d = 45, y = 150) {
    for (const i of [0, 1])
      person(
        i,
        192 + (i ? 1 : -1) * (d + 24 * (1 - a)),
        y + 47 * (1 - a),
        walking ? 'walk' : active ? (i ? other : pose) : 'stand',
        i ? 'left' : 'right',
        !i ? item : 'none',
      );
  }
  function rack(x: number, kind: 'bookshelf' | 'filing_cabinet' | 'binder_shelf' = 'bookshelf') {
    for (let j = 0; j < 3; j++) prop(kind, x + j * 34, 58);
  }
  function counter(x: number, y: number, w: number, col = wood) {
    box(x + 3, y + 7, w - 6, 21, col);
    for (let j = 9; j < w - 10; j += 15) r(x + j, y + 11, 2, 14, '#291d3455');
    box(x, y, w, 11, ink);
    r(x + 1, y + 1, w - 2, 6, paper);
    r(x + 1, y + 7, w - 2, 2, gold);
  }
  function file(x: number, y: number, col = paper) {
    box(x, y, 16, 12, col);
    for (let i = 0; i < 3; i++) r(x + 3, y + 3 + i * 2, 9 - i, 1, ink);
  }
  function display(x: number, y: number, w: number, h: number) {
    box(x - 3, y - 3, w + 6, h + 6, wall);
    box(x, y, w, h, ink);
    for (let j = 0; j < 5; j++) r(x + 3, y + 4 + j * 5, w - 6, 1, '#6fded633');
  }
  switch (act) {
    case 'fossils': {
      // Two mirrored cases flank a low central mount. The tour stays below the bones.
      box(107, 4, 170, 54, '#358295');
      disc(194, 24, 16, gold);
      for (let j = 0; j < 15; j++) disc(117 + 10 * j, 50, 5 + Math.sin(j) * 4, '#266568');
      for (const x of [18, 284]) {
        counter(x, 85, 82);
        box(x + 2, 46, 78, 41, '#233c59');
        for (let j = 0; j < 6; j++) {
          const u = x + 12 + j * 11;
          for (const d of [-1, 1]) disc(u + d * 2, 67, 2, colors[j % 5]);
          for (const d of [-1, 1]) disc(u + d * 2, 62, 3, colors[j % 5]);
          r(u - 1, 59, 2, 12, ink);
        }
        r(x + 4, 48, 74, 7, '#adffff55');
        prop('plant_tall', x + 41, 160);
      }
      for (const x of [117, 267]) {
        box(x - 28, 85, 56, 22, wood);
        for (let j = 0; j < 7; j++) {
          const u = x - 20 + j * 6,
            v = 68 + Math.sin(j) * 3;
          line(u, v, u + 7, v + 1, paper, 3);
          line(u, v, u - 2, v + 9, paper, 2);
        }
        disc(x + 22, 65, 6, paper);
        disc(x + 23, 64, 2, ink);
        file(x - 8, 90);
      }
      box(137, 103, 110, 15, wood);
      for (let j = 0; j < 18; j++) {
        const x = 139 + 6 * j,
          y = 80 - Math.sin(j / 6) * 15;
        disc(x, y, 4, paper);
        if (j > 4 && j < 14) line(x, y, x + 2, y + 17, paper, 3);
        if (j === 4 || j === 13) {
          line(x, y, x - 5, 94, paper, 4);
          line(x - 5, 94, x, 104, paper, 4);
        }
      }
      disc(246, 76, 11, paper);
      disc(249, 72, 3, ink);
      file(184, 104);
      for (const x of [52, 332]) {
        disc(x, 194, 29, '#296c81');
        disc(x, 194, 25, '#46afa5');
        for (let j = 0; j < 3; j++) disc(x + 12 * Math.sin(j * 3 + t * 0.3), 185 + j * 9, 6, '#a4d764');
      }
      const u = progress(0.18, 0.56);
      for (const i of [0, 1])
        person(
          i,
          101 + 138 * u + 42 * i,
          156 + 39 * (1 - a),
          walking || (u > 0 && u < 1) ? 'walk' : i ? 'stand' : 'raise_hand',
          u > 0 && u < 1 ? 'right' : 'up',
        );
      break;
    }
    case 'nursery': {
      rack(24, 'binder_shelf');
      rack(287, 'binder_shelf');
      for (const x of [26, 270]) {
        box(x, 84, 86, 67, '#67497e');
        for (let i = 0; i < 12; i++)
          r(x + 3 + (i % 4) * 20, 87 + Math.floor(i / 4) * 20, 19, 19, colors[i % 5]);
        box(x, 34, 81, 18, '#5180a7');
        for (let i = 0; i < 6; i++) disc(x + 9 + 12 * i, 35, 6, colors[i % 5]);
        prop('cafe_table', x + 42, 189);
      }
      pair('use', 'cheer', 'none', 27);
      const n = Math.floor(6 * beat);
      for (let i = 0; i < 6; i++)
        box(i < n ? 185 : 153 + 13 * i, i < n ? 144 - i * 11 : 164, 13, 12, colors[i % 5]);
      break;
    }
    case 'stacks':
    case 'archive':
    case 'records': {
      const library = act === 'stacks';
      for (const x of [28, 157, 285])
        rack(x, library ? 'bookshelf' : act === 'records' ? 'filing_cabinet' : 'binder_shelf');
      for (const x of [52, 332]) {
        prop('floor_lamp', x, 92);
        prop('office_chair', x, 143);
        counter(x - 39, 144, 78);
        file(x - 8, 138);
      }
      pair('read', p > 0.63 ? 'raise_hand' : 'talk', library ? 'book' : 'papers', 29);
      counter(137, 151, 110);
      file(160 + 44 * progress(0.3, 0.4), 146);
      break;
    }
    case 'stars': {
      display(34, 7, 316, 110);
      for (let i = 0; i < 96; i++)
        disc(40 + ((i * 61) % 304), 13 + ((i * 29) % 96), i % 4 ? 0.7 : 1.4, paper);
      disc(192, 63, 12, gold);
      for (let i = 1; i < 5; i++) {
        c.strokeStyle = '#7ed6fa77';
        c.beginPath();
        c.ellipse(192, 63, i * 34, i * 11, 0, 0, Math.PI * 2);
        c.stroke();
        const q = (t * 0.8) / i + i;
        disc(192 + 34 * i * Math.cos(q), 63 + 11 * i * Math.sin(q), 3 + i, colors[i]);
      }
      for (let i = 0; i < 7; i++) prop('armchair', 66 + i * 42, 191);
      for (const i of [0, 1]) person(i, 150 + i * 84, 180, active ? 'sit' : 'stand', 'up');
      break;
    }
    case 'broadcast': {
      display(65, 7, 254, 51);
      for (let i = 0; i < 22; i++) r(77 + 11 * i, 29, 6, 4 + Math.sin(t * 5 + i) * 13, aqua);
      for (const x of [15, 334]) {
        box(x, 6, 35, 23, ink);
        for (let j = 0; j < 4; j++) r(x + 4 + j * 7, 10, 5, 15, paper);
        line(x + 17, 30, x + 17, 90, ink, 3);
      }
      person(0, 192, 103, active ? 'talk' : 'read', 'down', 'papers');
      counter(124, 97, 136, '#35678d');
      file(186, 95);
      for (const y of [177, 185]) r(48, y, 288, 3, ink);
      for (const x of [74 + 84 * beat, 310]) {
        for (const dx of [-13, 0, 13]) line(x, 154, x + dx, 182, ink, 3);
        box(x - 13, 135, 26, 21, '#545072');
        disc(x, 145, 7, ink);
        disc(x, 145, 4, aqua);
        disc(x + 9, 133, 2, x < 200 && active ? red : paper);
      }
      person(1, 74 + 84 * beat, 207, active ? 'use' : 'stand', 'up');
      break;
    }
    case 'birthday': {
      for (let i = 0; i < 23; i++) {
        const q = (Math.PI * i) / 22;
        const x = 192 + 158 * Math.cos(q),
          y = 135 - 117 * Math.sin(q);
        disc(x, y, 13, ink);
        disc(x, y, 12, colors[i % 5]);
        disc(x - 4, y - 4, 3, paper);
      }
      counter(120, 98, 144);
      box(164, 76, 56, 23, red);
      r(166, 77, 52, 6, paper);
      for (let i = 0; i < 5; i++) {
        r(171 + i * 10, 66, 2, 10, aqua);
        if (p < 0.62) disc(172 + i * 10, 64, 2 + Math.sin(t * 8 + i), gold);
      }
      pair(p > 0.62 ? 'cheer' : 'talk', p > 0.62 ? 'cheer' : 'laugh');
      if (p > 0.62)
        for (let i = 0; i < 38; i++)
          r(51 + ((i * 43) % 280), progress(0.62, 0.38) * 176 - (i % 10) * 6, 3, 5, colors[i % 5]);
      break;
    }
    case 'curtain':
    case 'booth': {
      const opera = act === 'curtain';
      box(50, 5, 284, 113, ink);
      if (opera) {
        box(62, 95, 260, 20, wood);
        for (const x of [118, 266]) line(x, 15, 192, 94, '#ffec9855', 20);
        person(
          0,
          93 + a * 99 + 13 * Math.sin(p * 12),
          94 - Math.abs(Math.sin(p * 10)) * 5,
          walking ? 'walk' : p > 0.8 ? 'raise_hand' : 'talk',
        );
        for (let j = 0; j < 2; j++) {
          const w = 142 - 116 * a,
            x = j ? 334 - w : 50;
          r(x, 5, w, 100, '#861d44');
          for (let k = 3; k < w - 2; k += 8) r(x + k, 5, 2, 100, '#ec4564');
        }
        for (let i = 0; i < 6; i++) disc(78 + i * 45, 14, 7, gold);
        box(67, 117, 250, 33, '#513346');
        for (let i = 0; i < 5; i++) {
          const x = 96 + i * 48;
          person(i + 2, x, 146, 'read', 'up', 'papers');
          disc(x + 10, 140, 6, wood);
          line(x + 10, 140, x + 14, 122, gold, 2);
          line(x + 6, 133 + Math.sin(t * 6) * 4, x + 21, 138 + Math.sin(t * 6) * 4, paper);
        }
      } else {
        drawScreen(c, { x: 68, y: 12, w: 248, h: 94 }, 'show', t * 1000, 2);
        line(313, 175, 207, 63, '#fffada22', 16);
        person(0, 346, 190, 'use', 'left');
        box(300, 168, 28, 21, wall);
        for (let i = 0; i < 2; i++) {
          disc(305 + i * 16, 163, 8, ink);
          disc(305 + i * 16 + 4 * Math.cos(t * 6), 163 + 4 * Math.sin(t * 6), 2, paper);
        }
      }
      // Separate ticket window and concessions, with staff behind the sill.
      box(2, 27, 38, 47, wood);
      box(5, 30, 32, 38, ink);
      person(7, 21, 66, 'use');
      r(3, 62, 36, 6, gold);
      box(344, 35, 38, 33, ink);
      for (let j = 0; j < 8; j++) disc(351 + 7 * (j % 4), 44 + 14 * Math.floor(j / 4), 4, colors[j % 5]);
      for (const x of [21, 363]) {
        counter(x - 20, 100, 40);
        for (let j = 0; j < 3; j++) box(x - 15 + 10 * j, 88, 9, 13, j === 1 ? paper : red);
      }
      for (const x of [70, 112, 154, 230, 272]) prop('armchair', x, 194);
      person(1, 154, 184, p > 0.77 ? 'cheer' : 'sit', 'up', 'popcorn');
      break;
    }
    default:
      return serviceRoom(act, stage, { counter, pair, file, rack, display, progress });
  }
  return true;
}
interface Furniture {
  counter: (x: number, y: number, w: number, col?: string) => void;
  pair: (pose?: Pose, other?: Pose, item?: HeldItem, d?: number, y?: number) => void;
  file: (x: number, y: number, col?: string) => void;
  rack: (x: number, kind?: 'bookshelf' | 'filing_cabinet' | 'binder_shelf') => void;
  display: (x: number, y: number, w: number, h: number) => void;
  progress: (start: number, length: number) => number;
}
function serviceRoom(act: string, stage: Stage, { counter, pair, file, rack, display, progress }: Furniture) {
  const { c, r, box, line, disc, person, prop, accent, t, p, approach: a, walking, active } = stage;
  const ink = '#201d37',
    paper = '#ffedcd',
    gold = '#f9b84c',
    red = '#de4865',
    aqua = '#6fded6',
    wood = '#925339';
  const colors = [aqua, red, gold, '#a9a0ff', paper];
  const beat = Math.sin(p * Math.PI);
  switch (act) {
    case 'triage':
    case 'pharmacy':
    case 'staff': {
      const ward = act === 'triage';
      for (const x of [22, 270]) {
        box(x, 10, 92, 42, '#427181');
        for (let j = 0; j < 20; j++) {
          const u = x + 6 + (j % 10) * 8,
            y = 17 + Math.floor(j / 10) * 17;
          r(u, y, 6, 12, paper);
          r(u, y + 4, 6, 4, colors[j % 5]);
        }
        if (ward && x === 270) {
          // Exam alcove with a folding privacy screen, examination chair and monitor.
          for (let j = 0; j < 3; j++) box(x + 62 + j * 9, 55 + j * 4, 10, 66, '#aad4d1');
          prop('armchair', x + 31, 114);
          box(x + 5, 57, 51, 25, ink);
          for (let j = 0; j < 43; j++)
            r(x + 9 + j, 69 + Math.sin(j * 0.5 + t * 4) * (j % 17 < 4 ? 8 : 2), 2, 2, aqua);
        } else if (ward) {
          for (let j = 0; j < 6; j++)
            r(x + 3 + 14 * j, 49, 12, 16 + (j % 2) * 4, j % 2 ? '#91bcbc' : '#aad4d1');
          box(x + 17, 73, 58, 51, paper);
          box(x + 23, 77, 46, 15, '#edfaff');
          r(x + 19, 94, 54, 27, '#58a3d8');
        } else {
          counter(x, 82, 92, '#366383');
          prop(act === 'staff' ? 'coffee_machine' : 'filing_cabinet', x + 46, 84);
        }
        for (let i = 0; i < 2; i++) prop('office_chair', x + 25 + i * 42, 190);
      }
      box(131, 2, 122, 55, ink);
      r(143, 5, 98, 51, '#c4eef4');
      for (const x of [138, 192]) box(x + (x === 138 ? -1 : 1) * 44 * a, 5, 54, 53, '#698fa4');
      if (ward) {
        for (const i of [0, 1])
          person(
            i,
            174 + i * 36,
            199 - a * (81 + 69 * beat),
            walking || active ? 'walk' : 'stand',
            p > 0.5 ? 'down' : 'up',
          );
        person(2, 68, 156, 'read', 'down', 'papers');
        counter(20, 152, 98, '#5794a8');
      } else if (act === 'staff') {
        pair('drink', 'talk', 'coffee');
        prop('cafe_table', 192, 155);
      } else {
        pair('use', 'read', 'box');
        counter(133, 151, 118);
        for (let i = 0; i < 6; i++) box(150 + i * 13, 143, 12, 10, colors[i % 5]);
      }
      break;
    }
    case 'visiting':
    case 'teller':
    case 'hearing':
    case 'concierge': {
      const hotel = act === 'concierge',
        court = act === 'hearing';
      for (const x of [32, 352]) {
        prop('plant_tall', x, 92);
        prop('bench', x, 188);
      }
      box(100, 5, 184, 49, wood);
      if (hotel) {
        for (let i = 0; i < 24; i++) {
          let x = 109 + (i % 12) * 15,
            y = 15 + 19 * Math.floor(i / 12);
          disc(x, y, 3, gold);
          r(x - 1, y, 2, 10, gold);
          r(x, y + 7, 4, 2, gold);
        }
      } else if (court) {
        for (let j = 0; j < 6; j++) box(108 + 29 * j, 10, 23, 42, '#cf985b');
        for (const x of [77, 307]) {
          person(3, x, 122, 'read');
          counter(x - 28, 118, 56);
        }
      } else
        for (let i = 0; i < 3; i++) {
          box(103 + i * 60, 10, 58, 39, ink);
          r(110 + i * 60, 15, 44, 28, '#5492a3');
          r(114 + i * 60, 16, 6, 26, '#c1f8ff66');
        }
      person(1, 192, 103, active ? 'talk' : 'read');
      counter(83, 100, 218, hotel ? '#277b72' : wood);
      if (hotel) {
        disc(222, 99, 6, gold);
        r(213, 101, 18, 3, ink);
        prop('floor_lamp', 107, 99);
      } else if (!court) {
        for (const x of [88, 152, 232, 296]) r(x, 58, 3, 50, ink);
        r(88, 58, 211, 4, ink);
        r(90, 63, 206, 39, '#9ccfff33');
      }
      person(0, 192, 194 - a * 47, walking ? 'walk' : active ? 'use' : 'stand', 'up');
      if (act === 'teller') file(197, 134 - 31 * progress(0.1, 0.65));
      break;
    }
    case 'servers':
    case 'routing':
    case 'analyst':
    case 'patrol':
    case 'storyboard':
    case 'manifest': {
      const art = act === 'storyboard',
        tech = act === 'servers',
        finance = act === 'analyst';
      display(89, 8, 206, 81);
      for (const x of [29, 319]) {
        if (tech) {
          box(x, 11, 36, 118, ink);
          for (let j = 0; j < 9; j++) {
            r(x + 2, 15 + 12 * j, 32, 9, '#354f76');
            r(x + 6, 19 + 12 * j, 14, 2, ink);
            disc(x + 28, 19 + 12 * j, 2, j === 5 && p < 0.65 ? red : aqua);
          }
        } else {
          prop('binder_shelf', x + 18, 66);
          prop('desk_back', x + 18, 132);
          prop('office_chair', x + 18, 165);
        }
      }
      if (act === 'patrol') {
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 3; j++) box(95 + 25 * i, 14 + 23 * j, 21, 19, '#465676');
        const d = progress(0.05, 0.9);
        const x = 117 + Math.min(1, d * 2) * 125;
        line(117, 34, x, 34, gold, 2);
        line(x, 34, x, 34 + 46 * Math.max(0, d * 2 - 1), gold, 2);
        disc(x, 34 + 46 * Math.max(0, d * 2 - 1), 4, aqua);
      } else if (act === 'manifest') {
        for (let i = 0; i < 5; i++) {
          const y = 15 + i * 14;
          r(99, y, 69 + i * 6, 5, paper);
          r(213, y, 35, 5, aqua);
          if (p * 6 > i) line(264, y, 270, y + 5, gold, 2);
          if (p * 6 > i) line(270, y + 5, 279, y - 3, gold, 2);
        }
      } else if (art) {
        for (let j = 0; j < 6; j++) {
          const u = 99 + (j % 3) * 64,
            v = 13 + 36 * Math.floor(j / 3);
          box(u, v, 58, 33, paper);
          if (j > 6 * p) continue;
          disc(u + 11 + j * 5, v + 10, 5, gold);
          line(u + 2, v + 27, u + 28, v + 14, ink, 2);
          line(u + 28, v + 14, u + 54, v + 27, ink, 2);
        }
      } else if (finance) {
        for (let i = 0; i < 23; i++) {
          const y = 53 + 13 * Math.sin(i / 2) - i * 0.5;
          r(100 + 8 * i, y - 10, 1, 24, paper);
          r(98 + 8 * i, y - 5, 5, 12, i % 3 ? red : aqua);
        }
      } else {
        if (!tech)
          for (let j = 0; j < 24; j++) r(100 + ((j * 38) % 183), 20 + ((j * 17) % 59), 12, 2, '#4399b1');
        const y = (j: number) => 43 + Math.cos(j * 2.7) * 21;
        for (let j = 0; j < 6; j++) {
          const u = 110 + 32 * j;
          if (j < 5) line(u, y(j), u + 32, y(j + 1), j < 5 * p ? gold : '#7790bb', 3);
          disc(u, y(j), 6, tech && j === 3 && p < 0.65 ? red : aqua);
          disc(u, y(j), 3, ink);
        }
      }
      pair('read', 'use', 'papers', 32);
      counter(125, 151, 134);
      file(148 + 67 * progress(0.25, 0.5), 145);
      break;
    }
    case 'turnout':
    case 'hoist':
    case 'cycles': {
      const fire = act === 'turnout';
      for (const x of [18, 282]) {
        for (let j = 0; j < 3; j++) {
          box(x + j * 28, 12, 28, 63, '#395577');
          for (let k = 0; k < 3; k++) r(x + 6 + j * 28, 18 + k * 4, 15, 2, ink);
          r(x + 4 + j * 28, 48, 3, 6, paper);
        }
        counter(x, 100, 84);
        box(x + 23, 85, 36, 15, red);
      }
      box(107, 7, 170, 109, ink);
      for (let j = 0; j < 8; j++) box(110, 9 + j * 12, 164, 12, fire && j > 6 - 8 * beat ? ink : '#70758a');
      if (act === 'cycles') {
        for (const x of [161, 223]) {
          disc(x, 108, 19, ink);
          disc(x, 108, 16, paper);
          for (let j = 0; j < 8; j++)
            line(x, 108, x + 16 * Math.cos(t * 2 + j * 0.785), 108 + 16 * Math.sin(t * 2 + j * 0.785), ink);
        }
        for (const [x, y, u, v] of [
          [161, 108, 176, 81],
          [176, 81, 192, 108],
          [161, 108, 192, 108],
          [192, 108, 215, 83],
          [176, 81, 215, 83],
          [215, 83, 223, 108],
        ])
          line(x, y, u, v, red, 4);
      } else {
        // The engine travels straight through its bay. No side-on truck sliding over lockers.
        if (fire) {
          for (const x of [136, 244]) for (let y = 119; y < 220; y += 16) r(x, y, 4, 10, gold);
          const y = 36 + 193 * progress(0.13, 0.74);
          const height = 50 + beat * 10;
          box(156, y, 72, height, red);
          box(160, y + 3, 64, 16, '#a9b5b9');
          for (let j = 0; j < 8; j++) r(165 + 7 * j, y + 5, 3, 12, ink);
          box(159, y + height - 29, 66, 21, '#45627b');
          r(191, y + height - 29, 2, 20, ink);
          for (const x of [160, 212]) {
            box(x, y + height - 8, 12, 6, paper);
            r(x, y + height - 32, 12, 4, Math.sin(t * 7) > 0 ? red : aqua);
          }
          r(154, y + height, 76, 4, ink);
          for (const i of [0, 1])
            person(
              i,
              i ? 286 : 98,
              170 + 42 * (1 - a),
              walking ? 'walk' : 'raise_hand',
              i ? 'left' : 'right',
            );
          break;
        }
        const car = carSprite('taxi', 0, false, 0);
        const x = 192,
          y = 110 - 46 * beat;
        for (const u of [154, 222]) {
          box(u, y + 9, 8, 25 + 46 * beat, red);
          box(u - 7, y + 6, 22, 6, gold);
        }
        c.drawImage(car.canvas, x - 55, y - 42, 110, 55);
      }
      pair('use', 'raise_hand', 'none', 60, 168);
      break;
    }
    case 'mailroom':
    case 'fishmonger':
    case 'groomer':
    case 'florist':
    case 'bakery': {
      for (const x of [28, 284]) {
        box(x, 8, 72, 50, ink);
        if (act === 'groomer' || act === 'fishmonger') {
          r(x + 3, 11, 66, 44, '#4084a9');
          for (let j = 0; j < 3; j++) {
            const u = x + 37 + 17 * Math.sin(t + j),
              v = 20 + j * 13;
            disc(u, v, 5, colors[j]);
            r(u - 9, v - 4, 5, 8, colors[j]);
            r(u + 2, v - 2, 2, 2, ink);
          }
        } else
          for (let j = 0; j < 6; j++)
            box(
              x + 3 + (j % 3) * 22,
              11 + Math.floor(j / 3) * 22,
              21,
              21,
              act === 'bakery' ? wood : colors[j % 5],
            );
        prop('plant_tall', x + 36, 165);
      }
      pair('use', 'talk', 'none', 33, 110);
      counter(95, 109, 194);
      if (act === 'groomer') {
        const u = 192 + beat * 5;
        disc(u, 99, 13, wood);
        disc(u, 94, 9, gold);
        for (const d of [-1, 1]) {
          disc(u + d * 9, 88, 5, wood);
          disc(u + d * 4, 94, 1, ink);
        }
        r(u - 10 + beat * 10, 80, 18, 4, red);
        box(152, 175, 79, 20, aqua);
      } else if (act === 'mailroom') {
        for (let j = 0; j < 3; j++) box(99 + j * 64, 154, 58, 29, colors[j]);
        file(108 + 128 * progress(0, 0.65), 104 + 52 * progress(0.65, 0.25));
      } else if (act === 'florist') {
        for (let j = 0; j < 11; j++) {
          const u = 192 + Math.sin(j * 2) * (24 - 13 * p),
            v = 85 + (j % 3) * 6;
          line(192, 115, u, v, '#3e9957', 2);
          disc(u, v, 5, colors[j % 5]);
          disc(u, v, 2, ink);
        }
      } else {
        if (act === 'bakery') {
          box(112 + 90 * p, 162, 69, 21, wood);
          for (const x of [126, 167]) disc(x + 90 * p, 186, 6, ink);
        } else box(113, 153, 158, 28, '#80cadd');
        for (let j = 0; j < 5; j++) {
          const u = act === 'bakery' ? 123 + j * 12 + 90 * p : 129 + j * 29;
          const v = 107 + 55 * progress(0.16 * j, 0.15);
          disc(u, v, 6, act === 'bakery' ? gold : aqua);
          if (act === 'fishmonger') {
            r(u - 10, v - 4, 5, 8, paper);
            disc(u + 2, v - 2, 1, ink);
          }
        }
      }
      break;
    }
    case 'terrace': {
      r(0, 0, 384, 76, '#efaa8a');
      disc(268, 30, 18, paper);
      for (let i = 0; i < 20; i++) {
        const h = 15 + ((i * 31) % 41);
        box(i * 20, 77 - h, 22, h, '#483959');
        for (let j = 0; j < h - 9; j += 9) r(i * 20 + 5, 82 - h + j, 9, 3, gold);
      }
      r(0, 75, 384, 5, ink);
      for (const x of [36, 348]) prop('plant_tall', x, 101);
      for (const x of [90, 285]) {
        person(x === 90 ? 2 : 3, x, 127, 'sit');
        prop('cafe_table', x, 143);
      }
      person(0, 170 - 55 * beat, 159, active ? 'walk' : 'stand', 'left', 'coffee');
      person(1, 214 + 55 * beat, 159, active ? 'walk' : 'stand', 'right', 'water');
      break;
    }
    default:
      return false;
  }
  return true;
}

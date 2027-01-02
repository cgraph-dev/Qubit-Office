import {roomSprite} from './roomImpact';
import { gesture } from './gestures';
import { cityEffect } from './cityEffect';
import { appearanceFromSeed, characterSprite, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import type { Trail } from './fantasyRoute';
import { dragon } from './sky';

export function paintTrail(
  c: CanvasRenderingContext2D,
  trail: Trail,
  t: number,
  actor: AgentInfo | undefined,
  friend: AgentInfo | undefined,
  night: number,
  mark: (i: number, x: number, y: number) => void,
) {
  const { room, p, x, contact, gate, walking, plate, souvenir } = trail;
  const ink = '#19182f',
    gold = '#ffd477',
    cyan = '#90fff1',
    rose = '#ec7d91',
    stone = '#695984';
  const woods = ['garden', 'wood', 'chapel', 'crypt'].includes(room);
  const sky = ['roof', 'bazaar', 'glass', 'stars', 'haven'].includes(room);
  const damp = ['falls', 'lake', 'bridge', 'flood'].includes(room);
  const under = ['mine', 'mushroom', 'notes', 'beam', 'den', 'mirror', 'treasure'].includes(room) || damp;
  const dark = night > 0.15;
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 2, w - 4, 2, '#ffffff3b');
    r(x + 2, y + h - 5, w - 4, 3, '#20173966');
  }
  function line(x: number, y: number, u: number, v: number, color: string, width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function gem(x: number, y: number, color: string, k = 1) {
    for (let j = -5; j <= 5; j++) {
      const w = (6 - Math.abs(j)) * k;
      r(x - w, y + j * k, 2 * w, k, color);
    }
    r(x - 2 * k, y - 2 * k, k, 3 * k, 'white');
  }
  function candle(x: number, y: number, on = true) {
    box(x - 3, y - 14, 7, 15, '#efe0c5');
    if (on) {
      r(x - 10, y - 26, 21, 21, '#ffb04133');
      gem(x, y - 17 + Math.sin(9 * t + x), gold);
    }
  }
  function ghost(x: number, y: number) {
    y += 4 * Math.sin(5 * t + x / 16);
    r(x - 8, y - 32, 16, 6, cyan);
    r(x - 11, y - 28, 22, 22, cyan);
    for (let i = 0; i < 3; i++) r(x - 11 + i * 8, y - 8, 6, 6, cyan);
    for (const d of [-1, 1]) r(x + d * 5, y - 24, 3, 5, ink);
  }
  function chest() {
    box(181, 124, 39, 23, '#b36844');
    box(181, 116 - 14 * contact, 39, 11, gold);
    if (contact > 0.6) gem(200, 114 - 14 * contact, cyan, 2);
    r(198, 126, 5, 9, gold);
  }
  c.save();
  c.imageSmoothingEnabled = false;
  const wall = woods ? (dark ? '#3a526e' : '#8bd2d8') : sky ? '#2a2a57' : under ? '#263751' : '#452e54';
  r(0, 0, 384, 224, wall);
  if (sky || woods) {
    for (let j = 0; j < 52; j++) r((j * 97) % 384, (j * 31) % 100, 2, 2, '#ffffff88');
    r(294, 17, 28, 28, gold);
    if (sky || dark) r(288, 14, 25, 26, wall);
    if (woods)
      for (let j = 0; j < 12; j++) {
        const u = j * 34;
        r(u, 70, 7, 65, '#614256');
        for (let i = 0; i < 18; i++)
          r(u - i, 32 + 4 * i + (j % 3) * 9, 8 + 2 * i, 4, dark ? '#1f4652' : '#397d68');
      }
  } else if (under) {
    for (let j = 0; j < 24; j++)
      for (let i = 0; i < 9; i++)
        r(j * 16 + i, i * (2 + (j % 5)), 18 - 2 * i, 7, i % 3 ? '#3c5066' : '#566481');
  } else {
    for (let y = 0; y < 130; y += 12)
      for (let u = -16; u < 384; u += 32) box(u + (y % 24), y, 32, 12, '#614465');
    for (const u of [18, 339]) box(u, 0, 26, 132, stone);
  }
  const floor = woods ? '#38645a' : damp ? '#225882' : under ? '#38465a' : '#5f4564';
  r(0, 130, 384, 94, floor);
  for (let j = 0; j < 65; j++)
    r((j * 91 + (damp ? t * 14 : 0)) % 384, 130 + ((j * 31) % 94), 14, 2, '#ffffff20');
  const road = woods ? '#ae8264' : under ? '#637489' : '#a34e66';
  for (let i = 0; i < 16; i++) {
    if (room === 'bridge' && i >= 8 && i < 14 && i - 7 > gate * 6) continue;
    box(i * 24, 145, 24, 31, road);
  }
  for (const u of [24, 94, 274, 344]) {
    box(u - 4, 107, 9, 38, stone);
    candle(u, 108, room === 'garden' ? dark || x >= u : true);
  }
  if (['falls','notes','beam','mine','lake','wood'].includes(room)) {
    for (const u of [44, 313]) {
      r(u, 44, 2, 29, ink);
      box(u-7, 73, 16, 20, ink);
      r(u-4, 76, 10, 14, gold);
      r(u-2, 80 + Math.round(2*Math.sin(t*4+u)), 6, 8, '#fff8cf');
      r(u, 75, 2, 16, '#714333');
      discLantern(u+1, 84);
    }
  }
  function discLantern(u:number,v:number) {
    c.fillStyle = '#ffcb5925';
    c.beginPath();
    c.arc(u,v,20,0,Math.PI*2);
    c.fill();
  }
  const moving = Math.sin(4 * t);
  switch (room) {
    case 'garden':
      // The procession lights the keep, then the iron gates part for the party.
      box(132, 66, 122, 70, stone);
      for (const u of [135, 192, 249]) {
        const top = u === 192 ? 35 : 57;
        box(u - 15, top, 30, 134 - top, stone);
        for (let j = 0; j < 17; j++) {
          r(u - j, top - 31 + j * 2, j * 2 + 2, 3, '#37264f');
          r(u - j, top - 31 + j * 2, j + 1, 2, '#744789');
        }
        for (const d of [-7, 4]) box(u + d, top + 8, 6, 17, contact > 0.4 ? gold : ink);
      }
      box(171, 83, 42, 54, ink);
      for (const d of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const u = 192 + d * (2 + i * 5 + gate * 21);
          r(u, 86, 2, 49, '#9280ae');
          r(u, 88, 2, 3, gold);
        }
        for (const v of [100, 123]) r(192 + d * (11 + gate * 21) - 10, v, 21, 3, stone);
        if (gate) {
          const gx = 192 + d * (36 + 32 * gate), gy = 119 - gate * 36;
          cityEffect(c, 'ghost.appear', gx, gy, (p - .404) * 8 / 3, .45, !t);
          ghost(gx, gy);
        }
      }
      for (let i = 0; i < 14; i++) {
        const u = i * 29, height = 5 + 13 * Math.min(1, Math.max(0, (x - u) / 24));
        r(u, 212 - height, 2, height, '#83bd72');
        gem(u, 212 - height, i % 2 ? rose : gold, height / 18);
      }
      break;
    case 'chapel':
    case 'crypt':
      box(136, 54, 132, 81, stone);
      for (let i = 0; i < 18; i++) r(128 + i * 4, 54 - i * 3, 148 - i * 8, 4, '#423551');
      box(182, 80, 40, 58, ink);
      if (room === 'chapel') {
        const u = 202 + contact * 12 * moving;
        line(202, 60, u, 83, gold);
        box(u - 9, 78, 18, 19, gold);
        r(u - 13, 95, 26, 5, gold);
        if (contact) for (const d of [-1, 1]) line(u + d * 17, 85, u + d * 26, 80, gold);
      }
      ghost(room === 'crypt' ? Math.min(205, x + 34) : x + 34, 144);
      break;
    case 'portrait':
      for (const u of [80, 170, 260]) {
        box(u, 31, 52, 71, gold);
        box(u + 5, 36, 42, 61, ink);
        const offset = x > u ? 5 : -5;
        box(u + 10, 75, 32, 18, stone);
        box(u + 13, 48, 26, 28, '#edc3a9');
        for (const d of [-1, 1]) r(u + 25 + offset + 5 * d, 59, 3, 5, ink);
      }
      ghost(x - 25, 158);
      break;
    case 'library':
      box(173, 32, 106, 108, ink);
      for (let i = 0; i < 10; i++) box(185 + i * 8, 132 - i * 9, 33, 9, stone);
      for (const u of [48, 174 + 112 * contact]) {
        box(u, 33, 99, 108, '#865449');
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 10; j++)
            box(u + 5 + j * 9, 39 + i * 25, 8, 21, [rose, stone, gold, '#469892'][(i + j) % 4]);
      }
      box(178, 120, 14 + 14 * contact, 17, gold);
      ghost(Math.min(151, x - 21), 145);
      break;
    case 'lab':
    case 'supper':
      box(116, 109, 168, 26, '#995954');
      for (let i = 0; i < 5; i++) {
        const u = 132 + i * 34;
        if (room === 'lab') {
          box(u, 82, 9, 20, cyan);
          box(u - 6, 92, 21, 17, i % 2 ? rose : cyan);
          r(u, 70 - ((23 * t + i * 13) % 30), 4, 4, cyan);
        } else {
          candle(u, 109);
          r(u - 10, 112, 21, 4, 'white');
        }
      }
      break;
    case 'ball':
      for (const u of [94, 192, 290]) {
        const v = u + 10 * moving;
        line(u, 0, v, 62, gold);
        box(v - 31, 61, 62, 7, gold);
        for (const d of [-24, 0, 24]) candle(v + d, 62, !!contact);
        if (contact) ghost(v + 22 * moving, 125 + 12 * Math.cos(4 * t));
      }
      break;
    case 'vault':
    case 'treasure':
      chest();
      break;
    case 'roof':
      for (let i = 0; i < 9; i++) box(i * 46, 96, 26, 37, stone);
      break;
    case 'mirror':
    case 'beam':
    case 'bridge': {
      const u = 182;
      box(145, 155, 37, plate ? 4 : 9, plate ? cyan : rose);
      if (friend) box(96, 165, 32, trail.helperPlate ? 4 : 8, trail.helperPlate ? cyan : rose);
      line(18, 96, u, 96, gold);
      const a = (1 - contact) * 1.5;
      line(u, 96, u + 100 * Math.sin(a), 96 - 70 * Math.cos(a), gold);
      line(u - 12, 96 + 12 - 24 * contact, u + 12, 96 - 12 + 24 * contact, cyan, 6);
      gem(u, 26, gate ? cyan : rose);
      if (room === 'mirror') for (let j = 0; j < 4; j++) box(264 + j * 9, 20 - 146 * gate, 7, 146, stone);
      break;
    }
    case 'notes':
      if (p >= 0.32 && p < 0.6) {
        const strike = Math.min(2, Math.floor((p - 0.32) / 0.08));
        line(172, 137, 180 + strike * 28, 111 - strike * 7, gold, 3);
      }
      for (let i = 0; i < 3; i++) {
        const u = 180 + i * 28;
        gem(u, 111 - i * 7, [cyan, gold, rose][i], 3);
        if (p > 0.32 + i * 0.08) {
          const y = 65 - 45 * (p - 0.32 - i * 0.08);
          r(u, y, 8, 6, cyan);
          r(u + 6, y - 15, 2, 17, cyan);
        }
      }
      break;
    case 'mine':
    case 'flood':
      for (const u of [54, 303]) {
        for (const d of [0, 20]) r(u + d, 0, 5, 136, '#c58150');
        for (let j = 0; j < 12; j++) r(u, j * 12, 24, 4, gold);
      }
      if (room === 'mine') for (const v of [151, 166]) r(0, v, 384, 4, ink);
      break;
    case 'lake':
      r(0, 64, 384, 81, '#256a89');
      for (let j = 0; j < 42; j++) r((j * 47 + t * 9) % 384, 70 + (j * 17) % 70, 18, 2, '#85daca88');
      for (const u of [46, 294]) {
        gem(u, 60, cyan, 3);
        for (let j = 0; j < 9; j++) r(u - 9 + 3 * Math.sin(t * 3 + j), 79 + j * 6, 18, 3, '#77fff766');
      }
      break;
    case 'mushroom':
      for (let i = 0; i < 7; i++) {
        const u = 32 + i * 54;
        r(u, 94, 9, 39, '#fce5cc');
        box(u - 14, 83, 37, 17, rose);
        r(u, 89, 6, 5, 'white');
      }
      // A capling peeks from the patch before following the visitors.
      const cap = 210 + 12 * moving;
      box(cap - 11, 120, 23, 22, cyan);
      box(cap - 16, 110, 33, 16, rose);
      for (const d of [-1, 1]) r(cap + d * 5, 130, 3, 4, ink);
      break;
    case 'den':
    case 'haven':
      dragon(c, 211, 91 + 8 * moving, t, 1.65);
      break;
    case 'bazaar':
    case 'glass':
    case 'stars': {
      const y = room === 'stars' ? 10 * moving : 0;
      box(112, 38 + y, 164, 92, room === 'glass' ? '#58b796' : '#68588d');
      for (let i = 0; i < 8; i++) {
        const u = 116 + i * 20;
        if (room === 'glass') {
          r(u, 40, 2, 86, cyan);
          gem(u + 8, 114 - contact * 45, rose);
        } else if (room === 'stars') {
          if (i) continue;
          line(183, 108 + y, 224, 70 + y, gold, 10);
          // Fit the cave crystal to the telescope, then illuminate a constellation.
          gem(169 + 57 * contact, 131 + (y - 63) * contact, cyan);
          if (contact === 1) {
            line(226, 68 + y, 280, 20, '#90fff155', 12);
            const stars = [[280, 20], [299, 34], [322, 20], [338, 42], [355, 29]];
            for (const [j, [sx, sy]] of stars.entries()) {
              if (p < .46 + .035 * j) break;
              if (j) line(stars[j - 1][0], stars[j - 1][1], sx, sy, cyan, 1);
              gem(sx, sy, gold, .7);
            }
          }
        } else {
          box(u, 33, 20, 28, i % 2 ? rose : gold);
          box(u, 108, 20, 22, '#9e6146');
          gem(u + 10, 102, [gold, rose, cyan][i % 3]);
        }
      }
      break;
    }
  }
  // A jewel opens the onward arch only after it joins the traveller's collection.
  if (['bazaar', 'glass', 'stars', 'haven'].includes(room)) {
    const tone = [rose, cyan, gold, 'white'][Math.max(0, souvenir - 1)];
    box(337, 84, 45, 80, stone);
    box(342, 91, 35, 73, ink);
    if (p >= 0.46) {
      gem(359, 85, tone);
      for (let j = 0; j < 5; j++) r(342, 97 + ((t * 44 + j * 13) % 65), 35, 3, tone);
    } else for (let j = 0; j < 4; j++) box(344 + j * 9, 91, 5, 73, stone);
  }
  if (souvenir) {
    for (let i = 0; i < souvenir; i++) gem(20 + i * 19, 18, [rose, cyan, gold, 'white'][i]);
  }
  function visitor(a: AgentInfo | undefined, i: number, u: number, v: number) {
    if (!a) return;
    const stride = room === 'library' && u > 166 && walking
      ? gesture('climb', 'up', ((u - 166) / 46) % 1) : undefined;
    if (room === 'library' && u > 166) {
      const climb = (u - 166) / 206;
      u = Math.round(166 + 102 * climb);
      v = Math.round(v - 27 * Math.min(1, climb * 6) - 9 * Math.floor(climb * 9));
    }
    const pose = room === 'mine' && !i ? 'sit' : walking ? 'walk' : room === 'library' ? 'read' : 'raise_hand';
    const s = characterSprite({
      appearance: appearanceFromSeed(a.seed, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      }),
      pose,
      dir: room === 'library' && u > 166 ? 'up' : 'right',
      held: pose === 'read' ? 'book' : 'none',
      frame: stride?.frame ?? Math.floor((1000 * t) / poseFrameDuration(pose)),
    });
    v -= stride?.lift ?? 0;
    mark(i, u, v - 28);
    roomSprite(c,a.id,s,u,v,pose==='sit');
  }
  visitor(actor, 0, x, room === 'mine' ? 147 : 159);
  if (friend)
    visitor(friend, 1, Math.round(p < 0.25 ? 448 * p : p < 0.64 ? 112 : 112 + 720 * (p - 0.64)), 169);
  if (room === 'mine') {
    box(x - 18, 144, 36, 16, stone);
    for (const d of [-10, 10]) box(x + d - 4, 158, 8, 8, ink);
  }
  if (room === 'falls')
    for (let i = 0; i < 16; i++) {
      const u = 134 + i * 8;
      r(u, 0, 8, 177, '#5edbea66');
      r(u, (116 * t + i * 41) % 157, 3, 21, '#ffffffba');
      r(u - 2, 177 + moving, 12, 5, cyan);
    }
  c.restore();
}

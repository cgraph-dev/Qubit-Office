import { stationLight } from './stationTrim';
import type { Department } from '../layout/departments';
import { recital } from './performance';
import { FURNITURE, TILE } from '../../art/api';
import type { AreaLayout } from '../layout/types';
import type { FurnVis } from './scene';
import { finishes, type Finish } from '../layout/roomStyle';

type C = CanvasRenderingContext2D;
const ink = '#30283e',
  brass = '#ffc465',
  ivory = '#fff2c0';

/** Choose an authored pixel variant from the room's district language. */
export function styledFurnitureVariant(kind: FurnVis['kind'], current: string | undefined, style: Finish): string | undefined {
  if (current?.startsWith('rock:')) return current;
  if (kind === 'plant_small') {
    return ({ coast: 'flower', grove: 'fern', theatre: 'flower', studio: 'succulent', crystal: 'succulent', transit: 'fern', civic: 'fern', hearth: 'flower' } as const)[style];
  }
  if (kind === 'plant_tall') {
    return ({ coast: 'palm', grove: 'monstera', theatre: 'ficus', studio: 'bonsai', crystal: 'bonsai', transit: 'ficus', civic: 'ficus', hearth: 'monstera' } as const)[style];
  }
  if (kind === 'office_chair' || kind === 'office_chair_front') {
    return ({ coast: 'blue', grove: 'green', theatre: 'red', studio: 'gray', crystal: 'gray', transit: 'black', civic: 'blue', hearth: 'red' } as const)[style];
  }
  return current;
}

// Grounded accents share the existing footprints, including movable desks.
export function roomFinish(c: C, area: AreaLayout) {
  const { x, y, w, h } = area.rect;
  c.save();
  c.translate(x * TILE, y * TILE);
  if (!area.ground && area.kind !== 'corridor') {
    const trim = area.kind === 'restroom' ? '#367281' : area.floorTint || '#72494c';
    for (const side of [7, w * TILE - 9]) {
      c.fillStyle = '#35253835';
      c.fillRect(side - 2, 12, 6, h * TILE - 24);
      c.fillStyle = trim;
      c.fillRect(side, 12, 2, h * TILE - 24);
      for (let j = 20; j < h * TILE - 12; j += 32) {
        c.fillStyle = ink;
        c.fillRect(side - 1, j, 4, 5);
        c.fillStyle = brass;
        c.fillRect(side, j + 1, 2, 3);
      }
    }
    const shade = c.createLinearGradient(0, 0, 0, 52);
    shade.addColorStop(0, '#1b142c66');
    shade.addColorStop(1, '#1b142c00');
    c.fillStyle = shade;
    c.fillRect(0, 0, w * TILE, 52);
    // Regal filigree sits in the floor cache, below furniture and visitors.
    // It gives every room a distinct jewel-box finish without changing sprite
    // footprints or the original pixel-art silhouettes.
    const gold = area.floorTint || '#f4c96b';
    const cyan = '#78e6e2';
    const corners = [[12, 34], [w * TILE - 13, 34], [12, h * TILE - 30], [w * TILE - 13, h * TILE - 30]] as const;
    for (const [cx, cy] of corners) {
      c.fillStyle = gold;
      c.fillRect(cx - 4, cy, 9, 1);
      c.fillRect(cx, cy - 4, 1, 9);
      c.fillStyle = cyan;
      c.fillRect(cx, cy, 2, 2);
    }
    c.fillStyle = gold;
    c.fillRect(w * TILE / 2 - 10, 29, 20, 1);
    c.fillRect(w * TILE / 2 - 5, 27, 10, 1);
  }
  for (const f of area.furniture) {
    const def = FURNITURE[f.kind];
    if (!def.blocks) continue;
    const px = (f.tx - x) * TILE + (f.dx ?? 0),
      py = (f.ty - y + def.footprint.h) * TILE + (f.dy ?? 0);
    const width = def.footprint.w * TILE;
    if (f.variant?.startsWith('department:') || f.variant?.startsWith('rock:department:')) {
      const left = px + width / 2 - 48;
      const tone = area.ground === 'rock' ? '#be97ff' : area.floorTint || brass;
      c.fillStyle = '#21192e36';
      c.fillRect(left, py - 11, 99, 13);
      c.fillStyle = '#21192e48';
      c.fillRect(left + 4, py - 7, 89, 6);
      if (!area.ground) {
        c.fillStyle = tone;
        for (const side of [left - 3, left + 88]) {
          c.fillRect(side, py + 3, 11, 2);
          c.fillRect(side === left - 3 ? side : side + 9, py - 4, 2, 8);
        }
      }
      continue;
    }
    c.fillStyle = '#24133224';
    c.fillRect(px + 2, py - 5, width, 7);
    c.fillStyle = '#231a342d';
    c.fillRect(px + 2, py - 3, width - 4, 4);
  }
  c.restore();
}

// Small ambient loops stay below people, speech, and foreground furniture.
export function roomAir(c: C, a: AreaLayout, t: number, daylight = 0) {
  if (a.kind === 'corridor') return aisleLights(c, a, t);
  const w = a.rect.w * TILE,
    h = a.rect.h * TILE;
  const phase = a.rect.x * 13 + a.rect.y * 7;
  const stone = a.ground === 'rock',
    green = a.ground === 'grass';
  const shore = a.ground === 'sand' || a.ground === 'pier' || a.ground === 'pool';
  c.save();
  c.translate(a.rect.x * TILE, a.rect.y * TILE);
  // Project the actual window panes onto the floor before drawing furniture.
  if (!a.ground && daylight > 0) {
    for (const item of a.wallItems) {
      if (item.kind !== 'window' || item.on === 'south') continue;
      const x = item.cx - a.rect.x * TILE;
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.translate(x, 12);
      const slant = (x < w / 2 ? 1 : -1) * (0.18 + 0.28 * (1 - daylight));
      c.transform(1, 0, slant, 1, 0, 0);
      c.globalAlpha = daylight * (0.25 + 0.035 * Math.sin(t * 0.7 + phase));
      const light = c.createLinearGradient(0, 0, 0, 82);
      light.addColorStop(0, '#fff3bb');
      light.addColorStop(1, '#fff3bb00');
      c.fillStyle = light;
      for (const pane of [-18, 1]) {
        c.fillRect(pane, 0, 17, 26);
        c.fillRect(pane, 29, 17, 53);
        c.fillStyle = '#fff7d3';
        for (let i = 0; i < 6; i++) {
          const u = t * 0.14 + i * 0.618;
          c.globalAlpha = daylight * 0.55 * Math.sin(Math.PI * (u % 1));
          c.fillRect(pane + 7 + 5 * Math.sin(i + t * 0.57), 70 - 60 * (u % 1), 1.2, 1.2);
        }
        c.globalAlpha = daylight * (0.25 + 0.035 * Math.sin(t * 0.7 + phase));
        c.fillStyle = light;
      }
      c.restore();
    }
  }
  for (let i = 0; i < (a.ground ? 5 : 2); i++) {
    const angle = t * 0.84 + i * 3.1 + phase;
    const x = Math.round(20 + ((i * 47 + phase) % (w - 40)) + Math.sin(angle) * 9);
    const y = Math.round(h * 0.72 + Math.cos(angle * 0.73) * 12 + (i % 3) * 8);
    c.globalAlpha = 0.5 + 0.46 * Math.sin(angle);
    if (green && i % 2 === 0) {
      const wing = 1 + Math.round(1 + Math.cos(t * 13 + i));
      c.fillStyle = i === 0 ? '#ffe477' : '#fff3cd';
      c.fillRect(x - wing, y, wing, 3);
      c.fillRect(x + 1, y, wing, 3);
      c.fillStyle = ink;
      c.fillRect(x, y + 1, 1, 3);
    } else {
      c.globalAlpha *= a.ground ? 0.85 : 0.45;
      c.fillStyle = stone ? '#93f5ff' : shore ? '#deffff' : ivory;
      c.fillRect(x, y, 1, stone ? 5 : 2);
      if (stone || shore) c.fillRect(x - 2, y + 2, 5, 1);
    }
  }
  c.restore();
}

// Sprite-local props. Never draw over the monitor or over a seated character.
export function furnishings(c: C, f: FurnVis, x: number, y: number, width: number, t: number, style: Finish = 'civic') {
  const tick = t + (f.seed % 73);
  const kind = f.kind;
  if (f.variant?.startsWith('rock:')) {
    if (f.variant === 'rock:department:water') {
      c.fillStyle = '#ddffffbb';
      for (let i = 0; i < 6; i++) {
        c.fillRect(x + 36 + i * 4, y + 10 + (Math.floor(tick * 37 + i * 7) % 25), 2, 5);
        c.fillRect(x + 31 + i * 6, y + 40 + Math.round(2 * Math.sin(i + tick * 5)), 5, 1);
      }
    } else if (f.variant?.startsWith('rock:department:')) {
      for (let i = 0; i < 5; i++) {
        const k = (tick * 0.35 + i * 0.21) % 1;
        c.fillStyle = k > 0.4 && k < 0.6 ? '#fffaff' : '#beafff77';
        c.fillRect(x + 14 + i * 16, y + 45 - Math.round(35 * k), 2, 2);
      }
    }
    return;
  }
  if (f.variant?.startsWith('department:')) {
    const part = f.variant.slice(11);
    const pulse = 0.5 + 0.5 * Math.sin(tick * 3);
    const pixel = (u: number, v: number, w: number, h: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(x + u, y + v, w, h);
    };
    switch (part) {
      case 'brief': {
        const step = Math.floor(tick * 2) % 5;
        pixel(32 + step * 6, 33 - step * 6, 6, 6, ivory);
        break;
      }
      case 'kiln':
        for (let i = 0; i < 7; i++) {
          const h = 4 + Math.round(3 * Math.sin(tick * 6 + i * 2));
          pixel(28 + i * 6, 47 - h, 3, h, '#fff6ab');
        }
        break;
      case 'pavilion':
      case 'lanterns':
        for (const u of part === 'pavilion' ? [18, 75] : [11, 77]) {
          const v = part === 'pavilion' ? 29 : 15;
          pixel(u - 3, v - 2, 10, 12, pulse > 0.5 ? '#ffcd5833' : '#ffb2341c');
          pixel(u + 1, v, 2, 6, pulse > 0.5 ? '#fffbd6' : '#ffca67');
        }
        break;
      case 'picnic':
      case 'booth': {
        const v = part === 'picnic' ? 11 : 44;
        pixel(45, v, 6, 6, ink);
        pixel(46, v + 1, 4, 4, ivory);
        for (let i = 0; i < 3; i++) {
          const dy = Math.floor(tick * 6 + i * 3) % 9;
          pixel(47 + Math.round(Math.sin(dy + tick)), v - 1 - dy, 2, 2, '#fff5eca0');
        }
        break;
      }
      case 'orchard':
      case 'pasture':
      case 'aviary': {
        const k = (tick * 0.28) % 1;
        const u = Math.round(32 + 18 * k + 5 * Math.sin(k * 14));
        pixel(u, 12 + Math.floor(k * 31), 3, 2, '#fad076');
        pixel(u + 2, 11 + Math.floor(k * 31), 2, 1, '#a4c65f');
        break;
      }
      case 'screen':
      case 'bleachers':
      case 'sport': {
        const v = part === 'screen' ? 4 : part === 'sport' ? 13 : 53;
        for (let i = 0; i < 12; i++)
          pixel(8 + 7 * i, v, 3, 2, (Math.floor(tick * 5) + i) % 6 === 0 ? '#ffffdd' : '#daab56');
        break;
      }
      case 'bunks':
      case 'beds':
      case 'suite':
        for (const u of [6, 53]) {
          pixel(u, 5, 8, 4, ink);
          pixel(u + 1, 6, 6, 2, ivory);
          pixel(u, 9, 8, 5, pulse > 0.5 ? '#ffdd8744' : '#ffdd8733');
        }
        break;
      case 'rescue':
      case 'vanity':
      case 'platform':
      case 'gate': {
        const mirrors = part === 'vanity';
        const panes = mirrors ? [9, 39, 69] : part === 'rescue' ? [14, 65] : [6, 32, 58];
        for (const u of panes) {
          const dx = Math.round(11 * pulse);
          for (let i = 0; i < 5; i++)
            pixel(u + dx + 4 - i, mirrors ? 14 + i * 3 : 17 + i * 2, 2, mirrors ? 3 : 2, '#ffffff50');
        }
        break;
      }
      case 'supply':
      case 'tools':
      case 'archive':
      case 'library':
      case 'vault': {
        const dx = Math.round(37 * pulse);
        for (const u of [6, 52]) {
          for (const v of [13, 33]) {
            pixel(u + dx, v, 1, 12, '#ffffff24');
            pixel(u + dx + 1, v, 2, 12, '#ffffff10');
          }
        }
        break;
      }
      case 'bags':
        for (let i = 0; i < 3; i++) {
          const p = Math.floor(tick * 19 + i * 60) % 180;
          const u = 7 + Math.min(70, p, Math.max(0, 160 - p));
          const v = 11 + Math.min(20, Math.max(0, p - 70), 180 - p);
          pixel(u + 4, v - 3, 7, 4, ink);
          pixel(u + 6, v - 2, 3, 2, ivory);
          pixel(u, v, 13, 11, ink);
          pixel(u + 1, v + 1, 11, 8, ['#c65048', '#498ed1', brass][i]);
          pixel(u + 3, v + 1, 1, 8, ivory);
          pixel(u + 9, v + 1, 1, 8, ivory);
        }
        break;
      case 'camp':
        for (let i = 0; i < 6; i++) {
          const h = 5 + Math.round(4 * Math.sin(tick * 9 + i * 3)) + Math.min(i, 5 - i) * 3;
          pixel(64 + i * 3, 45 - h, 3, h, '#fa6622');
          pixel(64 + i * 3, 47 - Math.ceil(h * 0.7), 3, Math.ceil(h * 0.7), brass);
        }
        pixel(68 + Math.round(pulse * 8), 34 - (Math.floor(tick * 16) % 16), 2, 2, ivory);
        break;
      case 'play':
        for (let i = 0; i < 3; i++) {
          const u = 10 + i * 30;
          pixel(u + Math.round(5 + 5 * Math.sin(tick * 3 + i)), 28, 5, 1, ivory);
          pixel(
            u + Math.round(6 + 6 * Math.cos(tick * 3 + i)),
            18 + Math.round(8 * Math.abs(Math.sin(tick * 4 + i))),
            2,
            2,
            brass,
          );
          for (let j = 0; j < 3; j++) pixel(u + j * 5, 16, 4, 2, ['#7af2ff', '#ff6799', brass][(j + i) % 3]);
        }
        break;
      case 'garden':
      case 'produce':
      case 'gallery':
      case 'gems':
      case 'surf':
        for (let i = 0; i < 3; i++) {
          const k = (tick + i * 1.35) % 4;
          if (k > 0.85) continue;
          const u = 13 + i * 30,
            v = 17 + Math.floor(k * 8);
          pixel(u - 2, v, 5, 1, ivory);
          pixel(u, v - 2, 1, 5, ivory);
        }
        break;

      case 'shrine':
        for (let i = 0; i < 5; i++) {
          const u = 28 + i * 10;
          const flicker = Math.round(Math.sin(tick * 9 + i * 7));
          pixel(u - 3, 17 + flicker, 8, 9, '#ffa43530');
          pixel(u + flicker, 18 + flicker, 2, 5, '#ff962e');
          pixel(u, 21, 2, 4, '#fffcc2');
        }
        break;
      case 'guard':
        pixel(39, 32, 1 + Math.round(13 * pulse), 2, '#caffad');
        break;
      case 'clinic': {
        pixel(10, 12, 21, 16, ink);
        const trace = [0, 0, 0, -1, 0, 0, 2, -5, 4, 0, 0, 0, -1, 0, 0, 0, 0, 0];
        const head = Math.floor(tick * 12) % trace.length;
        trace.forEach((v, i) => {
          const prev = trace[i - 1] ?? 0;
          pixel(
            11 + i,
            20 + Math.min(v, prev),
            1,
            Math.abs(v - prev) + 1,
            (head - i + trace.length) % trace.length < 6 ? '#89ffbb' : '#377563',
          );
        });
        break;
      }
      case 'flight':
      case 'checkin':
        pixel(70, 9 + 6 * (Math.floor(tick * 0.6) % 4), 16, 3, pulse > 0.5 ? ivory : '#77dbdf');
        break;
      case 'data':
        pixel(18 + (Math.floor(tick * 22) % 60), 20, 4, 4, ivory);
        break;
      case 'trade': {
        const i = Math.floor(tick * 4) % 19;
        pixel(9 + 4 * i, 30 - i + Math.round(6 * Math.sin(i)), 3, 5, ivory);
        pixel(10 + 4 * i, 6, 1, 32, '#ffffff27');
        break;
      }
      case 'stage':
        c.save();
        c.translate(x, y + 4);
        c.scale(0.5, 0.5);
        recital(c, tick, true);
        c.restore();
        break;
      case 'sound':
        for (let i = 0; i < 10; i++) {
          const h = 2 + Math.round(7 + 7 * Math.sin(tick * 5 + i * 2.7));
          pixel(11 + i * 7, 12, 5, 17, ink);
          pixel(11 + i * 7, 29 - h, 5, h, '#66d9d4');
          pixel(11 + i * 7, 27 - h, 5, 2, '#ffb44d');
        }
        break;
      case 'velvet':
        for (let i = 0; i < 7; i++) pixel(28 + 6 * i, 40, 2, 2, Math.sin(tick * 4 + i) > 0.2 ? ivory : '#ed9340');
        break;
      case 'tickets':
      case 'office':
        for (let i = 0; i < 3; i++) {
          const u = 10 + i * 29;
          pixel(u, 12, 2, 18, '#ffffff42');
          pixel(u + 4, 12, 1, 18, '#ffffff42');
          pixel(u + 6, 23, 9, 7, '#23344b');
          pixel(u + 7, 24, 7, 4, '#80e4db');
          pixel(u + 9, 30, 3, 3, ink);
        }
        pixel(7 + 6 * (Math.floor(tick * 6) % 14), 6, 2, 2, '#fff');
        break;
      case 'bakery':
      case 'dining':
      case 'bar':
        pixel(6 + 6 * (Math.floor(tick * 4) % 14), 46, 2, 2, ivory);
        for (let i = 0; i < 2; i++) {
          const u = i ? 78 : 13;
          pixel(u, 30, 6, 6, ink);
          pixel(u + 1, 31, 4, 4, ivory);
          pixel(u + 2 + Math.round(Math.sin(tick * 4 + i)), 26 - (Math.floor(tick * 4) % 5), 2, 3, '#fff6dcac');
        }
        break;
      case 'water':
      case 'boats':
        if (part === 'water') {
          for (let i = 0; i < 3; i++) {
            const phase = tick * 0.8 + i * 2.1;
            const u = 44 + Math.round(28 * Math.sin(phase)),
              v = 16 + i * 7 + Math.round(2 * Math.cos(phase * 3));
            const right = Math.cos(phase) > 0;
            pixel(u, v, 7, 4, i === 1 ? '#ff8b89' : brass);
            pixel(u + (right ? -3 : 7), v - 1, 3, 6, ivory);
            pixel(u + (right ? 5 : 1), v + 1, 1, 1, ink);
          }
        }
        for (let i = 0; i < 6; i++)
          pixel(
            10 + i * 14,
            part === 'boats' ? 42 + Math.round(2 * Math.sin(tick * 4 + i)) : 40 - (Math.floor(tick * 8 + i * 7) % 21),
            2,
            2,
            '#ddffffb0',
          );
        break;
    }
    stationLight(c, part as Department, x, y, t ? tick : 0);
    return;
  }
  const rail = rails[kind];
  if (rail && t && !f.variant?.startsWith('venue:')) {
    const [span, height] = rail;
    const phase = (t * .32 + (f.seed % 61) / 61) % 1;
    if (phase < .46) {
      const k = phase / .46;
      const u = f.ax + Math.round((k - .5) * span);
      const v = f.ay + height;
      c.save();
      c.globalAlpha *= Math.sin(k * Math.PI) ** 2;
      c.fillStyle = '#fff8c5';
      c.fillRect(u - 1, v, 3, 1);
      if (kind === 'floor_lamp') {
        c.fillRect(u, v - 2, 1, 5);
        c.fillStyle = '#fffad26b';
        c.fillRect(f.ax - 3, v - 6, 6, 5);
      }
      c.restore();
    }
  }
  if (kind === 'desk' && f.seed % 3 === 0) {
    const left = x + width - 7,
      top = f.ay - 11;
    c.fillStyle = ink;
    c.fillRect(left, top, 5, 5);
    c.fillStyle = f.seed % 2 ? '#79ddd7' : brass;
    c.fillRect(left + 1, top + 1, 3, 3);
    c.fillRect(left + 5, top + 1, 2, 3);
    c.fillStyle = ink;
    c.fillRect(left + 5, top + 2, 1, 1);
    c.fillStyle = '#fffbea9e';
    c.fillRect(left + 2 + Math.round(Math.sin(tick * 4)), top - 2 - (Math.floor(tick * 3) % 4), 1, 2);
  } else if (kind === 'desk') {
    const left = x + width - 10,
      top = f.ay - 12;
    c.fillStyle = '#291d3f80';
    c.fillRect(left + 1, top + 2, 8, 7);
    c.fillStyle = f.seed % 2 ? '#f4c578' : '#7bacc5';
    c.fillRect(left, top, 8, 8);
    c.fillStyle = '#f6f1dc';
    c.fillRect(left + 2, top, 6, 7);
    c.fillStyle = '#67748a';
    for (let i = 1; i < 6; i += 2) c.fillRect(left + 3, top + i, i === 5 ? 2 : 4, 1);
  } else if (kind === 'water_cooler') {
    c.fillStyle = '#c7f7ff';
    for (let i = 0; i < 2; i++) c.fillRect(x + width / 2 - 2 + 3 * i, y + 9 - (Math.floor(tick * 5 + i * 4) % 7), 1, 2);
  } else if (kind === 'printer' || kind === 'arcade' || kind === 'coffee_machine') {
    c.fillStyle = Math.sin(tick * 3) > 0.4 ? '#a2ffe4' : '#3e8983';
    c.fillRect(x + width - 5, y + 5, 2, 1);
  } else if (kind === 'plant_small' || kind === 'plant_tall') {
    // Animate within the crown, independent of the sprite's clear padding.
    const u = f.ax + Math.round(2 * Math.sin(tick * 1.6));
    const v = f.ay - (kind === 'plant_small' ? 12 : 21);
    c.save();
    if(f.dye){
      const petal='#'+f.dye.slice(7);
      const spread=kind==='plant_tall'?5:3;
      for(const side of [-1,0,1]){
        const x=f.ax+side*spread+Math.round(Math.sin(tick*1.6+side));
        const y=v+(side===0?-3:side);
        c.fillStyle='#175342';c.fillRect(x-2,y,5,2);
        c.fillStyle=petal;c.fillRect(x-1,y-1,3,1);c.fillRect(x,y-2,1,3);
        c.fillStyle=ivory;c.fillRect(x,y-1,1,1);
      }
    }
    c.globalAlpha *= .36 + .23 * Math.sin(tick * 1.9);
    c.fillStyle = finishes[style][3];
    c.fillRect(u - 2, v, 2, 1);
    c.fillRect(u, v - 1, 1, 1);
    c.restore();
  }
}

// Vertical offset from the sprite's seat tile, not its transparent margin.
const seatRows: Partial<Record<FurnVis['kind'], number>> = {
  office_chair: 7, office_chair_front: -5, armchair: 5, beanbag: 7,
  cafe_chair: 4, stool: 4, bench: -6, sofa: 5,
};
// Reflective rail length and offset from the sprite's contact point.
const rails: Partial<Record<FurnVis['kind'], [number, number]>> = {
  meeting_table: [42, -13], coffee_table: [24, -7], cafe_table: [6, -8],
  floor_lamp: [8, -33], bookshelf: [27, -36], binder_shelf: [11, -36],
  filing_cabinet: [9, -20], desk: [27, -10], desk_back: [27, -10],
};
export function hasDetail(f: FurnVis) {
  return rails[f.kind] !== undefined || f.kind === 'plant_small' || f.kind === 'plant_tall' || seatRows[f.kind] !== undefined;
}

export function seatGlint(c: C, f: FurnVis, t: number, style: Finish) {
  const row = seatRows[f.kind];
  if (row === undefined || f.variant?.startsWith('rock:')) return;
  if (!t) return;
  const phase = Math.sin(t * 1.65 + f.seed);
  const x = f.ax + Math.round(phase * (f.kind === 'bench' ? 11 : 3));
  const y = f.ay - TILE + (f.kind==='armchair' && (f.variant==='left'||f.variant==='right') ? 8 : f.kind === 'sofa' && f.variant !== 'up' ? -11 : row);
  c.save();
  c.globalAlpha *= .75 - .52 * phase * phase;
  c.fillStyle = finishes[style][3];
  c.fillRect(x - 1, y, 3, 1);
  c.fillRect(x, y - 1, 1, 1);
  c.restore();
}

// Inlaid stone and brass details are baked into the floor cache. The moving
// points of light below use the same inset and never cover desks or people.
export function officeInlay(c: C, a: AreaLayout) {
  if (a.title || a.ground || a.promenade || a.feature) return;
  const { x, y, w, h } = a.rect;
  const width = w * TILE,
    height = h * TILE;
  c.save();
  c.translate(x * TILE, y * TILE);
  if (a.kind === 'corridor') {
    const marble = c.createLinearGradient(0, 0, 0, height);
    marble.addColorStop(0, '#112438');
    marble.addColorStop(0.42, '#385769');
    marble.addColorStop(1, '#192e41');
    c.fillStyle = marble;
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < width; i += 32) {
      c.fillStyle = '#0f1f3455';
      c.fillRect(i, 0, 1, height);
      c.fillStyle = '#d9faff26';
      c.fillRect(i + 1, 0, 1, height);
      for (const row of [0, height - 12]) {
        c.fillStyle = '#729ca628';
        c.fillRect(i + 3, row, 26, 12);
        c.fillStyle = brass;
        c.fillRect(i + 14, row + 5, 4, 2);
      }
    }
  } else {
    const tone = {
      reception: '#ecae5728',
      lounge: '#77345826',
      room: '#37849b25',
      cafe: '#36638125',
      restroom: '#1c78902f',
    }[a.kind];
    c.fillStyle = tone;
    c.fillRect(0, 0, width, height);
  }
  for (const yy of [9, height - 10]) {
    c.fillStyle = '#1f3146';
    c.fillRect(0, yy - 2, width, 4);
    c.fillStyle = a.kind === 'corridor' ? '#6bdada' : brass;
    c.fillRect(0, yy, width, 1);
    for (let i = 16; i < width; i += 32) {
      c.fillStyle = '#203045';
      c.fillRect(i - 3, yy - 3, 7, 7);
      c.fillStyle = brass;
      c.fillRect(i - 2, yy - 1, 5, 3);
      c.fillRect(i - 1, yy - 2, 3, 5);
      c.fillStyle = ivory;
      c.fillRect(i, yy, 1, 1);
    }
  }
  c.restore();
}

export function aisleLights(c: C, a: AreaLayout, t: number) {
  if (a.title || a.promenade || a.ground) return;
  const { x, y, w, h } = a.rect;
  c.save();
  c.translate(x * TILE, y * TILE);
  c.beginPath();
  c.rect(0, 0, w * TILE, h * TILE);
  c.clip();
  for (const [side, v] of [
    [1, 9],
    [-1, h * TILE - 10],
  ]) {
    for (let i = -1; i < w / 12 + 1; i++) {
      const u = Math.round(i * 192 + side * ((t * 25) % 192));
      const glow = c.createRadialGradient(u, v, 0, u, v, 13);
      glow.addColorStop(0, '#89ffffa1');
      glow.addColorStop(1, '#54e6ff00');
      c.fillStyle = glow;
      c.fillRect(u - 13, v - 13, 26, 26);
      c.fillStyle = '#e3ffff';
      c.fillRect(u - 3, v, 7, 1);
    }
  }
  c.restore();
}

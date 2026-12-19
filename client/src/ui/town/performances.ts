import type { Footprint } from './walkways';
import { lanternFlight } from './lanternFlight';
import { gesture } from './gestures';
import { cityEffect } from './cityEffect';
import { sportContact } from './sportContact';
import { motorPool } from './motorPool';
import { sideRoom } from './sideRoom';
import { transferFor, exchangeAt, drawTransfer } from './handoff';
import { planPass } from './council';
import { drawCatch } from './fishing';
import { districtWindow } from './districtWindow';
import { rally } from './rally';
import { drawScreen, drawFloor, drawWallFace } from '../../art';
import { pixelClip } from '../../art/town/pixel';
import { impact } from '../../art/town/clips';
import { appearanceFromSeed, characterSprite, poseFrameDuration, furnitureSprites } from '../../art';
import type { Pose, Dir, HeldItem } from '../../art/api';
import type { AgentInfo } from '../../../../shared/types';
import { propSprite, carSprite } from '../../world/render/props';
import { tide } from './waterfront';
import type { Cue } from './repertoire';

type C = CanvasRenderingContext2D;
const ink = '#201d37',
  cream = '#fff0c8',
  gold = '#ffcb54',
  mint = '#6bffdf',
  pink = '#ff6293';
export const palettes: Record<string, string[]> = {
  crystal: ['#202444', '#3f4466', '#36cae5'],
  crypt: ['#291b3d', '#523659', '#cc85f3'],
  vault: ['#261d2d', '#664559', '#ffac54'],
  velvet: ['#4b1338', '#86284d', '#ffbf67'],
  neon: ['#231537', '#482859', '#ff3b94'],
  screen: ['#1b243b', '#4a304d', '#52cfff'],
  camp: ['#153937', '#477044', '#ffac4a'],
  grove: ['#205741', '#68a44e', '#ffdc6b'],
  pier: ['#1a6686', '#b67544', '#fae497'],
  ward: ['#387084', '#a6c4ca', '#fb6168'],
  locker: ['#264875', '#648cb4', '#ffcb5d'],
  dispatch: ['#1e2c47', '#607099', '#54caff'],
  civic: ['#604634', '#c29d7e', '#ffd657'],
  lobby: ['#1e5455', '#b38761', '#ffc359'],
  ticker: ['#102f41', '#365976', '#68ffaf'],
  safe: ['#2a3448', '#566177', '#fada79'],
  lab: ['#164358', '#57788b', '#3af5fb'],
  class: ['#325952', '#b88656', '#f5e680'],
  kitchen: ['#703943', '#cc9369', '#ffeec0'],
  house: ['#743a50', '#bd845e', '#ffc387'],
  shop: ['#26665c', '#ae9471', '#ffe858'],
  freight: ['#365266', '#767886', '#ffab36'],
  garage: ['#373046', '#5f6575', '#edaa33'],
  rail: ['#323757', '#777491', '#5fd8ed'],
  yard: ['#45424f', '#898071', '#d3c4a4'],
};
export function timeline(seconds: number) {
  const elapsed = Math.max(0, seconds);
  const approach = Math.min(1, elapsed / 1.5, Math.max(0, (8 - elapsed) / 1.5));
  return {
    approach,
    active: elapsed >= 1.5 && elapsed < 6.5,
    progress: Math.min(1, Math.max(0, (elapsed - 1.5) / 5)),
    walking: approach > 0 && approach < 1,
  };
}
export function perform(c: C, cue: Cue, time: number, seconds: number, cast: AgentInfo[], cityHour = 13, still = false,
  mark?: (index: number, x: number, head: number) => void, council = false, obstacles?: Footprint[]) {
  const [id, theme, left, right, act] = cue;
  const [wall, floor, accent] = palettes[theme];
  const { approach, active, progress: p, walking } = timeline(cast.length ? seconds : 0);
  const t = time,
    frame = Math.floor(t * 8);
  const is = (...acts: string[]) => acts.includes(act);
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 2, '#ffffff45');
    r(x + 1, y + h - 4, w - 2, 3, '#20193455');
  }
  function disc(x: number, y: number, size: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, size, 0, Math.PI * 2);
    c.fill();
  }
  function line(x: number, y: number, u: number, v: number, color: string, w = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  const contact = sportContact(act, p);
  function person(i: number, x: number, y: number, pose: Pose, dir: Dir = 'down', held: HeldItem = 'none', motion?: ReturnType<typeof gesture>) {
    // A solo visitor can still face a local opponent and a courtside fan.
    // Only the real cast can be selected or attached to a speech bubble.
    const a = cast[i];
    if (!a && (!cast.length || !contact || i > 2)) return;
    const ground = y;
    if (motion) {
      x += motion.step;
      y -= motion.lift;
      ({ pose, dir, held } = motion);
    }
    if (a) mark?.(i, x, y - 28);
    const s = characterSprite({
      appearance: appearanceFromSeed(a?.seed ?? 8100 + i, {
        look: a?.look,
        parts: a?.parts,
        sub: a?.kind === 'sub',
      }),
      pose,
      dir,
      held,
      frame: motion?.frame ?? Math.floor((time * 1000) / poseFrameDuration(pose)),
    });
    // The court venue's room is labelled "Studio" in the building layout, but
    // its repertoire cue is named `court`. Keep both identifiers at the same
    // readable scale as ordinary room agents.
    const actorScale = id === 'studio' || id === 'court' ? 1.35 : 1;
    r(x - 8, ground - 2, 16, 4, '#1b183c55');
    if (actorScale === 1) c.drawImage(s.canvas, Math.round(x) - s.ax, Math.round(y) - s.ay);
    else {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      c.scale(actorScale, actorScale);
      c.drawImage(s.canvas, -s.ax, -s.ay);
      c.restore();
    }
  }
  function prop(kind: Parameters<typeof furnitureSprites>[0], x: number, y: number) {
    const { base, front } = furnitureSprites(kind);
    if (obstacles && y > 45) {
      const narrow = kind === 'floor_lamp' || kind === 'plant_small';
      obstacles.push([x, y, narrow ? 7 : base.canvas.width/2 + 3, narrow ? 6 : 14]);
    }
    for (const s of [base, front]) if (s) c.drawImage(s.canvas, x - s.ax, y - s.ay);
  }
  const nature = ['camp', 'grove', 'pier'].includes(theme),
    stone = ['crystal', 'vault', 'crypt'].includes(theme);
  const seed = Array.from(id).reduce((a, b) => a + b.charCodeAt(0), 0);
  c.save();
  c.imageSmoothingEnabled = false;
  r(0, 0, 384, 224, wall);
  for (let y = 48; y < 224; y += 12)
    for (let x = 0; x < 384; x += 24) {
      r(x, y, 24, 12, floor);
      r(x, y, 23, 11, (x / 24 + y / 12 + seed) % 3 ? '#ffffff0c' : '#21183512');
      if (nature || stone) r(x + ((y * 3 + x * 11) % 19), y + (x % 10), 3, 1, '#ffee9977');
    }
  if (!nature && !stone) {
    const surface = ['ward', 'lab', 'lobby', 'civic'].includes(theme) ? 'marble'
      : ['kitchen', 'shop', 'garage', 'rail', 'locker'].includes(theme) ? 'tile_check'
      : ['house', 'class', 'freight', 'pier'].includes(theme) ? 'wood' : 'carpet';
    drawFloor(c, surface, 0, 48, 384, 176, { seed, tint: floor });
    drawWallFace(c, 0, 16, 384, { base: wall, trim: accent, pattern: 'wood_panel' });
  }
  if (id === 'depot' && (act === 'fix' || act === 'wash')) {
    motorPool(c, act, still ? 4 : cast.length ? seconds : time % 8);
    for (const i of [0, 1]) {
      const x = 192 + (i ? 1 : -1) * (31 + 16 * (1 - approach));
      person(i, x, 207 - 57 * approach, walking ? 'walk' : active ? 'use' : 'stand',
        walking && p ? 'down' : 'up');
    }
    c.restore();
    return;
  }
  if (sideRoom(act, { c, r, box, line, disc, person, prop, wall, accent, t, p, approach, walking, active })) {
    c.restore();
    return;
  }
  if (nature) {
    r(0, 0, 384, 66, floor);
    for (let j = 0; j < 320; j++) r((j * 79) % 384, (j * 37) % 224, 2, 1, j % 2 ? '#ffffff35' : '#23233844');
    for (let j = 0; j < 40; j++) {
      const x = (j * 41) % 384,
        y = 32 + ((j * 19) % 45);
      const s = propSprite({ kind: theme === 'camp' ? 'pine' : 'tree', x, y, seed: j % 7 });
      c.drawImage(s.canvas, x - s.ax, y - s.ay);
    }
  } else {
    for (let y = 0; y < 48; y += 8)
      for (let x = -12; x < 384; x += 24) r(x + (y % 16), y, 23, 7, y % 16 ? '#ffffff12' : '#110c231f');
    for (const x of [0, 372]) box(x, 0, 12, 224, wall);
    r(11, 44, 362, 4, ink);
    r(11, 44, 362, 1, accent);
    for (const x of [44, 340]) {
      if (stone || theme === 'ticker' || !districtWindow(c, id, x, t, cityHour))
        prop(stone ? 'floor_lamp' : theme === 'ticker' ? 'tv' : 'window', x, 43);
      if (stone) prop('floor_lamp', x, 197);
      else if (!['shop', 'ward', 'screen', 'class', 'lab', 'ticker', 'freight'].includes(theme))
        prop('plant_tall', x, 197);
    }
    if (['velvet', 'screen', 'lobby', 'civic', 'crypt'].includes(theme)) {
      box(144, 111, 96, 113, wall);
      r(147, 114, 90, 110, accent);
      r(149, 116, 86, 108, wall);
      for (let j = 0; j < 12; j++) for (const x of [154, 228]) r(x, 119 + j * 9, 3, 3, accent);
    }
  }
  for (const [x, item] of [
    [62, left],
    [322, right],
  ] as const) {
    const y = 95 + ((seed + x) % 3) * 9;
    box(x - 36, y - 14, 72, 22, wall);
    prop(item, x, y);
    if (!nature && !stone) prop(x === 62 ? 'floor_lamp' : 'plant_small', x + 27, y);
  }
  if (council && id === 'hall' && cast.length === 2) {
    // A planning sketch for the square, never a fabricated business metric.
    box(128, 45, 128, 62, '#754132');
    box(132, 49, 120, 53, '#153e47');
    for (const x of [140, 212]) {
      box(x, 58, 31, 31, '#72835d');
      for (let j = 0; j < 3; j++) disc(x + 7 + j*8, 67 + j%2*10, 4, '#aede82');
    }
    line(171, 75, 212, 75, cream, 3);
    line(192, 52, 192, 99, cream, 3);
    disc(192, 75, 12, cream);
    disc(192, 75, 9, '#59bfda');
    const pass = planPass(seconds);
    for (let i = 0; i < 2; i++) {
      const x = 192 + (i ? 1 : -1) * (pass.gap + (1 - approach)*32);
      const y = 144 + (1 - approach)*64;
      const talking = active && pass.gap === 57 && i === (seconds < 4 ? 0 : 1);
      person(i, x, y, walking || pass.moving ? 'walk' : talking ? 'raise_hand' : 'talk',
        walking ? seconds < 4 ? 'up' : 'down' : i ? 'left' : 'right');
      if (talking) {
        const target = i ? 220 : 192;
        line(x + (i ? -7 : 7), y - 22, target, 75, gold, 2);
        disc(target, 75, 3, cream);
      }
    }
    if (active) {
      const px = Math.round(192 + pass.hand);
      box(px - 8, 126, 16, 11, cream);
      r(px - 5, 129, 10, 5, '#85a872');
      r(px - 1, 129, 2, 5, cream);
      disc(px, 131, 2, '#4996d8');
    }
    c.restore();
    return;
  }
  const night = cityHour >= 20 || cityHour < 6;
  const dusk = cityHour >= 17 || cityHour < 8;
  if (id === 'island') {
    box(99, 5, 186, 98, ink);
    const sky = night ? '#222549' : dusk ? '#f5a589' : '#7bc9ea';
    r(102, 8, 180, 51, sky);
    if (night) {
      for (let i = 0; i < 21; i++) r(105 + i * 31 % 171, 12 + i * 13 % 40, 2, 1, cream);
      disc(202, 25, 11, cream);
      disc(207, 22, 10, sky);
    } else disc(210, dusk ? 46 : 26, 15, gold);
    r(102, 58, 180, 42, night ? '#173a60' : dusk ? '#485580' : '#2283a1');
    for (let i=0; i<10; i++) r(196 + Math.sin(t+i)*4,60+i*4,12+i,2,night ? '#91bdca' : '#ffe4a3');
    for (let j = 0; j < 41; j++) r(104 + ((j * 27) % 167) + Math.sin(j + t) * 2, 60 + (j % 37), 9, 1, cream);
    for (const x of [119, 176, 234, 264]) r(x, 7, 3, 95, ink);
    prop('cafe_table', 192, 97);
  } else if (id === 'vice') {
    box(104, 9, 176, 95, '#3a2f4d');
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 8; i++)
        r(107 + i * 20 + (j % 2) * 8, 13 + j * 8, 19, 7, (i + j) % 3 ? '#5c485c' : '#725468');
    box(138, 19, 108, 76, ink);
    for (let j = 0; j < 9; j++) r(142, 23 + 5 * j, 100, 4, '#596174');
    r(138, 18, 108, 3, Math.sin(t * 7) > 0.9 ? cream : pink);
    if (active && act === 'deal') {
      box(197 - 25 * p, 76, 16, 13, '#cd995d');
      r(204 - 25 * p, 77, 3, 11, cream);
    }
  } else if (id === 'airport') {
    box(99, 5, 186, 67, '#6caccc');
    r(101, 52, 182, 17, '#414858');
    for (let j = 0; j < 10; j++) r(103 + 18 * j, 61, 9, 2, cream);
    const plane = 140 + ((t * 18) % 100);
    r(plane - 27, 39, 58, 8, cream);
    disc(plane + 30, 43, 4, cream);
    for (let j = 0; j < 9; j++) r(plane - 20 + j * 5, 41, 3, 2, ink);
    line(plane - 23, 42, plane - 30, 29, pink, 6);
    line(plane + 5, 45, plane - 12, 54, cream, 6);
    for (let j = 0; j < 5; j++) r(110 + 40 * j, 6, 3, 63, ink);
    box(100, 77, 184, 27, ink);
    for (let j = 0; j < 28; j++) r(102 + j * 6, 80, 4, 19, '#63718b');
    for (let j = 0; j < 4; j++) {
      const u = 105 + ((j * 40 + t * 23) % 157);
      box(u + 6, 76, 8, 8, ink);
      box(u, 80, 20, 16, [pink, gold, mint, cream][j]);
      r(u + 6, 81, 3, 14, ink);
    }
  } else if (id === 'base') {
    box(107, 7, 170, 62, '#284744');
    for (let j = 0; j < 13; j++) r(114 + j * 13, 10, 1, 55, '#44605b');
    for (let j = 0; j < 6; j++) r(110, 12 + j * 10, 163, 1, '#44605b');
    for (let j = 0; j < 7; j++) {
      const x = 120 + 23 * j,
        y = 38 + 15 * Math.sin(j * 3);
      if (j) line(x - 23, 38 + 15 * Math.sin((j - 1) * 3), x, y, mint, 2);
      disc(x, y, 3, Math.floor(t * 2) % 7 === j ? gold : cream);
    }
    for (let j = 0; j < 6; j++) {
      const u = 111 + j * 28;
      box(u, 78, 26, 24, '#97673f');
      line(u + 3, 81, u + 22, 98, gold, 2);
      line(u + 22, 81, u + 3, 98, gold, 2);
    }
  } else if (id === 'trailers') {
    box(100, 5, 184, 68, night ? '#232950' : dusk ? '#f9b576' : '#93d3e2');
    disc(173, dusk && !night ? 41 : 26, night ? 9 : 14, cream);
    for (let j = 0; j < 26; j++) {
      const u = 108 + j * 6,
        v = 51 + 9 * Math.sin(j * 0.7);
      r(u, v, 4, 70 - v, ink);
      disc(u, v, 7, '#387568');
    }
    for (let j = 0; j < 10; j++) {
      const u = 107 + j * 19,
        v = 14 + Math.sin(j * 0.36) * 15;
      line(u, v, u + 18, 14 + Math.sin((j + 1) * 0.36) * 15, ink);
      disc(u, v, 3, Math.sin(t + j) > 0 ? gold : cream);
    }
    prop('coffee_table', 192, 102);
    for (const x of [180, 202]) {
      box(x, 82, 8, 10, cream);
      for (let j = 0; j < 4; j++) disc(x + 4 + Math.sin(t * 3 + j), 80 - j * 3, 1.5, '#fffa');
    }
  } else if (id === 'borough' || id === 'redstreet') {
    box(102, 6, 180, 102, '#221b40');
    for (let j = 0; j < 11; j++) {
      const u = 106 + 15 * j,
        v = 22 + ((17 * j) % 35);
      r(u, v, 14, 76 - v, '#53335a');
      for (let k = v + 3; k < 70; k += 7) r(u + 4, k, 6, 3, (j + k) % 3 ? gold : pink);
    }
    if (id === 'borough') {
      box(124, 67, 136, 35, ink);
      for (const x of [151, 232]) {
        disc(x, 84, 15, '#486478');
        disc(x, 84, 6, gold);
        disc(x + 10 * Math.cos(t * 4), 84 + 10 * Math.sin(t * 4), 2, cream);
      }
      for (let j = 0; j < 8; j++) {
        const h = 11 + 10 * Math.sin(t * 5 + j);
        r(174 + j * 5, 95 - h, 3, h, j % 2 ? mint : pink);
      }
    } else {
      box(113, 64, 158, 36, '#733759');
      for (let j = 0; j < 8; j++) box(123 + j * 18, 72, 13, 22, j % 2 ? cream : mint);
      disc(192, 35, 23, ink);
      disc(192, 35, 21, pink);
      disc(192, 35, 19, ink);
      c.fillStyle = cream;
      c.font = 'bold 15px monospace';
      c.textAlign = 'center';
      c.fillText('18+', 192, 40);
      for (let j = 0; j < 14; j++) disc(114 + j * 12, 12, 2, Math.sin(t * 3 + j) > 0 ? pink : gold);
    }
  } else if (theme === 'pier' || act === 'relay') {
    r(0, 0, 384, 122, '#148bb1');
    tide(c, 384, 122, t);
    if (act !== 'relay') pixelClip(c, 'fish', 66, 66, t, 0.8);
    if (act === 'relay') {
      for (let i = 0; i < 384; i += 8) for (const y of [20, 64, 108]) r(i, y, 7, 3, i % 16 ? cream : pink);
    } else {
      for (let i = 0; i < 19; i++) {
        r(119 + i * 8, 92, 7, 39, '#9b623e');
        r(119 + i * 8, 93, 6, 36, '#c28a4f');
      }
      for (const x of [120, 254]) box(x, 83, 10, 47, '#794437');
    }
  } else if (theme === 'camp') {
    for (const x of [87, 296]) {
      for (let j = 0; j < 42; j++) {
        r(x - j, 49 + j, j * 2, 2, j % 6 ? '#e68438' : '#ffa850');
        r(x - j * 0.4, 49 + j, j * 0.8, 1, ink);
      }
      line(x, 49, x + 42, 91, cream);
    }
    for (let j = 0; j < 12; j++)
      disc(192 + 19 * Math.cos(j * 0.524), 124 + 8 * Math.sin(j * 0.524), 4, '#79737a');
    for (let i = 0; i < 16; i++)
      r(
        181 + i * 1.35,
        120,
        2,
        -(6 + Math.sin(i * 3 + t * 12) * 5 + (8 - Math.abs(8 - i)) * 2),
        i % 3 ? gold : '#ff6739',
      );
    if (active) person(2, 192, 95, act === 'story' ? 'talk' : 'cheer');
    if (active && act !== 'story') impact(c, 192, 60, t % 2, 0.6);
  } else if (stone) {
    pixelClip(c, 'bat', 55, 37, t, 0.8);
    pixelClip(c, 'slime', 312, 124, t, 0.75);
    for (const x of [24, 100, 284, 360]) for (let y = 42; y < 85; y += 12) box(x - 11, y, 22, 13, '#767084');
    if (theme === 'crystal') {
      for (const x of [126, 157, 191, 224, 256]) {
        const h = 32 + (x % 47);
        for (let j = 0; j < h; j++) {
          const w = Math.min(13, (h - j) * 0.55);
          r(x - w, 100 - j, w, 2, active ? mint : '#3e99ad');
          r(x, 100 - j, w, 2, active ? '#51bacf' : '#515299');
        }
      }
      if (active && act === 'scan') r(106, 25 + p * 76, 172, 2, cream);
    } else {
      box(141, 6, 102, 97, '#847395');
      box(151, 13, 82, 90, ink);
      const lift = active ? Math.min(1, p * 2) : 0;
      for (let x = 158; x < 232; x += 11) box(x, 16, 5, 85 - lift * 75, '#9589a3');
      box(172, 88, 40, 22, '#974d34');
      box(170, 82 - lift * 16, 44, 10, gold);
      r(190, 90, 6, 8, gold);
      if (act === 'ghost' || act === 'spell') {
        const x = 192 + 33 * Math.sin(t),
          y = 61 + 6 * Math.cos(3 * t);
        disc(x, y, 12, mint);
        r(x - 12, y, 24, 16, mint);
        for (const d of [-5, 5]) r(x + d, y, 3, 6, ink);
      }
      if (act === 'light')
        for (const x of [118, 261]) {
          box(x, 83, 6, 15, cream);
          if (active) disc(x + 3, 80, 3 + Math.sin(t * 7), gold);
        }
    }
  } else if (theme === 'velvet' || theme === 'screen') {
    box(85, 6, 214, 105, ink);
    for (let i = 0; i < 17; i++) r(92 + 12 * i, 10, 12, 90, i % 2 ? '#701b42' : '#a73145');
    if (act === 'show' || act === 'movie') {
      box(113, 12, 158, 80, ink);
      if (act === 'movie') lanternFlight(c,time);
      else drawScreen(c, { x: 116, y: 15, w: 152, h: 74 }, 'show', time * 1000, 0);
    } else if (theme === 'screen') {
      box(113, 12, 158, 73, '#3765ab');
      disc(230, 33, 12, gold);
      for (let x = 116; x < 268; x++) {
        const y = 55 + 11 * Math.sin(x * 0.068 + t * 0.65);
        r(x, y, 1, 81 - y, '#193d56');
      }
      if (active) {
        const x = 117 + p * 136;
        r(x, 46, 12, 4, cream);
        r(x + 2, 43, 4, 5, pink);
      }
      // Studio scenes use the real first cast member, never a placeholder NPC.
      if (id === 'studio' && cast.length) person(0, 193, 101, 'talk');
    } else {
      for (const d of [-1, 1])
        for (let i = 0; i < 70; i++)
          r(192 + d * (64 - i * 0.75) - i * 0.35, 14 + i, 2 + i * 0.7, 1, '#ffec992b');
      for (let j = 0; j < 19; j++) disc(102 + j * 10, 102, 2, j % 2 ? gold : cream);
      const x = 192 + (active ? 25 * Math.sin(t * 3) : 0);
      if (id === 'cabaret' && cast.length) {
        // Adult stage silhouette with long gloves, a removable evening gown and fan choreography.
        const sway = active ? Math.sin(t * 4) : 0,
          hip = x + sway * 5;
        const skin = '#e4a080';
        disc(x - 3, 35, 9, ink);
        disc(x, 34, 5, skin);
        line(x, 38, x, 46, skin, 4);
        for (const d of [-1, 1]) {
          const ankle = hip + d * 9 + sway * 5,
            knee = hip + d * 5 - sway * 3;
          line(hip + d * 3, 64, knee, 78, skin, 6);
          line(knee, 78, ankle, 96, skin, 4);
          line(ankle, 96, ankle + d * 5, 97, ink, 3);
          const hand = x + d * 21,
            high = 40 + d * 15 * sway;
          line(x + d * 5, 44, x + d * 14, 55, skin, 4);
          line(x + d * 14, 55, hand, high, ink, 4);
          for (let j = 0; j < 10; j++)
            line(hand, high, hand + d * (5 + j * 1.6), high - 17 + j * 2, j % 2 ? pink : gold, 2);
        }
        line(x, 45, hip, 65, skin, 10);
        line(x - 7, 46, x + 7, 46, ink, 6);
        line(hip - 6, 64, hip + 6, 64, ink, 6);
        const hem = active ? Math.max(0, 1 - p * 2) : 1;
        for (let j = 0; j < 28 * hem; j++)
          r(hip - 8 - j * 0.35, 65 + j, 16 + j * 0.7, 1, j % 5 ? pink : '#b22b58');
      } else
        person(
          2,
          x,
          89 + (active ? Math.sin(t * 6) * 3 : 0),
          active ? (['stretch', 'raise_hand', 'cheer', 'talk'] as const)[Math.floor(t * 3) % 4] : 'stand',
        );
    }
    if (id === 'theatre') {
      // Scalloped pelmet with brass trim and paired fluted columns.
      for (let i = 0; i < 200; i++) {
        const hem = Math.round(8 + 9*Math.sin(Math.PI*(i%40)/40));
        r(92+i,7,1,hem,i%5 ? '#631537' : '#972445');
        r(92+i,7+hem,1,2,gold);
      }
      for (const x of [88,278]) {
        box(x,10,18,90,'#905037');
        for (let j=0;j<3;j++) r(x+3+j*5,18,2,75,gold);
        for (const y of [9,92]) box(x-2,y,22,8,gold);
      }
    } else if (id === 'cinema') {
      for (const x of [90,274]) {
        box(x,9,20,91,'#152039');
        for (let j=0;j<10;j++) r(x+6,14+j*8,8,4,(j+frame)%10 === 0 ? gold : '#657991');
        for (const y of [24,57,84]) {
          disc(x+10,y,9,ink);
          disc(x+10,y,6,'#46516d');
          disc(x+10,y,3,'#151326');
        }
      }
    } else if (id === 'studio') {
      for (const x of [89,273]) {
        box(x,8,22,90,'#14283b');
        for (let j=0;j<6;j++) {
          const v = 12+j*14;
          box(x+2,v,18,13,'#45627c');
          r(x+5,v+3,12,6,(frame+j)%8 ? '#67ceeb' : cream);
        }
      }
      r(116,90,152,4,'#42deee');
    }
  } else if (theme === 'safe') {
    box(132, 9, 120, 94, '#64728d');
    disc(192, 56, 43, ink);
    disc(192, 56, 38, '#9fa9bc');
    disc(192, 56, 32, '#495269');
    for (let j = 0; j < 6; j++) {
      const angle = j * 1.047 + (active ? p * 4 : 0);
      line(192, 56, 192 + 29 * Math.sin(angle), 56 + 29 * Math.cos(angle), gold, 3);
    }
    disc(192, 56, 7, ink);
    for (let j = 0; j < 5; j++) box(164 + j * 12, 95 - (j % 2) * 6, 11, 7, gold);
  } else if (theme === 'garage' || id === 'fire') {
    const s = carSprite(id === 'fire' ? 'van' : 'taxi', 0, false, frame % 4);
    c.drawImage(s.canvas, 133, 40, 119, 63);
  } else if (theme === 'ward') {
    for (const x of [116, 218]) {
      box(x, 54, 51, 48, cream);
      box(x + 6, 60, 39, 12, '#bed2dc');
      box(x + 3, 76, 45, 24, '#65b1b8');
    }
    r(183, 5, 16, 39, pink);
    r(171, 16, 40, 15, pink);
  } else if (theme === 'grove') {
    pixelClip(c, 'butterfly', 130, 46, t, 0.9);
    for (let j = 0; j < 12; j++) {
      const x = 110 + j * 14,
        y = 80 + (j % 3) * 9;
      r(x, y, 2, 12, '#245239');
      disc(x, y - (active ? p * 7 : 0), 4, j % 3 ? pink : gold);
    }
    if (id === 'zoo')
      for (const x of [135, 249]) {
        if (active && act === 'feed' && (x === 135 || cast[1])) continue;
        const y = 94 - Math.abs(Math.sin(t * 3 + x)) * 8;
        disc(x, y, 7, cream);
        for (const d of [-4, 3]) {
          r(x + d, y - 15, 3, 11, cream);
          r(x + d, y - 2, 2, 2, ink);
        }
      }
  } else if (theme === 'freight') {
    // Look past the conveyor through an open loading bay towards the quay.
    box(105, 4, 174, 76, '#406071');
    r(111, 9, 162, 46, '#93ced6');
    r(111, 52, 162, 22, '#217698');
    for (let i = 0; i < 25; i++) r(112 + ((i * 43 + t * 5) % 152), 54 + (i % 18), 7, 1, '#7bc7d7');
    for (const x of [126, 238]) {
      box(x, 19, 6, 34, '#c67839');
      line(x + 2, 20, x + 24, 30, gold, 2);
      box(x - 9, 28, 38, 5, '#d68f43');
      r(x + 20, 33, 1, 13, ink);
      box(x + 16, 44, 9, 8, '#b45239');
    }
    const boat = 186 + Math.round(30 * Math.sin(t * 0.21));
    box(boat - 21, 54, 46, 7, '#ac453a');
    box(boat - 16, 44, 14, 11, cream);
    r(boat - 14, 46, 10, 4, '#24425a');
    for (let i = 0; i < 3; i++) box(boat + i * 7, 48, 7, 7, [gold, mint, pink][i]);
    for (const x of [107, 273]) for (let i = 0; i < 7; i++) r(x, 14 + i * 9, 4, 5, gold);
    box(103, 78, 178, 23, ink);
    for (let i = 0; i < 28; i++) r(105 + i * 6 + (frame % 6), 81, 4, 16, '#6d8392');
    for (let i = 0; i < 4; i++) {
      const x = 108 + (i * 39 + Math.floor(t * 12)) % 154;
      box(x, 76, 17, 16, i % 2 ? '#c59052' : '#a35942');
      r(x + 6, 77, 4, 14, cream);
      r(x + 11, 85, 4, 3, ink);
    }
  } else if (theme === 'house') {
    // A tiled stove and tea table in the mountain homes.
    for (const x of [112, 272]) {
      prop('bookshelf', x, 55);
      prop('plant_small', x, 69);
    }
    box(159, 0, 66, 72, '#793843');
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 5; j++) {
        const x = 162 + 12 * j, y = 2 + i * 9;
        r(x, y, 11, 8, '#487072');
        r(x + 4, y + 2, 3, 4, '#e4b46c');
        r(x + 2, y + 3, 7, 2, cream);
      }
    box(151, 26, 82, 8, '#ad6c44');
    box(168, 37, 48, 36, ink);
    box(149, 70, 86, 6, '#915039');
    for (let j = 0; j < 10; j++) {
      const h = Math.round(10 + Math.sin(j * 3 + t * 5) * 5 + Math.sin(j / 3) * 9);
      r(172 + j * 4, 68 - h, 4, h, '#df5731');
      r(172 + j * 4, 74 - h, 4, h - 6, gold);
    }
    for (const x of [189, 195]) r(x, 37, 2, 34, ink);
    box(124, 81, 136, 34, '#863345');
    for (let x = 127; x < 258; x += 8) for (const y of [84, 109]) r(x, y, 4, 3, '#e1b870');
    prop('coffee_table', 192, 106);
    for (const x of [181, 202]) {
      box(x, 91, 6, 6, cream);
      for (let j = 0; j < 4; j++) r(x + 2 + Math.sin(j + 3 * t), 88 - 3 * j, 2, 2, '#fff8');
    }
  } else if (theme === 'shop' || theme === 'kitchen') {
    if (id === 'restaurant') {
      // Open kitchen with a copper extraction hood, suspended pans and a steaming pass.
      box(105, 8, 174, 60, '#382735');
      for (let i=0;i<11;i++) r(109+i*15,12,13,51,'#61343a');
      box(101, 6, 182, 13, '#c77946');
      r(104, 8, 176, 2, gold);
      for(const x of [126, 149, 235, 258]){
        r(x-1,18,3,14,gold);
        disc(x,36,9,ink);
        disc(x,35,7,'#e69a54');
        disc(x+1,36,5,'#934b34');
      }
      for(const x of [176,207]){
        box(x-12,46,24,14,'#adc6ce');
        r(x-9,49,4,8,cream);
        r(x-15,44,30,3,ink);
        for(let i=0;i<10;i++) r(x+Math.sin((still?0:t*3)+i*.55)*3,42-i*2,4,3,'#fff6dc88');
      }
    } else for (let x = 107; x < 272; x += 36) {
      box(x, 17, 34, 53, '#754a3e');
      for (let j = 0; j < 3; j++) {
        r(x + 2, 32 + j * 16, 30, 2, cream);
        for (let n = 0; n < 4; n++)
          r(x + 4 + n * 7, 23 + j * 16, 5, 9, [gold, mint, pink, cream][(j + n + seed) % 4]);
      }
    }
    for (const x of [134, 185, 236]) prop('counter', x, 100);
  } else {
    box(116, 6, 152, 61, ink);
    box(121, 10, 142, 52, theme === 'class' ? '#215753' : '#193857');
    // Keep landmarks inside the existing display recess, clear of the aisle.
    const tick = still ? 0 : t;
    if (id === 'arcade') {
      r(122, 11, 140, 50, '#120f34');
      for (let j = 0; j < 42; j++) r(125 + (j*23)%132, 13 + (j*31)%45, 1, 1, cream);
      for (let i = 0; i < 7; i++) {
        const x = 138 + 16*i + 8*Math.sin(tick);
        for (const y of [16, 29]) {
          const color = y === 16 ? pink : mint;
          r(x,y+2,10,5,color);
          r(x+2,y,6,9,color);
          for (const dx of [2,6]) r(x+dx,y+3,2,2,ink);
          for (const dx of [0,8]) r(x+dx,y+7,2,2+(Math.floor(tick*4)%2)*2,color);
        }
      }
      const ship = 191 + Math.sin(tick*1.6)*54;
      r(ship-6,54,13,3,cream);
      r(ship-2,50,5,5,mint);
      r(ship,47-(tick*16)%9,1,3,gold);
    } else if (id === 'brokerage' || id === 'exchange') {
      r(122,11,140,50,'#0e2031');
      for (let y = 16; y < 60; y += 9) r(124,y,136,1,'#203853');
      for (let j = 0; j < 22; j++) {
        const x = 127 + j*6;
        const y = 43 - j + Math.sin(j*.68 + tick*.7)*7;
        if (id === 'brokerage') {
          const col = Math.cos(j*.68 + tick*.7) > 0 ? pink : mint;
          r(x,y-7,1,15,col);
          r(x-1,y-3,3,7,col);
        } else {
          line(x,y,x+6,42-j+Math.sin((j+1)*.68+tick*.7)*7,gold,2);
          r(x,53-(j*5)%9,4,3+(j*5)%9,mint);
        }
      }
    } else if (id === 'police') {
      for (let i=0;i<6;i++) for (let j=0;j<3;j++)
        r(124+i*23,13+j*16,20,13,(i+j)%3?'#28546a':'#476f7a');
      line(132,35,202,35,cream,2);
      line(202,35,202,20,cream,2);
      disc(202,20,4,gold);
      disc(132+Math.min(70,(tick*14)%96),35,3,pink);
    } else if (id === 'station' || id === 'hotel') {
      if (id === 'hotel') {
        for(let i=0;i<9;i++) for(let j=0;j<3;j++){
          const x=126+i*15,y=13+j*15;
          box(x,y,14,14,'#784739');
          if((i+j)%4){disc(x+6,y+5,3,gold);r(x+6,y+7,2,5,cream);}
        }
      } else {
        for(let i=0;i<3;i++){
          const y=19+i*16;
          r(130,y,111,2,[mint,gold,pink][i]);
          for(let j=0;j<6;j++)disc(135+j*19,y,3,cream);
          r(130+(tick*16+i*29)%101,y-4,9,7,'#e64656');
        }
      }
    } else if (id === 'tech') {
      for(const x of [146,192,238]){
        for(let i=0;i<4;i++){
          r(x-17,15+10*i,34,8,ink);
          r(x-14,17+10*i,19,3,'#56859e');
          r(x+9,17+10*i,4,4,(Math.floor(tick*3)+i+x)%3?mint:gold);
        }
      }
    } else for (let j = 0; j < 15; j++) {
      const h = 10 + Math.sin(j * 0.7 + t) * 8 + j * 1.3;
      r(130 + j * 8, 55 - h, 5, h, j % 3 ? accent : cream);
    }
    if (theme === 'class') {
      r(133, 16, 116, 43, '#215753');
      // Classroom bell, lockers and globe are outside the central teaching aisle.
      for(let i=0;i<3;i++){
        box(73+i*13,12,13,39,'#537998')
        for(let j=0;j<3;j++)r(76+i*13,16+3*j,7,1,ink)
      }
      disc(284,32,12,'#529dcc');disc(280,30,6,'#61b878');disc(289,36,4,'#61b878')
      line(284,44,284,50,gold,3);r(275,50,18,3,ink)
      disc(192,8,7,gold);r(183,11,18,3,ink)
      disc(192+(p>.8?Math.sin(t*15)*4:0),15,2,gold)
      c.fillStyle = cream;
      c.font = 'bold 17px monospace';
      c.fillText('½ + ¼ = ' + (active && p > 0.5 ? '¾' : '?'), 138, 45);
    }
    if (theme === 'rail') {
      for (let j = 0; j < 14; j++) {
        const x = ((j * 34 + t * 55) % 485) - 50;
        r(x, 72, 33, 31, '#4499ba');
        r(x + 3, 77, 26, 12, cream);
        r(x, 96, 33, 4, gold);
      }
    } else if (id === 'alley') {
      const beat = still ? 0 : t * Math.PI * 4;
      box(117, 62, 150, 43, '#211833');
      for (let j = 0; j < 18; j++) {
        const h = Math.round(3 + 9 * (1 + Math.cos(beat + j * 2.2)));
        r(140 + j * 6, 90 - h, 4, h, j % 3 ? mint : pink);
      }
      for (const x of [128, 256]) {
        disc(x, 75, 8, ink);
        disc(x, 75, 4, mint);
        disc(x, 92, 10, ink);
        disc(x, 92, 5 + Math.sin(beat), pink);
      }
      for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++)
        r(113 + i*16, 110 + j*13, 15, 12, ['#472261','#433270','#243562','#753764'][(i+j+Math.floor(beat/Math.PI))%4]);
      for (const d of [-1,1]) {
        const x = 192 + d*71, end = 192 + d*54*Math.sin(beat/8);
        c.fillStyle = d === 1 ? '#ff47b52a' : '#45fbf52a';
        c.beginPath();
        c.moveTo(x, 46);
        c.lineTo(end-22, 169);
        c.lineTo(end+22, 169);
        c.fill();
        disc(x, 46, 4, cream);
      }
    } else if (theme === 'neon') {
      for (const x of [139, 168, 216, 245]) prop('arcade', x, 103);
    } else if (theme === 'yard') {
      for (let i = 0; i < 10; i++) box(122 + i * 15, 4, 5, 79, '#697788');
    } else
      prop(theme === 'lobby' ? 'reception_desk' : theme === 'locker' ? 'bench' : 'meeting_table', 192, 100);
  }
  function wings() {
    // Cast slots 0 and 1 already occupy the central aisle.
    let nextViewer = 2;
    const props = (kind: Parameters<typeof prop>[0], coords: number[][]) => {
      for (const [x, y] of coords) prop(kind, x, y);
    };
    const outdoor = (
      kind: 'tree' | 'pine' | 'rock' | 'flowers' | 'bush' | 'parasol' | 'lamp',
      x: number,
      y: number,
    ) => {
      const s = propSprite({ kind, x, y, seed: x % 7 });
      if (obstacles && kind !== 'flowers') obstacles.push([x,y,kind === 'rock' ? 14 : 8,8]);
      c.drawImage(s.canvas, x - s.ax, y - s.ay);
    };
    for (const d of [-1, 1]) {
      const u = (offset: number) => 192 + d * offset;
      if (stone) {
        for (let j = 0; j < 25; j++) {
          const x = u(116 + j * 3),
            y = 135 + Math.sin(j * 0.35) * 8;
          r(x - 2, y, 4, 224 - y, '#193554');
          r(x - 2, y, 4, 3, '#509ca8');
          for (let k = 0; k < 4; k++) r(x - 2, y + 7 + ((j * 23 + k * 11 + time * 8) % 70), 4, 1, '#58bdd4');
        }
        for (let j = 0; j < 7; j++) outdoor('rock', u(109 + j * 12), 127 + 9 * Math.sin(j));
        for (let j = 0; j < 11; j++) {
          const x = u(103 + j * 8);
          r(x, 151, 7, 24, '#553530');
          r(x, 152, 6, 20, j % 2 ? '#b27949' : '#946140');
        }
        for (const y of [152, 171]) line(u(100), y, u(190), y, ink, 2);
        for (let j = 0; j < 5; j++) {
          const x = u(93 + j * 14),
            y = 198 + (j % 3) * 7;
          r(x - 1, y, 3, 7, cream);
          disc(x, y, 4, j % 2 ? pink : gold);
          r(x, y - 2, 2, 2, cream);
        }
      } else if (theme === 'camp' || theme === 'grove') {
        for (let j = 0; j < 17; j++)
          outdoor(j % 4 ? 'bush' : 'flowers', u(174 + 10 * Math.sin(j * 3)), 96 + 8 * j);
        for (let j = 0; j < 5; j++)
          outdoor(theme === 'camp' ? 'pine' : 'tree', u(108 + 16 * j), 213 + Math.sin(j * 3) * 11);
        for (let j = 0; j < 6; j++) outdoor('flowers', u(83 + 14 * j), 150 + Math.cos(j * 2) * 15);
        if (theme === 'camp') {
          outdoor('lamp', u(71), 110);
          prop('bench', u(91), 155);
        }
        if (id === 'farm')
          for (let j = 0; j < 3; j++)
            for (let k = 0; k < 6; k++) {
              const x = u(88 + k * 12),
                y = 132 + j * 15;
              r(x - 6, y, 12, 12, '#8e5536');
              r(x - 2, y - 3, 5, 8, '#7eb83c');
              disc(x, y + 5, 3, '#ffb643');
            }
      } else if (theme === 'pier') {
        outdoor(id === 'beach' ? 'parasol' : 'lamp', u(131), 180);
        outdoor('rock', u(165), 133);
        prop('bench', u(117), 196);
      } else if (id === 'cinema') {
        for (const y of [144, 176, 208])
          for (let j = 0; j < 4; j++) {
            const x = u(85 + j * 21);
            prop('armchair', x, y);
            if ((j + y) % 3 === 0) person(nextViewer++, x, y - 2, 'wait', 'up', 'popcorn');
          }
        for (const x of [u(76), u(157)]) for (let y = 125; y < 223; y += 14) r(x, y, 2, 4, gold);
      } else if (theme === 'velvet' || theme === 'kitchen') {
        for (const y of [146, 201]) {
          const x = u(y === 146 ? 120 : 109);
          prop('cafe_table', x, y);
          for (const n of [-18, 18]) prop('cafe_chair', x + n, y);
          r(x - 5, y - 14, 4, 5, cream);
          r(x + 3, y - 14, 4, 5, gold);
        }
      } else if (theme === 'ward') {
        for (const y of [139, 182]) {
          const x = u(117);
          box(x - 34, y - 12, 68, 31, cream);
          box(x - 30, y - 8, 15, 22, '#bbdcd4');
          box(x - 12, y - 10, 42, 26, '#84aea9');
          r(x - 13, y - 8, 5, 22, cream);
          r(x - 30, y + 19, 6, 3, ink);
          r(x + 26, y + 19, 6, 3, ink);
        }
      } else if (theme === 'shop' || theme === 'freight') {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 5; k++) {
            const x = u(92 + k * 14),
              y = 125 + j * 34;
            box(x - 7, y, 15, 19, '#9b6244');
            if (theme === 'shop')
              for (let a = 0; a < 6; a++)
                disc(
                  x - 4 + (a % 3) * 4,
                  y + 4 + Math.floor(a / 3) * 6,
                  2.4,
                  [gold, pink, mint][(k + j) % 3],
                );
            else r(x - 2, y + 1, 4, 17, '#e1b076');
          }
      } else if (theme === 'class' || theme === 'ticker' || theme === 'lab' || theme === 'dispatch') {
        for (const y of [141, 193])
          for (const x of [u(100), u(142)]) {
            prop('desk_back', x, y);
            prop('office_chair', x, y + 11);
            if (theme !== 'class') box(x - 9, y - 20, 18, 11, '#3b81ae');
          }
      } else if (theme === 'garage' || theme === 'locker') {
        for (let j = 0; j < 5; j++) {
          const x = u(91 + j * 15);
          box(x - 6, 124, 14, 39, '#678292');
          for (let k = 0; k < 3; k++) r(x - 3, 129 + k * 3, 8, 1, ink);
          r(x + 2, 144, 2, 4, gold);
        }
        prop('bench', u(119), 192);
      } else if (theme === 'neon') {
        for (let j = 0; j < 4; j++) {
          prop('arcade', u(94 + j * 21), 160);
          r(u(94 + j * 21) - 5, 136, 10, 2, (j + frame) % 3 ? mint : pink);
        }
        r(u(119) - 41, 172, 82, 2, pink);
      } else {
        props(theme === 'safe' ? 'filing_cabinet' : theme === 'rail' ? 'bench' : 'sofa', [
          [u(122), 151],
          [u(90), 151],
        ]);
        props(theme === 'house' ? 'coffee_table' : theme === 'yard' ? 'bookshelf' : 'bench', [[u(112), 191]]);
      }
    }
  }
  if (id === 'castle') {
    // Library galleries around the central carpet, with an animated spectral choir.
    for (const side of [-1, 1]) {
      const x = 192 + side * 111;
      for (let i = -1; i <= 1; i++) prop('bookshelf', x + i * 36, 49);
      box(x - 53, 125, 106, 76, '#392338');
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 7; i++)
          r(x - 50 + i * 14, 128 + j * 14, 14, 14, (i + j) % 2 ? '#745150' : '#593b40');
      prop('armchair', x - 24, 172);
      prop('coffee_table', x, 181);
      prop('armchair', x + 27, 172);
      for (const u of [x - 46, x + 46]) {
        box(u - 4, 120, 8, 73, '#77608a');
        box(u - 7, 118, 14, 8, '#b3a5b7');
        disc(u, 111, 4 + Math.sin(t * 7 + u), gold);
        disc(u, 112, 2, cream);
      }
      const u = x + 18 * Math.sin(t * 1.6),
        v = 74 + 6 * Math.cos(t * 2 + side);
      c.save();
      c.globalAlpha = 0.77;
      disc(u, v, 8, '#c4f6ff');
      r(u - 8, v, 16, 10, '#c4f6ff');
      for (let j = -1; j <= 1; j++) disc(u + j * 5, v + 10 + Math.sin(t * 5 + j) * 2, 3, '#c4f6ff');
      for (const dx of [-3, 3]) r(u + dx - 1, v - 1, 2, 4, ink);
      c.restore();
    }
  } else wings();
  if (cast.length) renderAction();
  c.restore();
  function renderAction() {
    if ((id === 'alley' || id === 'borough') && act === 'dance') {
      cast.slice(0, 6).forEach((_, i) => {
        const beat = still ? 0 : time * Math.PI * 4 + i * .65;
        const x = 192 + (i % 3 - (Math.min(3, cast.length)-1)/2) * 43;
        const y = 142 + Math.floor(i/3)*40;
        person(i, x, y, 'stand', 'down', 'none',
          gesture('dance', Math.sin(beat/4) > .65 ? 'right' : 'down', (beat / (4*Math.PI)) % 1));
      });
      return;
    }
    if (act === 'rally') {
      c.save();
      c.translate(192, 146);
      c.scale(1.6, 1.6);
      rally(c, time * 1000, cast[0], cast[1], (id, x, y) =>
        mark?.(id === cast[0]?.id ? 0 : 1, 192 + x * 1.6, 146 + (y - 28) * 1.6));
      c.restore();
      return;
    }
    const pair = is(
      'date',
      'movie',
      'show',
      'pop',
      'dance',
      'sing',
      'bow',
      'cast',
      'story',
      'music',
      'ghost',
      'camp',
    );
    const talk = is(
      'talk',
      'pitch',
      'teach',
      'quiz',
      'huddle',
      'meet',
      'care',
      'story',
      'camp',
      'cast',
      'music',
      'sing',
      'bow',
      'honor',
      'picnic',
    );
    const book = is('read', 'chart', 'vote', 'report', 'check', 'lend', 'spell', 'stamp', 'debug', 'scan');
    const carry = is(
      'load',
      'pack',
      'stock',
      'serve',
      'carry',
      'return',
      'sell',
      'key',
      'deal',
      'ticket',
      'shell',
    );
    const crime = is('heist', 'steal');
    const play = is('play', 'duel');
    const fish = is('fish', 'release');
    const jump = is('exercise', 'stretch', 'drill', 'ghost');
    const drink = is('tea', 'brew', 'picnic');
    const watch = is('dance', 'date', 'pop', 'watch', 'movie', 'show');
    // Keep feet clear of the racks and sofas lining the central aisle.
    const x = 157 + approach * 11,
      y = 207 - approach * 57;
    const beat = frame % 8 < 4;
    const escape = crime && p > 0.6 && active ? Math.sin((p - 0.6) * Math.PI * 2.5) : 0;
    const holder: HeldItem = drink
      ? 'coffee'
      : book
        ? 'book'
        : play
          ? 'controller'
          : watch
            ? 'popcorn'
            : carry || crime
              ? 'box'
              : 'none';
    const pose: Pose = book
      ? 'read'
      : watch
        ? 'wait'
        : play
          ? 'game'
          : jump
            ? beat
              ? 'stretch'
              : 'cheer'
            : drink
              ? 'drink'
              : talk
                ? 'talk'
                : carry
                  ? 'raise_hand'
                  : 'use';
    if (play || act === 'relay') {
      const seat = play ? 251 : 278;
      prop('bench', seat, 196);
      person(2, seat, 194, active && contact?.cheer ? 'cheer' : 'sit', 'up');
    }
    if (active && act === 'relay') {
      for (let j = 0; j < 2; j++) {
        const progress = Math.min(1, Math.max(0, j ? (p - .5) / .46 : 2 * p)),
          x = j ? 355 - progress * 330 : 25 + progress * 330,
          y = 43 + j * 44;
        c.save();
        c.beginPath();
        c.rect(0, 0, 384, y);
        c.clip();
        person(j, x, y + 12, 'stretch', j ? 'left' : 'right');
        c.restore();
        if (contact?.index === j) {
          const wallX = j ? 13 : 367;
          line(x, y - 6, wallX, y, '#ffc594', 3);
          cityEffect(c, 'water.splash', wallX, y, contact.age, 1, still);
          for (let k = 0; k < 6; k++) {
            const u = contact.age * 2;
            if (u < 1) disc(wallX + (j ? 1 : -1) * u * (4 + 3 * k),
              y - Math.sin(Math.PI * u) * (8 + 4 * (k % 3)), 2, cream);
          }
        }
        for (let n = 0; n < 8; n++) r(x - 14 + n * 4, y + 2 * Math.sin(n + t * 10), 3, 2, cream);
      }
      return;
    }
    const transfer = active && cast.length >= 2 && transferFor(cue);
    if (transfer) {
      const tick = still ? .5 : p;
      const move = exchangeAt(tick);
      person(0, move.left, y, 'walk', 'right', 'none',
        move.walking ? undefined : gesture('pass', 'right', tick));
      person(1, move.right, y, 'walk', 'left', 'none',
        move.walking ? undefined : gesture('catch', 'left', tick));
      drawTransfer(c, transfer, tick, still);
      return;
    }
    if (active && (act === 'exercise' || act === 'drill')) {
      for (let i = 0; i < 2; i++) person(i, i ? 216 : 168, y, 'stand', 'down', 'none',
        gesture('jump', 'down', still ? 0 : (p * 5 + i * .12) % 1));
      return;
    }
    if (active && act === 'feed') {
      for (let i = 0; i < Math.min(cast.length, 2); i++) {
        const d = i ? -1 : 1, dir = i ? 'left' : 'right';
        const u = i ? 216 : 168;
        const approach = Math.min(1, p * 4, (1-p)*4);
        const bx = u + d * (-33 + 45 * approach);
        const by = 94 + (y - 98) * approach - Math.round(Math.abs(Math.sin(approach * Math.PI * 3)) * 6);
        disc(bx, by, 6, cream);
        for (const dx of [-3, 2]) {
          r(bx + dx, by - 12, 3, 8, cream);
          r(bx + dx + 1, by - 11, 1, 5, pink);
        }
        r(bx - 3*d, by - 2, 2, 2, ink);
        if (p < .55) r(bx - d * 6, by + 1, 4, 2, '#ff8b38');
        person(i, u, y, 'stand', dir, 'none', gesture('pat', dir, p));
      }
      return;
    }
    if (active && !pair && is('talk','meet','huddle','teach') && cast.length > 1 && p < .48) {
      person(0, x, y, 'talk', 'right', 'none', gesture('point','right', Math.min(1,p/.36)));
      person(1, 384-x, y, 'talk', 'left', 'none', p < .16
        ? gesture('turn','right',p/.16) : gesture('waveBack','left',(p-.16)/.32));
      return;
    }
    if (active && watch && act !== 'watch') for (const u of [168, 216]) prop('armchair', u, 154);
    person(
      0,
      x - escape * 59,
      y + (jump && active ? Math.sin(t * 7) * 4 : 0),
      walking ? 'walk' : active ? (escape ? 'run' : pose) : 'stand',
      walking ? (p ? 'down' : 'up') : pair || fish || book ? 'up' : escape ? 'left' : 'right',
      active ? holder : 'none',
      walking && carry && !p ? gesture('carry', 'up', (approach * 2) % 1) : undefined,
    );
    person(
      1,
      384 - x - escape * 40,
      y,
      walking
        ? 'walk'
        : active
          ? escape
            ? 'run'
            : play
              ? 'game'
              : watch
                ? 'wait'
                : jump
                  ? 'stretch'
                  : talk
                    ? beat
                      ? 'laugh'
                      : 'talk'
                    : p > 0.65
                      ? 'cheer'
                      : 'stand'
          : 'stand',
      walking ? (p ? 'down' : 'up') : pair ? 'up' : 'left',
      active ? (play ? 'controller' : watch ? 'popcorn' : 'none') : 'none',
    );
    if (!active) return;
    if (fish) {
      const lift = still ? 1 : act === 'release' ? 1 - p : p;
      const fy = 82 - lift * 46;
      line(x + 6, 137, 198, 92, '#644734', 3);
      line(198, 92, 218, fy, cream);
      drawCatch(c, id, cityHour, 218, fy, still ? 0 : t);
    } else if (crime || is('count', 'chest', 'deal')) {
      for (let j = 0; j < 8; j++) {
        const f = (j * 0.125 + p * 2) % 1;
        disc(193 - (crime ? 24 : 12) * f, 98 + 34 * f - 24 * Math.sin(f * Math.PI), 3, gold);
      }
      if (escape)
        for (const x of [70, 314]) {
          disc(x, 30, 7, beat ? pink : mint);
          r(x - 2, 24, 4, 7, cream);
          r(x - 2, 33, 4, 2, cream);
        }
    } else if (carry || is('honor', 'vote', 'stamp')) {
      const a = Math.min(1, p * 1.6);
      box(171 + 34 * a, 131 - 10 * Math.sin(a * Math.PI), 10, 9, gold);
    } else if (is('cook', 'brew', 'wash', 'fix', 'test', 'grow', 'light')) {
      for (let i = 0; i < 8; i++) {
        const f = (i * 0.125 + p * 3) % 1;
        disc(192 + 12 * Math.sin(i + f * 2), 134 - 42 * f, 1 + f * 3, act === 'wash' ? mint : cream);
      }
      if (act === 'test') {
        box(182, 108, 20, 18, '#8dc1dd');
        r(185, 112, 14, 6, ink);
        r(187, 114, 10, 2, mint);
      }
    } else if (is('date', 'care')) {
      for (const x of [160, 220]) {
        const y = 106 + Math.sin(t * 4) * 4;
        disc(x - 3, y, 4, pink);
        disc(x + 3, y, 4, pink);
        for (let j = 0; j < 7; j++) r(x - 6 + j, y + j, 13 - j * 2, 1, pink);
      }
    } else if (act === 'rune' || act === 'gem' || act === 'spell' || act === 'scan') {
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3 + t;
        box(188 + Math.cos(a) * 39, 93 + Math.sin(a) * 31, 8, 8, j / 6 < p ? mint : wall);
      }
    } else if (play) {
      // Cabinet buttons light up on alternating controller presses.
      if (contact && contact.index >= 0) {
        const button = contact.index % 2 ? 216 : 168;
        disc(button, 94, 4, contact.cheer ? gold : pink);
        impact(c, button, 94, contact.age, .38);
      }
      for (let j = 0; j < 8; j++) box(150 + j * 11, 109, 9, 6, j / 8 < p ? mint : ink);
    } else if (act === 'watch') {
      for (let j = 0; j < 5; j++) {
        const x = 192 + 45 * Math.sin(t + j),
          y = 93 + 14 * Math.cos(t * 2 + j);
        for (const d of [-1, 1]) disc(x + d * 3, y, beat ? 3 : 2, gold);
      }
    } else if (cast.length > 1 && !mark && (talk || book || drink || pair || jump)) {
      const x = beat ? 167 : 215;
      box(x - 10, 104, 21, 12, cream);
      for (let i = -1; i < 2; i++) disc(x + i * 5, 110, 1.4, ink);
    }
  }
}

export function timing(seconds: number, quiet: boolean) {
  const position = quiet ? 0.5 : (1 - Math.cos(seconds * Math.PI * 1.35)) / 2;
  return { position, hit: position >= 0.32 && position <= 0.68 };
}

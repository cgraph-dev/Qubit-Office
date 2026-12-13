import type { Pose } from '../../art';
import type { Cue } from './repertoire';

// Cue IDs keep the workroom actions and the Explore menu in the same language.
const services = {
  hospital: 'check',
  market: 'stock',
  airport: 'meet',
  school: 'teach',
  studio: 'cast',
} as const;
export type Service = keyof typeof services;
export function isService(place: string): place is Service {
  return Object.hasOwn(services, place);
}
export function serviceCue(place: string, catalog: readonly Cue[]) {
  return isService(place) ? catalog.find((c) => c[0] === place && c[4] === services[place]) : undefined;
}
export function servicePose(place: string): Pose {
  if (place === 'studio' || place === 'school') return 'talk';
  if (place === 'hospital') return 'read';
  return 'use';
}

// The recess occupies columns 9–16. Keep the centre aisle at row 5 clear.
export function serviceBay(c: CanvasRenderingContext2D, place: Service, time: number, phase?: number) {
  const ink = '#22283e',
    snow = '#f4f4e7',
    steel = '#98aabe',
    gold = '#ffc961',
    mint = '#68edbc';
  const active = phase !== undefined;
  const progress = (phase ?? 0) / 4000;
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function frame(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 1, '#ffffff70');
    r(x + 1, y + h - 3, w - 2, 2, '#12162e44');
  }
  function lamp(x: number, y: number) {
    r(x - 1, y - 1, 5, 5, '#fff6b42a');
    r(x, y, 3, 3, active ? mint : gold);
  }
  c.save();
  c.translate(144, 20);
  c.beginPath();
  c.rect(0, 0, 128, 60);
  c.clip();
  if (place === 'hospital') {
    r(0, 0, 128, 60, '#a4ced3');
    for (let i = 0; i < 128; i += 8) r(i, 0, 1, 60, '#91bac6');
    r(0, 22, 128, 4, '#458797');
    frame(48, 3, 32, 20, ink);
    for (let i = 0; i < 26; i++) {
      const n = (i + Math.floor(time / 90)) % 26;
      r(51 + i, 13 + (n === 10 ? -6 : n === 11 ? 3 : n === 8 ? -2 : 0), 1, 1, mint);
    }
    for (const x of [5, 91]) {
      frame(x, 10, 32, 43, '#e1e9ee');
      frame(x + 3, 13, 26, 12, snow);
      frame(x + 2, 27, 28, 21, x === 5 ? '#71a9db' : '#ed97a7');
      r(x + 3, 28, 26, 4, snow);
      frame(x - 1, 46, 34, 10, steel);
      r(x + 5, 49, 22, 1, snow);
    }
    frame(41, 32, 46, 25, '#7096ae');
    frame(40, 29, 48, 9, snow);
    frame(45, 21, 15, 14, '#496988');
    r(51, 24, 3, 8, snow);
    r(48, 27, 9, 2, snow);
    frame(66, 24, 15, 11, '#dbc086');
    for (let i = 0; i < 3; i++) r(69, 26 + 2 * i, 9, 1, progress > (i + 1) / 4 ? '#30876f' : snow);
    lamp(80, 42);
  } else if (place === 'market') {
    r(0, 0, 128, 60, '#8e5c41');
    for (let i = 0; i < 16; i++) frame(i * 8, 0, 9, 10, i % 2 ? snow : '#24826d');
    const fruit = ['#ee6955', '#ffc04d', '#aedd56', '#de7da0'];
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6; i++) {
        const x = i * 20 + 4,
          y = 12 + j * 15;
        frame(x, y, 20, 15, '#65412e');
        if (j === 2 && (i === 2 || i === 3) && active && progress < (i - 1) * 0.32) continue;
        for (let k = 0; k < 6; k++) {
          const a = x + 2 + (k % 3) * 6,
            b = y + 3 + Math.floor(k / 3) * 5;
          r(a, b, 5, 4, fruit[(i + j) % 4]);
          r(a + 1, b - 1, 2, 2, '#4a954b');
          r(a + 1, b + 1, 1, 1, snow);
        }
      }
      r(2, 25 + j * 15, 124, 3, '#da9e61');
      for (let i = 0; i < 6; i++) r(11 + i * 20, 25 + j * 15, 6, 2, snow);
    }
  } else if (place === 'airport') {
    frame(0, 0, 128, 60, '#475471');
    frame(3, 3, 122, 28, '#96cdea');
    for (let i = 0; i < 10; i++) r(4 + i * 12, 22 - (i % 4), 11, 7 + (i % 4), '#708ba6');
    const x = ((time / 55) % 168) - 20;
    r(x, 13, 22, 3, snow);
    r(x, 9, 4, 5, '#db5551');
    for (let i = 0; i < 7; i++) r(x + 8 + i, 7 + i, 3, 14 - i * 2, snow);
    for (let i = 1; i < 6; i++) r(i * 21, 4, 2, 25, ink);
    frame(3, 33, 122, 24, steel);
    frame(6, 35, 116, 17, ink);
    for (let i = 0; i < 23; i++) r(7 + i * 5, 37, 2, 13, '#485673');
    for (let i = 0; i < 3; i++) {
      const u = 9 + ((i * 33 + time / 85) % 96);
      if (active && i === 0 && progress > 0.67) continue;
      const a = active && i === 0 ? 56 : u;
      frame(a + 4, 32, 7, 5, steel);
      frame(a, 35, 15, 12, ['#e36758', '#75c2ba', gold][i]);
      r(a + 3, 36, 2, 10, snow);
    }
    lamp(116, 7);
  } else if (place === 'school') {
    frame(0, 0, 128, 60, '#c59865');
    frame(19, 3, 90, 42, '#204f49');
    for (let i = 0; i < 8; i++) {
      const x = 27 + 9 * i;
      frame(x, 13, 10, 13, i < (active ? Math.floor(progress * 9) : 4) ? gold : '#57887a');
      r(x + 1, 32, 6, 1, snow);
      if (i % 2 === 0) r(x + 1, 30, 1, 5, snow);
    }
    frame(16, 43, 96, 5, '#eac291');
    r(27, 41, 8, 2, snow);
    for (const x of [2, 110]) {
      frame(x, 14, 16, 43, '#855338');
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4; j++)
          r(x + 2 + j * 3, 17 + i * 13, 2, 10 - (j % 2), [gold, '#87b6d5', snow, '#e97560'][j]);
    }
  } else {
    frame(0, 0, 128, 60, '#363456');
    frame(21, 3, 86, 34, '#244468');
    for (let i = 0; i < 20; i++)
      r(24 + i * 4, 31, 3, -Math.round(3 + 17 * Math.abs(Math.sin(i + time / 330))), '#55bdd4');
    frame(48, 7, 32, 12, active ? '#ce4054' : ink);
    for (let i = 0; i < 4; i++) r(53 + 6 * i, 11, 4, 4, active ? snow : '#7885ac');
    frame(27, 39, 74, 16, '#54759b');
    r(29, 40, 70, 3, '#a3d8f8');
    for (const x of [11, 116]) {
      r(x, 15, 2, 38, steel);
      r(x - 6, 53, 14, 2, ink);
      frame(x - 8, 6, 18, 14, active ? snow : '#afc8e8');
      frame(x - 7, 33, 16, 12, ink);
      frame(x - 4, 35, 10, 8, '#5086ae');
      lamp(x + 5, 30);
    }
  }
  c.restore();
}

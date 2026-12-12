import {
  FURNITURE,
  furnitureSprites,
  appearanceFromSeed,
  characterSprite,
  poseFrameDuration,
  type Pose,
  type Dir,
} from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { fixtures, journey, type Routine } from './routes';
import { frameAt, ghostOffset } from './effects';

export const venues = ['theatre', 'cinema', 'cafe', 'restaurant', 'hotel'];
export function lounge(
  c: CanvasRenderingContext2D,
  place: string,
  time: number,
  step: ReturnType<ReturnType<typeof journey>>,
  activity: Routine | undefined,
  a?: AgentInfo,
) {
  const theatre = place === 'theatre',
    cinema = place === 'cinema';
  const stage = theatre || cinema;
  const ink = '#282338',
    gold = '#ffd77d';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function person(x: number, y: number, pose: Pose, dir: Dir, who?: AgentInfo, seed = 89, drink = false) {
    const s = characterSprite({
      appearance: appearanceFromSeed(who?.seed ?? seed, {
        look: who?.look,
        parts: who?.parts,
        sub: who?.kind === 'sub',
      }),
      pose,
      seated: pose === 'sit',
      dir,
      frame: Math.floor(time / poseFrameDuration(pose)),
      held: drink ? (activity === 'water' ? 'water' : 'coffee') : 'none',
    });
    r(x - 6, y - 2, 12, 3, '#20192955');
    c.drawImage(s.canvas, Math.round(x) - s.ax, Math.round(y) - s.ay);
  }
  c.save();
  c.translate(0, 160);
  r(0, 0, 384, 176, ink);
  for (let y = 0; y < 10; y++)
    for (let x = 1; x < 23; x++) {
      const tile =
        x >= 18
          ? '#a2bfcb'
          : x <= 7
            ? '#d9b786'
            : stage
              ? '#713446'
              : place === 'restaurant'
                ? '#966450'
                : place === 'hotel'
                  ? '#916f4c'
                  : '#978566';
      r(x * 16, y * 16, 16, 16, tile);
      r(x * 16, y * 16, 15, 15, (x + y) % 2 ? '#ffffff19' : '#ffffff09');
    }
  for (const x of [128, 272]) {
    r(x, 16, 16, 80, ink);
    r(x, 112, 16, 48, ink);
    r(x + 3, 17, 10, 78, '#958d99');
    r(x + 3, 113, 10, 46, '#958d99');
  }
  for (const [x, w] of [
    [16, 96],
    [128, 240],
  ]) {
    r(x, 16, w, 16, ink);
    r(x + 1, 17, w - 2, 11, '#aa8d78');
    r(x + 1, 18, w - 2, 2, '#e3cfaf');
  }
  for (const [kind, x, y, v] of fixtures) {
    if (kind === 'armchair' && !stage) continue;
    const state = Number(
      (kind === 'toilet_stall' && x === 18 && step?.pose === 'private') ||
        (kind === 'coffee_machine' && step?.pose === 'use' && activity === 'coffee'),
    );
    const { base, front } = furnitureSprites(kind, v, state),
      { w, h } = FURNITURE[kind].footprint;
    const footX = x * 16 + w * 8,
      footY = (y + h) * 16;
    c.drawImage(base.canvas, footX - base.ax, footY - base.ay);
    if (kind === 'cafe_chair' && x === 2 && step?.pose === 'sit') person(footX, footY, 'sit', 'right', a, 44);
    if (front) c.drawImage(front.canvas, footX - front.ax, footY - front.ay);
  }
  if (stage) {
    const beat = frameAt(time / 1000, 12, 96, true);
    r(144, 22, 128, 56, ink);
    r(144, 67, 128, 13, '#995a45');
    r(144, 77, 128, 2, gold);
    if (theatre) {
      const open = time === 0 ? 1 : Math.min(1, beat / 15, (96 - beat) / 12);
      for (let i = 0; i < 30; i++) r(159 + ((i * 23) % 100), 26 + ((i * 37) % 37), 1, 1, gold);
      for (const x of [180, 230]) {
        for (let j = 0; j < 39; j++) r(x - j / 3, 27 + j, 3 + Math.floor(j * 0.65), 1, '#ffe6902c');
        person(
          x + Math.sin(beat * 0.18) * 4,
          67,
          beat > 72 ? 'cheer' : beat % 20 < 10 ? 'talk' : 'raise_hand',
          'down',
          undefined,
          x,
        );
        const drift = ghostOffset(time / 1000 + x);
        r(x + 9 + drift.x, 54 + drift.y, 4, 3, gold);
        r(x + 12 + drift.x, 49 + drift.y, 1, 6, gold);
      }
      for (let j = 0; j < 64 - 52 * open; j++) {
        const color = ['#6b2035', '#992738', '#b9354b', '#d34c51'][Math.floor(j / 3) % 4];
        r(144 + j, 23, 1, 51, color);
        r(271 - j, 23, 1, 51, color);
      }
      for (let j = 0; j < 8; j++) {
        r(144 + j * 16, 21, 16, 7, '#9b2b49');
        r(147 + j * 16, 27, 10, 2, gold);
      }
    } else {
      r(158, 26, 100, 38, '#729bbf');
      r(158, 51, 100, 13, '#304a63');
      for (let j = 0; j < 8; j++) r(158 + j * 12, 45 - (j % 3) * 5, 10, 15, '#272e48');
      const x = 164 + beat * 0.9;
      r(x, 37, 8, 3, white);
      r(x + 2, 35, 3, 7, white);
    }
    for (let j = 0; j < 11; j++) r(148 + j * 11, 74, 3, 2, gold);
    for (const x of [168, 232, 248]) person(x, 123, beat > 75 ? 'cheer' : 'sit', 'up', undefined, x);
  } else {
    const tables = place === 'restaurant' ? [166, 238] : place === 'hotel' ? [207] : [174, 230];
    for (const x of tables) {
      const hotel = place === 'hotel';
      const w = hotel ? 50 : 20;
      r(x - w, 44, w * 2, 30, ink);
      r(x - w + 1, 45, w * 2 - 2, 26, hotel ? '#b97445' : '#d7a268');
      r(x - w + 1, 46, w * 2 - 2, 16, place === 'restaurant' ? '#c35153' : hotel ? '#f2cd88' : '#91ae85');
      for (let j = 0; j < 2; j++) {
        r(x - 13 + j * 18, 49, 10, 8, '#faf1d5');
        r(x - 11 + j * 18, 51, 6, 4, hotel ? ink : '#d28f41');
      }
    }
    if (place === 'hotel') person(206, 47, 'talk', 'down');
    for (const x of [168, 232]) {
      const s = furnitureSprites(place === 'restaurant' ? 'cafe_table' : 'armchair', 'up').base;
      c.drawImage(s.canvas, x - s.ax, 128 - s.ay);
    }
  }
  if (step && step.pose !== 'private' && step.pose !== 'sit') {
    const x = step.x * 16 + 8,
      y = step.y * 16 + 15;
    person(x, y, step.pose, step.dir, a, 44, step.pose === 'drink');
    if (step.pose === 'use') {
      const q = frameAt(step.phase / 1000, 14, 12, true);
      for (let i = 0; i < 4; i++) {
        const f = (q + i * 3) % 12;
        r(x - 6 + i * 3 + Math.sin(f), y - 23 - f, 2, 2, activity === 'wash' ? '#86effa' : '#ffeabe');
      }
    }
  }
  c.restore();
}
const white = '#fbefda';

import {roomSprite} from './roomImpact';
import { stallMotion } from '../../art/character/stall';
import { projectFilm } from './lanternFlight';
import { tr } from '../../../../shared/i18n';
import { conversations, speaker } from './conversation';
import { isService, serviceBay, servicePose } from './serviceBay';
import {
  FURNITURE,
  drawFloor,
  drawRug,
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

import { palettes, perform } from './performances';
import type { Cue } from './repertoire';
const loungeBackgrounds = new Map<string, ImageData>();
export function lounge(
  c: CanvasRenderingContext2D,
  place: string,
  time: number,
  step: ReturnType<ReturnType<typeof journey>>,
  activity: Routine | undefined,
  a: AgentInfo | undefined,
  theme: Cue,
  guests: AgentInfo[] = [],
  service = false,
  seats: ReadonlyMap<string, number> = new Map(),
  waiting: ReadonlyMap<string, number> = new Map(),
  speak = false,
  captions = false,
) {
  const theatre = place === 'theatre',
    cinema = place === 'cinema';
  const stage = theatre || cinema;
  const presentation = !stage && !['restaurant', 'cafe', 'hotel'].includes(place);
  const [wall, ground, accent] = palettes[theme[1]];
  const ink = '#282338',
    gold = '#ffd77d';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function person(x: number, y: number, pose: Pose, dir: Dir, who?: AgentInfo, drink = false) {
    if (!who) return;
    const s = characterSprite({
      appearance: appearanceFromSeed(who.seed, {
        look: who?.look,
        parts: who?.parts,
        sub: who?.kind === 'sub',
      }),
      pose,
      seated: pose === 'sit',
      dir,
      frame: Math.floor(time / poseFrameDuration(pose)),
      held: pose === 'read' ? 'book' : drink ? (activity === 'water' ? 'water' : 'coffee') : 'none',
    });
    r(x - 6, y - 2, 12, 3, '#20192955');
    roomSprite(c,who.id,s,Math.round(x),Math.round(y),pose==='sit'||pose==='talk');
  }
  c.save();
  c.translate(0, 160);
  // Occupied doors, brewing and chair poses are live, never bake them
  // into the empty-room cache or overwrite them on a later visit.
  const cacheable = !stage && !presentation && !service &&
    step?.pose!=='private' && step?.pose!=='sit' && !(step?.pose==='use' && activity==='coffee');
  const backgroundKey = cacheable ? `${place}/${theme[1]}/${ground}/${wall}/${accent}` : '';
  const background = backgroundKey ? loungeBackgrounds.get(backgroundKey) : undefined;
  if (background) c.putImageData(background, 0, 160);
  else {
  r(0, 0, 384, 176, ink);
  // Continue the four door openings through the partition at floor level.
  r(128, 0, 160, 160, ground);
  // Surface changes follow the same tile boundaries as the collision grid.
  drawFloor(c, 'tile_check', 16, 0, 112, 160, { seed: 8 });
  drawFloor(c, 'marble', 288, 0, 80, 160, { seed: 7 });
  drawFloor(c, stage ? 'carpet' : place === 'hotel' ? 'marble' : 'wood', 144, 0, 128, 160,
    { seed: 3, tint: stage ? '#773a51' : ground });
  if (stage || place === 'hotel') drawRug(c, 194, 80, 28, 80, stage ? '#a92f47' : '#9a503b', 5);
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
    if (kind === 'armchair' && !stage && !presentation) continue;
    const state = Number(
      (kind === 'toilet_stall' && x === 18 && step?.pose === 'private') ||
        (kind === 'coffee_machine' && step?.pose === 'use' && step.at[0] === 4 && activity === 'coffee'),
    );
    const { base, front } = furnitureSprites(kind, v, state),
      { w, h } = FURNITURE[kind].footprint;
    const footX = x * 16 + w * 8,
      footY = (y + h) * 16;
    c.drawImage(base.canvas, footX - base.ax, footY - base.ay);
    if (kind === 'cafe_chair' && x === 2 && step?.pose === 'sit') person(footX, footY, 'sit', 'right', a);
    if (front) c.drawImage(front.canvas, footX - front.ax, footY - front.ay);
    if(kind==='toilet_stall'&&state&&step&&time)
      stallMotion(c,footX,footY,step.phase,step.duration,!!((a?.seed??0)%2));
  }
  if (stage) {
    const beat = (time / 1000) % 152;
    r(144, 22, 128, 56, ink);
    r(144, 67, 128, 13, '#995a45');
    r(144, 77, 128, 2, gold);
    if (theatre) {
      const open = time === 0 ? 1 : Math.min(1, beat / 2, (152 - beat) / 2);
      for (let i = 0; i < 30; i++) r(159 + ((i * 23) % 100), 26 + ((i * 37) % 37), 1, 1, gold);
      for (const x of [180, 230]) {
        for (let j = 0; j < 39; j++) r(x - j / 3, 27 + j, 3 + Math.floor(j * 0.65), 1, '#ffe6902c');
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
      projectFilm(c,158,26,100,38,time === 0 ? 10 : beat);
    }
    for (let j = 0; j < 11; j++) r(148 + j * 11, 74, 3, 2, gold);

  } else if (service && isService(place)) {
    serviceBay(c, place, time, step?.pose === 'use' && activity === 'service' ? step.phase : undefined);
  } else if (presentation) {
    // Props sit in the blocked recess. Leave the cross aisle and centre seat clear.
    r(144, 20, 128, 60, wall);
    const watching = step?.pose === 'stand' && activity === 'show';
    const width = watching ? 96 : 74,
      height = Math.round((width * 224) / 384);
    const x = 208 - width / 2,
      y = 49 - height / 2;
    r(x - 3, y - 3, width + 6, height + 6, ink);
    r(x - 2, y - 2, width + 4, height + 4, accent);
    c.save();
    c.beginPath();
    c.rect(x, y, width, height);
    c.clip();
    c.translate(x, y);
    c.scale(width / 384, height / 224);
    perform(
      c,
      theme,
      time / 1000,
      time === 0 ? 4 : watching ? 1.5 + step.phase / 640 : (time / 1000) % 9,
      [],
    );
    c.restore();
    for (const [kind, u] of [
      [theme[2], 155],
      [theme[3], 261],
    ] as const) {
      const { base, front } = furnitureSprites(kind);
      for (const s of [base, front]) if (s) c.drawImage(s.canvas, u - s.ax, 79 - s.ay);
    }
    for (const side of [-1, 1]) {
      const x = 208 + side * 58;
      r(x, 24, 3, 11, ink);
      for (let j = 0; j < 3; j++)
        r(x, 24 + j * 4, 3, 2, (Math.floor(time / 250) + j) % 3 ? accent : '#fff1bc');
    }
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

    for (const x of [168, 232]) {
      const s = furnitureSprites('armchair', 'up').base;
      c.drawImage(s.canvas, x - s.ax, 128 - s.ay);
    }
  }
  if (cacheable && backgroundKey) loungeBackgrounds.set(backgroundKey, c.getImageData(0, 160, 384, 176));
  }
  const chat = conversations(c, 1, 0, 0, 384, 176, speak);
  const watching = stage || presentation;
  const pair = !watching && guests.filter(g => seats.has(g.id)).length === 2;
  const voice = pair && speak ? speaker(time / 1000 % 12) : 0;
  for (const guest of guests) {
    const col = seats.get(guest.id);
    if (col === undefined) continue;
    const side = col > 12 ? 1 : -1;
    const speaking = voice === side;
    const x = col * 16 + 8;
    person(x, 124, speaking ? 'talk' : 'sit', watching ? 'up' : side > 0 ? 'left' : 'right', guest);
    if (speaking) chat.say(place === 'hotel' ? 'break' : 'bench', side, x, 96);
  }
  if (step && step.pose !== 'private' && step.pose !== 'sit') {
    const x = step.x * 16 + 8,
      y = step.y * 16 + 15;
    const working = step.pose === 'use' && activity === 'service';
    const pose = working ? servicePose(place) : step.pose;
    person(x, y, pose, working && pose !== 'use' ? 'down' : step.dir, a, step.pose === 'drink' || step.cup);
    if (captions && activity === 'coffee') {
      const action = step.pose === 'drink' ? tr('Tomando café') :
        step.pose === 'use' ? step.at[0] === 4 ? tr('Preparar um expresso') : tr('Devolvendo a xícara') : '';
      if (action) chat.add(action, x, y - 28, false, true);
    }
    if (!working && step.pose === 'use') {
      const q = frameAt(step.phase / 1000, 14, 12, true);
      for (let i = 0; i < 4; i++) {
        const f = (q + i * 3) % 12;
        r(x - 6 + i * 3 + Math.sin(f), y - 23 - f, 2, 2, activity === 'wash' ? '#86effa' : '#ffeabe');
      }
    }
  }
  for (const guest of guests) {
    const col = waiting.get(guest.id);
    if (col === undefined) continue;
    const x = col * 16 + 8;
    person(x, 159, 'stand', 'up', guest);
    if (captions && !voice) chat.add(tr('Aguardando na fila'), x, 131, false);
  }
  chat.paint();
  c.restore();
}

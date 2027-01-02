import {roomSprite} from './roomImpact';
import { castScale } from '../../world/render/stageSpace';
import { cityEffect } from './cityEffect';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';
import {
  appearanceFromSeed,
  characterSprite,
  drawFloor,
  drawRug,
  drawWallFace,
  furnitureSprites,
  poseFrameDuration,
} from '../../art';
import type { FurnitureKind } from '../../art/api';
import { cafeMeeting, coffeeStep, type CafeTrip } from './cafeTrip';
import { conversations } from './conversation';

type Guest = { agent: AgentInfo; trip: CafeTrip; age: number };
type C = CanvasRenderingContext2D;

export function coffeeLabel(trip: CafeTrip, age: number) {
  const step = coffeeStep(trip, age);
  if (trip.waitingSince !== undefined) return tr('Aguardando na fila');
  if (step.parcel) return tr('Entregar no café');
  if (step.counter) return tr('Preparar um expresso');
  if (step.seated) return tr('Tomando café');
  if (step.tray) return tr('Devolvendo a xícara');
  return age >= 26.5 || trip.reverseAt !== undefined ? tr('Voltando para a rua') : tr('Café da praça');
}

export function paintCafe(c: C, guests: Guest[], time: number, speak: boolean, captions: boolean,
  mark?: (agent: AgentInfo, x: number, y: number) => void) {
  const ink = '#382132',
    brass = '#edb76c',
    cream = '#fff2ce';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function prop(kind: FurnitureKind, x: number, y: number, variant?: string, state = 0) {
    const { base, front } = furnitureSprites(kind, variant, state);
    for (const s of [base, front]) if (s) c.drawImage(s.canvas, x - s.ax, y - s.ay);
  }
  const visitors = guests.map((g) => ({ ...g, step: coffeeStep(g.trip, g.age) }));
  const { speaker, toast, reach } = cafeMeeting(visitors);
  const chat = conversations(c, 1, 0, 0, 384, 224, speak);
  c.save();
  c.imageSmoothingEnabled = false;
  r(0, 0, 384, 224, ink);
  drawFloor(c, 'wood', 8, 40, 368, 180, { seed: 328, tint: '#b67354' });
  drawFloor(c, 'tile_check', 8, 40, 368, 61, { seed: 21, tint: '#dbc49b' });
  drawWallFace(c, 0, 8, 384, { base: '#415956', trim: brass, pattern: 'wood_panel' });
  drawRug(c, 125, 111, 134, 64, '#91394b', 5);
  drawRug(c, 168, 181, 48, 42, '#336861', 12);
  for (const x of [0, 376]) {
    r(x, 5, 8, 214, ink);
    r(x + 2, 7, 3, 210, '#98513d');
  }
  for (const side of [0, 1]) {
    const col = side ? 282 : 102;
    const shelf = side ? 326 : 14;
    const guest = visitors.find(g => g.trip.seat === side);
    const steaming = guest?.step.counter ?? false;
    // Glazed street windows and striped valances behind both baristas.
    r(col - 53, 10, 106, 35, ink);
    for (let i = 0; i < 5; i++) {
      const left = col - 50 + i * 20;
      r(left, 13, 18, 28, '#9bced2');
      r(left, 30 + (i % 3), 18, 9 - (i % 3), '#628b83');
      r(left + 4, 18, 2, 9, '#def7e2');
      r(left, 10, 10, 7, '#cc5342');
      r(left + 10, 10, 10, 7, cream);
    }
    r(col - 56, 60, 112, 17, '#39233282');
    for (let i = -3; i <= 3; i++)
      prop(
        i === 0 ? 'coffee_machine' : i === 2 ? 'counter_sink' : 'counter',
        col + 16 * i,
        72,
        undefined,
        Number(steaming && i === 0),
      );
    for (let i = 0; i < 4; i++) {
      const x = col - 43 + i * 7;
      r(x, 52, 5, 5, cream);
      r(x + 1, 52, 3, 1, '#77402f');
    }
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.68 + i / 3) % 1;
      r(col + Math.sin(t * 7 + i) * 3, 44 - t * 17, 2, 4, steaming ? '#fffae8c4' : '#fffae852');
    }
    prop('plant_tall', side ? 354 : 30, 77, 'palm');
    // Place the cup under the spout until the hand picks it up, or
    // show it again when a visitor turns back before reaching a chair.
    if (guest && ((steaming && guest.age >= 5) || guest.step.returningCup)) {
      r(col + 7, 62, 9, 8, ink);
      r(col + 8, 63, 7, 6, cream);
      r(col + 9, 63, 5, 2, '#824527');
      r(col + 16, 64, 2, 4, brass);
    }
    // Recessed cup returns and a pair of small reading nooks.
    r(shelf, 112, 44, 37, ink);
    r(shelf + 2, 114, 40, 31, '#784335');
    for (let row = 0; row < 2; row++) {
      r(shelf + 3, 126 + row * 14, 38, 2, brass);
      for (let j = 0; j < 4; j++) {
        r(shelf + 6 + j * 9, 120 + row * 14, 6, 6, cream);
        r(shelf + 7 + j * 9, 120 + row * 14, 4, 2, '#ac8164');
      }
    }
    prop('armchair', shelf + 12, 197, 'up');
    prop('cafe_table', shelf + 34, 196);
    prop('plant_tall', side ? 304 : 80, 213, 'monstera');
    prop('cafe_chair', side ? 225 : 159, 144, side ? 'left' : 'right');
    r(side ? 216 : 8, 218, 160, 6, ink);
  }
  // Chalk menu and pastry case occupy the recess between order counters.
  r(162, 9, 60, 37, brass);
  r(164, 11, 56, 33, '#193d40');
  for (let i = 0; i < 4; i++) {
    r(171, 16 + i * 7, 16 + ((i * 7) % 13), 2, cream);
    r(207, 16 + i * 7, 7, 2, brass);
  }
  r(161, 49, 62, 26, ink);
  r(163, 51, 58, 18, '#8eb7b4');
  for (let i = 0; i < 6; i++) {
    r(166 + 9 * i, 60, 7, 6, '#a85a37');
    r(167 + 9 * i, 58, 5, 5, brass);
  }
  r(164, 53, 56, 2, '#fffed599');
  r(163, 70, 58, 3, brass);
  for (const x of [132, 252]) {
    r(x, 1, 2, 25, ink);
    r(x - 6, 23, 14, 7, ink);
    r(x - 4, 24, 10, 5, brass);
    r(x - 2, 30, 6, 3, cream);
    const glow = c.createRadialGradient(x, 32, 1, x, 32, 33);
    glow.addColorStop(0, '#ffd47977');
    glow.addColorStop(1, '#ffd47900');
    c.fillStyle = glow;
    c.fillRect(x - 33, 0, 66, 65);
  }
  prop('cafe_table', 192, 144);
  r(188, 128, 8, 5, '#46876b');
  r(190, 124, 3, 5, '#ffe79d');
  // Only serve the bakery delivery after the handoff. A second place
  // setting appears when a friend actually joins the courier at the table.
  const lunch = visitors.find(g => g.trip.delivery && g.step.seated && g.trip.reverseAt === undefined);
  if (lunch) {
    for (const guest of visitors) {
      if (!guest.step.seated || guest.trip.reverseAt !== undefined) continue;
      const side = guest.trip.seat ? 1 : -1;
      const share = Math.min(1, Math.max(0, Math.min(guest.age, lunch.age) - 8));
      const x = 192 + side * (4 + 8 * share);
      r(x - 7, 135, 14, 4, ink);
      r(x - 6, 134, 12, 4, cream);
      r(x - 5, 130, 10, 6, '#bb6636');
      r(x - 4, 129, 8, 4, '#ffbf54');
      for (const dx of [-2, 1]) r(x + dx, 129, 1, 2, cream);
    }
  }
  const size = castScale(c.canvas);
  for (const { agent, trip, age, step } of visitors.sort((a, b) => a.step.y - b.step.y)) {
    const x = Math.round(step.x),
      y = Math.round(step.y);
    const turn = speaker === trip.seat;
    const pose = toast ? 'raise_hand' : turn ? 'talk' : step.pose;
    const sprite = characterSprite({
      appearance: appearanceFromSeed(agent.seed, {
        look: agent.look,
        parts: agent.parts,
        sub: agent.kind === 'sub',
      }),
      pose,
      dir: step.dir,
      seated: step.seated,
      held: step.parcel ? 'box' : step.cup && !toast ? 'coffee' : 'none',
      frame: Math.floor((time * 1000) / poseFrameDuration(pose)),
    });
    if (step.alpha > 0.5) mark?.(agent, x, y - 28 * size.y);
    c.globalAlpha = step.alpha;
    r(x - 7, y - 2, 14, 4, '#291d3455');
    c.save();
    c.translate(x, y);
    c.imageSmoothingEnabled = false;
    c.scale(size.x, size.y);
    roomSprite(c,agent.id,sprite,0,0,step.seated);
    c.restore();
    c.globalAlpha = 1;
    if (toast) {
      const side = trip.seat ? -1 : 1;
      const cupX = x + side * (8 + 20 * reach);
      const cupY = y - 15 - 8 * Math.sin(reach * Math.PI / 2);
      r(cupX - 4, cupY - 5, 9, 8, ink);
      r(cupX - 3, cupY - 4, 7, 6, cream);
      r(cupX - 2, cupY - 4, 5, 2, '#824527');
      r(cupX - side * 5 - 1, cupY - 3, 3, 4, brass);
      cityEffect(c, 'cup.steam', cupX, cupY - 5, time % 1.4, 1, !time);
      if (reach === 1) {
        r(191, cupY - 14, 2, 5, brass);
        r(191 + side * 6, cupY - 11, 3, 3, cream);
      }
    }
    const line = toast && !trip.seat ? tr('Um brinde à nossa pausa!') : turn
      ? trip.seat
        ? tr('Sim, perto da fonte!')
        : tr('Vamos caminhar na praça?')
      : step.counter
        ? step.parcel
          ? tr('Aqui está o café fresco!')
          : tr('Um expresso, por favor!')
        : step.tray
          ? tr('Obrigado pelo café!')
          : '';
    if (line || captions) chat.add(line || coffeeLabel(trip, age), x, y - 28 * size.y, !!line, false, step.alpha);
  }
  chat.paint();
  c.restore();
}

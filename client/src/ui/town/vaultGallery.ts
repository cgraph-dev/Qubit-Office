import {roomSprite} from './roomImpact';
import { appearanceFromSeed, characterSprite, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { tr } from '../../../../shared/i18n';
import type { galleryAt } from './vaultRoute';

type Room = NonNullable<ReturnType<typeof galleryAt>>;
export function galleryTitle(room: Room) {
  switch (room.theme) {
    case 'spring':
      return tr('Fonte de cristal');
    case 'crypt':
      return tr('Cripta das lanternas');
    case 'bridge':
      return tr('Ponte suspensa');
    case 'geodes':
      return tr('Galeria de geodos');
  }
}

export function galleryRemark(room: Room) {
  if (room.back) return room.index ? tr('Vou seguir as luzes douradas.') : tr('Já vejo a saída!');
  switch (room.theme) {
    case 'spring':
      return tr('Ouça o eco da água!');
    case 'crypt':
      return tr('As lanternas ainda estão acesas.');
    case 'bridge':
      return tr('Uma tábua de cada vez…');
    case 'geodes':
      return tr('Essas pedras brilham no escuro!');
  }
}

// All floor strips, jambs and guide lights reference the walker's actual route.
export function paintGallery(c: CanvasRenderingContext2D, room: Room, actor: AgentInfo, t: number) {
  const { theme, entrance, exit, path, x, y, dir, back } = room;
  const bridge = theme === 'bridge',
    crypt = theme === 'crypt',
    spring = theme === 'spring';
  const ink = '#18162e',
    stone = crypt ? '#7b5860' : spring ? '#436680' : '#625282';
  const light = crypt ? '#ffbf57' : bridge ? '#93ebbc' : spring ? '#79f8ff' : '#e798ff';
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function block(x: number, y: number, w: number, h: number, color: string) {
    rect(x, y, w, h, ink);
    rect(x + 1, y + 1, w - 2, h - 3, color);
    rect(x + 1, y + 1, w - 2, 2, '#ffffff38');
    rect(x + 2, y + h - 4, w - 4, 2, '#17123755');
  }
  function flame(x: number, y: number) {
    rect(x - 10, y - 9, 20, 20, light + '18');
    block(x - 5, y + 4, 10, 9, stone);
    const flicker = Math.round(Math.sin(t * 5 + x) * 2);
    rect(x - 3, y - 4 + flicker, 6, 9, light);
    rect(x - 1, y - 7 + flicker, 2, 10, '#fffada');
  }
  c.save();
  c.imageSmoothingEnabled = false;
  rect(0, 0, 384, 224, ink);
  for (let j = 0; j < 7; j++) for (let i = -1; i < 13; i++) block(i * 32 + 16 * (j % 2), j * 8, 32, 8, stone);
  for (const col of [8, 64, 304, 360]) {
    block(col, 0, 16, 56, stone);
    block(col - 4, 0, 24, 9, stone);
    block(col - 4, 43, 24, 14, stone);
  }
  block(exit - 24, 6, 48, 53, stone);
  rect(exit - 17, 16, 34, 41, ink);
  rect(exit - 12, 11, 24, 6, ink);
  for (let j = 0; j < 4; j++) rect(exit - 16, 40 + j * 4, 32, 2, stone);
  rect(0, 56, 384, 168, bridge ? '#172034' : spring ? '#194463' : '#302743');
  if (spring || bridge) {
    for (let i = 0; i < 80; i++) {
      const u = (i * 79 + t * (4 + (i % 6))) % 384;
      rect(u, 61 + ((i * 47) % 160), 4 + (i % 11), 1, i % 3 ? '#469fc24d' : '#7ee8ff66');
    }
    if (spring)
      for (const col of [36, 328]) {
        block(col - 5, 28, 30, 27, stone);
        rect(col, 34, 20, 17, ink);
        for (let j = 0; j < 5; j++) {
          rect(col + 4 * j, 46, 4, 50, j % 2 ? '#53a7cc' : '#3988ad');
          rect(col + 4 * j, 46 + ((t * 48 + j * 17) % 42), 2, 7, '#adffff');
        }
        for (let j = 0; j < 7; j++) rect(col - 5 + j * 4, 94 + Math.sin(j + t * 6) * 2, 6, 3, light);
      }
  } else {
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 16; i++) block(i * 24, 56 + j * 18, 24, 18, (i + j) % 3 ? '#403751' : '#48395a');
  }
  for (const side of [0, 1])
    for (let i = 0; i < 3; i++) {
      const u = side ? 338 : 44,
        v = 92 + i * 51;
      if (crypt) {
        block(u - 24, v - 19, 48, 36, '#654955');
        block(u - 19, v - 22, 38, 33, '#94707a');
        rect(u - 2, v - 17, 4, 18, '#493044');
        rect(u - 8, v - 12, 16, 4, '#493044');
        flame(u + 25, v - 2);
      } else if (!bridge && !(spring && !i)) {
        for (let k = 0; k < 3; k++) {
          const h = 21 + (((i + k + side) * 13) % 23),
            cx = u + (k - 1) * 13;
          for (let l = 0; l < h; l++) {
            const w = Math.min(7, h - l);
            rect(cx - w, v - l, 2 * w, 1, ink);
            rect(cx - w + 1, v - l, w, 1, light);
            rect(cx, v - l, w - 1, 1, stone);
          }
          rect(cx - 1, v - h + 6 + Math.sin(t * 2 + k) * 3, 2, 5, '#fffaff');
        }
      } else if (bridge) {
        block(u - 16, v - 10, 32, 32, stone);
        block(u - 19, v - 15, 38, 13, stone);
        flame(u, v - 27);
      }
    }
  for (let i = 1; i < path.length; i++) {
    const [sx, sy] = path[i - 1],
      [ex, ey] = path[i],
      vertical = sx === ex;
    const steps = Math.ceil(Math.hypot(ex - sx, ey - sy) / 9);
    for (let j = 0; j <= steps; j++) {
      const u = sx + ((ex - sx) * j) / steps,
        v = sy + ((ey - sy) * j) / steps;
      block(
        u - (vertical ? 19 : 5),
        v - (vertical ? 5 : 15),
        vertical ? 38 : 11,
        vertical ? 11 : 30,
        bridge ? '#aa734f' : stone,
      );
      if (bridge && j % 3 === 0)
        for (const d of [-1, 1])
          block(u + (vertical ? d * 20 : 0) - 2, v + (vertical ? 0 : d * 16) - 7, 5, 10, '#845947');
      if (j % 2 === 0) rect(u - 1, v - 1, 3, 2, back ? '#ffd976' : light);
    }
  }
  for (const d of [-1, 1]) {
    flame(exit + d * 32, 42);
    flame(entrance + d * 30, 194);
  }
  const sprite = characterSprite({
    appearance: appearanceFromSeed(actor.seed, {
      look: actor.look,
      parts: actor.parts,
      sub: actor.kind === 'sub',
    }),
    pose: 'walk',
    dir,
    frame: Math.floor((t * 1000) / poseFrameDuration('walk')),
  });
  rect(x - 8, y - 2, 16, 4, '#16132999');
  roomSprite(c,actor.id,sprite,x,y);
  c.restore();
}

import { deskCenters, workroom } from './routes';
import type { Dir } from '../../art/api';
import { drawFloor, drawRug, drawWallFace, furnitureSprites, type FurnitureKind, appearanceFromSeed, characterSprite, poseFrameDuration, type Pose } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
export const desks = deskCenters.map(x => x - 32);
const interiorBackgrounds = new Map<string, ImageData>();
export function interior(
  c: CanvasRenderingContext2D,
  agents: (AgentInfo | undefined)[],
  selected: number,
  layout: number,
  time: number,
  palette?: string[],
  crossing?: { desk: number; actor: AgentInfo; x: number; y: number; dir: Dir },
  row = workroom(),
) {
  const ink = '#24253b',
    gold = '#ffd589';
  const accent = palette?.[0] ?? ['#247573', '#426996', '#995576', '#426c58'][layout];
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x: number, y: number, w: number, h: number, color: string) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, color);
    r(x + 2, y + 1, w - 4, 2, '#ffffff40');
    r(x + 1, y + h - 4, w - 2, 3, '#15193140');
  }
  function fixture(kind: FurnitureKind, x: number, y: number, variant?: string) {
    const { base, front } = furnitureSprites(kind, variant);
    c.drawImage(base.canvas, x - base.ax, y - base.ay);
    if (front) c.drawImage(front.canvas, x - front.ax, y - front.ay);
  }
  const backgroundKey = JSON.stringify([layout, palette?.slice(0, 2) ?? [], row.map(seat => [seat.x, seat.y])]);
  const background = interiorBackgrounds.get(backgroundKey);
  if (background) c.putImageData(background, 0, 0);
  else {
    drawFloor(c, layout === 0 ? 'marble' : layout === 1 ? 'carpet' : 'wood', 0, 32, 384, 128, {
      seed: layout + 1, tint: palette?.[1],
    });
    drawWallFace(c, 0, 0, 384, { base: '#efe5d6', trim: accent, pattern: 'wood_panel' });
    for (const x of [44, 340]) fixture('bookshelf', x, 49);
    for (const x of [88, 246]) {
      box(x, 3, 50, 37, '#e6cc98');
      box(x + 4, 6, 42, 29, '#80c6d9');
      r(x + 24, 6, 2, 28, ink);
      r(x + 5, 20, 40, 2, ink);
      r(x + 7, 9, 9, 2, '#e4f8fa');
    }
    if (layout === 0) {
      box(151, 3, 82, 33, ink);
      for (let j = 0; j < 5; j++) {
        const x = 161 + j * 15;
        r(x - 4, 16, 9, 3, gold);
        r(x - 1, 13, 3, 9, gold);
        r(x - 3, 20, 2, 2, gold);
        r(x + 2, 20, 2, 2, gold);
      }
    } else {
      box(147, 4, 90, 31, '#ebe6cd');
      for (let j = 0; j < 6; j++) r(156 + 12 * j, 28 - j * 3, 8, 2 + j * 3, accent);
    }
    for (const x of [20, 364]) {
      fixture('plant_tall', x, 83, 'palm');
      fixture('plant_tall', x, 144, 'monstera');
    }
    drawRug(c, 48, 112, 288, 44, accent, layout + 1);
    for (const x of [(row[0].x+row[1].x)/2, (row[1].x+row[2].x)/2]) fixture(layout === 0 ? 'plant_tall' : 'filing_cabinet', x, 62);
    interiorBackgrounds.set(backgroundKey, c.getImageData(0, 0, 384, 160));
  }
  for (const [i, seat] of row.entries()) {
    const x = seat.x - 32;
    c.save();
    c.translate(0, seat.y - 80);
    const a = agents[i];
    fixture('office_chair_front', x + 32, 80);
    if (a) {
      const pose: Pose =
        a.status === 'waiting'
          ? 'raise_hand'
          : a.status === 'working'
            ? 'type'
            : a.status === 'shell'
              ? 'wait'
              : 'sit';
      const s = characterSprite({
        appearance: appearanceFromSeed(a.seed, { look: a.look, parts: a.parts, sub: a.kind === 'sub' }),
        dir: 'down',
        pose,
        seated: true,
        frame: Math.floor(time / poseFrameDuration(pose)),
      });
      c.drawImage(s.canvas, x + 32 - s.ax, 80 - s.ay);
    }
    if (crossing?.desk === i) {
      const guest = crossing.actor;
      const sprite = characterSprite({
        appearance: appearanceFromSeed(guest.seed, { look: guest.look, parts: guest.parts, sub: guest.kind === 'sub' }),
        dir: crossing.dir, pose: 'walk', frame: Math.floor(time / poseFrameDuration('walk')),
      });
      c.drawImage(sprite.canvas, Math.round(crossing.x) - sprite.ax, Math.round(crossing.y) - sprite.ay - (seat.y - 80));
    }
    if (layout === 0) fixture('reception_desk', x + 32, 106);
    else if (layout === 2) fixture('cafe_table', x + 32, 104);
    else {
      fixture('desk_back', x + 32, 96);
      fixture('filing_cabinet', x + 58, 96);
    }
    if (i === selected) {
      r(x - 8, 111, 80, 3, gold);
      for (let k = 0; k < 4; k++) r(x + 28 + k, 46 + k, 9 - 2 * k, 1, gold);
    }
    c.restore();
  }
}

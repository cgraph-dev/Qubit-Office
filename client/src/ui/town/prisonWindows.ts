import { cityAppearance as appearanceFromSeed } from './cityAppearance';
import { characterSprite } from '../../art';
import type { WindowVisit } from './windows';
import { tr } from '../../../../shared/i18n';

// Normalized coordinates on the two masonry towers, in the same 100×100
// elevation as architecture.ts. This cast never borrows a work identity.
export const towerCentres = [12, 88] as const;
// The west tower has a two-unit return and the east tower has a
// one-unit projecting sill. Leave the same clear margin at both ends.
export const towerHalf=10;
export const watchGallery={
  left:towerCentres[0]+towerHalf+2,
  right:towerCentres[1]-towerHalf-2,
  bays:7,
};
export const cellRows = [27,49,71] as const;
export const cellSpan = 12;
export const cellBars = [-4,-2.5,2.5,4] as const;
export function windowCall(t: number) {
  const phase = t % 32;
  const turn = Math.floor(phase / 4);
  if (turn > 1 || phase % 4 >= 3.5) return;
  const speaker = turn ^ (Math.floor(t / 32) % 2);
  return { speaker, x: towerCentres[speaker], turn, second: Math.floor(t / 64) % 2 === 1 };
}

export function windowLine(call: NonNullable<ReturnType<typeof windowCall>>) {
  if (call.second) return call.turn === 0 ? tr('Elas pegaram sol de novo!') : tr('Eu peguei a sombra da grade.');
  return call.turn === 0 ? tr('Guardem uma espreguiçadeira!') : tr('Para daqui a seis anos?');
}

export function prisonWindows(c: CanvasRenderingContext2D, w: number, h: number, t: number, visit?: WindowVisit) {
  if (!visit || visit.atWork) return;
  const call = windowCall(t);
  c.save();
  c.scale(w / 50, h / 50);
  c.translate(-50, -100);
  towerCentres.forEach((x,i) => {
    const speaking = call?.speaker === i;
    const occupant = i ? visit.companion : visit.agent;
    if (!occupant) return;
    const sprite = characterSprite({
      appearance: appearanceFromSeed(occupant.seed, { look: occupant.look, parts: occupant.parts }),
      pose: speaking ? 'talk' : 'stand', dir: 'down', frame: Math.floor(t * 4),
    });
    c.save();
    c.beginPath();
    c.rect(x - cellSpan/2, cellRows[0], cellSpan, cellSpan);
    c.clip();
    // Seat the head just below the top bead, keeping the sprite upright
    // even when the facade is wider than it is tall.
    const scale = cellSpan / sprite.ay;
    c.translate(x, cellRows[0] + cellSpan * 1.14);
    c.scale(scale * h / w, scale);
    c.imageSmoothingEnabled = false;
    c.drawImage(sprite.canvas, -sprite.ax, -sprite.ay);
    c.restore();
  });
  c.restore();
}

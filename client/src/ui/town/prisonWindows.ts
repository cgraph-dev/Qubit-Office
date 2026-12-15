import { characterSprite, appearanceFromSeed } from '../../art';
import type { WindowVisit } from './windows';
import { tr } from '../../../../shared/i18n';

// Normalized coordinates on the two masonry towers, in the same 100×100
// elevation as architecture.ts. This cast never borrows a work identity.
const windows = [12, 88];
export function windowCall(t: number) {
  const phase = t % 32;
  const turn = Math.floor(phase / 4);
  if (turn > 1 || phase % 4 >= 3.5) return;
  const speaker = turn ^ (Math.floor(t / 32) % 2);
  return { speaker, x: windows[speaker], turn, second: Math.floor(t / 64) % 2 === 1 };
}

export function windowLine(call: NonNullable<ReturnType<typeof windowCall>>) {
  if (call.second) return call.turn === 0 ? tr('Elas pegaram sol de novo!') : tr('Eu peguei a sombra da grade.');
  return call.turn === 0 ? tr('Guardem uma espreguiçadeira!') : tr('Para daqui a seis anos?');
}

export function prisonWindows(c: CanvasRenderingContext2D, w: number, h: number, t: number, visit?: WindowVisit) {
  if (!visit || visit.atWork) return;
  const call = windowCall(t);
  const ink = '#241f35';
  c.save();
  c.scale(w / 50, h / 50);
  c.translate(-50, -100);
  const rect = (x:number,y:number,a:number,b:number,color:string) => {
    c.fillStyle = color;
    c.fillRect(x,y,a,b);
  };
  windows.forEach((x,i) => {
    const speaking = call?.speaker === i;
    const occupant = i ? visit.companion : visit.agent;
    if (!occupant) return;
    const sprite = characterSprite({
      appearance: appearanceFromSeed(occupant.seed, { look: occupant.look, parts: occupant.parts }),
      pose: speaking ? 'talk' : 'stand', dir: 'down', frame: Math.floor(t * 4),
    });
    c.save();
    c.beginPath();
    c.rect(x - 6, 27, 12, 14);
    c.clip();
    rect(x-6,27,12,14,'#302c45');
    c.save();
    c.translate(x, 47);
    c.scale(.69, .69);
    c.imageSmoothingEnabled = false;
    c.drawImage(sprite.canvas, -sprite.ax, -sprite.ay);
    c.restore();
    for (const dx of [-5,-3,3,5]) {
      rect(x+dx-.5,27,1,14,ink);
      rect(x+dx-.4,27,.4,14,'#cebca7');
    }

    c.restore();
  });
  c.restore();
}

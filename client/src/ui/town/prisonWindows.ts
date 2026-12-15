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

export function prisonWindows(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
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
    const skin = i ? '#ce835b' : '#f6bc89';
    const offset = Math.sin(t * 1.8 + i) * .45;
    const blink = (t + i * 2) % 5 < .15;
    c.save();
    c.beginPath();
    c.rect(x - 6, 27, 12, 14);
    c.clip();
    rect(x-6,27,12,14,'#302c45');
    rect(x-5,37,10,5,'#e67931');
    rect(x-2,37,4,2,skin);
    rect(x-4,29+offset,8,8,skin);
    rect(x-3,36+offset,6,2,skin);
    rect(x-4,28+offset,8,3,ink);
    rect(x-4,30+offset,1,3,ink);
    for (const u of [-2,1]) rect(x+u,32+offset,1,blink ? .25 : 1.4,ink);
    rect(x-1,35+offset,2,speaking ? 1.3+.8*Math.sin(17*t) : .45,ink);
    for (const dx of [-5,-3,3,5]) {
      rect(x+dx-.5,27,1,14,ink);
      rect(x+dx-.4,27,.4,14,'#cebca7');
    }
    rect(x+(i?-4:3),36+(speaking ? Math.sin(8*t) : 1),1.6,2,skin);
    c.restore();
  });
  c.restore();
}

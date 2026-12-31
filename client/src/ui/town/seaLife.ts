import { flightArt } from './flightArt';
import { beachPier } from './geography';
type C = CanvasRenderingContext2D;

// A glide interrupts each burst of wingbeats. The shoulder stays fixed
// and the tips trail the elbows, even on the return stroke.
export function gull(c: C, x: number, y: number, phase: number, scale = 1) {
  const flap = Math.max(0, Math.min(1, 2 * Math.sin(phase * 0.21) + 0.5));
  const lift = flap * Math.sin(phase);
  c.save();
  c.translate(x,y);
  c.scale(scale*.7,scale*.7);
  flightArt(c,'gull',lift,flap*Math.sin(phase-.72),0,0);
  c.restore();
}

// Open channel markers share the boat depth queue. The other markers
// belong above the cached docks and the estate passenger crossing.
export const channelBuoys = [[1565,763],[1268,773]] as const;
export const dockBuoys = [
  [438, 750],
  [983, beachPier - 15],
  [2160, 684],
] as const;

export const buoys=[...channelBuoys,...dockBuoys] as const;

export function marker(c: C, x: number, y: number, t: number, night=0) {
  const phase = 2 * t + x;
  c.save();
  c.translate(x, y + 1.4 * Math.sin(phase));
  const flash = Math.max(0, Math.cos(t * 3 + x)) ** 8;
  c.save();
  for(let j=0;j<2;j++){
    const f=(t*.56+x*.17+j/2)%1;
    c.beginPath();c.ellipse(0,1,7+4*f,2+3*f,0,0,Math.PI*2);
    c.strokeStyle='#c2fbff';c.lineWidth=.55;c.globalAlpha=.72*(1-f);c.stroke();
  }
  for(let i=0;i<6;i++){
    c.globalAlpha=(1-i/6)*(.35+night*.44);
    c.fillStyle=i%2?'#951d35':'#fff3cc';
    c.fillRect(-4+i*.5+Math.sin(4*t+i),3+i,8-i,1);
    c.globalAlpha=night*(.3+.7*flash)*(1-i/6);
    c.fillStyle='#ffcb54';c.fillRect(Math.sin(6*t+i),3+i,2,.75);
  }
  c.restore();
  c.fillStyle = '#10547599';
  c.beginPath();
  c.ellipse(1, 2, 8, 2.5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#b9ffff';
  c.fillRect(-10 + Math.sin(phase), 2, 7, 1);
  c.fillRect(3 - Math.cos(phase), 3, 6, 1);
  c.rotate(0.09 * Math.cos(phase));
  for (const [z, w, color] of [
    [-2, 7, '#162843'],
    [-3, 6, '#ad3941'],
    [-5, 5, '#ff6249'],
    [-7, 4, '#fff2dc'],
    [-9, 3, '#ec4740'],
    [-11, 2, '#203559'],
  ] as const) {
    c.fillStyle = color;
    c.fillRect(-w, z, w * 2, 3);
  }
  c.fillStyle = '#ffcb95';
  c.fillRect(-4, -5, 2, 3);
  c.fillStyle = '#ffaa4344';
  c.beginPath();
  c.arc(0, -12, 6 * flash, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = flash > 0.5 ? '#ffffd4' : '#ffb833';
  c.fillRect(-1.5, -13, 3, 2.5);
  c.restore();
}

// Both passes sample the same orbit. Turning offshore avoids a visible wrap.
// A staggered flock fishes off the west point between the sailing circuit
// and the orchard shore. Their shadows stay above the shallows.
const coastalWater = 1142;
export function coastalFlight(t: number, i: number) {
  const phase = t * .18 - i * .12;
  const beat = t * (5.6 + i * .17) + i;
  const height = 17 + 5 * Math.sin(phase * 2 + i);
  return {
    x: 48 + 27 * i + 32 * Math.sin(phase),
    ground: coastalWater + 7 * Math.cos(phase) + (i%2)*8,
    height, beat,
    direction: Math.cos(phase) < 0 ? -1 : 1,
    bank: -.32 * Math.sin(phase),
  };
}

export function shoreFlock(c: C, t: number, shadows: boolean) {
  const m = c.getTransform();
  // The seven orbits span x=16..242, with a 29-unit maximum rise
  // above the baseline. Include wing and shadow extents at the viewport edge.
  if (m.f + 2*(coastalWater-80)*m.d > c.canvas.height || m.f + 2*(coastalWater+64)*m.d < 0 ||
      m.e + -10 * m.a > c.canvas.width || m.e + 518 * m.a < 0) return;
  for (let i = 0; i < 7; i++) {
    const { x, ground, height, beat, direction, bank } = coastalFlight(t, i);
    c.save();
    c.scale(2, 2);
    c.translate(x + (shadows ? height * .18 : 0), ground - (shadows ? 0 : height));
    c.scale(direction, shadows ? .46 : 1);
    c.rotate(bank);
    if (shadows) {
      const span = 8 + Math.sin(beat) * 1.4;
      c.globalAlpha *= .41 - height * .006;
      c.fillStyle = '#12243c';
      c.beginPath();
      c.moveTo(-span, -5);
      c.quadraticCurveTo(-3, -6, 1, -2);
      c.lineTo(7, 0);
      c.lineTo(1, 2);
      c.quadraticCurveTo(-3, 6, -span, 5);
      c.lineTo(-4, 0);
      c.fill();
    } else gull(c, 0, 0, beat, .92);
    c.restore();
  }
}

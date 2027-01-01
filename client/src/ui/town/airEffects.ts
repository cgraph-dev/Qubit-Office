import type { SurfaceLight } from '../../art/town/surfaceLight';
type C = CanvasRenderingContext2D;

export function contact(c: C, x: number, y: number, radius = 9) {
  c.fillStyle = '#16234435';
  c.beginPath();
  c.ellipse(x + radius * .3, y - 1, radius * 1.24, radius * .37, -.11, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#21183555';
  c.beginPath();
  c.ellipse(x, y, radius * .76, radius * .22, 0, 0, Math.PI * 2);
  c.fill();
}

// Project rotor wash onto the landing surface, independent of aircraft pitch.
export function downwash(c: C, x: number, y: number, t: number, strength: number, tint: string) {
  if (strength <= 0) return;
  c.save();
  c.translate(x, y);
  c.strokeStyle = tint;
  for (let i = 0; i < 22; i++) {
    const u = (t * 1.35 + i * .618) % 1;
    const theta = i * 2.4 + u * .65;
    const radius = 12 + u * 42;
    c.globalAlpha = strength * .7 * Math.sin(Math.PI * u);
    c.lineWidth = i % 3 ? 1 : 2;
    c.beginPath();
    c.ellipse(0, -u * u * (i % 5) * 3, radius, radius * .22, 0, theta, theta + (i % 3 ? .23 : .065));
    c.stroke();
  }
  c.restore();
}

// Apply the airframe's mirror and bank to a lamp socket before projecting
// a search cone onto the ground. The pool stays locked to the pickup.
export function noseSocket(facing:number,bank:number,x:number){
  return {
    x:facing*(x*Math.cos(bank)+12.5*Math.sin(bank)),
    y:x*Math.sin(bank)-12.5*Math.cos(bank),
  };
}

export function searchLight(c:C,source:{x:number;y:number},x:number,y:number,night:number){
  c.save();
  c.globalCompositeOperation='screen';
  const beam=c.createLinearGradient(source.x,source.y,x,y);
  beam.addColorStop(0,'#fffae5aa');beam.addColorStop(1,'#ffdc7742');
  c.globalAlpha=.25+.65*night;
  c.fillStyle=beam;
  c.beginPath();c.moveTo(source.x,source.y);c.lineTo(x-21,y);c.lineTo(x+21,y);c.fill();
  c.translate(x,y);c.scale(1,.28);
  const pool=c.createRadialGradient(0,0,0,0,0,26);
  pool.addColorStop(0,'#fffcd7');pool.addColorStop(.7,'#ffdc79a0');pool.addColorStop(1,'#ffdb7900');
  c.fillStyle=pool;c.fillRect(-26,-26,52,52);c.restore();
}

export function rotorShade(c:C,x:number,y:number,altitude:number,spin:number,reach:number,
  sun:SurfaceLight,alpha:number){
  c.save();
  c.translate(x+altitude*sun.x*sun.power,y+altitude*sun.y*sun.power);
  c.fillStyle='#10213e';
  c.globalAlpha*=alpha*(.5+.5*sun.power);
  c.beginPath();c.ellipse(0,0,reach*.53,6,0,0,Math.PI*2);c.fill();
  c.globalAlpha*=.35*sun.power;
  c.scale(1,.19);c.rotate(spin);
  c.fillRect(-reach,-2,2*reach,4);c.fillRect(-2,-reach,4,2*reach);
  c.restore();
}

// Compress a mirrored silhouette into two shallow bands on wet paving.
// Keep the bright contact edge at the foot anchor even on sloped cameras.
export function wetFooting(c:C,s:import('../../art/api').Sprite,x:number,y:number,time:number){
  c.save();
  c.translate(x,y);
  c.scale(1,-.38);
  const split=Math.round(s.ay*.55), alpha=c.globalAlpha;
  c.globalAlpha=alpha*.14;
  c.drawImage(s.canvas,0,split,s.canvas.width,s.ay-split,-s.ax,split-s.ay,s.canvas.width,s.ay-split);
  c.globalAlpha=alpha*.07;
  c.drawImage(s.canvas,0,0,s.canvas.width,split,-s.ax+Math.sin(time*4+x)*.65,-s.ay,s.canvas.width,split);
  c.restore();
}

import type { StreetLayer } from './frontage';

import { windowFrame } from './windowFrame';
import { displayGlazing } from './facadeGlass';

const stairs=[-31,-16] as const;
const stairLight=displayGlazing('port',5,6);

// The footing, lantern and tide share one origin, in half-scale coast units.
export function beacon(x: number, y: number, tidal = true): StreetLayer {
  const sprite = document.createElement('canvas');
  sprite.width = 216;
  sprite.height = 276;
  const g = sprite.getContext('2d')!;
  g.scale(3, 3);
  g.translate(36, 66);
  const ink = '#28334a';
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function shape(color: string, ...points: number[]) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.closePath();
    g.fill();
  }
  if(tidal){
    // Faceted granite stacks with a tide mark below the grass line.
    shape('#164866', -27, -5, -12, -15, 14, -14, 29, -1, 25, 11, 7, 21, -12, 18, -26, 10);
    shape('#599153', -26, -7, -13, -16, 10, -16, 26, -6, 26, 6, 8, 16, -14, 12, -26, 4);
    for (let i = 0; i < 24; i++) {
      const a = (2 * Math.PI * i) / 24;
      const u = Math.round(Math.cos(a) * (23 + Math.sin(i * 17) * 3)),
        v = Math.round(Math.sin(a) * 15);
      const h = 4 + ((i * 7) % 5);
      shape(ink, u - 5, v + 2, u - 5, v - h + 3, u - 2, v - h, u + 4, v - h + 1, u + 5, v + 3, u, v + 5);
      shape('#586383', u - 4, v + 2, u - 4, v - h + 3, u, v - h + 2, u + 4, v - h + 1, u + 4, v + 2, u, v + 4);
      shape('#8d96a7', u - 4, v + 2, u - 4, v - h + 3, u, v - h + 2, u - 1, v + 2);
      shape('#c9c4b0', u - 4, v - h + 3, u - 2, v - h + 1, u + 3, v - h + 1, u, v - h + 3);
    }
  }else{
    // The promenade tower stands on dry land. Its stair meets the stone
    // path at +13 without the offshore platform and projecting gangway.
    shape('#28334a55',-23,4,18,-6,32,1,25,11,-14,11);
    for(const [dy,tone] of [[3,ink],[2,'#907059'],[0,'#ffdea0'],[-1,'#b19b7c']] as const){
      shape(tone,-23,dy-5,-16,dy-10,16,dy-10,23,dy-5,23,dy+4,16,dy+8,-16,dy+8,-23,dy+4);
    }
    for(const d of [-1,1]){
      rect(d*10-1,4,2,7,ink);
      rect(d*10-1,4,2,2,'#ffe9ac');
      rect(d*16-4,6,8,1,'#7f6852');
    }
  }
  for (const u of [-15, 15]) {
    for (let i = 0; i < 9; i++) {
      const v = Math.floor(3 * Math.sin(i * 5));
      rect(u + i - 4, v, 1, 5, '#275646');
      rect(u + i - 4, v, 1, 2, i % 3 ? '#a4c852' : '#f69365');
    }
  }
  shape('#252a4866', -8, 3, 7, -4, 19, 3, 14, 9, 0, 10);
  for (let i = 0; i < 5; i++) {
    rect(-5 - i / 2, 4 + i * 2, 10 + i, 2, ink);
    rect(-5 - i / 2, 4 + i * 2, 10 + i, 1, '#e1caa3');
  }
  if(tidal){
    // Timber gangway over the last rocks to the shared pier at y + 20.
    for (let v = 14; v < 22; v += 2) {
      rect(-5, v, 10, 2, '#955834');
      rect(-5, v, 10, 1, '#edbb77');
    }
    for (const u of [-6, 5]) {
      rect(u, 11, 1, 10, ink);
      rect(u - 1, 10, 3, 3, '#83412e');
      rect(u - 1, 10, 3, 1, '#ffe29c');
    }
  }
  // Shadowed brick courses narrow toward the gallery.
  for (let i = 0; i < 42; i++) {
    const w = 10 - Math.floor(i / 9),
      v = 4 - i;
    const stripe = Math.floor(i / 9) % 2;
    rect(-w - 1, v, 2 * w + 2, 1.1, ink);
    rect(-w, v, 2 * w, 1.1, stripe ? '#9b3341' : '#8694a7');
    rect(-w, v, w * 1.35, 1.1, stripe ? '#dc463a' : '#efdfc3');
    rect(-w + 1, v, 3, 1.1, stripe ? '#ff7950' : '#fff8e4');
    if (i % 3 === 0) rect((i % 7) - 3, v, 3, 0.6, '#442e4333');
  }
  for(const v of stairs){
    rect(-3.5,v-1,7,8,ink);
    windowFrame(g,'port',-2.5,v,5,6,(u,top,w,h)=>{
      rect(u,top,w,h,'#376680');
      rect(u,top,w,h*.4,'#a4dbe8');
    });
    rect(-3.5,v+6,7,1,'#e5c688');
  }
  rect(-4,-7,8,12,ink);
  rect(-3,-8,6,1,ink);
  rect(-3,-6,6,10,'#764439');
  windowFrame(g,'port',-2.5,-6,5,3,(u,top,w,h)=>rect(u,top,w,h,'#ffde82'));
  rect(1,-1,1,1.5,'#ffde82');
  for (const [dy, color] of [[-36, ink], [-38, '#748da5'], [-39, '#e5c688']] as const) {
    g.beginPath();
    g.ellipse(0, dy, 12, 3, 0, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  // The lens occupies the middle light above the handrail.
  windowFrame(g,'port',-7,-49,14,7,(u,top,w,h)=>{
    rect(u,top,w,h,'#d67535');
    rect(u+1,top,w-2,h,'#ffcb57');
    rect(-2,top,4,h,'#fffada');
  });
  for (const u of [-10, -7, -4, 4, 7, 10]) rect(u, -44, 0.9, 6, ink);
  rect(-11, -42, 22, 1, ink);
  shape(ink, -10, -49, -8, -53, -3, -57, 3, -57, 8, -53, 10, -49);
  shape('#c83c3b', -8, -51, -3, -56, 2, -56, 7, -51);
  shape('#fa8651', -7, -51, -3, -56, -1, -56, -3, -51);
  // Copper roof seams meet the cap. Keep the eave above the lens.
  for(const side of [-1,1]){
    shape('#722e3b',side,-56,side*2,-56,side*6,-51,side*5,-51);
    rect(side*6-1,-51,2,1,'#ffb360');
  }
  rect(-3,-58,6,2,ink);
  rect(-2,-58,4,1,'#ffbf68');
  rect(-1, -62, 2, 6, ink);
  rect(-1, -62, 2, 2, '#ffde65');
  const beam=g.createLinearGradient(0,0,86,0);
  beam.addColorStop(0,'#fff29bae');
  beam.addColorStop(1,'#ffffc900');
  return {
    y: 2 * (y + (tidal ? 18 : 13)),
    paint(c, t, _, night = 0) {
      c.save();
      c.translate(x * 2, y * 2);
      c.scale(2, 2);
      c.save();
      // Leave the gangway dry as the tide expands beyond the rocks.
      if(tidal){
        c.beginPath();c.rect(-36,-26,72,52);c.rect(-8,10,16,16);c.clip('evenodd');
      }
      c.strokeStyle = '#bafafc';
      c.lineWidth = 0.8;
      for (let i = 0; tidal && i < 9; i++) {
        const f = (t * 0.52 + i * 0.35) % 1;
        c.globalAlpha = 0.7 * Math.sin(Math.PI * f);
        c.beginPath();
        c.ellipse(0, 0, 29 + f * 5, 19 + f * 5, 0, i * 0.7, i * 0.7 + 0.55);
        c.stroke();
      }
      c.restore();
      const angle=t*.86;
      const dx=Math.cos(angle)*86,dy=Math.sin(angle)*29;
      // The beam stays behind the masonry. The visible lamp pulses
      // towards the viewer as the reflector turns through the foreground.
      c.save();
      c.translate(0,-45.5);
      c.rotate(Math.atan2(dy,dx));
      c.globalAlpha=.12+.88*night;
      c.fillStyle=beam;
      c.scale(Math.hypot(dx,dy)/86,1);
      c.beginPath();
      c.moveTo(0,-1);
      c.lineTo(86,-11);
      c.lineTo(86,11);
      c.lineTo(0,1);
      c.fill();
      c.restore();
      c.drawImage(sprite,-36,-66,72,92);
      for(const v of stairs)stairLight(c,-2.5,v,t+v+32,night);
      c.globalAlpha=(.28+.72*night)*(.55+.45*Math.sin(angle));
      c.fillStyle='#fffef4';
      // Project the rotating lens across the central pane only.
      const centre=1.1*Math.cos(angle);
      c.fillRect(centre-1,-47.6,2,4.2);
      c.globalAlpha=night*(.45+.4*Math.cos(2*angle));
      c.fillStyle='#ff7753';
      c.fillRect(-1,-62,2,2);
      c.restore();
    },
  };
}

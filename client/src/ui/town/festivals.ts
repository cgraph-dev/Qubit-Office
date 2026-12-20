import {entryLight, lamp} from './lamplight';
import type { SeasonalTheme } from '../../world/api';
import { pixelClip } from '../../art/town/pixel';
import { impact } from '../../art/town/clips';
type C = CanvasRenderingContext2D;

// Reuse vector geometry at native zoom. Animation still uses the live clock.
const garlands = new Map<number, Path2D>();
const wireHeights = Array.from({ length: 33 }, (_, i) => 9 * Math.abs(Math.sin(Math.PI * (i - 16) / 8)));
const winterBulbs = ['#ffe68b','#71ffdb','#ff6b85','#fff6cf'];
const autumnBulbs = ['#ffc461','#fa6c26','#dc82ff','#98ffad'];
const glow = (colors: string[]) => colors.map(color => [color + '19', color + '45']);
const winterGlow = glow(winterBulbs), autumnGlow = glow(autumnBulbs);
let brassStar: Path2D | undefined;
function star() {
  if (!brassStar) {
    brassStar = new Path2D();
    for (let j = 0; j < 10; j++) {
      const angle = Math.PI * j / 5 - Math.PI / 2, radius = j % 2 ? 2.7 : 6;
      brassStar.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    brassStar.closePath();
  }
  return brassStar;
}

// Keep reusable snow and metalwork as vectors so zoom never resamples them.
const caps = new Map<number,Path2D>();
function snowCap(span:number) {
  let cap = caps.get(span);
  if (!cap) {
    cap = new Path2D();
    for(let i=-16;i<=16;i++){
      const u=i*span/16;
      cap.rect(u-span/32,9*Math.abs(Math.sin(Math.PI*i/8))-5,span/16+1,3);
    }
    if(caps.size>=128) caps.clear();
    caps.set(span,cap);
  }
  return cap;
}

let wreathPaths: Map<string,Path2D> | undefined;
function wreath(c:C){
  if (!wreathPaths) {
    wreathPaths = new Map();
    for(let j=0;j<16;j++){
      const color=j%3===0?'#ffcd59':j%2?'#399762':'#1f6849';
      const p=wreathPaths.get(color) ?? new Path2D();
      p.rect(8*Math.cos(j*Math.PI/8)-1.6,8*Math.sin(j*Math.PI/8)-1.6,3,3);
      wreathPaths.set(color,p);
    }
  }
  for(const [color,path] of wreathPaths){ c.fillStyle=color; c.fill(path); }
}

// Each of 33 lights switches twice per cycle. Keep the exact masks, including
// the 33rd bit, rather than rounding the clock or stepping the animation.
export function winterStrip(span: number) {
  let atlas: C | undefined;
  let previous = '', cached = '';
  const rows = new Map<number, number>();
  return (c: C, phase: number) => {
    const m = c.getTransform();
    if (m.b || m.c || m.a <= 0 || m.d <= 0 || m.a > 1 || m.d > 1 || c.globalAlpha !== 1) return false;
    const left = Math.floor(m.e - (span + 5) * m.a) - 1;
    const top = Math.floor(m.f - m.d) - 1;
    const width = Math.ceil((span + 5) * m.a * 2) + 3;
    const height = Math.ceil(21 * m.d) + 3;
    if (width * height > 2048) return false;
    const key = [m.a, m.d, m.e - left, m.f - top].join('/');
    if (previous !== key) {
      previous = key;
      return false;
    }
    if (!atlas) {
      atlas = document.createElement('canvas').getContext('2d') ?? undefined;
      if (!atlas) return false;
      atlas.canvas.addEventListener('contextrestored', () => rows.clear());
    }
    if (atlas.isContextLost?.()) return false;
    if (cached !== key) {
      atlas.canvas.width = width;
      atlas.canvas.height = height * 66;
      rows.clear();
      cached = key;
    }
    let mask = 0;
    for (let i = -16; i <= 16; i++) mask = mask * 2 + Number(Math.sin(i * .72 + phase) > .18);
    let row = rows.get(mask);
    if (row === undefined) {
      if (rows.size >= 66) return false;
      row = rows.size * height;
      atlas.setTransform(m.a, 0, 0, m.d, m.e - left, m.f - top + row);
      paintBulbs(atlas, span, true, 0, phase);
      rows.set(mask, row);
    }
    c.save();
    c.resetTransform();
    c.drawImage(atlas.canvas, 0, row, width, height, left, top, width, height);
    c.restore();
    return true;
  };
}

function paintBulbs(c:C, span:number, winter:boolean, t:number, phase:number){
  const bulbs = winter ? winterBulbs : autumnBulbs;
  const halos = winter ? winterGlow : autumnGlow;
  for(let i=-16;i<=16;i++){
    const x=span*i/16, y=wireHeights[i+16]+2;
    const light=bulbs[(i+16)%4];
    if(winter){
      c.fillStyle='#caeeffca';c.fillRect(x-1,y,2,3+(i*i%7));
    }else if(i%2===0){
      c.fillStyle=i%4?'#f27320':'#8347af';
      c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x+Math.sin(t*2+i)*2,y+11);c.fill();
    }
    const hot=Math.sin(i*.72+phase)>.18;
    c.fillStyle=halos[(i+16)%4][hot ? 1 : 0];c.fillRect(x-4,y-3,8,8);
    c.fillStyle=hot?'#fffbd8':light;c.fillRect(x-1.5,y,3,3);
  }
}

// A second light rig for the street, anchored in world coordinates.
export function canopyLights(c:C,theme:SeasonalTheme,t:number,w:number,h:number,seed:number,strip:ReturnType<typeof winterStrip>){
  if(theme==='none')return;
  const winter=theme==='christmas';
  const span=w*.87;
  c.save();
  c.translate(0,-1.34*h);
  const bulbs = winter ? winterBulbs : autumnBulbs;
  if(winter){
    // Scalloped snow caps and metal stars above the canopy.
    c.fillStyle='#cee7fa';
    c.fill(snowCap(span));
    for(let i=-14;i<=14;i+=4){
      const u=i*span/16;
      const v=wireHeights[i+16];
      c.save();
      c.translate(u,v+12);
      c.rotate(.12*Math.sin(t*2+i));
      c.fillStyle='#dfa75a'; c.fillRect(-.6,-11,1.2,10);
      c.fillStyle='#ffdc71';
      c.fill(star());
      c.fillStyle='#fffbea';c.fillRect(-1,-1,2,2);
      c.restore();
    }
    for(const side of [-1,1]){
      c.save();
      c.translate(side*span*.75,12);
      c.strokeStyle='#12382c'; c.lineWidth=6;
      c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.stroke();
      wreath(c);
      c.fillStyle='#de2142'; c.fillRect(-6,-11,12,4);c.fillRect(-3,-8,2,6);c.fillRect(1,-8,2,5);
      c.restore();
    }
  }
  const wire=(x:number)=>9*Math.abs(Math.sin(Math.PI*2*x/span));
  c.lineJoin='round';
  let cable = garlands.get(span);
  if (!cable) {
    cable = new Path2D();
    for (let i = -40; i <= 40; i++) {
      const x = span * i / 40;
      cable.lineTo(x, wire(x));
    }
    if (garlands.size >= 128) garlands.clear();
    garlands.set(span, cable);
  }
  c.strokeStyle=winter?'#123e3c':'#251639';
  c.lineWidth=winter?6:3;
  c.stroke(cable);
  if(winter){
    c.translate(0,-2);
    c.strokeStyle='#e2f6ff';c.lineWidth=2;c.stroke(cable);
    c.translate(0,2);
  }
  const phase = seed - t * 3;
  if (!winter || !strip(c, phase)) paintBulbs(c, span, winter, t, phase);
  if(winter){
    for(let n=-2;n<=2;n++){
      const x=n*span*.42;
      const y=wireHeights[n*6+16]+5;
      const wave=.5+.5*Math.cos(t*2.6+n+seed);
      lamp(c,x,y,12+wave*9,.45+wave*.5,n===0?'amber':Math.abs(n)===1?'rose':'ice');
      if(wave>.65){
        c.fillStyle='#fffee2';c.fillRect(x-4,y,9,1);c.fillRect(x,y-4,1,9);
      }
    }
  }
  for(const s of [-1,1]){
    c.save();c.translate(s*span*.88,h*.62);
    c.fillStyle=winter?'#134d43':'#44184d';c.fillRect(-6,-19,12,42);
    c.fillStyle=winter?'#bd2940':'#ee752a';c.fillRect(-4,-18,8,40);
    c.fillStyle='#ffde89';c.fillRect(-8,-20,16,2);c.fillRect(-5,17,10,2);
    if(winter){
      // The enclosing banner restores the transform before the next side.
      c.fillRect(-1,-6,2,12);
      c.rotate(Math.PI/3); c.fillRect(-1,-6,2,12);
      c.rotate(Math.PI/3); c.fillRect(-1,-6,2,12);
    }else{
      c.fillStyle='#281533';c.fillRect(-4,-5,8,9);
      c.fillStyle='#ffea70';c.fillRect(-3,-3,2,2);c.fillRect(1,-3,2,2);
    }
    c.restore();
  }
  // A pair of independently phased eave ornaments and light pools.
  // Reserve the central door, signage and sidewalk for moving agents.
  for (const side of [-1, 1]) {
    const x = side * span * .9, y = h * 1.24;
    c.save();
    c.translate(x, y);
    const pulse = .5 + .5 * Math.sin(t * 2.8 + side + seed);
    c.scale(1, .42);
    c.fillStyle = winter ? '#80dcff38' : '#ff793550';
    c.beginPath();
    c.arc(0, 0, 11 + pulse * 3, 0, Math.PI * 2);
    c.fill();
    c.scale(1, 1 / .42);
    if (winter) {
      c.fillStyle = '#d7eaff';
      c.fillRect(-6, -2, 12, 3);
      for (let i = 0; i < 3; i++) {
        const width = 8 - i * 1.8, v = -3 - i * 6;
        c.fillStyle = '#125741';
        c.beginPath(); c.moveTo(-width, v); c.lineTo(width, v); c.lineTo(0, v - 10); c.fill();
        c.fillStyle = '#f5ffff';
        c.fillRect(-width, v - 1, 2 * width, 1.4);
        c.fillStyle = bulbs[(i + 1 + side) % 4];
        c.fillRect(-2 * side, v - 4, 2, 2);
      }
      c.fillStyle = pulse > .6 ? '#fffcea' : '#ffca55';
      c.fillRect(-3, -25, 6, 2); c.fillRect(-1, -27, 2, 6);
    } else {
      c.fillStyle = '#422444';
      c.fillRect(-1.5, -16, 3, 5);
      for (let j = -1; j <= 1; j++) {
        c.fillStyle = j ? '#cb482c' : '#f37f30';
        c.beginPath(); c.ellipse(j * 3.6, -6, 4, 5.7, 0, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = pulse > .4 ? '#fff68a' : '#ffbc46';
      c.fillRect(-4, -8, 2, 2); c.fillRect(2, -8, 2, 2);
      c.fillRect(-3, -4, 6, 1.4);
    }
    c.restore();
  }
  if(!winter && t && seed%3===0) pixelClip(c,'bat',Math.sin(t+seed)*span*.65,-12+4*Math.cos(t*3),t,.7);
  const age=(t+seed)%7;
  if(winter && t && age<.5) impact(c,span*.5,0,age,.42);
  c.restore();
}

export function seasonalSky(c:C,theme:SeasonalTheme,t:number,sparse:boolean,night:number){
  if(theme==='none')return;
  c.save();c.resetTransform();
  const {width:w,height:h}=c.canvas;
  const winter=theme==='christmas';
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,winter?'#7dbfff20':'#44106b80');
  sky.addColorStop(.58,winter?'#b4efff04':'#77205224');
  sky.addColorStop(1,winter?'#d8fbff15':'#ff751539');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  if(winter){
    // Boreal ribbons at the northern skyline. Two low-resolution curves
    // retain the pixel silhouettes of the mountains and the readable streets.
    if(night>.05){
      c.save();
      c.globalCompositeOperation='screen';
      for(let j=0;j<2;j++){
        const veil=c.createLinearGradient(0,0,0,h*.27);
        veil.addColorStop(0,'#00000000');
        veil.addColorStop(.42,j?'#8f6efd':'#32edca');
        veil.addColorStop(1,'#00000000');
        c.globalAlpha=night*(j?.19:.25);
        c.fillStyle=veil;c.beginPath();c.moveTo(0,0);
        for(let i=0;i<=72;i++){
          const u=i/72;
          c.lineTo(w*u,h*(.12+j*.035+.042*Math.sin(u*11+j+t*.44)+.023*Math.cos(u*22-t*.56)));
        }
        c.lineTo(w,0);c.closePath();c.fill();
      }
      c.restore();
    }
    // Glints are decorations, distinct from forecast precipitation.
    for(let i=0;i<(sparse?12:42);i++){
      const u=Math.round(w*((i*.618+.04)%1)),v=Math.round(h*((i*.3313+.05)%1));
      const pulse=Math.max(0,Math.sin(t*1.65+i*17.53))**6;
      if(pulse<.09)continue;
      c.globalAlpha=pulse*.85;
      c.fillStyle=i%3?'#fff7c0':'#b8ffff';
      const n=1+Math.round(3*pulse);
      c.fillRect(u-n,v,2*n+1,1);c.fillRect(u,v-n,1,2*n+1);
    }
  }
  if(!winter)for(let i=0;i<(sparse?20:70);i++){
    const x=w*((i*.618+t*.004)%1),y=h*(1-(i*.371+t*.052)%1);
    c.fillStyle=i%3?'#fb983887':'#fde595d0';c.fillRect(x+Math.sin(t*2+i)*12,y,2,3);
  }
  c.restore();
}

// Emissive ornaments sit above the night tint. Keep the entrance itself clear.
export function winterLights(c:C, lots:Record<string,number[]>, t:number, night:number, sparse:boolean) {
  const {a,d,e,f}=c.getTransform();
  c.save();
  c.globalCompositeOperation='screen';
  for(const [id,lot] of Object.entries(lots)){
    const {x,y,radius}=entryLight(id,lot);
    if(x*a+e < -100*a || x*a+e > c.canvas.width+100*a ||
       y*d+f < -100*d || y*d+f > c.canvas.height+100*d) continue;
    const span=Math.min(lot[2]*.34, Math.max(34,radius*1.6));
    const wave=.5+.5*Math.sin(t*.002+x*.1);
    for(const side of [-1,1]){
      const tip=x+side*span;
      c.globalAlpha=1;
      lamp(c,tip,y-25,24+wave*8,.28+.65*night,side===1?'amber':'rose');
      c.globalAlpha=.5+.45*night;
      for(let j=0;j<=4;j+=sparse?2:1){
        const u=j/4;
        c.fillStyle=winterBulbs[(j+(side===1?0:1))%4];
        c.fillRect(Math.round(tip-side*u*span*.68)-3,Math.round(y-23+u*5+9*Math.sin(Math.PI*u)),6,6);
      }
      c.save();
      c.translate(tip,y-29);
      c.scale(1.3+wave*.4,1.3+wave*.4);
      c.fillStyle='#ffeca1';
      c.fill(star());
      c.restore();
    }
  }
  c.restore();
}

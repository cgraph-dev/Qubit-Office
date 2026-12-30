import { refuge } from './highlands';
import { lodge, liftBase } from './summitPlan';
import { shopWindow } from './facadeGlass';
import { beachPier } from './geography';
import { flightArt } from './flightArt';
import { silhouette } from '../../art/town/silhouette';
type C = CanvasRenderingContext2D;
function oval(c: C, x: number, y: number, w: number, h: number, ink: string, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fillStyle = ink;
  c.fill();
}
function mark(c: C, ink: string, weight: number, ...points: number[]) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = ink;
  c.lineWidth = weight;
  c.stroke();
}

// Ridge coordinates are half the walking grid. Both gardens stop at the cross-lane.
export function orchard(c: C, t: number) {
  c.save();
  c.lineCap = 'round';
  for (const y of [-127, -87]) {
    oval(c, 492, y, 29, 9, '#49673766');
    for (let i = 0; i < 2; i++) {
      const v = y + 7 - i * 14;
      mark(c, '#634337', 1.8, 466, v, 517, v);
      mark(c, '#edc389', 0.65, 466, v - 0.65, 517, v - 0.65);
      for (let x = 466; x <= 518; x += 10) {
        mark(c, '#523634', 2, x, v - 3, x, v + 1);
        mark(c, '#ffc98d', 1, x, v - 3, x, v - 2);
      }
    }
    for (let j = 0; j < 20; j++) {
      const x = 466 + j * 2.6,
        v = y + 4 + Math.sin(j * 3) * 1.3;
      oval(c, x, v, 2, 1.8, '#315937');
      oval(c, x - 0.5, v - 0.8, 1.5, 1.2, '#83aa40');
      oval(c, x, v - 1.6, 0.9, 0.9, ['#ffe787', '#fff6eb', '#e779a2'][j % 3]);
    }
    for (let j = 0; j < 3; j++) {
      const x = 475 + j * 17;
      oval(c, x + 1, y + 1, 7, 2.1, '#28443777');
      mark(c, '#57332c', 2.4, x, y + 1, x, y - 10);
      mark(c, '#c6864a', 0.6, x - 0.6, y, x - 0.6, y - 9);
      c.save();
      c.translate(x + 0.65 * Math.sin(t * 1.6 + j + y), y - 9);
      oval(c, 0, 1, 7, 5.6, '#183c38');
      for (let k = 0; k < 8; k++) {
        const a = k * 2.4,
          u = Math.cos(a) * 4,
          v = Math.sin(a) * 3;
        c.save();
        c.translate(u, v);
        silhouette(c, 'M-4 0L-3 -2L-2 -2L0 -4L1 -3L3 -3L4 0L3 1L3 3L1 2L0 4L-2 2L-4 2Z', v > 0 ? '#377448' : '#57923c', '#214c39');
        silhouette(c, 'M-3 0L-2 -2L0 -3L-1 -1ZM0 -1L1 -2L3 -2L2 -1Z', '#92ba47');
        c.restore();
      }
      for (let k = 0; k < 6; k++) {
        const u = Math.sin(k * 2.3 + j) * 5,
          v = -3 + k * 1.35;
        oval(c, u, v, 1.35, 1.6, '#542c2a');
        oval(c, u, v - 0.4, 1.15, 1.3, y === -127 ? '#ef4744' : '#ffb633');
        oval(c, u - 0.4, v - 0.9, 0.43, 0.45, '#fff2bb');
      }
      c.restore();
    }
    for (let i = 0; i < 2; i++) {
      const u = 489 + 12 * Math.sin(0.63 * t + y + i),
        v = y - 7 + 4 * Math.cos(1.7 * t + i);
      oval(c, u, v, 1.35, 0.8, '#50342c');
      oval(c, u, v - 1, 0.84, 1 + 0.65 * Math.cos(22 * t), '#fff4c0');
    }
  }
  c.restore();
}

export function alpineLife(c: C, t: number,night:number) {
  c.save();
  c.scale(.5,.5);
  refuge(c,lodge.x,lodge.y,t,night,'summit');
  c.restore();
  c.save();
  c.translate(lodge.x,lodge.y);
  c.lineCap = 'round';
  // A pair of stags and two fawns graze on the open snow below the scree.
  for (const [x, y, size, phase] of [
    [-96,-12,1,0],
    [-144,1,.68,2],
    [-70,-44,1,4],
    [-138,-40,.7,1],
  ]) {
    // Slow at the ends of the grazing patch. The hooves settle during a dip.
    const cycle=t*.22+phase;
    const a = cycle + .24*Math.sin(2*cycle),
      d = Math.cos(a) > 0 ? 1 : -1;
    c.save();
    c.translate(x + 16 * Math.sin(a), y + 3 * Math.sin(a * 2));
    c.scale(d * size, size);
    oval(c, 0, 0, 13, 3, '#33457555');
    const dip = Math.pow(Math.max(0, -Math.cos(2*cycle)), 2);
    const stride = 16*Math.sin(a)*.95;
    for (const i of [-7, -4, 4, 7]) {
      const foot = i + 1.6 * Math.cos(stride+i)*(1-dip);
      const lift=Math.max(0,Math.sin(stride+i))*1.6*(1-dip);
      mark(c, '#28233a', 1.7, foot, -lift,foot+1,-lift);
      mark(c, '#4b3540', 1.65, i, -9, i + 0.5, -5, foot, -lift);
      mark(c, '#f8deb4', 0.65, i, -9, foot, -3);
    }
    silhouette(c, 'M-10 -10Q-9 -16 -5 -15L3 -14L7 -15L9 -10L7 -6L5 -5L-4 -7L-6 -5L-9 -6Z', '#a25c3c', '#53303a', 1);
    silhouette(c, 'M-9 -11Q-8 -15 -5 -14L5 -13L2 -11L-6 -12L-7 -8ZM-4 -7L4 -8L6 -6Z', '#d99959');
    silhouette(c, 'M-8 -13L-7 -10L-8 -7L-9 -10L-11 -9Z', '#fff3d4');
    if(size<1) for(let j=0;j<5;j++) oval(c,-6+j*2,-12+(j%2)*2,.65,.6,'#ffeabd');
    c.translate(6, -11);
    c.rotate(1.53 * dip);
    mark(c, '#834436', 5, 0, 0, 3, -8);
    mark(c, '#ffe2b6', 1.4, 2, 0, 5, -7);
    silhouette(c, 'M1 -10L3 -12L6 -11L9 -8.7L9 -7L5 -7L3 -6Z', '#99523b', '#553038');
    const breath=(t*.56+phase*.31)%1;
    if(dip<.2) {
      c.save();
      c.globalAlpha=(1-breath)*.66;
      oval(c,10+breath*6,-8-breath*5,1+3*breath,.7+2*breath,'#f3ffff');
      c.restore();
    }
    oval(c, 9, -8, 1, 1, '#251d39');
    oval(c, 5, -10, 0.65, 0.65, '#201d31');
    oval(c, 1, -11, 1.2, 2.7, '#724035', -0.94);
    if (size === 1)
      for (const side of [-1, 1]) {
        mark(c, '#533442', 1, 3, -11, 3 + side * 3, -15, 3 + side * 4, -19);
        mark(c, '#533442', 0.8, 3 + side * 3, -15, 3 + side * 1.6, -18);
      }
    c.restore();
  }
  // Arctic hares bound in short bursts, then pause with ears up.
  for (let i = 0; i < 3; i++) {
    const a = i * 2 + t * 0.33,
      u = -105 + i * 24 + 6 * Math.sin(a),
      v = 6 + i * 5;
    const hop = Math.max(0, Math.sin(t * 5 + i)) * Math.abs(Math.cos(a)) * 4;
    oval(c, u, v, 5, 1.3, '#43558577');
    c.save();
    c.translate(u, v - hop);
    c.scale(Math.sign(Math.cos(a)) || 1, 1);
    silhouette(c, 'M-4 0C-6 -6 -2 -6 0 -6L3 -8L5 -6L6 -4L3 -3L2 0Z', '#f3fbff', '#66769e');
    silhouette(c, 'M-4 -1Q-2 -6 0 -3L-2 -3L0 -1Z', '#bdcff0');
    oval(c, 4, -5, 0.55, 0.55, '#232942');
    for (const x of [1, 3]) oval(c, x, -8, 1, 2.8, '#e1ebff', -0.25 - hop * 0.12);
    oval(c, -4, -3, 1.4, 1.4, 'white');
    oval(c,-2-hop*.45,-.5,1.9,.85,'#d7e8ff',hop*.1);
    oval(c,2+hop*.4,-.6,1.4,.75,'#eefaff',-hop*.13);
    c.restore();
  }
  c.restore();
}

// Ground pass queues low swallows with walkers. Only offshore gulls and
// ridge eagles belong above the finished town in the aerial pass.
export function flights(c: C, t: number, night: number, ground?: {depth: number; paint: () => void}[]) {
  const m = c.getTransform();
  c.save();
  c.scale(2, 2);
  for (let i = 0; i < 15; i++) {
    const eagle = i < 3,
      gull = i >= 10;
    if (!ground && !eagle && !gull) continue;
    const phase=t*(eagle?.124:.195)+i*2.4;
    for(let j=0;j<(eagle?1:3);j++){
      // Spread the trailing birds through turns. Keep both wing tips and
      // shadows offshore, west of the estate and south of the public pier.
      const a=phase-j*(gull?.36:.31);
      const r=(eagle?194:144)+j*6;
      const centre=eagle?660+i*510:gull?185+348*(i-10):185+420*(i%5);
      const x=centre+r*Math.sin(a);
      const y=(eagle?-1160-i*52:gull?beachPier+110:281+(i%2)*151)+(58+j*8)*Math.cos(a);
      if(Math.abs(m.e+2*m.a*x-c.canvas.width/2)>c.canvas.width/2+80*m.a||
        Math.abs(m.f+2*m.d*y-c.canvas.height/2)>c.canvas.height/2+160*m.d)continue;
      const size=eagle?1.18:gull?.68:.55;
      const turn=Math.atan2(-(58+j*8)*Math.sin(a),r*Math.cos(a));
      const stroke=t*(eagle?5:9)+i+j*1.7;
      const effort=.15+.85*Math.max(0,Math.sin(a*4));
      const beat=Math.sin(stroke)*effort;
      if (ground) {
        oval(c, x + 4, y + 43, (11 + beat * 3) * size, 3 * size, "#18203642", turn + Math.PI / 2);
        if (!eagle && !gull) {
          ground.push({ depth: 2 * y, paint() {
            c.save();
            c.translate(2 * x, 2 * y);
            c.rotate(turn);
            c.scale(2 * size, 2 * size);
            flightArt(c, 'swallow', beat, Math.sin(stroke - .72) * effort, Math.cos(a), night);
            c.restore();
          } });
        }
        continue;
      }
      c.save();
      c.translate(x, y);
      c.rotate(turn);c.scale(size,size);
      flightArt(c,eagle ? 'eagle' : 'gull',beat,Math.sin(stroke-.72)*effort,Math.cos(a),night);
      c.restore();
    }
  }
  c.restore();
}

export function hen(c: C, x: number, y: number, a: number, breed: number) {
  c.save();
  c.translate(x, y);
  c.scale(Math.cos(a) > 0 ? 1 : -1, 1);
  c.lineCap = 'round';
  oval(c, 0, 0, 9, 2, '#43243955');
  for (const d of [-1, 1]) {
    const u = d * 2 + Math.cos(10 * a + d * 1.6) * 1.25;
    mark(c, '#933d29', 1.3, d * 2, -4, u, 0, u + 1, 0);
    mark(c, '#ffc347', 0.7, d * 2, -4, u, 0, u + 1, 0);
  }
  const feather = ['#fff2d6', '#e38e46', '#c2cede'][breed];
  const shade = ['#bd8260', '#7e3b2d', '#394866'][breed];
  for (let i = 0; i < 3; i++) oval(c, -6, -9 + i * 1.7, 1.8, 4, i === 1 ? feather : shade, -0.35 - i * 0.43);
  oval(c, 0, -6, 6.7, 4.6, '#562e32');
  oval(c, 0, -6.6, 6.25, 4, feather);
  c.save();
  c.translate(1,-6);
  c.rotate(.08*Math.sin(7*a)+.75*Math.pow(Math.max(0,Math.cos(2*a)),14)*Math.sin(30*a));
  c.translate(-1,6);
  oval(c, -1.7, -6.3, 4.4, 2.7, shade, 0.14);
  for (let i = 0; i < 3; i++) oval(c, i * 1.45 - 4, -6.7, 1.7, 0.74, feather, -0.5);
  c.restore();
  c.translate(4, -7);
  c.rotate(1.63 * Math.pow(Math.max(0, Math.cos(a * 3)), 3));
  oval(c, 1, -2, 3.2, 4, feather, 0.32);
  for (let i = 0; i < 3; i++) oval(c, i * 1.48, -6.3, 1, 1.95 - i * 0.33, '#c92636');
  oval(c, 3, -1, 1.2, 1.6, '#d33f39');
  mark(c, '#e39825', 1.6, 4, -3, 6, -2.5);
  mark(c,'#fff8df',.8,-.4,-5,1.5,-5.7,3,-5.7);
  for(let i=0;i<3;i++)oval(c,-.8+i,-.45+i*.25,.55,1,shade);
  oval(c, 2.45, -4, .94, a%4<.16?.25:.99, '#221933');
  oval(c, 2.7, -4.3, 0.28, 0.28, 'white');
  c.restore();
}

// Scenic cable car cabins hang from the same sagging cable in opposite phases.
const cables = new Map<number, Path2D>();
export function gondolas(c: C, t: number, night=0) {
  c.save();
  c.lineJoin = 'round';
  const point = (u: number) => {
    const [x,y]=liftBase(u);
    return [x,y-34+10*Math.abs(Math.sin(u*Math.PI*2))];
  };
  for (const u of [0, 0.5, 1]) {
    const [x, y] = point(u);
    oval(c, x, y + 34, 12, 3, '#33477766');
    c.fillStyle='#28324e';c.fillRect(x-7,y+30,14,5);
    c.fillStyle='#8594a5';c.fillRect(x-6,y+30,12,2);
    mark(c, '#222c45', 3, x - 5, y + 34, x, y, x + 5, y + 34);
    for (let i = 1; i <= 5; i++) mark(c, '#8397ab', 1, -i + x, y + i * 6, i + x, y + i * 6 - 4);
    mark(c, '#344057', 2, x, y - 10, x, y + 10);
    mark(c, '#303447', 5, x - 7, y, x + 7, y);
    mark(c, '#e0f7ff', 1.8, x - 7, y - 2, x + 7, y - 2);
    oval(c, x, y - 4, 1.8, 1.8, Math.sin(t * 4) > 0 ? '#ff6437' : '#891c3b');
  }
  for (const d of [-1, 1]) {
    let cable = cables.get(d);
    if (!cable) {
      cable = new Path2D();
      for (let i = 0; i <= 72; i++) {
        const [x, y] = point(i / 72);
        cable.lineTo(x, y + d * 9);
      }
      cables.set(d, cable);
    }
    c.strokeStyle = '#253448';
    c.lineWidth = 1.1;
    c.stroke(cable);
  }
  // Both spans recede behind the glazing, even when cars pass.
  for (const d of [-1,1]) {
    for (let i = 0; i < 3; i++) {
      const progress = (((t * 0.031 + i / 3) * d) % 1 + 1) % 1;
      const [x, y] = point(progress);
      c.save();
      c.translate(x, y + d * 9);
      c.globalAlpha = Math.min(1, progress * 32, (1 - progress) * 32);
      c.rotate(Math.sin(t * 2 + i) * 0.037);
      mark(c, '#28324e', 2, 0, 0, 0, 6);
      c.beginPath();
      c.roundRect(-8, 5, 16, 13, 3);
      c.fillStyle = d === 1 ? '#dd3a37' : '#ffaf38';
      c.fill();
      c.strokeStyle = '#25243f';
      c.stroke();
      mark(c, '#f4fcff', 1.5, -7, 5, 7, 5);
      // Only the cabin swings. Keep both glazing and the moving sky
      // reflection in its local frame below the suspension bracket.
      shopWindow(c,-7,7,14,6.5,t+i*1.7+d+1,night*.78);
      mark(c, '#ffe6c3', 1, -6, 15, 6, 15);
      c.restore();
    }
  }
  c.restore();
}

import { zooDeckRise } from './zooPath';
import { groundFinish } from '../../art/town/surfaces';
import { tools } from '../../world/render/drawingTools';
import { speciesHeight } from '../../art/town/cityScale';
import { silhouette } from '../../art/town/silhouette';
import {pixelOval} from '../../art/town/pelt';
import {bed} from '../../art/town/horticulture';
import { streetProp } from './streetProps';
import { groundPitch } from '../../art/town/projection';

type C = CanvasRenderingContext2D;
const ink = '#362939',
  sand = '#e7c283';
function brush(c: C) {
  const { box } = tools(c);
  const oval = (x: number, y: number, w: number, h: number, color: string, edge = '') => {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (edge) {
      c.lineWidth = 0.65;
      c.strokeStyle = edge;
      c.stroke();
    }
  };
  const line = (path: Path2D, width: number, color: string) => {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(path);
  };
  return { box, oval, line };
}

// The viewing walk meets the same two stops used by excursions. Let the city's
// grass show through outside the habitats. Bake the stonework only once.
let landscape: HTMLCanvasElement | undefined;
function grounds() {
  if (landscape) return landscape;
  const tile = document.createElement('canvas');
  tile.width = 372;
  tile.height = 276;
  const c = tile.getContext('2d')!;
  c.scale(3, 3);
  const { box, oval, line } = brush(c);
  c.lineCap = 'round';
  const yard = new Path2D('M8 43 Q4 13 27 13 C54 5 61 24 55 46 Q50 55 31 54 Q11 56 8 43Z');
  line(yard, 5, '#527447');
  line(yard, 2, '#ac994f');
  c.fillStyle = sand;
  c.fill(yard);
  for (let i = 0; i < 111; i++) {
    const x = 10 + ((i * 31) % 44),
      y = 14 + ((i * 23) % 39);
    if (c.isPointInPath(yard, 3 * x, 3 * y)) box(x, y, 1 + (i % 3), 0.6, i % 2 ? '#be895d' : '#fff4ba');
  }
  const pond = new Path2D('M68 35 Q67 17 89 17 Q109 11 115 33 Q123 50 99 53 C78 58 65 47 68 35Z');
  line(pond, 7, '#506b46');
  line(pond, 4, '#a4a085');
  line(pond, 2, '#dbe2b8');
  const water = c.createLinearGradient(0, 20, 0, 53);
  water.addColorStop(0, '#1f627c');
  water.addColorStop(0.65, '#389eb0');
  water.addColorStop(1, '#58ccba');
  c.fillStyle = water;
  c.fill(pond);
  for (const [x, y] of [
    [74, 24],
    [86, 18],
    [107, 45],
    [104, 47],
    [77, 39],
    [84, 45],
  ]) {
    oval(x, y, 2, 1, '#1c6971');
    oval(x, y - 0.7, 2, 1, '#8dc05a');
    if (x % 2) oval(x, y - 1.6, 0.9, 0.7, '#ffb0bb');
  }
  for (const [x, y] of [
    [8, 36],
    [50, 29],
    [46, 30],
    [69, 32],
    [77, 21],
    [114, 38],
    [113, 43],
    [85, 52],
  ]) {
    oval(x, y, 4, 2, '#35344488');
    oval(x, y - 2, 3.2, 2.4, '#78747b', ink);
    oval(x - 0.6, y - 3, 2.2, 1.2, '#bfada0');
    for (let i = 0; i < 4; i++)
      box(x + 1 + i, y - 5 - (i % 3), 0.8, 4 + (i % 3), i % 2 ? '#426135' : '#86a646');
  }
  const deck = 92 - zooDeckRise * 108 / 192;
  c.lineCap = 'butt';
  const path = new Path2D('M62 96V38 M0 '+deck+'H124');
  line(path, 14, '#897451');
  line(path, 12, '#fcdfa7');
  c.strokeStyle=groundFinish(c,'coast');
  c.lineWidth=10;
  c.stroke(path);
  // Only the north lookout has an end cap. The other arms are through paths.
  c.save();
  c.beginPath();
  c.rect(55,30,14,8);
  c.clip();
  c.lineCap = 'round';
  line(path,14,'#897451');
  line(path,12,'#fcdfa7');
  c.strokeStyle=groundFinish(c,'coast');
  c.lineWidth=10;
  c.stroke(path);
  c.restore();
  c.lineCap = 'round';
  // Raised timber treads on the south approach.
  for (let y = 71; y < 92; y += 3) {
    box(57, y, 10, 0.5, '#684839');
    box(57, y + 0.5, 10, 0.4, '#ffe7bb');
  }
  for (const x of [3, 70]) {
    for (const y of [10, 56, 89]) {
      const len = y === 10 ? 51 : 50;
      box(x, y, len, 2, '#19252c55');
      box(x, y - 4, len, 4, '#534553');
      box(x, y - 3, len, 2, '#9b8679');
      box(x, y - 4, len, 0.8, '#efd5ae');
      for (let j = 1; j < len; j += 3) {
        box(x + j, y - 8, 0.7, 4, ink);
        box(x + j, y - 8.6, 0.8, 0.9, '#ebc173');
      }
      box(x, y - 7, len, 0.8, ink);
      for (let j = 0; j <= len; j += 12) {
        box(x + j, y - 9, 3, 9, ink);
        box(x + j + 0.5, y - 8, 2, 7, '#a96846');
        box(x + j - 0.3, y - 9, 3.6, 1.3, '#f9d496');
      }
    }
    c.save();c.translate(x,88);c.scale(.66,.53);
    bed(c,0,0,74,x===5?1:2);
    c.restore();
  }
  // Twin brick piers and warm lamps frame the unobstructed central approach.
  for (const x of [53, 71]) {
    box(x - 2.5, 77, 5, 14, ink);
    for (let i = 0; i < 4; i++) box(x - 2, 78 + 3 * i, 4, 2.5, i % 2 ? '#b56846' : '#934636');
    box(x - 3, 76, 6, 2, '#f6d5aa');
    box(x - 1.5, 71, 3, 5, ink);
    box(x - 1, 72, 2, 3, '#ffe585');
    box(x - 2, 71, 4, 1, ink);
  }
  landscape = tile;
  return tile;
}

export function wildlife(c: C, t: number, unit: readonly [number,number]) {
  const { box, line } = brush(c);
  const oval=pixelOval(c);
  c.drawImage(grounds(), 0, 0, 124, 92);
  for (const [x, y, k] of [
    [12, 28, 0.55],
    [25, 19, 0.44],
    [55, 28, 0.62],
    [71, 22, 0.45],
    [110, 26, 0.55],
    [118, 42, 0.37],
  ]) {
    const tree = streetProp('tree',x+300,y+300);
    c.save();
    c.translate(x, y);
    c.transform(k, 0, 0.026 * Math.sin(t * 1.6 + x), k / groundPitch, 0, 0);
    c.drawImage(tree.canvas, -tree.ax, -tree.ay,tree.width,tree.height);
    c.restore();
  }
  const spot = '#84412b',
    gold = '#efa846';
  // The head and neck share one pivot. Alternate the far and near legs.
  const strideX = 30 + 2.4 * Math.sin(t * .85);
  oval(strideX, 40, 11, 2.4, '#6d473759');
  c.save();
  c.translate(strideX, 40);
  c.scale(unit[0]*speciesHeight.giraffe/32,unit[1]*speciesHeight.giraffe/32);
  c.lineCap = 'round';
  for (const x of [-6, -3, 4, 6]) {
    c.save();
    c.translate(x,-10);
    const step = Math.sin(t*3 + (x===-6 || x===4 ? Math.PI : 0));
    c.rotate(step*.19*Math.cos(t*.85));
    c.translate(-x,10);
    c.translate(x,0);
    silhouette(c,x<0?'M-1 -12L-1.6 -9L-1 -6L-1.8 -4L-.9 -.5H.2L-.5 -4L1 -7L1 -12Z':'M-1 -12L-.7 -6L-1 -5L-.5 -.4H.6L.4 -5L.8 -6L1 -12Z', Math.abs(x)===6?gold:'#bd6a35',spot,.48);
    silhouette(c,'M-1 -1L.5 -1L1.3 .25H-1.2Z',ink);
    c.restore();
  }
  const flick = -10 + 2.2 * Math.sin(t*3);
  line(new Path2D('M-6 -13 Q-10 -10 '+flick+' -6'), 0.8, spot);
  oval(flick,-5,1.1,1.8,ink);
  silhouette(c,'M-7 -10Q-9 -15 -5 -15L3 -17Q8 -18 7 -12L6 -8L4 -9Q0 -7 -4 -10L-6 -8Z',gold,ink);
  silhouette(c,'M-4 -11Q2 -9 6 -12L4 -9Q0 -8 -4 -11','#ffe6a5');
  silhouette(c,'M-7 -13L-5 -14.6L-4 -12L-6 -11ZM-3 -14L-.7 -15L0 -12L-2 -11ZM.4 -15L3 -16L3 -14L1 -13ZM2 -12L4 -13L5 -11L3 -10Z',spot);
  c.translate(5, -13);
  // Reach for a fresh sprig, then chew while lifting the head.
  const nibble = Math.max(0, Math.sin(t * .85)) ** 4;
  c.rotate(0.22 + 0.16 * Math.sin(t * 1.6) + nibble * .8);
  silhouette(c,'M-3 -2L-1.4 -15L1 -15Q1 -5 2.4 0L1 2Z',gold,spot);
  silhouette(c,'M-3 -3L-2 -13L-1 -14L-1.6 -7Z','#823b29');
  for (let j = 0; j < 4; j++) oval((j % 2) - 1, -2 - j * 3, 1, 1.2, spot);
  for (const x of [-1, 1.6]) {
    box(x, -19, 0.7, 5, spot);
    oval(x + 0.3, -19, 0.8, 0.8, spot);
  }
  oval(-3, -16, 1.9, 1, gold, spot);
  silhouette(c,'M-2 -15Q-2 -19 2 -18L5.7 -14Q7 -11 4 -11.5L0 -12Z',gold,ink);
  silhouette(c,'M3 -14L5 -14Q7 -12 4 -12L2 -12.4Z','#ffe0a0');
  oval(2,-16,.68,t%4.6<.15?.15:.85,ink);
  for (let j=0;j<6;j++) box(-2.6,-12+j*2,.85,1.4,'#653442');
  box(-.8,-17.6,2,.6,'#ffe997');
  if(t%4.6>=.15)box(1.65,-16.5,.5,.5,'#fffde0');
  box(1,-14.5,1.3,.7,'#e47149');
  oval(-3,-16,1,.4,'#ffb490');
  oval(4.5, -13.6, 0.35, 0.4, ink);
  if (nibble > .35) {
    const chew = Math.sin(t * 10);
    oval(6, -12 + chew * .5, 1.6, .8, '#84b939', '#31582e');
    oval(5, -10.8 + chew * .5, .7, 1.2, '#b7da51');
  }
  c.restore();
  for (let i = 0; i < 12; i++) box(73 + i * 3 + Math.sin(t * 2 + i), 29 + ((i * 7) % 16), 3, 0.6, '#b8f4e3');
  for (const [j, color] of ['#fff8dc', '#ffd258', '#ffe486'].entries()) {
    const phase = t * 0.7 - j * 0.8,
      dir = Math.cos(phase) > 0 ? 1 : -1,
      k = j === 0 ? 1 : 0.64;
    c.save();
    c.translate(92 + 10 * Math.sin(phase), 32 + j * 5 + Math.cos(phase));
    c.scale(dir * k * unit[0]*speciesHeight.duck/7, k * unit[1]*speciesHeight.duck/7);
    oval(0, 1, 5, 1.3, '#277089', '#94dcdd');
    silhouette(c,'M-5 -3Q-3 -1 -1 -2.6L2 -3L4 -2Q4 2 -2 1Z',color,'#6e5946');
    // Ducklings dip their bills in turn, with a ripple around the tip.
    const dip = Math.max(0, Math.sin(phase*1.6))**9;
    if(dip>.65) oval(5,1.3,1+dip*2,.55,'#acfff7');
    c.save();
    c.translate(2,-1);
    c.rotate(dip*1.22);
    c.translate(-2,1);
    oval(2.6, -4, 2.2, 2.2, color, '#6e5946');
    oval(3.3, -4.5, 0.45, 0.5, ink);
    box(4.6, -4, 2.1, 1, '#ff8b38');
    c.restore();
    const wing = Math.max(0, Math.sin(phase*3))**6;
    oval(-1,-1.2-wing,2.4,1.2+wing,color,'#b67349');
    for(let n=0;n<3;n++)box(-3+n,-1.6-wing+.45*n,1.5,.55,n===1?'#e59253':'#fff9ce');
    box(1,-2,1.5,.6,'#ffb254');
    for(let i=0;i<2;i++) box(-6-i*2,1+i*.7,1.5,.5,'#d7ffef');
    c.restore();
  }
  for (const [x, y, d] of [
    [31 + 6 * Math.sin(t), 48, Math.cos(t)],
    [95 + 5 * Math.cos(t), 50, -Math.sin(t)],
  ]) {
    c.save();
    c.translate(x,y);
    c.scale(unit[0]*speciesHeight.tortoise/4.5,unit[1]*speciesHeight.tortoise/4.5);
    c.translate(-x,-y);
    oval(x, y, 5, 1, '#392c3f88');
    for (const k of [-1, 1]) box(x + k * 2, y - 1 + 0.5 * k * Math.sin(6 * t), 1.5, 1.5, ink);
    oval(x + (d < 0 ? -1 : 1) * 4, y - 2, 1.6, 1.4, '#accc5b', ink);
    oval(x+(d < 0 ? -1 : 1)*4.6,y-2.4,.4,.4,ink);
    c.save();
    c.translate(x,y);
    silhouette(c,'M-4 -1Q-3 -5 0 -4.5Q3 -5 4 -1L2 0L-3 0Z','#678348',ink);
    silhouette(c,'M-3 -1L-2 -3L-1 -2L-1 -1ZM0 -4L1 -3L0 -2L-1 -3ZM1 -1L2 -3L3 -1Z','#aac964');
    c.restore();
    box(x-3,y-1.6,6,.7,'#edca76');

    box(x-1,y-4.1,2,.6,'#fff2a1');
    c.restore();
  }
  for (const lane of [-1, 1]) {
    const f = t * 1.8 + lane,
      x = 62 + lane * (33 + 10 * Math.sin(f * 0.45)),
      d = lane * Math.cos(f * .45) < 0 ? -1 : 1,
      hop = Math.max(0, Math.sin(f * 3)),
      y = 78 - 3 * hop;
    c.save();
    c.translate(x,78);
    c.scale(unit[0]*speciesHeight.rabbit/8,unit[1]*speciesHeight.rabbit/8);
    c.translate(-x,-78);
    oval(x, 78, 4 - hop, 1, '#24373199');
    c.save();
    c.translate(x,y);
    c.scale(d,1);
    silhouette(c,'M-3 .2Q-4 -5 0 -4L3 -3L3 0Z',lane>0?'#d8b48e':'#f6f2e7',ink);
    c.restore();
    for (const u of [2,4]) {
      const ear = y-6+.6*Math.sin(f*3+u);
      oval(x+d*u,ear,.95,2.6,'#ffe9cf',ink);
      oval(x+d*u,ear,.45,1.8,'#ea9d97');
    }
    for (const u of [-2,2]) oval(x+u*(1+.48*hop),y+.1-hop*.55,1.5,.7,'#fff4cf',ink);
    oval(x+d*5,y-2.4,.6,.5,'#d85c71');
    oval(x + d * 3, y - 3, 2.1, 2, '#fff6df', ink);
    oval(x + d * 3.6, y - 3.3, 0.45, 0.5, ink);
    box(x+d*2.7-.5,y-2.7,1,.6,'#ff9990');
    oval(x - d * 3, y - 2, 1.2, 1.2, '#fff6dd',ink);
    box(x-2,y-2.9,2,1,'#d39b7c');
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = (i % 2 ? 14 : 108) + 6 * Math.sin(t + i * 4),
      y = 67 + 4 * Math.cos(t * 1.3 + i);
    for (const d of [-1, 1])
      oval(x + d * (0.9 + 0.5 * Math.sin(t * 9)), y, 0.7, 0.85, i % 2 ? '#ff8b38' : '#9af2ff');
    box(x, y - 0.7, 0.45, 1.6, ink);
  }
}

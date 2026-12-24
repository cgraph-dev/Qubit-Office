import { silhouette } from '../../art/town/silhouette';
import { gable, ledge } from '../../art/town/roofForms';
import { tools } from '../../world/render/drawingTools';
import type { Dir, Pose } from '../../art';

type C = CanvasRenderingContext2D;
const ink = '#393246', cream = '#fff0c8';

export function farmBuildings(c: C) {
  const { box, oval } = tools(c);
  // Projecting gable above the loft and two lean-tos on the barn wings.
  box(270,31,34,26,ink);
  box(272,33,30,22,'#ac4037');
  gable(c,266,16,42,21,'#78939e','#394767','#ae4133',cream,4);
  box(276,38,22,17,ink);
  // The hay doors fold back against the posts, clear of the loading sill.
  for(const x of [269,298]){
    box(x,38,7,17,ink);
    box(x+1,39,5,15,'#a33935');
    for(let j=0;j<5;j++){
      box(x+j+1,40+j*2.5,1,3,cream);
      box(x+j+1,50-j*2.5,1,3,cream);
    }
    for(const y of [39,53])box(x+1,y,5,1,'#e5af78');
  }
  ledge(c,272,56,30,3,'#874936',cream);
  for (let j = 0; j < 19; j++) {
    const h = 6 + (j * 7) % 5;
    box(278 + j, 54 - h, 1, h, j % 3 ? '#e19a34' : '#ffda69');
  }
  for (const [x, y, w] of [[213, 92, 42], [345, 95, 34]]) {
    box(x, y, w, 24, ink);
    for (const u of [x + 1, x + w - 4]) box(u, y, 3, 24, '#ce884a');
    for (let j = 0; j < 9; j++)
      box(x - j / 3, y - 5 + j, w + 2 * Math.floor(j / 3), 1, j % 4 ? '#538082' : ink);
    box(x - 2, y + 4, w + 4, 2, cream);
  }
  // Tractor with an open cab, exhaust stack and unequal wheels.
  box(219,102,32,10,ink);
  box(220, 103, 30, 8, '#5bab48');
  box(220,98,11,10,ink);
  box(218,97,15,2,'#83bc53');
  for(let u=235;u<247;u+=2)box(u,107,1,3,'#345640');
  box(221, 100, 8, 6, '#acdadd');
  box(241, 99, 2, 6, '#859ba1');
  box(235, 104, 14, 2, '#c2da66');
  box(248, 106, 2, 3, '#ffdf64');
  for (const [x, radius] of [[226, 8], [244, 5]]) {
    oval(x, 118 - radius, radius, radius, ink);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      box(x+Math.cos(a)*(radius-1)-.7,117-radius+Math.sin(a)*(radius-1),1.5,1.5,'#786067');
    }
    oval(x, 118 - radius, radius / 2, radius / 2, '#ffbf40');
    box(x - 1, 117 - radius, 2, 2, cream);
  }
  // Raised nesting boxes and a slatted ramp down to the hens.
  box(349, 101, 26, 13, '#d6924c');
  box(355, 103, 11, 11, ink);
  for (let j = 0; j < 6; j++)
    box(354 - j, 113 + j * 2, 13, 2, j % 2 ? '#915334' : '#ffc972');
  for (const x of [369, 373]) oval(x, 110, 2, 3, cream);

}

// Calendar quarters centred on the solstices/equinoxes. Citrus, cherries,
// plums and apples share the same palette from the tree through the sale.
export function fruitColor(month: number) {
  return ['#ffa92f', '#df3056', '#ac69e9', '#ec5533'][Math.floor(((month + 1) % 12) / 3)];
}

export function harvestAt(t: number) {
  const time = t % 12;
  const u = Math.max(0, Math.min(1, (time - 2) / 4, (12 - time) / 4));
  const pose: Pose = time < 2 || (time >= 6 && time < 8) ? 'use' : 'walk';
  const dir: Dir = time < 2 ? 'right' : time < 6 ? 'left' : time < 8 ? 'down' : 'right';
  return {
    x: 218 - 85 * u,
    y: 157 - Math.sin(u * Math.PI * 2) * 5,
    pose, dir,
    picked: time >= 0.6,
    lift: Math.min(1, Math.max(0, (time - 0.6) / 0.9)),
    sold: time >= 7,
    exchange: time >= 6 && time < 8,
  };
}

const orchardCrowns = new Map<number, HTMLCanvasElement>();
function branchCrown(seed:number){
  const cached=orchardCrowns.get(seed);
  if(cached) return cached;
  const tile=document.createElement('canvas');
  tile.width=84;
  tile.height=96;
  const c=tile.getContext('2d')!;
  c.scale(3,3);
  c.translate(14,15);
  silhouette(c,'M-2 15L-3 10L-9 4L-6 4L-1 8L1 4L7 1L4 7L2 10L2 15Z','#ae6642',ink,1);
  silhouette(c,'M-12 5L-10 -4L-6 -6L-7 -9L-1 -12L5 -10L6 -7L11 -5L12 3L9 8L3 7L1 10L-6 9Z','#225749','#213844',1.2);
  for(let i=0;i<60;i++){
    const a=2.4*i+seed, radius=Math.sqrt(i/60);
    const x=Math.cos(a)*radius*9,y=Math.sin(a)*radius*8-2;
    c.save();
    c.translate(x,y);
    c.rotate(a*.8);
    const green=y+x*.4;
    silhouette(c,'M-3 0Q-1 -4 3 -.8Q2 2 -3 0',green>2?'#367443':green>-5?'#619d40':'#a6c94b','#285835',.42);
    silhouette(c,'M-3 0L1 -1L0 0Z',green>0?'#84b642':'#d6ec74');
    c.restore();
  }
  orchardCrowns.set(seed,tile);
  return tile;
}

export function farmMarket(c: C, t: number, actor: (x: number, y: number, pose: Pose, dir: Dir, seed: number) => void) {
  const { box, oval } = tools(c);
  const fruit = fruitColor(new Date().getMonth());
  const h = harvestAt(t);
  function produce(x: number, y: number) {
    oval(x, y, 3, 3, ink);
    oval(x, y - 1, 2.5, 2.5, fruit);
    box(x - 1, y - 2, 1, 1, cream);
    box(x, y - 5, 3, 2, '#aedd4e');
  }
  for (const x of [232, 249, 265]) {
    oval(x, 189, 10, 3, '#24463166');
    box(x - 2, 175, 5, 14, ink);
    box(x - 1, 175, 2, 14, '#ba7340');
    const sway=.75*Math.sin(t*1.6+x);
    c.drawImage(branchCrown(x),x-14+sway,153,28,32);
    produce(x + 4+sway, 164);
    produce(x - 4+sway, 173);
  }
  actor(h.x, h.y, h.pose, h.dir, 731);
  const x = h.x + 7, y = h.y - 4;
  if (!h.sold) {
    box(x - 5, y - 2, 10, 6, ink);
    for (const dy of [-1, 1]) box(x - 4, y + dy, 8, 1.5, '#d8964f');
    for (const dx of [-4, 3]) box(x + dx, y - 1, 1, 4, '#ffe49a');
    produce(x, 163 + (y - 166) * h.lift - 4 * Math.sin(h.lift * Math.PI));
  } else {
    for (let i = 0; i < 3; i++) produce(127 + i * 7, 180);
  }
  const time = t % 12;
  const approach = Math.min(1, time / 6, (12 - time) / 4);
  actor(17 + 94 * approach, 158, h.exchange ? 'use' : 'walk', time < 8 ? 'right' : 'left', 997);
  if (h.exchange) {
    oval(120 + (time - 6) * 4, 145, 3, 4, '#a6652e');
    oval(120 + (time - 6) * 4, 144, 2, 3, '#ffdc4e');
  }
}

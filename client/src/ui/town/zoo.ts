import { passageAt } from './excursions';
import { paintPassage } from './zooPassage';
import { animalCycle, feedingRail } from './zooPath';
import { lamp } from './lamplight';
import { zooWest, bridgeY, boardwalkX, overlooks } from './zooPath';
export { zooWest } from './zooPath';
import { tools } from './horticulture';
import { tr } from '../../../../shared/i18n';
import { appearanceFromSeed, characterSprite } from '../../art';
import type { AgentInfo } from '../../../../shared/types';

// The western clearing is outside the pedestrian grid. It shares the main
// gate's site ID, occupants and approach, without blocking the coast road.

export const zooActions = () => [
  tr('Alimentar pinguins'),
  tr('Ligar o chuveiro dos elefantes'),
  tr('Levar feno às zebras'),
  tr('Rolar a bola para os leões'),
];
type C = CanvasRenderingContext2D;
const ink = '#30293d',
  ivory = '#fff4d8',
  gold = '#ffae34';
const backgrounds: HTMLCanvasElement[] = [];

function habitat(id: number) {
  if (backgrounds[id]) return backgrounds[id];
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 90;
  const c = canvas.getContext('2d')!;
  const { box: r, oval, stroke } = tools(c);
  const arctic = id === 0,
    lake = id === 1;
  const grass = ['#b4e6ed', '#8abc57', '#d2bc5d', '#a8be54'][id];
  r(0, 0, 180, 90, ink);
  r(2, 2, 176, 86, grass);
  for (let i = 0; i < 200; i++) {
    const x = 3 + ((i * 61) % 172),
      y = 4 + ((i * 23) % 82);
    r(x, y, 1 + (i % 3), 1, i % 3 ? '#ffffff64' : '#58463742');
    if (i % 11 === 0) r(x + 1, y - 2, 1, 2, '#fff6b8');
  }
  oval(91, 54, 81, 31, '#645a494a');
  oval(91, 52, 80, 30, arctic || lake ? '#36b2c5' : '#e7b571');
  oval(91, 49, 76, 25, arctic || lake ? '#248fb5' : '#eec782');
  for (let i = 0; i < 26; i++) {
    const x = (i * 41) % 170,
      y = 12 + ((i * 7) % 11);
    oval(x, y + 5, 9, 5, '#40534466');
    if (arctic) {
      oval(x, y, 10, 7, '#6da0bd');
      oval(x - 1, y - 2, 9, 6, '#abdfef');
      oval(x - 2, y - 5, 8, 4, ivory);
    } else {
      oval(x, y, 10, 8, '#255746');
      oval(x, y - 3, 9, 7, '#428843');
      oval(x - 1, y - 5, 7, 5, i % 2 ? '#9ac445' : '#72b94f');
      r(x - 1, y - 8, 3, 2, '#daeb77');
    }
  }
  if (arctic)
    for (const [x, y, a] of [
      [47, 48, 31],
      [135, 55, 26],
      [86, 69, 18],
    ]) {
      oval(x, y + 4, a, 9, '#94d7e9');
      oval(x, y, a, 9, '#edffff');
      oval(x - 3, y - 1, a - 6, 5, '#cbf3f5');
    }
  if (lake) {
    stroke('M22 66V21Q22 15 28 15H69', 6, ink);
    stroke('M22 66V21Q22 15 28 15H69', 4, '#a0b6b9');
    r(59, 15, 20, 5, ink);
    r(60, 15, 18, 3, '#f89348');
  }
  if (id === 3) {
    // Warm sandstone den beyond the short grass.
    oval(56, 23, 49, 18, '#7b513e');
    oval(56, 21, 46, 16, '#ce8750');
    oval(58, 24, 21, 12, '#5d3c38');
    for (let i = 0; i < 10; i++) {
      const px = 23 + i * 7, py = 31 - Math.round(Math.sin(i * Math.PI / 9) * 21);
      oval(px, py, 8, 7, '#87543d');
      oval(px, py - 2, 7, 6, '#d58a47');
      oval(px - 1, py - 5, 6, 2, '#ffd28a');
    }
    for (let x = 119; x <= 158; x += 6)
      stroke('M' + x + ' 38l-4 -9 5 5 2 -12', 2, '#949139');
  }
  if (id === 2) {
    stroke('M31 51L34 24M34 32L19 18M34 32L52 22', 6, '#804334');
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * 9,
        y = 15 + Math.round(4 * Math.sin(i));
      oval(x, y, 11, 6, '#286043');
      oval(x, y - 2, 10, 5, '#7eb535');
      oval(x - 1, y - 4, 9, 3, '#bdcf45');
    }
  }
  if (id > 1) {
    for (const x of [18, 146, 153]) {
      oval(x, 71, 8, 4, '#8d5843');
      oval(x - 1, 69, 7, 4, '#b17f53');
      r(x - 5, 66, 8, 2, '#ffe097');
    }
  }
  for (const x of [10, 164])
    for (let i = 0; i < 7; i++) {
      const y = 49 + i * 5;
      oval(x + (i % 3) * 3, y, 6, 3, '#326141');
      oval(x + (i % 3) * 3, y - 2, 5, 2, arctic ? '#e4faff' : '#94bb43');
      if (!arctic) r(x + (i % 3) * 3, y - 3, 2, 2, i % 2 ? '#ff8b67' : '#ffdf67');
    }
  r(0, 81, 180, 5, ink);
  r(0, 82, 180, 2, '#e7ac61');
  for (let x = 3; x < 179; x += 14) {
    r(x, 77, 5, 12, ink);
    r(x + 1, 78, 3, 10, '#92543d');
    r(x, 77, 5, 3, '#f6ce8c');
  }
  backgrounds[id] = canvas;
  return canvas;
}

// Coordinates within a habitat are shared by the map and room view.
function animals(c: C, id: number, t: number, progress: number) {
  const { box: r, oval, stroke } = tools(c);
  const { respond, rest } = animalCycle(id, t, progress);
  c.drawImage(habitat(id), 0, 0);
  if (id < 2)
    for (let j = 0; j < 18; j++) {
      const x = 34 + ((j * 71 + Math.floor(t * 9)) % 115);
      r(x, 31 + ((j * 11) % 40), 2 + (j % 5), 1, '#aeffff8d');
    }
  if (id === 0) {
    for (let j = 0; j < 4; j++) {
      const x = 33 + j * 34 + Math.round((1.5 - j) * 22 * respond);
      const y = 49 + (j % 2) * 13 - Math.round(Math.max(0, Math.sin(t * 5 + j)) * 4 * (1 - rest) + respond * 6 - rest * 4);
      oval(x, y, 9, 3, '#21475278');
      for (const d of [-1, 1]) {
        r(x + d * 5 - 3, y - 3, 6, 3, gold);
        const beat = (1-rest)*Math.sin(t*7+j);
        oval(x+d*(8+beat),y-10-respond*6-beat*2,3,5,ink);
        oval(x+d*(8+beat),y-9-respond*6-beat*2,1.5,2.8,'#535276');
      }
      oval(x, y - 12, 8, 11, ink);
      oval(x, y - 10, 6, 8, '#b8c5dc');
      oval(x-1, y - 11, 5, 7, ivory);
      oval(x-4, y-15, 2, 3, '#ffba53');
      oval(x, y - 20, 7, 6, ink);
      for (const d of [-1, 1]) r(x + d * 3 - 1, y - 22, 2, rest > .5 ? 1 : 2, 'white');
      r(x - 2, y - 19, 5, 3, gold);
      r(x-1,y-19,3,1,ivory);
      oval(x-3,y-24,2,1,'#646683');
      for (const d of [-1,1]) oval(x+d*5,y-18,1.4,1,'#fa9e73');
    }
    if (progress > 0 && progress < 0.65) {
      const f = progress / 0.65;
      const y = 88 - 49 * f - 35 * Math.sin(f * Math.PI);
      const fish = 89 - 12 * f;
      oval(fish, y, 6, 3, '#ffa96c');
      r(fish+5, y - 3, 3, 6, '#f16150');
      r(fish-4, y - 1, 2, 2, ink);
    }
  } else if (id === 1) {
    for (const [x, y, k] of [
      [73, 65, 1],
      [123, 68, 0.65],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(k, k * (1 - rest * .2));
      oval(0, 0, 30, 6, '#bff8e9');
      oval(0, -2, 28, 5, '#147198');
      for (let j=0;j<3;j++) {
        const f=(t*.7+j/3)%1;
        r(-13+f*10,-1+f*4,5+f*6,1,'#bff8e9');
      }
      for (const d of [-1, 1]) {
        r(d * 14 - 4, -20, 10, 19, ink);
        r(d * 14 - 3, -20, 8, 18, '#8894b0');
      }
      oval(0, -24, 24, 18, ink);
      oval(0, -25, 23, 16, '#7f8da9');
      for (const d of [-1, 1]) {
        oval(d * 16, -28, 13, 16, ink);
        oval(d * 16, -28, 12, 15, '#a1adc3');
        const flutter = Math.sin(t*3+x)*2*(1-rest);
        oval(d * (17+flutter), -28, 8, 11, '#bc818f');
        oval(d * (17+flutter), -30, 6, 8, '#edb9ac');
        for (let j=0;j<3;j++) r(d*14-3,-7+j*2,5,1,'#657493');
      }
      oval(0, -28, 15, 16, '#97a2bd');
      oval(-3,-36,9,5,'#bac9dc');
      for(let j=0;j<3;j++) r(-3,-35+j*2,7-j,1,'#7387a6');
      for (const d of [-1, 1]) {
        oval(d * 7, -26, 2, rest > .5 ? .6 : 2, ink);
        if (rest < .5) oval(d*7-.5,-27,.8,.8,ivory);
        oval(d * 7, -17, 2, 5, ivory);
      }
      const trunk =
        'M0 -21 Q-1 -5 10 -7 T' + (21 + Math.round(Math.sin(t * 3) * 3 * (1-rest))) + ' ' + (-16 - respond * 19 + rest * 11);
      c.lineCap = 'round';
      stroke(trunk, 8, ink);
      stroke(trunk, 6, '#acb8ca');
      for(const d of [-1,1]) {
        r(d*7-1,-27,1,1,ivory);
        r(d*7-3,-31,5,1,'#596583');
        oval(d*12,-21,2.4,1,'#d68a85');
      }
      for(let j=0;j<3;j++) r(-2+j,-20+j*3,5,1,'#77819c');
      c.restore();
    }
    if (progress > 0 && progress < 1)
      for (let j = 0; j < 24; j++) {
        const f = (t * 2 + j * 0.37) % 1;
        r(61 + (j % 6) * 3 + Math.round(((j % 6) - 3) * 7 * f), 20 + Math.floor(f * 44), 2, 3, '#cfffff');
      }
  } else {
    const lion = id === 3;
    for (const [x, y, k] of [
      [65, 61, 1],
      [120, 70, 0.74],
    ]) {
      const d = x < 100 ? 1 : -1;
      c.save();
      c.translate(x + d * respond * 4, y);
      c.scale(d * k, k * (1 - rest * .3));
      const coat = lion ? '#eda333' : ivory;
      oval(0, 0, 25, 4, '#70493666');
      for (const dx of [-13, -7, 7, 13]) {
        r(dx - 2, -15, 5, 15, ink);
        r(dx - 1, -14, 3, 12, coat);
      }
      const tail=-24+4*Math.sin(t*3+x)*(1-rest);
      stroke('M-15 -19Q-26 -21 '+tail+' -8',2,ink);
      oval(tail,-7,2,3,ink);
      oval(0, -18, 19, 11, ink);
      oval(0, -18, 18, 10, coat);
      oval(-2,-13,13,4,lion?'#ffe4a0':'#bcbacf');
      if (!lion) for (const dx of [-13,-7,0,6,12]) {
        stroke('M' + dx + ' -26q-3 5 2 13', 2.5, ink);
        stroke('M' + dx + ' -23l3 -4', 1.5, ink);
      }
      for (const dx of [-13,-7,7,13]) r(dx-2,-3,5,2,lion?'#995130':ink);
      c.translate(15,-22+respond*11+rest*9+Math.sin(t*2+x));
      c.rotate(.1*Math.sin(t*1.7+x)*(1-rest));
      if (lion && k === 1)
        for (let j = 0; j < 10; j++) oval(10 * Math.cos(j * 0.63), 10 * Math.sin(j * 0.63), 6, 6, '#8e3f2a');
      if (!lion) {
        r(-5, -17, 6, 17, ink);
        r(2, -16, 3, 9, ink);
      }
      if (lion && k===1) for(let j=0;j<12;j++) {
        const angle=j*Math.PI/6;
        oval(10*Math.cos(angle),10*Math.sin(angle),3,4,j%2?'#b45028':'#d67227');
      }
      for (const dx of [-6, 6]) {
        oval(dx, -8, 3, 4, coat);
        oval(dx,-9,2,2,'#b96955');
      }
      oval(0, 0, 10, 10, ink);
      oval(0, 0, 9, 9, coat);
      oval(4, 4, 7, 4, lion ? '#ffe9b7' : '#62515a');
      for (const dx of [-3, 5]) r(dx, -3, 2, rest > .5 ? 1 : 3, ink);
      r(6, 2, 3, 2, ink);
      if (lion) {
        oval(5,6,2.5,1+2*respond,ink);
        oval(5,6+respond,1.7,.7,'#f99874');
      }
      if (lion) for(const dy of [3,6]) r(-5,dy,5,1,ivory);
      else for(let j=0;j<3;j++) stroke('M-8 '+(-5+j*3)+'l5 2',1.6,ink);
      if (rest < .5) for(const dx of [-3,5]) r(dx,-3,1,1,ivory);
      c.restore();
    }
    if (lion) {
      const x = 91 + Math.sin(progress * 12) * respond * 22,
        y = 69 - Math.abs(Math.sin(progress * 12)) * respond * 16;
      oval(x, 70, 8, 2, '#65432f88');
      oval(x, y, 7, 7, ink);
      oval(x, y, 6, 6, '#ef4e46');
      oval(x - 2, y - 2, 2, 2, '#ffd772');
    } else if (progress > 0) {
      const y = 85 - Math.min(1, progress * 3) * 27;
      for (let j = 0; j < 8; j++) r(83 + j * 2, y + Math.sin(j) * 3, 3, 11, '#ffec76');
      r(82, y + 5, 18, 2, '#9b6828');
    }
  }
}

// Cache the foliage and the walk separately from the animated inhabitants.
let westGround: HTMLCanvasElement | undefined;
function westGarden() {
  if (westGround) return westGround;
  const tile = document.createElement('canvas');
  tile.width = zooWest.w * 4;
  tile.height = zooWest.h * 4;
  const g = tile.getContext('2d')!;
  g.scale(4,4);
  g.translate(-zooWest.x, -zooWest.y);
  const {box:r, oval, stroke} = tools(g);
  g.lineCap='round';
  g.lineJoin='round';
  for (const [x,y] of overlooks) {
    oval(x,y-17,40,26,'#284533');
    oval(x,y-19,39,25,'#6a9347');
    oval(x+28,y-7,14,18,'#699756');
  }
  for(let i=0;i<148;i++){
    const x=-84+(i*29)%80, y=395+(i*57)%184;
    const a=overlooks[Math.floor((y-395)/48)];
    if (x < -77 && y>553 || x > -19 && x < -7) continue;
    if(Math.hypot((x-a[0])*.65,y-a[1]+18)>27) continue;
    oval(x,y,4,3,'#294f42');
    oval(x-.3,y-1.6,3.8,2.7,i%3?'#388046':'#677b39');
    oval(x-.7,y-2.8,2.7,1.6,i%3?'#72a448':'#afbc53');
    if(i%4===0) r(x,y-4,1.6,1.4,i%8?'#fff5b4':'#ffb194');
  }
  const route = 'M-13 416V576 '+overlooks.map(([x,y])=>'M-13 '+y+'H'+x).join(' ');
  for(const [w,col] of [[12,ink],[11,'#926352'],[9,'#fed89c'],[8,'#ce9965']] as const) stroke(route,w,col);
  for(let y=418;y<576;y+=3){
    r(-17,y,8,.55,'#986053');
    r(-17,y+.55,8,.4,'#ffdea2');
    if ((y-418)%12===0) {
      r(-9,y-3,2,4,ink); r(-9,y-3,2,1.5,ivory);
    }
  }
  for(const [x,y] of overlooks){
    for(let i=x;i<-17;i+=3) r(i,y-4,.5,8,'#97694a');
    for(const d of [-1,1]){
      r(x+14*d-1,y-7,2,6,ink);
      oval(x+14*d,y-7,2,2,gold);
      r(x+14*d-1,y-8,1,1,ivory);
    }
  }
  westGround=tile;
  return tile;
}
export function zooAnnex(c: C, t: number, stop?:number, elapsed=0, night=0) {
  const m=c.getTransform();
  if (180*m.a+m.e<0 || zooWest.x*2*m.a+m.e>c.canvas.width ||
      760*m.d+m.f>c.canvas.height || 1170*m.d+m.f<0) return;
  const {box:r,stroke,oval}=tools(c);
  c.save();
  c.scale(2,2);
  c.drawImage(westGarden(),zooWest.x,zooWest.y,zooWest.w,zooWest.h);
  for(const [i,[x,y]] of overlooks.entries()){
    c.save();
    c.translate(x,y-21);
    c.scale(.38,.39);
    const rim=new Path2D('M-80 -8 Q-83 -36 -45 -37 Q30 -52 68 -28 Q99 -1 70 28 Q53 46 -18 40 Q-89 41 -80 -8Z');
    c.lineWidth=9;c.strokeStyle='#263c37';c.stroke(rim);
    c.lineWidth=5;c.strokeStyle=i===0?'#99bacc':'#b49462';c.stroke(rim);
    c.clip(rim);
    c.translate(-90,-45);
    animals(c,i,t,i===stop?feedingRail(i, elapsed).progress:0);
    c.restore();
    for(let j=-4;j<=4;j++){
      const u=x+j*5, v=y-4-j*j*.23;
      r(u-2.6,v-3,5.3,1.6,'#53383b');
      r(u-2.6,v-3,5.3,.5,'#ffdf97');
      r(u-1,v-4,2,5,ink);
      r(u-.5,v-3,1,3.5,'#bb7445');
      r(u-1,v-4,2,1,'#ffcd85');
      if (Math.abs(j) === 4) lamp(c, u, v-4, 8, night);
    }
    for (const d of [-1,1]) {
      oval(x+28*d,y-12,4,3,'#31583b');
      oval(x+28*d,y-14,3,2,i%2?'#84ae39':'#77ac64');
      r(x+28*d,y-15,1.5,1.5,ivory);
    }
  }
  // An elevated pedestrian deck spans the coast road. The cable runs to its north.
  r(boardwalkX,bridgeY+4,74,7,'#16213665');
  r(boardwalkX,bridgeY-6,77,13,ink);
  for(let x=boardwalkX;x<64;x+=3){
    r(x,bridgeY-5,2.8,10,'#c38c69');
    r(x,bridgeY-5,.6,10,'#f3c894');
  }
  for(const y of [bridgeY-7,bridgeY+4]){
    r(boardwalkX,y,77,1.5,ink);
    r(boardwalkX,y,77,.6,'#e3b580');
    for(let x=boardwalkX;x<64;x+=8) {
      r(x-1,y-1,2,4,ink);
      r(x-1,y-1,2,1,gold);
      lamp(c, x, y-1, 5, night * 0.8);
    }
  }
  for (const x of [-8, 57]) {
    r(x - 3, 407, 6, 26, ink);
    r(x - 2, 409, 4, 22, '#aaaa9e');
    r(x - 5, 405, 10, 5, ink);
    r(x - 5, 405, 10, 2, '#ffb74e');
    lamp(c, x, 406, 10, night);
  }
  stroke('M-8 406Q24 411 57 406', 1, ink);
  const x = 24.5 + 27 * Math.sin(t * 0.65),
    y = 407 + Math.round(2 * Math.cos(t * 0.65) ** 2);
  r(x - 1, y - 1, 2, 6, ink);
  r(x - 6, y + 3, 12, 10, ink);
  r(x - 5, y + 4, 10, 8, '#e94f3b');
  r(x - 4, y + 5, 8, 4, '#a6f2ec');
  r(x, y + 5, 1, 4, ink);
  c.restore();
}

export function zooVisit(c: C, t: number, elapsed: number, selected: number, agent?: AgentInfo, mark?: (x: number, y: number) => void) {
  const { box: r, oval } = tools(c);
  const passage = selected < 0 ? passageAt(elapsed)
    : !agent && elapsed >= 4 ? { index: selected, progress: (elapsed - 4) / 4 } : undefined;
  if (passage) return paintPassage(c, t, passage.index, passage.progress, agent, mark);
  const { x, walk, headingRight, progress } = feedingRail(selected, elapsed);
  r(0, 0, 384, 224, '#9b6244');
  for (let y = 0; y < 224; y += 6) {
    r(0, y, 384, 5, y % 4 ? '#dfac74' : '#edc586');
    for (let x = (y * 5) % 44; x < 384; x += 44) r(x, y, 1, 5, '#b07551');
  }
  r(0, 98, 384, 27, '#f3d9a1');
  for (let i = 0; i < 4; i++) {
    const x = 6 + (i % 2) * 192,
      y = i < 2 ? 5 : 129;
    c.save();
    c.translate(x, y);
    if (i === selected && elapsed < 4) r(-2, -2, 184, 94, '#fffaae');
    animals(c, i, t, i === selected ? progress : 0);
    c.restore();
  }
  // The lower two pens face the path along their north edge.
  for (const left of [6, 198]) {
    r(left, 130, 180, 5, ink);
    r(left, 131, 180, 2, '#e7ac61');
    for (let u = left + 3; u < left + 179; u += 14) {
      r(u, 129, 5, 9, ink);
      r(u + 1, 130, 3, 7, '#92543d');
      r(u, 129, 5, 3, '#f6ce8c');
    }
  }
  if (!agent) return;
  const sprite = characterSprite({
    appearance: appearanceFromSeed(agent.seed, {
      look: agent?.look,
      parts: agent?.parts,
      sub: agent?.kind === 'sub',
    }),
    pose: walk < 1 ? 'walk' : elapsed < 4 ? 'raise_hand' : 'stand',
    dir: walk < 1 ? (headingRight ? 'right' : 'left') : selected < 2 ? 'up' : 'down',
    frame: Math.floor(t * 8),
  });
  mark?.(x, 121);
  oval(x, 121, 9, 3, '#49353870');
  c.drawImage(sprite.canvas, x - sprite.ax, 121 - sprite.ay);
}

export function habitatAt(x: number, y: number) {
  return (x < 192 ? 0 : 1) + (y < 112 ? 0 : 2);
}

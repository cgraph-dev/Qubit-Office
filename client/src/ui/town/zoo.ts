import {roomSprite} from './roomImpact';
import { animals } from '../../world/render/habitats';
import { passageAt } from './excursions';
import { paintPassage } from './zooPassage';
import { feedingRail } from './zooPath';
import { lamp } from './lamplight';
import { zooWest, bridgeY, boardwalkX, overlooks, annexPitch, picnicOffset } from './zooPath';
export { zooWest } from './zooPath';
import { tools } from '../../world/render/drawingTools';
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
// Cache the foliage and the walk separately from the animated inhabitants.
const habitatTrim=['#a2e3ec','#69c3be','#f5d378','#df8d59'];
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
  // Keep the full deck and the adjacent viewing rail free of foliage.
  // Vary the coping and planting with the habitat, from ice to savanna.
  for (const [i,[x,y]] of overlooks.entries()) {
    const trim=habitatTrim[i];
    g.fillStyle='#192e374d';g.beginPath();g.roundRect(x-39,y-55,79,61,12);g.fill();
    g.fillStyle=i<2?'#467761':'#819449';g.beginPath();g.roundRect(x-40,y-61,79,64,10);g.fill();
    for(const d of [-1,1])for(let n=0;n<3;n++){
      const u=x+d*(32-n*4),v=y-49-3*n;
      oval(u,v,6,6,'#244a45');oval(u-1,v-1,5,4,i===0?'#84b0bb':'#64964d');
      oval(u-1,v-3,3,1,i===0?'#eefbff':'#bcdb78');
    }
    oval(x,y-30,41,31,'#253843');
    oval(x,y-31,40,30,trim);
    oval(x,y-31,39,29,'#3b5552');
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10;
      const u=x+37*Math.cos(a), v=y-31+27*Math.sin(a);
      if(u>-21 || v>y-8)continue;
      if(i===0){
        stroke(`M${u-2} ${v}l2 -3 2 3`,2,'#d7f8ff');
        r(u-2,v,4,1,'#6ea7c5');
      }else{
        for(let l=-1;l<=1;l++){
          const h=2+((j+i+l)%3);
          stroke(`M${u} ${v}l${l*2} -${h}`,1.5,l===1?'#365431':'#8cba54');
        }
        if(j%2)r(u-.75,v-3,1.5,1.5,trim);
      }
    }
  }
  g.lineCap='butt';
  const route = `M${boardwalkX} 360V584 `+overlooks.map(([x,y])=>`M${boardwalkX} ${y}H${x}`).join(' ');
  for(const [w,col] of [[12,ink],[11,'#926352'],[9,'#fed89c'],[8,'#ce9965']] as const) stroke(route,w,col);
  for(let y=360;y<584;y+=3){
    r(boardwalkX-4,y,8,.55,'#986053');
    r(boardwalkX-4,y+.55,8,.4,'#ffdea2');
    // Keep both east landings open across the full width of the stone walk.
    const offset=(y-bridgeY)*annexPitch;
    if ((y-360)%12===0 && Math.abs(offset)>8 && Math.abs(offset-picnicOffset)>8) {
      r(boardwalkX+4,y-3,2,4,ink); r(boardwalkX+4,y-3,2,1.5,ivory);
    }
  }
  for(const [x,y] of overlooks){
    for(let i=x;i<boardwalkX-4;i+=3) r(i,y-4,.5,8,'#97694a');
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
      zooWest.y*2*m.d+m.f>c.canvas.height || 1170*m.d+m.f<0) return;
  const {box:r,stroke,oval}=tools(c);
  c.save();
  c.scale(2,2);
  c.drawImage(westGarden(),zooWest.x,zooWest.y,zooWest.w,zooWest.h);
  for(const [i,[x,y]] of overlooks.entries()){
    c.save();
    c.translate(x,y-31);
    c.scale(.431,.593);
    const rim=new Path2D('M-80 -8 Q-83 -36 -45 -37 Q30 -52 68 -28 Q99 -1 70 28 Q53 46 -18 40 Q-89 41 -80 -8Z');
    c.lineWidth=9;c.strokeStyle='#263c37';c.stroke(rim);
    c.lineWidth=5;c.strokeStyle=habitatTrim[i];c.stroke(rim);
    c.clip(rim);
    c.translate(-90,-45);
    animals(c,i,t,i===stop?feedingRail(i, elapsed).progress:0,true);
    c.restore();
    for(let j=-4;j<=4;j++){
      const u=x+j*6, v=y-4-j*j*.35;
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
  // Stop the bridge rails at the receiving deck.
  r(boardwalkX+5,bridgeY+4,59-boardwalkX,7,'#16213665');
  r(boardwalkX+5,bridgeY-6,59-boardwalkX,13,ink);
  for(let x=boardwalkX+5;x<64;x+=3){
    r(x,bridgeY-5,2.8,10,'#c38c69');
    r(x,bridgeY-5,.6,10,'#f3c894');
  }
  for(const y of [bridgeY-7,bridgeY+4]){
    r(boardwalkX+5,y,59-boardwalkX,1.5,ink);
    r(boardwalkX+5,y,59-boardwalkX,.6,'#e3b580');
    for(let x=boardwalkX+5;x<64;x+=8) {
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
  roomSprite(c,agent.id,sprite,x,121);
}

export function habitatAt(x: number, y: number) {
  return (x < 192 ? 0 : 1) + (y < 112 ? 0 : 2);
}

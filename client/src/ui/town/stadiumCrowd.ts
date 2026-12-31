import { appearanceFromSeed, characterSprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { grandstand } from './nationalStadium';

// Supporters are scenery. They never reserve a visitor seat or enter the roster.
// Stagger parties across alternating rows and leave the stairways clear.
export const supporters = grandstand.flatMap(({number,section,row,bench,dir})=>{
  const column=(number-1)%5;
  if(row%2 || column%2) return [];
  const seed=(number*7919+section*431)%997;
  const density=(section%7===0 ? 260 : section%3===0 ? 920 : 650);
  if(seed>=density)return [];
  const side=section<20?0:1;
  return [{number,x:bench[0],y:bench[1],dir,side,look:seed%12,
    delay:(seed%5)*.043+row*.052+Math.abs(section%20-10)*.025}];
}).sort((a,b)=>a.y-b.y);

type Fan=typeof supporters[number];
export function clearsVisitor(fan:Fan,seat:number|undefined){
  const spot=seat && grandstand[seat-1];
  return !spot || Math.abs(fan.x-spot.bench[0])>20 || Math.abs(fan.y-spot.bench[1])>32;
}

type Reaction={owner:number,event:string,reactionTime:number};
export function cheers(fan:Fan,match:Reaction){
  const t=match.reactionTime-fan.delay;
  if(t<0)return false;
  if(match.event==='goal')return fan.side===match.owner && t<1.38;
  if(match.event==='save')return fan.side!==match.owner && t<.84;
  return false;
}

const shirts=[['#2b83af','#70dbe7','#e8f4ec','#394b86'],['#ed9340','#ffcf69','#b74e41','#fff0ce']];
const looks=shirts.map((palette,side)=>Array.from({length:12},(_,i)=>({
  ...appearanceFromSeed(1730+i+side*12),top:palette[i%4],
})));

export function paintCrowd(c:CanvasRenderingContext2D,match:Reaction,seat?:number){
  const view=c.getTransform();
  c.save();
  c.scale(.72,.72/groundPitch);
  for(const fan of supporters){
    const x=view.a*fan.x+view.e,y=view.d*fan.y+view.f;
    if(x < -16*view.a || x>c.canvas.width+16*view.a ||
       y < -6*view.d || y>c.canvas.height+36*view.d || !clearsVisitor(fan,seat))continue;
    const celebrating=cheers(fan,match);
    const sprite=characterSprite({appearance:looks[fan.side][fan.look],dir:fan.dir,
      seated:!celebrating,pose:celebrating?'raise_hand':'sit',frame:0});
    const u=fan.x/.72,v=fan.y*groundPitch/.72;
    const hop=celebrating?Math.abs(Math.sin((match.reactionTime-fan.delay)*9))*4:0;
    c.fillStyle='#0c152980';
    c.beginPath();c.ellipse(u,v,9,3,0,0,Math.PI*2);c.fill();
    c.drawImage(sprite.canvas,u-sprite.ax,v-sprite.ay-hop);
  }
  c.restore();
}

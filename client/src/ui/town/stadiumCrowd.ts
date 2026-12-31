import { appearanceFromSeed, characterSprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { grandstand } from './nationalStadium';

// Supporters are scenery. They never reserve a visitor seat or enter the roster.
// Seat small parties together. Reject overlaps in projected screen space,
// including on the bends where the row and column axes rotate.
type Fan=Pick<typeof grandstand[number],'number'|'dir'> & {
  x:number;y:number;side:number;look:number;scarf:boolean;delay:number;
};
function fillStands(){
  const fans:Fan[]=[];
  for(const seat of grandstand){
    const {number,section,row,bench,dir}=seat;
    const seed=(number*7919+section*431)%997;
    const density=section%7===0?330:section%3===0?950:760;
    if(seed>=density)continue;
    const [x,y]=bench;
    if(fans.some(p=>Math.abs(p.x-x)<14 && Math.abs(p.y-y)*groundPitch<24))continue;
    fans.push({number,x,y,dir,side:section<20?0:1,look:seed%24,
      scarf:seed%4===0,delay:(seed%5)*.043+row*.052+Math.abs(section%20-10)*.025});
  }
  return fans.sort((a,b)=>a.y-b.y);
}
export const supporters=fillStands();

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
const looks=shirts.map((palette,side)=>Array.from({length:24},(_,i)=>({
  ...appearanceFromSeed(1730+i+side*24),top:palette[i%4],
})));

export function paintCrowd(c:CanvasRenderingContext2D,match:Reaction,seat?:number){
  const view=c.getTransform();
  c.save();
  c.imageSmoothingEnabled=false;
  c.scale(.72,.72/groundPitch);
  for(const fan of supporters){
    const x=view.a*fan.x+view.e,y=view.d*fan.y+view.f;
    if(x < -16*view.a || x>c.canvas.width+16*view.a ||
       y < -6*view.d || y>c.canvas.height+36*view.d || !clearsVisitor(fan,seat))continue;
    const celebrating=cheers(fan,match);
    const sprite=characterSprite({appearance:looks[fan.side][fan.look],dir:fan.dir,
      seated:!celebrating,pose:celebrating?'raise_hand':'sit',frame:0});
    const u=fan.x/.72,v=fan.y*groundPitch/.72;
    const beat=(match.reactionTime-fan.delay)*(8+fan.look%4);
    const hop=celebrating?Math.abs(Math.sin(beat))*4:0;
    c.fillStyle='#0c152980';
    c.beginPath();c.ellipse(u,v,9,3,0,0,Math.PI*2);c.fill();
    c.drawImage(sprite.canvas,u-sprite.ax,v-sprite.ay-hop);
    if(fan.scarf && celebrating){
      c.save();
      c.translate(u,v-sprite.ay-hop-1);c.rotate(Math.sin(beat)*.12);
      c.fillStyle='#132741';c.fillRect(-10,-3,20,5);
      c.fillStyle=fan.side?'#ff9b44':'#4ad5f2';c.fillRect(-9,-2,18,3);
      c.fillStyle='#fff9ce';
      for(const x of [-7,-4,3,6])c.fillRect(x,-2,1.5,3);
      c.restore();
    }
  }
  c.restore();
}

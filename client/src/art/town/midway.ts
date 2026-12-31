import { bulb, spill } from './fairLights';
import { tools } from '../../world/render/drawingTools';
import { carouselEave, poleSpan, prizePulse, carouselAt, tossAt, midwayGame, carouselBase, tossBase, contestants, tossFeet, saddle } from './rides';
import { ledge } from './roofForms';

type C = CanvasRenderingContext2D;
type Rider = (seed:number, x:number, y:number, dir?:'left'|'right'|'up'|'down', action?:'stand'|'raise_hand')=>void;
const navy='#322439', gilt='#ffc24a', pearl='#fff0c1', red='#bf3646', teal='#258d91';

// Share the visible footprints with the map's entry targets.
export const attractions = [
  [247,-114,68,81], [355,-82,32,45], [178,-117,60,57], [398,-104,40,52],
] as const;

const stalls=new Map<boolean,HTMLCanvasElement>();
function tossStall(outside:boolean){
  const cached=stalls.get(outside);
  if(cached)return cached;
  const stall=document.createElement('canvas');
  stall.width=176;
  stall.height=152;
  const c=stall.getContext('2d')!;
  c.scale(4,4);
  c.translate(22,28);
  const {box,oval}=tools(c);
  box(-18,-18,36,26,navy);
  box(-16,-17,32,23,'#623858');
  for(let i=-1;i<=1;i++){
    const x=10*i;
    oval(x,-11,4,4,navy);oval(x,-11,3,3,[gilt,teal,red][i+1]);
    box(x-1,-13,1,1,pearl);
    box(x-1,-8,2,6,gilt);
  }
  ledge(c,-19,0,38,3,'#9b5062',pearl);
  ledge(c,-20,-18,40,8,teal,gilt);
  if(outside){
    // Ledge projects to the right. Hang the valance only on its front
    // fascia and return the right post along the same plane.
    const left=-20,front=40*(1-.17);
    box(left,-18,front,3,navy);
    for(let i=0;i<10;i++){
      const x=left+i*front/10;
      box(x,-17.8,front/10,2.4,i%2?teal:pearl);
      box(x,-15.4,front/10,.35,gilt);
    }
    for(const x of [-18,13]){
      box(x,-15,2,13,navy);
      box(x+.4,-15,.6,12,gilt);
    }
    box(-18,2,36,6,navy);
    for(let i=0;i<8;i++){
      box(-17+4.25*i,2,4,5,i%2?'#96543d':'#b96c46');
      box(-17+4.25*i,2,.5,5,'#e0a266');
    }
    box(-18,7,36,1,gilt);
  }else for(let x=-18;x<19;x+=6)box(x,-18,3,4,pearl);
  stalls.set(outside,stall);
  return stall;
}

function carousel(c:C,t:number,visitor:Rider,exteriorNight?:number) {
  const outside=exteriorNight!==undefined,night=exteriorNight??0;
  const {box,oval,stroke}=tools(c);
  c.save();
  c.translate(carouselBase.x,carouselBase.y);
  oval(0,5,30,11,'#23213a66');
  if(!outside)for(const [y,w,h,color] of [[1,28,11,navy],[0,27,10,red],[-2,27,10,gilt],[-3,26,10,'#a25a48']] as const)
    oval(0,y,w,h,color);
  if(outside){
    // Laminated drum, shadowed skirt and brass sockets under the platform.
    for(const [y,h,color] of [[6,10,navy],[4,10,'#773248'],[2,10,gilt],[1,10,red]] as const)
      oval(0,y,28,h,color);
    for(let i=0;i<15;i++){
      const a=(i+1)*Math.PI/16;
      const x=27*Math.cos(a),y=4+10*Math.sin(a);
      oval(x,y,1.3,1.4,navy);oval(x,y-.25,.76,.8,pearl);
      bulb(c,x,y,i,t,night,.82);
    }
    oval(0,-2,26,10,navy);oval(0,-3,25,9,'#a25a48');
    oval(0,-3,21,7,'#e0a163');oval(0,-3,19,6,'#a25a48');
  }
  spill(c,0,-6,27,17,'#ffb150',night*.68);

  const horses=carouselAt(t);
  for(const front of [false,true]){
    if(front){
      const hub=outside?carouselEave:-28;
      box(-5,hub,10,-hub,navy);
      box(-4,-26,8,24,teal);
      for(const y of [-20,-13,-6])box(-4,y,8,2,gilt);
    }
    for(const seat of horses){
      if((seat.z>=0)!==front) continue;
      c.save();
      const anchor=saddle(seat.x,seat.y);
      c.translate(anchor.x,anchor.y-1);
      if(seat.reverse)c.scale(-1,1);
      const {top,length}=outside?poleSpan(anchor.y):{top:-30,length:34};
      if(outside)oval(0,4,6,1.25,'#28182f70');
      // Alternate overhead sliders with short pedestal mounts so a
      // foreground pole never sweeps across the opposite passenger.
      if(outside && !seat.seed){
        box(-1.5,0,3,4,navy);box(-1,0,1,4,gilt);
        box(-2.5,3,5,1,navy);
      }else{
        box(-1,top,2,length,navy);
        box(-1,top,1,length-1,gilt);
        if(outside){
          box(-1.5,top+3,3,2,navy);box(-1,top+3,2,1,gilt);
          box(-1.5,2,3,1,gilt);
        }
      }
      if(seat.seed){
        visitor(seat.seed,0,1);
        spill(c,0,-8,6,8,'#ffc464',night*.32);
      }
      for(const x of [-4,3])box(x,0,2,4,navy);
      oval(0,-1,6,3,navy);
      oval(0,-1,5,2,pearl);
      box(-2,-3,5,3,red);
      box(3,-7,4,6,navy);
      box(4,-6,5,3,pearl);
      box(5,-6,1,1,navy);
      box(-7,-3,3,2,gilt);
      if(outside){
        // Bridle, saddle blanket and stirrup sit in front of the rider.
        box(3,-8,1.5,3,navy);box(4,-7,2,1,pearl);
        box(7,-6,1,3,red);box(8,-5,1.3,1,navy);
        box(2,-6,1,4,gilt);box(-2,-1,5,1,gilt);
        box(-1,0,2,1.5,teal);box(-5,3,2,1,gilt);box(3,3,2,1,gilt);
      }
      c.restore();
    }
  }
  // Scalloped striped canopy with a raised, gilded finial.
  if(outside){
    c.translate(0,carouselEave+27);
    oval(0,-25,30,5,navy);oval(0,-25,28,4,'#653451');
    spill(c,0,-21,25,9,'#ffc06c',night*.5);
  }
  oval(0,-27,30,5,navy);
  for(let i=0;i<10;i++){
    const x=-30+6*i;
    c.fillStyle=i%2?red:pearl;
    c.beginPath();c.moveTo(0,-41);c.lineTo(x,-27);c.lineTo(x+6,-27);c.fill();
    oval(x+3,-27,3,3,i%2?red:pearl);
    bulb(c,x+3,-24.5,i,t,night,.88);
    box(x+2,-25,2,1,(i+Math.floor(t*4))%3?gilt:'#fff');
  }
  stroke('M-30 -27L0 -41L30 -27',1.4,navy);
  if(outside){
    for(let x=-24;x<=24;x+=6){
      c.beginPath();c.moveTo(0,-41);c.lineTo(x,-27);
      c.strokeStyle='#733442';c.lineWidth=1;c.stroke();
      box(x-.5,-27,1,1,gilt);
    }
    box(-29,-28,58,1.5,navy);box(-28,-28,56,.8,gilt);
    for(let x=1;x<10;x++)box(x,-46+Math.sin(t*4-x*.5)*x*.12,1,4,red);
    bulb(c,0,-41,2,t,night);
  }else box(1,-46,8,4,red);
  box(-1,-46,2,7,navy);oval(0,-41,3,2,gilt);
  c.restore();
}

function toss(c:C,t:number,visitor:Rider,exteriorNight?:number){
  const {box,oval}=tools(c);
  c.save();
  c.translate(tossBase.x,tossBase.y);
  c.drawImage(tossStall(exteriorNight!==undefined),-22,-28,44,38);
  if(exteriorNight){
    c.save();
    c.globalCompositeOperation='screen';
    for(let i=-1;i<=1;i++){
      c.globalAlpha=exteriorNight*(.42+.18*Math.cos(3*t+i));
      oval(10*i,-11,3,3,'#ffcb71');
    }
    c.restore();
  }
  if(exteriorNight){
    spill(c,-2,-10,17,12,'#ffc873',.46*exteriorNight);
    for(let i=0;i<10;i++)bulb(c,-20+(i+.5)*3.32,-16.5,i,t,exteriorNight,.7);
  }
  const game=exteriorNight===undefined?undefined:midwayGame(t);
  const shot=game??tossAt(t);
  if(game){
    const flash=prizePulse(t,game);
    if(flash>0){
      spill(c,game.x,-11,8,8,'#ffb449',flash*.85);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+t*2;
        box(game.x+4*Math.cos(a)-.45,-11.5+4*Math.sin(a),.9,.9,pearl);
      }
    }
    // Four score lamps per player on the wooden counter, between heads.
    box(-6,2,12,5,navy);
    for(let i=0;i<2;i++)for(let n=0;n<4;n++){
      const lit=n<game.score[i],color=i?'#ffb651':'#76f4ff';
      box(-5+n*2.6,2.6+i*2,2,1.4,lit?color:'#425470');
      if(lit)spill(c,-4+n*2.6,3.3+i*2,2.1,1.4,color,(exteriorNight??0)*.62);
    }
  }
  function players(){
    tossFeet.forEach(({x,y},j)=>{
      if(game){
        oval(x,y,5,1.5,'#29193466');
        box(x-4,y+1,8,1,j?'#ffb651':'#76f4ff');
      }
      visitor(contestants[j],x,y,'up',shot.player===j&&!(game?.settled??shot.hit)?'raise_hand':'stand');
    });
  }
  if(!game)players();
  c.save();
  if(game?.settled&&!game.hit){
    // Misses fall into the tray behind the counter, clear of the score lamps.
    c.beginPath();c.rect(-18,-20,36,20);c.clip();
  }
  c.strokeStyle=shot.hit?'#ffffa4':'#ffb434';
  c.lineWidth=1.5;
  c.beginPath();c.ellipse(shot.x,shot.y,4,1.8,0,0,Math.PI*2);c.stroke();
  c.restore();
  if(game)players();
  if(shot.hit)for(let i=0;i<5;i++){
    const f=(t%3-1.35)/1.65;
    box(shot.x+(i-2)*6*f,-5-18*f+9*f*f+i%2*4,1.4,2,i%2?gilt:pearl);
  }
  c.restore();
}

export function midway(c:C,t:number,visitor:Rider,exteriorNight?:number,part?:'carousel'|'toss'){
  if(part!=='toss')carousel(c,t,visitor,exteriorNight);
  if(part!=='carousel')toss(c,t,visitor,exteriorNight);
}

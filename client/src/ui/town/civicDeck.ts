import { patrolPadRise } from './districtRoofs';
import { insignia } from './signage';
import { civicFootprint, flightDeck, padGeometry } from './blockDepth';
import { tools } from '../../world/render/drawingTools';
import { soffit } from '../../art/town/facadeLights';
import { cutPane, recessedSash } from './windows';
import { roofPlane, returnWall, streetJoin } from './blockDepth';

// Undo percentage scaling before projecting the deck. The landing target
// and watchtowers keep their original normalized screen anchors.
export function civicDeck(c:CanvasRenderingContext2D,w:number,h:number,medical:boolean){
  const u=w/100,v=h/100;
  const {box}=tools(c);
  const ink='#15233f', trim=medical?'#fff1c8':'#c6af8d', frame=medical?'#285582':'#384461';
  c.save();
  c.scale(1/u,1/v);
  const eave=(medical?30:21)*v;
  const join=streetJoin(3*u,96*u,100*u,eave,96*v);
  returnWall(c,96*u,eave,96*v,join.run,join.lift,trim,16*v);
  box(3*u,10*v,93*u,eave-10*v,ink);
  const rear=streetJoin(5*u,93*u,99*u,10*v,eave);
  returnWall(c,93*u,10*v,eave,rear.run,rear.lift,trim,10*v);
  roofPlane(c,5*u,10*v,rear,frame,trim,true);
  // A glazed ward behind the flight deck, or the prison observation walk.
  const bays=medical?16:12;
  const pitch=88*u/bays;
  for(let i=0;i<bays;i++){
    const x=5*u+i*pitch;
    box(x,10*v,pitch-.45,eave-10*v,frame);
    cutPane(c,x+.6,11*v,pitch-1.6,(medical?11:6)*v,i%5===1,true);
  }
  roofPlane(c,3*u,eave,join,frame,trim);
  box(3*u,eave,93*u,2,ink);
  box(3*u,eave,93*u,.7,trim);
  soffit(c,4*u,eave,91*u);
  c.restore();
}

type Institution = 'hospital' | 'police';

export function civicPad(id: Institution,w:number,h:number) {
  const cy = id==='hospital' ? .15*h : -patrolPadRise;
  const {width,offset}=civicFootprint(id,w);
  const pad=padGeometry(w/2+offset,cy,width);
  return {cy,width,...pad,shoulder:id==='hospital'?pad.front+7:-25};
}

// Leave one projected return on either side of the centred deck.
export function civicWings(id: Institution,w:number,h:number) {
  const pad=civicPad(id,w,h);
  const depth=w*.04;
  const left=pad.left,right=left+pad.join.face;
  const wings=[[depth,left],[right,w-depth]] as const;
  return {pad,left,right,wings,depth};
}

// Upright sprite space from the threshold. Only roof returns use the street
// projection. Windows are registered on the wings, never behind the badge.
export function civicBuilding(c:CanvasRenderingContext2D,id:Institution,w:number,h:number,signY:number) {
  const medical=id==='hospital';
  const {pad,left,right,wings,depth}=civicWings(id,w,h);
  const ink='#10233c', metal=medical?'#226078':'#233856';
  const stone=medical?'#e4f2ee':'#8396ab', trim=medical?'#87e6da':'#f3bf72';
  const sign=h*signY/100, base=.96*h;
  const crown=pad.front+3, shoulder=pad.shoulder;
  const {box:r}=tools(c);
  c.save();
  c.scale(100/w,100/h);

  function wall(x:number,end:number,y:number,color:string) {
    r(x,y,end-x,base-y,ink);
    r(x+1,y+1,end-x-2,base-y-2,color);
    r(x,y,end-x,1.1,stone);
    r(x,y+1.1,end-x,1,metal);
    r(x,y+2.1,end-x,.6,trim);
    r(x,y+2.7,end-x,1.4,'#10213766');
  }

  const coreRows:[number,number][]=[];
  const sideRows:[number,number][]=[];
  function ribbon(x:number,y:number,span:number,height:number,count:number,row:number) {
    if(x>=right)sideRows.push([y,height]);
    else if(x>=left)coreRows.push([y,height]);
    const step=span/count;
    r(x,y,span,height,ink);
    for(let i=0;i<count;i++){
      const u=x+i*step;
      // Keep each reveal inside its own bay, including the end jambs.
      const inset=Math.min(1,step*.12);
      recessedSash(c,u+inset,y+1.25,step-2*inset,height-2.5,
        (i+row*3+Math.floor(x))%5===0,stone);
    }
    r(x,y+height,span,.8,medical?'#fafffa':trim);
    r(x,y+height+.8,span,1.1,'#0e203c66');
  }

  const wing=streetJoin(depth,w-depth,w,shoulder,base);
  roofPlane(c,depth,shoulder,wing,metal,stone);
  wall(depth,w-depth,shoulder,stone);
  for(const [a,b] of wings){
    const x=a+2,span=b-a-4;
    // Slab joints turn into the same recessed spandrel on each floor.
    function slab(y:number) {
      r(x,y,span,1.8,metal);
      r(x,y,span,.55,trim);
      r(x,y+1.8,span,.55,'#0b193655');
      for(let i=1;i<3;i++)r(x+i*span/3,y,.6,1.8,ink);
    }
    if(medical){
      // Long glazed wards above a red emergency fascia and triage lobby.
      const band=.68*h, floor=(band-shoulder-5)/2;
      for(let j=0;j<2;j++){
        const y=shoulder+5+j*floor;
        ribbon(x,y,span,floor-3,4,j);
        if(j===0)slab(y+floor-1.6);
      }
      r(a+1,band,b-a-2,6,'#ad283f');
      r(a+1,band,b-a-2,.8,'#ff8368');
      const mid=(a+b)/2;
      r(mid-2.5,band+2.2,5,1.6,'#fff9e8');
      r(mid-.8,band+.6,1.6,4.8,'#fff9e8');
      ribbon(x,band+8,span,base-band-12,3,2);
    }else{
      // Recessed office stacks separated by full-height bronze fins.
      const pitch=(base-shoulder-8)/5;
      for(let j=0;j<5;j++){
        const y=shoulder+5+j*pitch;
        ribbon(x,y,span,pitch-4,3,j);
        if(j<4)slab(y+pitch-2.5);
      }
      for(const u of [a,b-1.6]){
        r(u,shoulder+3,1.6,base-shoulder-3,metal);
        r(u,shoulder+3,.5,base-shoulder-3,trim);
      }
    }
  }
  returnWall(c,w-depth,shoulder,base,wing.run,wing.lift,stone,16,sideRows);
  // The deck replaces the core roof. Continue its return down to the
  // adjoining wing roof, without drawing a second plane over the windows.
  wall(left,right,crown,metal);
  for(const u of [left+1,right-2.5]){
    r(u,crown+3,1.5,base-crown-4,stone);
    r(u,crown+3,.55,base-crown-4,trim);
  }
  const emblemTop=medical?crown+4:sign-30;
  if(!medical){
    const pitch=(emblemTop-crown-6)/3;
    for(let j=0;j<3;j++)ribbon(left+4,crown+5+j*pitch,right-left-8,pitch-3,3,j);
  }
  r(left+3,emblemTop,right-left-6,sign-emblemTop,ink);
  // A folded metal surround seats the crest below the last sill.
  const panel=right-left-8;
  r(left+4,emblemTop+1,panel,sign-emblemTop-2,metal);
  r(left+4,emblemTop+1,panel,.7,trim);
  r(left+4,emblemTop+2,panel,1.4,'#0a142a77');
  for(const u of [left+5,right-6]){
    r(u,emblemTop+3,.8,sign-emblemTop-6,ink);
    for(const v of [emblemTop+4,sign-5])r(u,v,.8,.8,stone);
  }
  insignia(c,id,w/2,(emblemTop+sign)/2,Math.min((sign-emblemTop)*.44,w*.105),1);
  r(left+3,sign,right-left-6,base-sign,ink);
  // The rear corner projects above the wing. Clip the sloped wall at
  // the wing parapet so every storey continues around the exposed corner.
  c.save();
  c.beginPath();
  c.rect(right,crown-pad.join.lift,pad.join.run,shoulder-crown+pad.join.lift);
  c.clip();
  returnWall(c,right,crown,shoulder+pad.join.lift,pad.join.run,pad.join.lift,stone,12,coreRows);
  r(right,shoulder-1,pad.join.run,1,'#10172f88');
  c.restore();
  flightDeck(c,pad,crown,trim);
  c.restore();
}

import { bed } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { streetProp } from './streetProps';

type C=CanvasRenderingContext2D;

// Gates face the east-west school walk. A shared fence belongs to one
// parcel only. The canopy and steps must stay inside that fence.
const courts = [
  {left:3484,right:3640,doors:[3524,3600]},
  {left:3864,right:4080,doors:[3900,3972,4044]},
];
export const campusHomes=courts.flatMap(({doors})=>doors.map((x,i)=>({
  x,y:i===1?492:500,lane:532,district:i===1?'homes' as const:'suburb' as const,
})));
export const homeWalks=campusHomes.map(({x,y,lane})=>[x,y,x,lane]);

export function gardenFence(c:C,left:number,right:number,y:number){
  const n=Math.ceil((right-left)/5);
  const step=(right-left)/n;
  c.fillStyle='#28373f44';c.fillRect(left,y-1,right-left+2,2);
  for(const v of [y-4,y-2]){
    c.fillStyle='#58423c';c.fillRect(left,v,right-left,1.5);
    c.fillStyle='#dca16a';c.fillRect(left,v,right-left,.6);
  }
  for(let i=0;i<=n;i++){
    const u=left+i*step;
    c.fillStyle='#553741';c.fillRect(u-1,y-6,2,6);
    c.fillStyle='#b8734c';c.fillRect(u-.7,y-5.5,1.1,5);
    c.fillStyle='#ffe2a2';c.fillRect(u-1,y-6,2,1.2);
  }
}

export function campusYards(c:C){
  c.save();
  function plant(x:number,y:number,k:number,kind:'tree'|'bush'='tree'){
    const s=streetProp(kind,x,y,x+y);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  }
  for(const {left,right,doors} of courts){
    lotFloor(c,'grass',left,400,right-left,118,5);
    gardenFence(c,left+2,right-2,408);
    for(let x=left+12;x<right-5;x+=21){
      plant(x,430+3*Math.sin(x),.56+.13*Math.cos(x));
    }
    const seams=[left,...doors.slice(1).map((x,i)=>(x+doors[i])/2),right];
    for(const [i,x] of seams.entries()){
      const u=x+(i===0?8:i===doors.length?-8:0);
      for(let y=445;y<505;y+=10)plant(u,y,.51,'bush');
      plant(u,461,.66);
      plant(u,494,.57);
    }
    for(const {x,y,lane} of campusHomes.filter(h=>doors.includes(h.x))){
      lotFloor(c,'promenade',x-7,y-2,14,lane-y+2);
      gardenFence(c,x-30,x-9,517);
      gardenFence(c,x+9,x+30,517);
      for(const dx of [-28,11])bed(c,x+dx,513,17,Math.abs(x+dx)%4);
    }
  }
  c.restore();
}

// Narrow planted strips between parallel sidewalks. Keep tree anchors in
// plan coordinates so moving foliage sorts against pedestrians as usual.
export const cityBorders = [
  {x:524,top:452,bottom:516,width:12,roots:[474,493,508]},
  {x:1229,top:364,bottom:404,width:12,roots:[384,398]},
];

export function plantedBorders(c:C){
  c.save();
  for(const {x,top,bottom,width} of cityBorders){
    const left=x-width/2;
    lotFloor(c,'grass',left,top,width,bottom-top,3);
    gardenFence(c,left+1,left+width-1,top+3);
    gardenFence(c,left+1,left+width-1,bottom);
    for(const side of [left+2,left+width-2]){
      for(let y=top+7;y<bottom-5;y+=6){
        const s=streetProp('bush',side,y,side+y);
        c.drawImage(s.canvas,side-s.ax*.28,y-s.ay*.28,s.width*.28,s.height*.28);
      }
    }
    bed(c,left+2,bottom-4,width-4,x%4);
  }
  c.restore();
}

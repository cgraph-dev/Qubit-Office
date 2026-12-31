import { mulberry32 } from '../../../../shared/hash';
import { bed } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { streetProp } from './streetProps';

type C=CanvasRenderingContext2D;

// Gates face the east-west school walk. A shared fence belongs to one
// parcel only. The canopy and steps must stay inside that fence.
const courts = [
  {left:3484,right:3640,west:3472,east:3652,doors:[3524,3600]},
  {left:3864,right:4080,west:3852,east:4092,doors:[3900,3972,4044]},
];
export const campusHomes=courts.flatMap(({doors})=>doors.map((x,i)=>({
  x,y:i===1?488:496,lane:532,district:i===1?'homes' as const:'suburb' as const,
})));
const gardenLane=436;
// Snap each shared passage to the same four-unit lattice as the walkers.
export const gardenPassages=courts.flatMap(({doors})=>
  doors.slice(1).map((x,i)=>4*Math.round((x+doors[i])/8)));
export const homeWalks=[
  ...campusHomes.map(({x,y,lane})=>[x,y,x,lane]),
  ...courts.map(({west,east})=>[west,gardenLane,east,gardenLane]),
  ...gardenPassages.map(x=>[x,gardenLane,x,532]),
];

export function gardenFence(c:C,left:number,right:number,y:number){
  if(right<=left)return;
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

// A low iron railing on a stone plinth. The uprights stay inside the
// measured frontage, including the two piers either side of an opening.
export function railing(c:C,left:number,right:number,y:number){
  const w=right-left;
  if(w<5)return;
  c.save();
  c.translate(left,y);
  c.fillStyle='#2132375c';c.fillRect(0,-1,w,2);
  c.fillStyle='#473d46';c.fillRect(0,-2,w,2);
  c.fillStyle='#dab489';c.fillRect(0,-2,w,1);
  c.fillStyle='#253847';c.fillRect(0,-5,w,1.3);
  const bays=Math.max(1,Math.round((w-3)/12));
  for(let i=0;i<=bays*4;i++){
    const u=1.5+(w-3)*i/(bays*4);
    if(i%4){
      c.fillStyle='#243b45';c.fillRect(u-.42,-4,.84,2.4);
    }else{
      c.fillStyle='#273442';c.fillRect(u-1.3,-6,2.6,6);
      c.fillStyle='#617376';c.fillRect(u-.8,-5.5,1.2,5);
      c.fillStyle='#ffc878';c.fillRect(u-1.5,-6,3,1);
      c.fillStyle='#fff0c1';c.fillRect(u-1,-6,.8,1);
    }
  }
  c.restore();
}

export function gatedFront(c:C,left:number,right:number,y:number,door:number,clear:number){
  railing(c,left,door-clear,y);
  railing(c,door+clear,right,y);
}

// A clipped hedge has a continuous shaded face and an irregular leafy crown.
// Keep its footprint inside the boundary even beside a narrow garden gate.
export function hedge(c:C,x:number,y:number,u:number,v:number){
  const rand=mulberry32(31*x+17*y+u+v);
  const length=Math.hypot(u-x,v-y);
  const count=Math.ceil(length/2);
  if(!count)return;
  c.save();
  c.lineCap='round';
  for(const [dy,width,color] of [[1,7,'#253c3955'],[-1,7,'#203f38'],[-2,6,'#346445'],[-4,6,'#568736']] as const){
    c.beginPath();c.moveTo(x,y+dy);c.lineTo(u,v+dy);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    const a=x+t*(u-x),b=y+t*(v-y)-4;
    for(let j=0;j<6;j++){
      const dx=rand()*5-3,dy=rand()*5-3;
      c.fillStyle=dy+dx*.5>0?'#377744':rand()<.4?'#b4d86c':'#80b449';
      c.fillRect(a+dx,b+dy,1.3,1);
    }
    if(rand()<.18){
      c.fillStyle='#ffcb84';c.fillRect(a,b,1.2,1.1);
    }
  }
  c.restore();
}

// Two staggered rows read as one mass of foliage. Bounds apply to the
// whole crown, not just the trunk, keeping the public walk unobstructed.
export function groveTrees(left:number,top:number,right:number,bottom:number){
  const rand=mulberry32(7919*left+17*top);
  const width=right-left,height=bottom-top;
  const scale=Math.min(.82,width/36,height/48);
  if(scale<=0)return [];
  const trees=[];
  for(let row=0;row<2;row++){
    const step=scale*21;
    const rows=Math.max(1,Math.ceil((height-34*scale)/step));
    const cols=Math.max(1,Math.ceil((width-20*scale)/step));
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const k=scale*(row===0?.81+.19*rand():.55+.24*rand());
      const x=left+18*k+(width-36*k)*(i+.2+row*.43+.16*rand())/cols;
      const y=top+45*k+(height-48*k)*(j+.26+row*.55+.16*rand())/rows;
      trees.push({x,y,k,pine:rand()<.23});
    }
  }
  return trees.sort((a,b)=>a.y-b.y);
}

// Keep the fruit inside the canopy, at the same scale as its branches.
export function orchardTree(c:C,x:number,y:number,scale:number,hue:string){
  const tree=streetProp('tree',x,y);
  c.drawImage(tree.canvas,x-tree.ax*scale,y-tree.ay*scale,tree.width*scale,tree.height*scale);
  for(let i=0;i<6;i++){
    const u=x+9*scale*Math.cos(i*2.4),v=y+scale*(-25+7.5*Math.sin(i*2.4));
    for(const [d,color] of [[2,hue],[.7,'#fff8c5']] as const){
      c.beginPath();c.arc(u+(d<1?-.6*scale:0),v+(d<1?-.9*scale:0),d*scale,0,Math.PI*2);
      c.fillStyle=color;c.fill();
    }
  }
}

export function grove(c:C,left:number,top:number,right:number,bottom:number){
  for(const {x,y,k,pine} of groveTrees(left,top,right,bottom)){
    const s=streetProp(pine?'pine':'tree',x,y,0,true);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  }
}

export function campusYards(c:C){
  c.save();
  for(const {left,right,doors} of courts){
    lotFloor(c,'grass',left,400,right-left,118,5);
    grove(c,left+2,395,right-2,424);
    railing(c,left+2,right-2,429);
    lotFloor(c,'promenade',left,gardenLane-6,right-left,12);
    for(const u of gardenPassages){
      if(u<=left || u>=right)continue;
      lotFloor(c,'promenade',u-6,gardenLane+6,12,518-gardenLane-6);
      for(const dx of [-11,11])hedge(c,u+dx,451,u+dx,505);
    }
    for(const u of [left+8,right-8]){
      hedge(c,u,452,u,508);
      grove(c,u-8,447,u+8,500);
    }
    for(const {x,y,lane} of campusHomes.filter(h=>doors.includes(h.x))){
      lotFloor(c,'promenade',x-7,y-2,14,lane-y+2);
      gatedFront(c,x-28,x+28,516,x,9);
      for(const dx of [-28,11])bed(c,x+dx,513,17,Math.abs(x+dx)%4);
    }
  }
  c.restore();
}

// Narrow planted strips between parallel sidewalks. Keep tree anchors in
// plan coordinates so moving foliage sorts against pedestrians as usual.
// Keep the trees between the through paths and the projecting shop returns.
// Stop short of the cross walks at the front of each shop.
export const financeBorders = [
  {walk:816,x:822,top:460,bottom:552,width:6,roots:[474,490,506,522,538]},
  {walk:924,x:930,top:440,bottom:548,width:4,roots:[455,472,489,506,523,537]},
];
export const cityBorders = [
  ...financeBorders,
  {x:524,top:452,bottom:516,width:12,roots:[474,493,508]},
  {x:1229,top:364,bottom:404,width:12,roots:[384,398]},
];

// Taper this pocket along the diagonal pavement. Reserve the same spans
// for pedestrians that the lawn occupies, including the hedge at its edge.
export const cafePocket={top:460,bottom:484,right:392};
export const cafeLeft=(y:number)=>y-96;
export const cafeWalk=[400,448,400,520];
export const cafeTrees=[[383,477]] as const;

function cafeGarden(c:C){
  const {top,bottom,right}=cafePocket;
  const lawn=new Path2D();
  lawn.moveTo(cafeLeft(top),top);
  lawn.lineTo(right,top);
  lawn.lineTo(right,bottom);
  lawn.lineTo(cafeLeft(bottom),bottom);
  lawn.closePath();
  c.save();
  c.clip(lawn);
  lotFloor(c,'grass',cafeLeft(top),top,right-cafeLeft(top),bottom-top,2);
  c.restore();
  hedge(c,cafeLeft(top)+9,top+7,cafeLeft(bottom),bottom-2);
  bed(c,372,top+6,17,1);
  railing(c,cafeLeft(top)+1,right,top+2);
  hedge(c,right-3,top+9,right-3,bottom-5);
}

export function plantedBorders(c:C){
  cafeGarden(c);
  c.save();
  for(const {x,top,bottom,width} of cityBorders){
    const left=x-width/2;
    lotFloor(c,'grass',left,top,width,bottom-top,3);
    if(width<10){
      // A single row and metal end rails fit the narrow commercial strips.
      grove(c,left,top+2,left+width,bottom-5);
      // Fit a full six-unit panel even on the four-unit bank strip.
      c.save();
      c.translate(left,0);
      c.scale(width/6,1);
      railing(c,0,6,top+4);
      railing(c,0,6,bottom);
      c.restore();
      continue;
    }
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

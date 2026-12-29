import { channelSpan } from './stadiumPlan';
import { lagoonPier, lagoonFork } from './geography';
import { apronLength, landingSpread, laneRise } from './deckProfile';
import { alpineDecks } from './alpineCrossings';
import { fairAccess } from './hillPlan';
import { creekDecks } from './creek';

export const pedestrianBridges=[
  ...alpineDecks,
  ...creekDecks.map(({x,y,length,vertical})=>[x,y,x+(vertical?0:length),y+(vertical?length:0)]),
];

// Keep through traffic separated past the last planks to the gravel fork.
// The fairground also has longer paved approaches than its timber span.
export const throughCrossings=[
  ...pedestrianBridges,
  channelSpan,
  [lagoonPier[0],lagoonPier[1],lagoonPier[2],lagoonFork],
];
const passingLanes=throughCrossings.map(span=>
  span[0]===fairAccess[0] && span[2]===fairAccess[2] ? fairAccess : span);

// Generate the mesh and the routing preference from the same deck axes.
// Screen Y increases southward, so eastbound traffic keeps to the south.
export const bridgeRows=passingLanes.flatMap(([x,y,u,v])=>{
  const dx=Math.sign(u-x),dy=Math.sign(v-y);
  return [-4,4].map(d=>[x,y,x-d*dy,y+d*dx,u-d*dy,v+d*dx,u,v]);
});

export function bridgeTraffic(width:number,northRows:number){
  const costs=new Map<number,number>();
  const index=(x:number,y:number)=>(y/4+northRows)*width+x/4;
  // Charge only longitudinal edges. Short trips, exact stops and turnarounds
  // on the centreline remain possible even when another lane is blocked.
  for(const [x,y,u,v] of passingLanes){
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    for(const side of [-1,0,1]){
      const start=index(x-4*side*dy,y+4*side*dx);
      const step=dx+width*dy;
      for(let i=0;i<Math.hypot(u-x,v-y)/4;i++){
        const a=start+i*step,b=a+step;
        const key=Math.min(a,b)*4+(dy?2:0);
        if(side<=0)costs.set(key+Number(step<0),side===0?1:2);
        if(side>=0)costs.set(key+Number(step>0),side===0?1:2);
      }
    }
  }
  const last=(northRows+lagoonFork/4+1)*width;
  return (from:number,to:number)=>{
    if(from>=last)return 0;
    const key=Math.min(from,to)*4+(Math.abs(to-from)===1?0:2)+Number(to<from);
    return costs.get(key)??0;
  };
}

// Queue the occupied edge as well as future steps while crossing or
// merging. Include the first approach cell at each end of the deck.
export function onBridgeApproach(x:number,y:number){
  if(y>=0 && Math.abs(x-2*lagoonPier[0])>16)return false;
  return passingLanes.some(([a,b,u,v])=>
    x>=2*a-16&&x<=2*u+16&&y>=2*b-16&&y<=2*v+16);
}

// Keep the full separation through both posts. Taper only on the
// thresholds, including the diagonal approaches at the summit.
const spans=throughCrossings.filter(([a,,u])=>a!==u);
export function deckDepth(x:number,y:number){
  for(const [a,b,u] of spans){
    const outside=Math.max(2*a-x,x-2*u,0)/2;
    if(outside>=apronLength)continue;
    const offset=y-2*b;
    const distance=Math.abs(offset);
    if(distance>=16)continue;
    const lane=Math.max(0,Math.min(distance,16-distance));
    return y+Math.sign(offset)*lane*(laneRise/8-1)*landingSpread(outside);
  }
  return y;
}

// World coordinates use twice the plan scale. Keep labels on the outside
// of their lane even when two groups exchange places in the depth sort.
export function bridgeLabelSide(x:number,y:number){
  if(y>=0 && Math.abs(x-2*lagoonPier[0])>16)return;
  for(const [a,b,u,v] of passingLanes){
    const end=a===u?10:2*apronLength;
    if(x<2*a-end||x>2*u+end||Math.abs(y-b-v)>v-b+(a===u?10:laneRise))continue;
    if(a===u)return x<2*a?'left':'right';
    return y<2*b?'above':'below';
  }
}

import { bluffGates, bluffCut } from './summitPlan';
// Plan coordinates. Every landing and threshold lies on the four-unit walk grid.
export const hillside = {x:400,y:-352,w:832,h:336};
export const hillEast=826, hillWest=-48, hillLip=-218, hillAvenue=-352;
export const hillAxes=[28,264,540,776];
export const hillRows=[-480,hillAvenue,-224];
export const hillTurns:{path:string;pitch:number}[]=[];
// Each quarter turn is a quadratic with equal legs. Its length is the
// leg times the integral of 2*hypot(1-t,t) on [0,1].
function turn(x:number,y:number,u:number,v:number,toX:number,toY:number){
  const curve='Q'+[u,v,toX,toY].join(' ');
  const length=Math.hypot(u-x,v-y)*(1+Math.asinh(1)/Math.SQRT2);
  hillTurns.push({path:'M'+x+' '+y+curve,pitch:length/Math.round(length/14)});
  return curve;
}
export const hillCircuit='M52 -480H752'+turn(752,-480,776,-480,776,-456)+
  'V-248'+turn(776,-248,776,-224,752,-224)+'H52'+turn(52,-224,28,-224,28,-248)+
  'V-456'+turn(28,-456,28,-480,52,-480)+'Z';
// The surface and the traffic graph share both portal lips.
const bend='H-12'+turn(-12,hillAvenue,hillWest,hillAvenue,hillWest,-316)+'V'+hillLip;
export const hillLink=`M${hillEast} ${hillAvenue}`+bend;
export const hillApproach=`M884 ${hillAvenue}`+bend+'V-42Q-48 16 10 16';
export const hillRoad=hillCircuit+' '+hillLink+' M264 -480V-224 M540 -480V-224';
// The two bridge lanes terminate at real junctions, clear of the rotating cabins.
export const fairAccess=[260,-200,260,-120];
export const hillTrailLinks=[
  fairAccess, [596,-200,596,-192], [800,-200,832,-168,832,-148],
];
export const hillWalks:number[][]=[
  [4,-504,800,-504,800,-200,4,-200,4,-504],
  ...hillTrailLinks,
];
export const hillPorches:number[][]=[];
export const fountainSeats=[[368,-308],[436,-308],[368,-264],[436,-264]] as const;
export const hillCrossings:number[][]=[];
export const hillBlocks:number[][]=[];
export const hillHomes:{x:number;y:number;lane:number;district:'suburb'|'homes'}[]=[];
for(const lane of [-376,-248]){
  for(const [left,right] of [[52,240],[288,516],[564,752]]){
    const top=lane-80;
    hillBlocks.push([left,top,right,lane]);
    hillWalks.push([left,top,right,top,right,lane,left,lane,left,top]);
    hillCrossings.push([left,top+40,left-48,top+40]);
    if(right===752)hillCrossings.push([right,top+40,right+48,top+40]);
    const mid=4*Math.round((left+right)/8);
    hillCrossings.push([mid,top,mid,top-48]);
    if(lane===-248)hillCrossings.push([mid,lane,mid,lane+48]);
    if(left===288 && lane===-248){
      for(const x of [356,448])hillWalks.push([x,top,x,lane]);
      hillWalks.push([left,-288,356,-288],[448,-288,right,-288]);
      // Stay outside the stone lip even at the inside of a diagonal step.
      for(const side of [-1,1]){
        const y=-288+24*side;
        hillWalks.push([356,-288,372,-288,380,-288+16*side,392,y,416,y,
          424,-288+16*side,432,-288,448,-288],[mid,y,mid,-288+40*side]);
      }
      for(const [x,y] of fountainSeats){
        const edge=x<mid?356:448;
        hillWalks.push([edge,y,x,y,x,y+4,edge,y+4]);
      }
      continue;
    }
    const row=left===288?[324,376,428,480]:[left+40,left+92,left+144];
    row.forEach((x,i)=>{
      const y=lane-16;
      hillHomes.push({x,y,lane,district:(i+(lane===-248?1:0))%2?'homes':'suburb'});
      const porch=[x,lane,x,y,x+4,y,x+4,y+4,x,y+4];
      hillPorches.push(porch);
      hillWalks.push(porch);
    });
  }
}
hillCrossings.push([4,-376,4,-328],[800,-376,800,-328]);
hillWalks.push(...hillCrossings);

// Both ends open onto the north sidewalk. The pier rail never crosses a ramp.
export const bluffDecks = [[80,264],[552,688]] as const;
export const bluffWalks = bluffDecks.map(([l,r])=>[l,-504,l,-528,r,-528,r,-504]);
export const bluffSeats=bluffDecks.map(([l,r])=>[(l+r)/2,-540] as const);
// Both aisles stay inside the raised bay, seven units from the lamps.
export const bluffSpurs=bluffSeats.flatMap(([x,y])=>[-12,12].map(offset=>
  [x,-528,x,y,x+offset,y,x+offset,-528]));
export const bluffLights=bluffSeats.flatMap(([x,y])=>[x-19,x+19].map(u=>[u,y-8] as const));
hillWalks.push(...bluffWalks,...bluffSpurs);

// Each rear gap continues the summit trail. Keep the two raised
// viewing bays intact and stop the post caps outside the gravel.
export function bluffRails(i:number){
  const [l,r]=bluffDecks[i],mid=(l+r)/2,gate=bluffGates[i];
  const cut=bluffCut[0];
  const rear=cut>l&&cut<mid ? [[l-7,cut-8,-535],[cut+8,mid-23,-535]] : [[l-7,mid-23,-535]];
  return [...rear,[mid-23,mid+23,-548],
    [mid+23,gate-12,-535],[gate+12,r+7,-535]];
}

// Divide each straight at actual crossing and junction centres. Fit whole
// dashes to each remaining length instead of clipping the ends of stripes.
export const hillBars=hillCrossings.map(([x,y,u,v])=>({x:(x+u)/2,y:(y+v)/2,across:x===u}));
export const hillMarks:number[][]=[];
function stripeRuns(vertical:boolean,axis:number,start:number,end:number,junctions:number[]){
  const stops=junctions.map(value=>[value-14,value+14]);
  for(const {x,y,across} of hillBars){
    if(vertical===across || (vertical?x:y)!==axis)continue;
    const value=vertical?y:x;
    stops.push([value-9,value+9]);
  }
  let cursor=start;
  for(const [a,b] of [...stops.sort(([a],[b])=>a-b),[end,end]]){
    const length=a-cursor;
    const count=Math.max(1,Math.round(length/14));
    const pitch=length/count;
    if(length>=7)for(let i=0;i<count;i++){
      const lo=cursor+(i+.21)*pitch,hi=cursor+(i+.79)*pitch;
      hillMarks.push(vertical?[axis,lo,axis,hi]:[lo,axis,hi,axis]);
    }
    cursor=Math.max(cursor,b);
  }
}
for(const y of hillRows){
  const main=y===hillAvenue;
  stripeRuns(false,y,main?-12:52,main?hillEast:752,main?hillAxes:hillAxes.slice(1,-1));
}
for(const x of hillAxes){
  const edge=x===hillAxes[0]||x===hillAxes.at(-1);
  stripeRuns(true,x,edge?-456:-480,edge?-248:-224,edge?[hillAvenue]:hillRows);
}
stripeRuns(true,hillWest,-316,hillLip,[]);

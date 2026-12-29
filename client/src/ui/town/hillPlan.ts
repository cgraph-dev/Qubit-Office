import { bluffGates, bluffCut } from './summitPlan';
// Plan coordinates. Every landing and threshold lies on the four-unit walk grid.
export const hillside = {x:400,y:-352,w:832,h:336};
export const hillCircuit='M52 -480H752Q776 -480 776 -456V-248Q776 -224 752 -224H52Q28 -224 28 -248V-456Q28 -480 52 -480Z';
// The surface and the traffic graph share both portal lips. Continue underground
// to the existing west expressway mouth, preserving the creek and fairground.
export const hillEast=826, hillWest=-48, hillLip=-218, hillAvenue=-352;
const bend=`H-12Q${hillWest} ${hillAvenue} ${hillWest} -316V${hillLip}`;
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
export const bluffSpurs=bluffSeats.map(([x,y])=>[x,-528,x,y]);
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

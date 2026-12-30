import { fittedRuns } from './roadMarkings';
import { track } from './streetTrack';
import { circuitDividers, lookoutGates } from './expansion';
import { beachTurns, crossings } from './southBeachPlan';
import { sideCrossings, lakeCrossings, lakeEnds, ringSouth, stadiumCentre, stadiumCrosswalks } from './stadiumPlan';

// In road coordinates +x follows the street, +y is its right-hand lane.
// A single station controls the stripes, stop lines and divider exclusion.
const row=(xs:readonly number[],y:number,vertical=false)=>xs.map(x=>({x,y,vertical}));
const mid=stadiumCentre.y;
export const campusZebras=[
  ...sideCrossings,
  ...row(stadiumCrosswalks,mid-300),...row(stadiumCrosswalks,ringSouth),
  ...row([2684,3880],mid),...row(lookoutGates,16),...row([4160,4428],364),
  ...row(lakeEnds,192,true),...row(lakeCrossings,272),
  ...row(crossings,784),...row(crossings,968),
];

// Only long, straight intervals have enough sight distance for a pair.
// Leave the curved lake ramps, access turns and one-way shuttle unmarked.
export const campusPairs=[
  ...row([3208,3360],mid-300),...row([3208,3360],ringSouth),
  ...row([2760,3812],mid),...row([4256,4376],16),...row([4240,4360],364),
  ...row(lakeEnds,260,true),
  ...row([4936,5060,5184,5320,5452],272),
  ...[784,968].flatMap(y=>row([4936,5052,5164,5312,5460],y)),
  ...row([4848,5552],864,true),
];

// Fit complete dashes between exclusions. Clipping a dashed stroke left
// fragments at intersections and restored paint where two cutouts overlapped.
const clearances=[
  ...campusZebras.map(({x,y,vertical})=>[x,y,vertical?18:13,vertical?13:18]),
  [4541,80,27,32],[4519,351,31,32],
  ...[2848,3744].map(x=>[x,mid,18,18]),
  ...[2612,3948].map(x=>[x,mid,10,18]),
  ...beachTurns.map(x=>[x,784,18,18]),
];
function excluded({x,y}:{x:number;y:number}){
  return clearances.some(([u,v,w,h])=>Math.abs(x-u)<=w && Math.abs(y-v)<=h);
}
export const campusDashes=circuitDividers.split(/(?=M)/).flatMap(segment=>
  fittedRuns(track(segment),9,8,excluded));

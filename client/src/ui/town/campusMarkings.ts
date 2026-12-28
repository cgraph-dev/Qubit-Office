import { lookoutGates } from './expansion';
import { crossings } from './southBeachPlan';
import { lakeCrossings, lakeEnds, ringSouth, stadiumCentre, stadiumCrosswalks } from './stadiumPlan';

// In road coordinates +x follows the street, +y is its right-hand lane.
// A single station controls the stripes, stop lines and divider exclusion.
const row=(xs:readonly number[],y:number,vertical=false)=>xs.map(x=>({x,y,vertical}));
const mid=stadiumCentre.y;
export const campusZebras=[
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
  ...[784,968].flatMap(y=>row([4936,5060,5176,5312,5460],y)),
  ...row([4848,5552],864,true),
];

import {lakeAxis,lakeCrossings} from './stadiumPlan';

export const pierAxis=lakeAxis;
export const pierEnd=1640;
export const surfWest=4560, surfEast=5840;
export const southBeach = { x:pierAxis, y:1176, w:surfEast-surfWest+40, h:848 };
export const beachTurns=[4848,5552];
// The sand returns under the centre of the parkway. Position crowns in
// the normal direction, so the downhill sweep cannot cut their fronds.
export const parkBend={east:5868,top:340,west:5544,bottom:784};
const {east,top,west,bottom}=parkBend;
export const parkTurn=`V${top}Q${east} ${bottom} ${west} ${bottom}`;
function dunePoint(t:number,r:number){
  const dx=(east-west)*t,dy=(bottom-top)*(1-t);
  const k=r/Math.hypot(dx,dy);
  return {x:east-t*dx+k*dy,y:bottom-(1-t)*dy+k*dx};
}
export const dunePalms=[
  {x:east+49,y:260,h:23},{x:east+54,y:338,h:27},
  ...[.09,.195,.303,.415,.535,.66,.78].map((t,i)=>({...dunePoint(t,60),h:29+i%3*3})),
];
export const duneShades=[.41,.515,.62,.725,.83].map(t=>dunePoint(t,121));
export const eastTide='Q5928 260 5960 374 C5984 524 5944 570 5952 636 ';
export const southRoad='M4848 784V916Q4848 968 4900 968H5500Q5552 968 5552 916V784';
export const crossings=[lakeCrossings[0],pierAxis,lakeCrossings[1]];
export const sandGates=[4760,...crossings,5640];
export const marketSites=sandGates.slice(1).map((right,i)=>(right+sandGates[i])/2);
export const southSeats=[
  [4876,1032],[5096,1032],[5304,1032],[5524,1032],
  [5168,1624],[5232,1624],
] as const;
export const southWalks=[
  [4464,804,4520,804,4704,1016,4760,1016,5640,1016],
  [4760,1016,4760,1184,5640,1184,5640,1016],
  ...crossings.map(x=>[x,740,x,1184]),
  [4992,848,5408,848],[4992,924,5408,924],
  [pierAxis,1184,pierAxis,pierEnd,5168,pierEnd,5168,1624,5232,1624,5232,pierEnd,pierAxis,pierEnd],
  ...southSeats.slice(0,4).map(([x,y])=>[x,y,x,1016]),
];
export function surfY(x:number){
  const u=(x-pierAxis)/660;
  return 1488-382*u**4+32*Math.sin(x/90)+12*Math.cos(x/37)+5*Math.sin(x/14);
}
export const surfPoints=Array.from({length:1+(surfEast-surfWest)/4},(_,i)=>{
  const x=surfWest+i*4;
  return [x,surfY(x)] as const;
});
// Shared inland edge of the sand and the marina tile.
export const bluffReturn=' Q4552 1040 4464 970 Q4380 960 4320 1012 Q4230 1072 4148 1044 ';
export const southShore='Q5940 820 '+surfEast+' '+surfY(surfEast)+' '+
  surfPoints.slice(0,-1).reverse().map(([x,y])=>'L'+x+' '+y.toFixed(2)).join(' ')+
  bluffReturn;

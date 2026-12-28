// Plan units. The aisle runs parallel to the street, between two curb cuts.
// The rear path reaches a public walk without crossing the parked cars.
function court(left:number,road:number,side:1|-1,count:number,link:number){
  const right=left+count*20;
  const back=road+side*(road===272?80:96);
  const far=link<left?right+8:left-8;
  const walk=road+side*24;
  const route=road===-480
    ? [left-8,road-24,left-8,back,right+8,back,right+8,road-24]
    : road===272 ? [left,back,right,back]
    : road===-648 ? [link,back,far,back,far,-748]
    : [link,back,far,back,far,walk,link,walk];
  return {left,right,road,side,count,back,route};
}
export const ridgeParking=court(312,-480,-1,9,0);
export const campusParking=[
  ...([-1,1] as const).flatMap(side=>[
    court(2712,-348,side,5,2684),court(3772,-348,side,4,3880),
  ]),
  court(3176,-648,-1,5,3144),court(3300,-648,-1,5,3424),
  court(4880,272,1,4,0),court(5040,272,1,6,0),court(5240,272,1,6,0),
];
export const carParks=[ridgeParking,...campusParking];
export type CarPark=typeof ridgeParking;
export function nearParking(x:number,y:number,width:number,height:number){
  return carParks.some(({left,right,road,side,back,route})=>
    x+width/2>=Math.min(left-12,route[0]) && x-width/2<=Math.max(right+12,route[0]) &&
    y>=Math.min(road+side*12,back)-7 && y-height<=Math.max(road+side*12,back)+7);
}

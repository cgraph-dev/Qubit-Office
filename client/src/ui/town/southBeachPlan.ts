// Plan coordinates. The headland and surf share the same sampled curve so
// the coastal path, breaking waves and minimap agree at both ends.
export const southBeach = { x:5520, y:1176, w:1960, h:848 };
export const southRoad='M4992 784V916Q4992 968 5044 968H6000Q6048 968 6048 920V784';
export const pierAxis=5520;
export const pierEnd=1640;
export const crossings=[5144,5520,5896];
export const sandGates=[4800,...crossings,6240];
export const marketSites=[4900,5328,5720,6140];
export const southSeats=[[4904,1032],[5360,1032],[5688,1032],[6136,1032],[5488,1624],[5552,1624]] as const;
export const southWalks=[
  [4464,804,4520,804,4704,1016,4800,1016,6240,1016],
  [4800,1016,4800,1184,6240,1184,6240,1016],
  ...crossings.map(x=>[x,740,x,1184]),
  [5144,848,5896,848],[5144,924,5896,924],
  [pierAxis,1184,pierAxis,pierEnd,5488,pierEnd,5488,1624,5552,1624,5552,pierEnd,pierAxis,pierEnd],
  ...southSeats.slice(0,4).map(([x,y])=>[x,y,x,1016]),
];
export function surfY(x:number){
  const u=(x-5520)/1000;
  return 1488-382*u**4+32*Math.sin(x/90)+12*Math.cos(x/37)+5*Math.sin(x/14);
}
export const surfPoints=Array.from({length:481},(_,i)=>{
  const x=4560+i*4;
  return [x,surfY(x)] as const;
});
export const southShore='Q6580 820 6480 '+surfY(6480)+' '+
  surfPoints.slice(0,-1).reverse().map(([x,y])=>'L'+x+' '+y.toFixed(2)).join(' ')+
  ' Q4552 1040 4464 970 Q4380 960 4320 1012 Q4230 1072 4148 1044 ';

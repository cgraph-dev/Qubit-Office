import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

export const shopEntry = {
  sill:78, half:cityScale.doorWidth/(2*cityScale.plan),
  height:cityScale.doorHeight/(cityScale.plan*groundPitch), lamp:15,
} as const;
// Ground-floor centres stay snapped to the existing simulation entrances.
// Each upper floor is measured to its outside wall, bottom to top.
// Step down opposite the courts and pool so their south gates stay visible.
export const seafront = [
  { centre:86,   half:66, floors:[],         wingTop:39 },
  { centre:264,  half:70, floors:[64,51],    wingTop:26 },
  { centre:442,  half:69, floors:[48],    wingTop:13 },
  { centre:678,  half:68, floors:[],         wingTop:35 },
  { centre:856,  half:70, floors:[64],       wingTop:17 },
  { centre:1034, half:68, floors:[47], wingTop:1 },
] as const;
export const suiteRise = (i:number) => seafront[i].floors.length*29;
// The top wall owns the eave. Shallow shops have a 104-unit storefront.
export const roofHalf = (i:number) => (seafront[i].floors.at(-1) ?? 52)+2;
// A wing can meet the storefront and several different setbacks.
// Keep a single continuous bay wherever the setback does not change.
export function wingBays(style:number){
  const {half,wingTop,floors}=seafront[style];
  const rows:{inner:number;outer:number;top:number;bottom:number}[]=[];
  let bottom=72;
  for(let floor=-1;bottom>wingTop;floor++){
    const inner=floor<0?52:floors[floor] ?? 52;
    const top=Math.max(wingTop,44-(floor+1)*29);
    const previous=rows.at(-1);
    if(previous && previous.inner===inner) previous.top=top;
    else rows.push({inner,outer:half,top,bottom});
    bottom=top;
  }
  return rows.filter(row=>row.outer-row.inner>=9 && row.bottom-row.top>=12);
}

// The west sign pier owns the entire storefront level. A merged
// wing can still have exposed glass above the sign's support beam.
export function wingLights(style:number){
  return wingBays(style).flatMap(({inner,outer,top,bottom})=>
    ([-1,1] as const).flatMap(side=>{
      const sill=side<0?Math.min(bottom,43):bottom;
      if(sill-top<14)return [];
      return [{side,left:(side<0?-outer:inner)+2,top:top+4,
        width:outer-inner-4,height:sill-top-7}];
    }));
}

// Measure the glass between the shade and the rail. One upper slab per
// setback, with a solid spandrel behind the shop's centre badge.
export function suiteBays(style:number,floor:number){
  const half=seafront[style].floors[floor];
  const count=Math.floor((2*half-4)/20);
  const pitch=(2*half-4)/count;
  const shaded=style===1||style===4;
  const head=shaded?6:4;
  const sill=style===2?23:19;
  return Array.from({length:count},(_,i)=>{
    const centre=-half+2+pitch*(i+.5);
    const width=Math.min(16,pitch-6);
    const end=floor===0 && Math.abs(centre)<width/2+6?Math.min(sill,20):sill;
    return {centre,width,head,height:end-head,shaded};
  });
}

export const shops=seafront.map(site=>site.centre);

// All walking axes are local multiples of the four-unit routing grid.
export const shopPassages = [176,352,560,768,948] as const;
export const deckY = 120;
export const resortLot: [number,number,number,number]=[3576,1080,1120,384];
// Local centres use the walking lattice. Each bench has a pair of seats
// one cell either side, with the same dimensions as the civic benches.
export const shopAxes=shops.map(u=>4*Math.round(u/4));
export const shopBenches=shopAxes.flatMap(u=>[-28,28].map(d=>[u+d,96] as const));
export const deckBenches=[68,176,288,396,748,860,968,1076].map(u=>[u,148] as const);
export const fishingPier=[4384,872,4384,1076];
export const coveSeats=[[4192,864],[4192,912],[4272,864],[4272,920],[4340,928],[4428,928],
  [4512,872],[4336,840],[4384,840],[4432,840],[4536,940],[4584,940]] as const;
export const pierX = 684;
export const pierLights = [296,320,344,368] as const;
export const shoreLoops = [[220,0],[900,1120]] as const;
export const shoreY = 272;

// Leave a full plank width beside both walking axes and a dry strip
// between the front loungers and the return boardwalk.
export const shades = [[135,178,260,307,354,401],[728,772,816,860,940,984,1028,1072]].flatMap((row,bank) => {
  const sites=[];
  for(let j=0;j<2;j++) for(let i=0;i<row.length;i++) {
    sites.push({
      x:Math.round(row[i]/4)*4, y:196+j*48,
      index:bank===0?j*6+i:12+i*2+j
    });
  }
  return sites;
});

// Shared by the apron renderer, side rail openings and navigation.
// Stay beyond the foot of the chairs and leave the volleyball court clear.
export const terrace={left:912,right:1120,top:166,aisle:216,returnY:264,passage:1048};
export const beachMats=[
  [124,216,420,216,420,264,shoreLoops[0][0],264],
  [pierX,216,terrace.left,216],
  [pierX,264,shoreLoops[1][0],264],
];
export const terraceLights=[[922,204],[920,250],[1108,204],[1108,250]];
export const swimMarkers=[428,664];

export function tasselOffset(time:number,index:number,side:number){
  return side+Math.sin(time*2.6+index*.8+side*.08)*1.25;
}

// Local waterline before the dry sand inset and translucent foam bands.
export function beachTide(i:number,width:number){
  const edge=Math.min(1, Math.max(0, (Math.abs(i-width/2)-115)/48));
  return 288 + edge*edge*(3-2*edge) *
    (15*(1+Math.cos(i/47))+3*Math.sin(i/12));
}

import { cityScale, metres } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { expanded } from './expansion';
// The artist works on a local canvas. Walkers use twice the street coordinates.
// Keep the painted opening and the last step of a visit on the same threshold.
type Plot = {
  lot: [number, number, number, number];
  art: [number, number];
  door: [number, number, number, number];
};
// Convert HQ dimensions to local artwork once, including ground pitch.
function entrance(lot: Plot['lot'], art: Plot['art'], x:number, y:number, width=cityScale.doorWidth):Plot {
  return {lot,art,door:[x,y,
    width * art[0] / (2 * lot[2] * cityScale.plan),
    cityScale.doorHeight * art[1] / (lot[3] * cityScale.plan * groundPitch),
  ]};
}
export const marketScale = .8;
export const marketRoof = {
  eave:12, run:4, fanRun:2.4, fanHeight:9.5, fanWidth:18,
  centers:[23,103], gallery:[[5,46],[90,131]],
} as const;
export const camp = { doors:[28,74,120], sill:68, walk:81, patio:99 } as const;
export const guardLane = { sill:95, crossing:123 };
export const eastLots: Record<string, Plot> = {
  vice: entrance([1664, 732, 162, 112],[136, 94],68,88 * marketScale),
  island: entrance([2016, 944, 288, 150],[224, 108],112,67),
  airport: entrance(expanded.airport,[544,132],272,117),
  base: entrance([1904,340,144,128],[148,140],74,guardLane.sill),
  trailers: entrance([1712,332,124,122],[148,128],camp.doors[1],camp.sill,cityScale.homeOpening),
  borough: entrance([1712, 552, 124, 142],[148, 150],74,144),
  redstreet: entrance([1904, 552, 124, 142],[148, 150],74,144),
};
export function eastThreshold(site:string) {
  const [x,y]=eastLots[site].door;
  return yardPoint(site,x,y);
}

export function yardPoint(site:string,x:number,y:number):[number,number] {
  const {
    lot: [, , w, h],
    art: [width, height],
  } = eastLots[site];
  return [(x / width - 0.5) * w * 2, (y / height - 1) * h * 2];
}

// Keep the full 20-unit baggage cart to the right of the training yard path.
export function yardCart(t: number) {
  return 111 + 7 * Math.cos(t * 1.1);
}

// In terminal artwork coordinates. The bus stays below the runway lights,
// above the hangar eaves and clear of the observation deck on the right.
export function apronShuttle(t: number) {
  return Math.round(88 + 17 * Math.sin(t * .55));
}

// Angles clockwise from twelve. The city clock supplies local or fixed hours.
export function terminalHands(hour: number) {
  return { short: (hour % 12) * Math.PI / 6, long: (hour % 1) * Math.PI * 2 };
}

export function terminalEntry() {
  const [centre, sill, half, rise] = eastLots.airport.door;
  const canopy = sill - rise - 4;
  const sidelight = 11 - half - 1;
  return { canopy, sidelight, jambs: [centre - 11, centre + half + 1] };
}

// Keep the surround outside the moving leaves, including on the shorter
// waterfront facade where the wall is compressed before the door is added.
export function easternPorch(id:'borough'|'redstreet'|'vice'|'island') {
  const [x,y,half,rise]=eastLots[id].door;
  const scale=id==='vice'?marketScale:1;
  return {x, sill:y/scale, lintel:(y-rise)/scale, left:x-half-2, right:x+half+2};
}

// Convert the same service opening to the airport and barracks art grids.
// Independent axes compensate for the wide terminal atlas and camera pitch.
export function serviceBay(id:'airport'|'base') {
  const {door:[,,half,rise]}=eastLots[id];
  return {width:2*half*metres(3.6)/cityScale.doorWidth,height:rise*metres(3.1)/cityScale.doorHeight};
}

export const workshops = {
  airport: [
    {use:'front', x:7, width:43, sill:115, label:'01'},
    {use:'rear', x:54, width:43, sill:115, label:'02'},
    {use:'freight', x:380, width:58, sill:122, label:'03'},
  ],
  base: [
    {use:'drill', x:11, width:38, sill:guardLane.sill, label:'01'},
    {use:'patrol', x:99, width:38, sill:guardLane.sill, label:'02'},
  ],
} as const;

// All three storeys of each barracks wing share the garage centreline.
export function guardGallery(bay: Pick<Workshop,'x'|'width'>){
  const mid=bay.x+bay.width/2;
  const width=bay.width-5;
  return {left:mid-width/2,width,transom:mid-10};
}

// Reserve the same jamb on both sides of each bay, including the end
// piers. The sash reveal fits inside this allowance, not over the next bay.
export function facadeRow(left:number,right:number,count:number,jamb=.65){
  const pitch=(right-left)/count;
  return Array.from({length:count},(_,i)=>({x:left+i*pitch+jamb,width:pitch-2*jamb}));
}

export function displayFront(left:number,neon:boolean){
  const panes=facadeRow(left+3,left+36,3,1.25);
  const top=neon?129:130.25;
  return {panes,top,height:139.25-top,
    posts:panes.slice(1).map(p=>p.x-1.25)};
}

export const terminalDisplays=[...facadeRow(231,255,2),...facadeRow(289,313,2)];
export const controlCab=facadeRow(127,163,5);
export const liftWindows=[[83,88],[95,99],[100,104]] as const;

export function hangarBays(bay:Workshop){
  const {x,width}=bay;
  const mid=x+width/2;
  const frameHalf=serviceBay('airport').width*17/28;
  return {
    operations:facadeRow(x+5,x+width-5,width>50?5:4),
    workshops:[...facadeRow(x+5,mid-frameHalf-1,1),
      ...facadeRow(mid+frameHalf+1,x+width-5,1)],
  };
}

export const terminalWings = [[174,52,4],[318,56,4],[447,89,7]] as const;
export const terminalLips = [
  ...workshops.airport.map(({x,sill,width})=>[x,sill-36,width]),
  ...terminalWings.map(([x,width])=>[x,86,width]),
  [119,62,52],[226,81,18],[300,81,18],
];

export type Workshop = (typeof workshops)[keyof typeof workshops][number];

export function tugPosition(t:number) {
  return 72 - 34*Math.cos(t*.46);
}

// The two luggage stops align different trailers with their loading doors.
// Use continuous positions so rounding to a pixel cannot jerk a shutter.
export function shutterLift(bay:Workshop, t:number) {
  const centre=bay.x+bay.width/2;
  let proximity:number;
  if (bay.use==='front' || bay.use==='rear') {
    const offset=bay.use==='front'?14.5:27.5;
    proximity=(13-Math.abs(tugPosition(t)-offset-centre))/7;
  } else if (bay.use==='patrol') {
    proximity=(6-Math.abs(yardCart(t)-centre))/5;
  } else {
    // Equipment issue during the drill break and a separate freight cycle.
    proximity=bay.use==='drill'?2-Math.abs(t%9-6.5):3-Math.abs(t%16-9);
  }
  const p=Math.min(1,Math.max(0,proximity));
  return p*p*(3-2*p);
}

// Airport artwork coordinates. Keep both waiting bays outside the straight
// passenger route and reserve the last two HQ tiles along the entire curb.
export function terminalPlaza() {
  const {door:[centre,sill,half],art:[,edge]} = eastLots.airport;
  return {
    centre, sill, edge, clearHalf: half + 5,
    bays: [-1,1].map(side => ({
      seat: centre + side * 26,
      lantern: centre + side * 13,
      flowers: centre + side * 41,
    })),
  };
}

// Artwork-space panels, shared by the brush and the caption layout.
export const storefronts = [11,98] as const;
export const standMarker = (i:number) => 213 + 98*i + (i===1 ? 27 : -24);

export function eastSignBounds(id:string) {
  const signs: {x:number;y:number;width:number;height:number}[] = [];
  if (!Object.hasOwn(eastLots,id)) return signs;
  const [cx,base] = eastLots[id].lot;
  function panel(left:number,top:number,w:number,h:number) {
    const [x,y]=yardPoint(id,left,top);
    const [right,bottom]=yardPoint(id,left+w,top+h);
    signs.push({x:cx*2+x,y:(base*2+y)*groundPitch,width:right-x,height:(bottom-y)*groundPitch});
  }
  if(id==='borough'||id==='redstreet')
    for(const x of storefronts) panel(x+1,116,37,8);
  if(id==='vice') panel(95,44*marketScale,22,14*marketScale);
  if(id==='airport'||id==='base'){
    const {width,height}=serviceBay(id);
    for(const bay of workshops[id])
      panel(bay.x+bay.width/2-width/4,bay.sill-39*height/28,width/2,height/4);
  }
  if(id==='airport'){
    for(const x of [29,513]) panel(x-13,20,26,15);
    for(let i=0;i<3;i++) panel(standMarker(i)-6,55,12,8);
  }
  return signs;
}

// Relative to each lot's public gate in plan units. Keep the two readers
// on one side of the door, with the case between them at the handoff.
export const leafletSites = {
  redstreet: { x:-48, y:16, approach:18 },
  vice: { x:-26, y:-2, approach:6 },
} as const;

// Facade outlines in the same local coordinates as eastArt. Only street
// lighting is clipped. Doors, watch lights and the open yards stay live.
const wallProfiles: Record<string, number[][]> = {
  base: [[6,22,12,19,12,11,16,9,49,9,49,19,98,19,98,11,102,9,135,9,135,19,146,19.5,146,92.5,142,95,6,95]],
  trailers: camp.doors.map(door=>{
    const x=door-19;
    return [x,42,x+4,36,x+40,36,x+41,40,x+41,66,x+37,68,x,68];
  }),
  borough: [[6,10,10,7.5,146,7.5,146,141.5,142,144,6,144]],
  redstreet: [[6,10,10,7.5,146,7.5,146,141.5,142,144,6,144]],
};

export function eastStreetCutout(id:string){
  const outlines=wallProfiles[id];
  if(!outlines)return;
  const [x,y]=eastLots[id].lot;
  const mask=new Path2D();
  mask.rect(-10000,-10000,30000,30000);
  for(const outline of outlines){
    for(let i=0;i<outline.length;i+=2){
      const [dx,dy]=yardPoint(id,outline[i],outline[i+1]);
      if(i===0)mask.moveTo(x*2+dx,y*2+dy);
      else mask.lineTo(x*2+dx,y*2+dy);
    }
    mask.closePath();
  }
  return mask;
}

// Keep the existing street frontage as a planted setback when a building
// recedes. Stop before the public lane, parade gate and bus approaches.
export const eastBacks=['borough','redstreet'].map(id=>{
  const [x,y,,h]=eastLots[id].lot;
  return {left:x-77,right:x+77,top:y-h-12,bottom:y-h+17};
});
export const eastYards=['trailers','base','borough','redstreet'].flatMap(id=>{
  const [x,y,w,h]=eastLots[id].lot;
  return [-1,1].map(side=>({
    left:side<0?x-77:x+w/2,
    right:side<0?x-w/2:x+77,
    top:y-h,bottom:y-8,
  }));
});

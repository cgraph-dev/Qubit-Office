import {rainSites,streetFlurry} from './streetWeather';
import {wet as particles} from './wetPixels';
import { midway } from '../../art/town/rides';
import { touchesLakeVerge } from './lakeVerge';
import { tideBridges, gardenLamps } from './reservePlan';
import { clearOfJoint, quayMarkers } from './pierJoints';
import { walkLights } from './resortWalk';
import { nearParking,pickupLights } from './parkingPlan';
import { marketLanding, outerLamps, southWalks, entrySeats, parkLanterns, marketExits, loungerRows, courtLandings, pierAxis, pierEnd, duneWalk, duneLights, marketWalk, deckPaths, parkGardens, parkWalks, sandGates } from './southBeachPlan';
import { expressY } from './terminalPlan';
import { northConcourse, sidePaths, arrivalSeats, sportsSeats, stadiumGate, stadiumCentre, ringSouth, gateWalk, seaWalk, capeLookout, promenadeLights, lakeZebras, shoreSeats, seaTerrace, rimApproach, rimGardens, lakeCourts, lakeGardens, lakeReturns, lakeAxis, lakeGate, stadiumTrails, lakeRim, lakeDecks } from './stadiumPlan';
import { garageCrossingY, receivingBay } from './dispatch';
import { venueClearances } from './entertainmentBlock';
import { platforms } from './publicSigns';
import { groundPitch } from '../../art/town/projection';
import { clubDecks, quaySeats, quayFurniture } from './marinaPlan';
import { coveSeats, fishingPier, seafront, suiteRise, shopEntry } from './resortLayout';
import { pierEntrances } from './landingLights';
import { ferryDecks, quayHeader, quayEnd } from './quayPlan';
import { estatePier, marinaLights, marinaExit, riverBridge, isLagoonPier, lagoonPier, lagoonHalfWidth, boardwalks, roads, railLanes, vehicleLanes } from './geography';
import { roadClearance, track } from './streetTrack';
import { zebras } from './yielding';
import { campusTables, resortDeck, resortSides, footbridges, stadiumCircuit, expanded, campusFronts, publicSeats, studySeats, farmRoad, beachRescue, terminalParking, avenues, shuttleRoad, terminalAccess } from './expansion';
import { lamp } from './lamplight';
import { lampPool } from './lampPool';
import { shelters, stopBounds } from './transit';
import { projectedWings } from './metropolitan';
import type { Lot } from '../../world/town/catalog';
import { cycleSections } from './cycleways';
import { porchLights } from './residential';

type Point = { x: number; y: number; path: boolean };

// Build from centre lines, in half-sized plan units. Keep poles on the
// kerb, clear of crossing lanes, tight bends and duplicate route segments.
type Seats = readonly (readonly [number,number])[];
// Map anchors are doubled for actors. Convert once, before sampling roads.
export function lightSites(lots:Record<string,Lot>={},benches:Seats=[], rain?:{x:number;y:number}[]) {
  const doors:Record<string,Lot>={};
  for(const [id,[x,y,w,h]] of Object.entries(lots))doors[id]=[x/2,y/2,w/2,h/2];
  const wings=projectedWings(doors);
  const stops=shelters.map(([x,y])=>{
    const [u,v,w,h]=stopBounds(x,y);
    return {left:x+u/2,right:x+(u+w)/2,top:y+v/(2*groundPitch),bottom:y+(v+h)/(2*groundPitch)};
  });
  const sites: Point[] = [];
  const paths = [...vehicleLanes.map(lane => track(lane.path)), track(shuttleRoad),
    ...roads.flatMap(line=>line.split(/(?=M)/).filter(Boolean).map(segment=>track(segment.trim())))];
  if(rain)rain.push(...rainSites(paths));
  const campusRoad=roadClearance([stadiumCircuit]);
  const rails=railLanes.map(lane=>track(lane.path));
  const occupied = new Set<number>();
  const key = (x:number,y:number) => Math.round(x/4)+2048*Math.round(y/4);
  for (const path of paths) for (const p of path) occupied.add(key(p.x,p.y));
  // Reserve the short parking approaches without adding a row of lamps
  // across the charging bays.
  for(const path of [...terminalAccess, ...beachRescue.split(/ (?=M)/), terminalParking, farmRoad])for(const p of track(path))occupied.add(key(p.x,p.y));
  const gates = Object.values(expanded);
  const bikes=cycleSections();
  // These opaque stages are painted between fixtures and their cached glow.
  // Reserve the entire head and stem, even away from the centre entrance.
  const stages = [expanded.football, expanded.court, expanded.pool, expanded.park];
  function crossesStage(x:number,y:number,path:boolean) {
    const top=y-(path?11:17);
    return stages.some(([cx,base,w,h])=>
      Math.abs(x-cx)<w/2+3 && y+2>base-h && top<base);
  }
  // The emissive pass runs after roofs. Exclude hidden path lamps so
  // their glow cannot shine through the occupied seaside floors.
  const [centre,base,width,height]=expanded.beach;
  const shore=base-height;
  const roofs=seafront.map(({centre:u,half},i)=>({
    x:centre-width/2+u,half:half+9,top:shore-suiteRise(i)-12,
  }));
  const venues=venueClearances();
  const badges=platforms.flat().map(p=>p.sign);
  function place(x:number,y:number,path:boolean) {
    // The portal has its own sconces. Keep the lamp heads, not just
    // their bases, clear of the glass, entry doors and seating bays.
    if(Math.abs(x-stadiumCentre.x)<182 && y>=stadiumGate-34 && y<=stadiumGate+16)return;
    if(x>=3000 && x<=3564 && y>=-10 && y<=120)return;
    if(sidePaths.some(([a,b,u])=>x>=Math.min(a,u)-5 && x<=Math.max(a,u)+5 &&
      y>=b-8 && y-(path?11:17)<=b+8))return;
    if([...sportsSeats,...arrivalSeats].some(([u,v])=>Math.abs(x-u)<46 && y>v-28 && y<v+36))return;
    if(y>=1184 && y<=pierEnd+16 && Math.abs(x-pierAxis)<(y>pierEnd-36?55:22))return;
    if(x>=resortDeck.left-10 && x<=resortDeck.right+10 &&
       y>=resortDeck.y-10 && y<=resortDeck.y+25)return;
    // Keep the entire lamp base off the timber deck, even on cove approaches.
    if(resortSides.some(([u,start])=>y>=start && y<=1072 && Math.abs(x-u)<13))return;
    const [west,mid,east]=riverBridge;
    if(x>=west-4 && x<=east+4 && Math.abs(y-mid)<32)return;
    // Keep the reserve trail clear where it meets the cycleway.
    if(Math.abs(x-2092)<11 && y>=0 && y<=146)return;
    // Where a painted cycleway follows the curb, set the plinth back
    // onto the strip of paving beyond it. Recheck the entire shifted pole.
    const lane=bikes.find(b=>x>=b.left-4 && x<=b.right+4 && Math.abs(y-b.y)<6);
    if(lane)y=lane.y-7;
    // At the marina the cycleway backs onto the quay. Slide along the
    // kerb to a gap, then run all normal crossing and spacing checks.
    if(y>=310 && y<=344 && x>=2540 && x<=4016){
      const offset=[0,-6,6,-12,12,-18,18].find(dx=>
        !quaySeats.some(([u])=>Math.abs(u-x-dx)<40) &&
        !quayFurniture.some(slot=>Math.abs(slot.x-x-dx)<16));
      if(offset===undefined)return;
      x+=offset;
    }
    // Keep the entire fixture outside the 29-unit zebra approaches.
    // The parking signs occupy the west verge of the southern walks.
    if(outerLamps.some(([u,v])=>Math.hypot(x-u,y-v)<32))return;
    if(path && y>=892 && y<=984 && x>=4460 && x<=4656)return;
    if(parkLanterns.some(([u,v])=>Math.hypot(x-u,y-v)<31))return;
    if(entrySeats.some(([u,v])=>Math.abs(x-u)<38 && y>=v-16 && y<=v+20))return;
    if(shoreSeats.some(([u,v])=>Math.abs(x-u)<35 && y>v-26 && y<365))return;
    if(y>=168 && y<=352 && lakeZebras.some(u=>Math.abs(x-u)<18))return;
    if(x>=seaTerrace.west-12 && x<=seaTerrace.east+12 && y>=140 && y<=224 &&
       !seaTerrace.lights.some(([a,b])=>a===x && b===y))return;
    // The courts carry dedicated perimeter lighting. Keep the adjoining
    // through walks and gate aprons free of generic path fixtures.
    if(x>=4145 && x<=4516 && y>=32 && y<=346)return;
    // The rim gardens have dedicated lanterns. Generic lamps along
    // the crossing and return would land in the middle of the footway.
    if(rimGardens.some(g=>x>=g.walk[0]-18 && x<=g.walk[4]+18 &&
      y>=g.walk[3]-12 && y<=290 && !g.lamps.some(([a,b])=>x===a&&y===b)))return;
    // Rail lights serve the timber and the opposite doorstep. Do not
    // place poles on the continuous walk between the house and the lake.
    if(lakeDecks.some(d=>Math.abs(y-d.y)<31 && (x-d.gate)*d.dir>=-32 &&
      (x-d.gate)*d.dir<=d.end+8))return;
    if(crossesStage(x,y,path))return;
    const cap=y-(path?11:17);
    // The deck lights serve the fair walk. A street lamp at the curb
    // would put its head directly across a visitor on the promenade.
    if(x>=midway.west-4 && x<=midway.east+4 && cap<=midway.walk+5 && y>=midway.walk-4)return;
    if(touchesLakeVerge(x,cap,y+2,4))return;
    if(coveSeats.some(([u,v])=>Math.abs(u-x)<21 && cap<=v+16 && y>=v-29))return;
    if(nearParking(x,y,8,y-cap))return;
    // The sound decks have their own lanterns on the piles. Keep poles
    // and their projected heads off both the boards and the ramp mouths.
    if(footbridges.some(([a,b,v])=>x>=a-10 && x<=b+10 && y>=v-10 && cap<=v+10))return;
    // Keep the entire turn onto the two lifting decks clear. The
    // adjacent avenue will try the opposite curb for its lamp.
    if(gardenLamps.some(([a,b])=>Math.hypot(x-a,y-b)<36))return;
    if(tideBridges.some(([a,v,b])=>x>=a-12 && x<=b+36 && y>=v-10 && cap<=v+10))return;
    // No ground for verge lamps on the airport viaduct over the sound.
    if(x>=2350 && x<=2460 && y>=50 && cap<=120)return;
    if(path && x>=marketWalk[0]-15 && x<=marketWalk[2]+15){
      if(y>=marketLanding.top-10 && cap<=marketLanding.bottom+2)return;
      if(marketExits.some(row=>row.some(g=>Math.abs(x-g.x)<g.width/2+5 &&
        y>=g.start-4 && cap<=g.end+3)))return;
      if(sandGates.some(g=>Math.abs(x-g)<16) &&
         [...parkWalks,1016,1184].some(v=>Math.abs(y-v)<16))return;
    }
    if(parkGardens.some(g=>x>=g.left-5 && x<=g.right+5 &&
        ((y>=g.rear && cap<=g.front)||(y>=g.top && cap<=g.bottom))))return;
    // Porch sconces and garden lamps serve this entire block. Automatic
    // path spacing would put poles in the front fences and on the benches.
    if(path && lakeGardens.some(({gate,turn,side,lights})=>
      (x-gate)*side>=-28 && (x-turn)*side<=28 && y>=372 && y<=698 &&
      !lights.some(([a,b])=>x===a&&y===b)))return;
    if(campusRoad(x,y,18,y-cap))return;
    if(bikes.some(b=>x>=b.left-4 && x<=b.right+4 && cap<=b.y+3 && y+2>=b.y-3))return;
    if(wings.some(b=>x>=b.left && x<=b.right && y+2>=b.top && cap<=b.bottom))return;
    if(stops.some(b=>x+4>=b.left && x-4<=b.right && y+2>=b.top && cap<=b.bottom))return;
    if(campusTables.some(([u,v])=>Math.abs(x-u)<18 && y+2>=v-12 && cap<=v+2))return;
    if(benches.some(([u,v])=>Math.abs(x-u/2)<12 && y+2>=v/2-10 && cap<=v/2+2))return;
    const head=y-(path?9:15);
    if(venues.some(area=>x>=area.left-5 && x<=area.right+5 &&
      y>=area.top-5 && head<=area.bottom+5))return;
    if(badges.some(s=>x>=s.x-13 && x<=s.x+s.width+13 &&
      head<=s.y+s.height+10 && y>=s.y-4))return;
    // A pole just south of the curb can still cover the stripes with its head.
    const top = y - (path ? 11 : 17);
    // The depot crossing belongs to the service lane, outside the public zebra list.
    if(Math.abs(x-receivingBay.x)<19 && top<garageCrossingY+12 && y>garageCrossingY-11)return;
    // A pole on the far curb can project its light directly onto a carriage.
    if(rails.some(line=>line.some(p=>Math.abs(p.x-x)<=13 && p.y>=top-10 && p.y<=y+16)))return;
    if(zebras.some(z => {
      const dx = z.verticalRoad ? z.reach : 7;
      const dy = z.verticalRoad ? 7 : z.reach;
      return Math.abs(x-z.x)<=dx+9 && top<=z.y+dy+7 && y>=z.y-dy-7;
    })) return;
    if (path) {
      if(campusFronts.some(site=>Math.abs(x-site.x)<site.half+6 && top<=site.y && y>=site.y-site.height/groundPitch))return;
      if(y>=152 && y<=244 && clubDecks.some(site=>Math.abs(x-site.x)<site.aisle+8))return;
      if(top<=shore+shopEntry.sill &&
         roofs.some(r=>y>=r.top && Math.abs(x-r.x)<r.half))return;
      // Reserve the entire pole, including its head, against the same
      // entrance and furniture anchors that the walking graph uses.
      if (gates.some(([u,v])=>Math.abs(x-u)<14 && top<=v+12 && y>=v-4)) return;
      if (publicSeats.some(([u,v])=>Math.abs(x-u)<20 && top<=v+6 && y>=v-10)) return;
      if (studySeats.some(([u])=>Math.abs(x-u)<18 && [564,672].some(v=>top<=v+2 && y>=v-16))) return;
    }
    if (path && pierEntrances.some(([u,v]) => Math.hypot(u-x,v-y)<20)) return;
    for(let i=-8;i<=8;i+=4) for(let j=-8;j<=8;j+=4)
      if(occupied.has(key(x+i,y+j)))return;
    if(sites.some(p=>Math.hypot(p.x-x,p.y-y)<44))return;
    sites.push({x,y,path});
  }
  // Light the outside of the bends without putting poles in the vehicle
  // swept path, loading apron or the accessible parking exits.
  for(const gate of lakeZebras){
    place(gate+20,gate===lakeAxis?246:238,true);
    place(gate+20,324,true);
  }
  for(const [x,y] of [...seaTerrace.lights,...promenadeLights,...rimGardens.flatMap(g=>g.lamps)])place(x,y,true);
  for(const {lights} of lakeGardens)for(const [x,y] of lights)place(x,y,true);
  for(const {mid,aisle} of lakeCourts){
    for(const d of [-1,1])place(mid+d*42,aisle-18,true);
    place(mid-36*Math.sign(mid-lakeAxis),aisle+192,true);
  }
  for(const [x,start] of resortSides)place(x-14,start+40,true);
  for(const x of [2112,2176,2240])place(x,124,true);
  for(const y of [416,484,578,624])place(4144,y,false);
  for(const y of [76,146,208,270,334])place(4116,y,false);
  for(const path of paths) {
    for(let i=32;i<path.length-12;i+=72){
      const {x,y,angle}=path[i];
      if(Math.cos(angle-path[i+12].angle)<.97)continue;
      for(const side of [-1,1]){
        const count=sites.length;
        place(x-side*19*Math.sin(angle),y+side*19*Math.cos(angle),false);
        if(sites.length>count)break;
      }
    }
  }
  const [pitchX,pitchY]=expanded.football;
  // Use the passage between shop roofs, east of the pitch entrance.
  place(pitchX+20,pitchY+14,true);
  for(const [x,y] of duneLights)place(x,y,true);
  // Reserve the two bridge approaches before distributing path lights.
  for(const y of [390,700])place(lakeAxis-18,y,true);
  for(const line of [...avenues,...stadiumTrails]) for(let i=2;i<line.length;i+=2){
    const x=line[i-2],y=line[i-1],dx=line[i]-x,dy=line[i+1]-y;
    const length=Math.hypot(dx,dy);
    if(line===seaWalk || capeLookout.paths.includes(line))continue;
    if(line===rimApproach && (i<=4 || i>=line.length-4))continue;
    for(let d=38;d<length-14;d+=78){
      if(rimGardens.some(g=>g.walk===line) || line===seaTerrace.walk || lakeCourts.some(g=>g.walk===line))continue;
      if(line===gateWalk || line===fishingPier || line===duneWalk || line===marketWalk || deckPaths.includes(line))continue;
      const u=x+dx*d/length, v=y+dy*d/length;
      // The north concourse uses flush lights. Lamp poles intersect
      // the press gallery on one side and the road on the other.
      if(line===northConcourse && i===2)continue;
      // The inner verge carries the garden hedge on both lake approaches.
      if(lakeReturns.includes(line)){
        place(u+18*Math.sign(u-lakeAxis),v,true);
        continue;
      }
      // The footbridge carries its own recessed lights on the rails.
      if(x===lakeAxis && dx===0 && v>=420 && v<=668)continue;
      if(v<0 && [ringSouth,stadiumCentre.y-300,stadiumCentre.y,expressY].some(y=>Math.abs(v-y)<34))continue;
      // Preserve the full ramp from the promenade centre to the timber.
      // Move displaced lamps along the same curb, beyond the deck rail.
      if(v===1184 && dy===0){
        const row=loungerRows.find(b=>Math.abs(u-b.lane)<12);
        if(row){
          place(row.lane+16,v+12,true);
          continue;
        }
        const deck=courtLandings.find(b=>Math.abs(u-b.x)<12);
        if(deck){
          place(deck.x+deck.half+6,v+12,true);
          continue;
        }
      }
      const waterfront=u>=marketWalk[0] && u<=marketWalk[2] && v>=740 && v<=1184;
      const deckEdge=resortSides.some(([cx,start])=>u===cx && v>=start && v<=1072);
      // Keep the entire upright above the south diagonal, including its head.
      const rimOffset=20+11*Math.abs(dx)/length;
      const diagonal=(line===southWalks[0] || line===lakeRim) && dy!==0;
      const verge=diagonal ? rimOffset : deckEdge ? 14 : waterfront ? 12 : v<0 || (u>4500 && v>=lakeGate-1 && v<740) ? 18 : 8;
      const offsetX=-verge*dy/length, offsetY=verge*dx/length;
      // Try the opposite verge before giving up a walking light. Both
      // sides still have to pass crossing, rail and furniture clearances.
      const count=sites.length;
      place(u+offsetX,v+offsetY,true);
      if(sites.length===count)place(u-offsetX,v-offsetY,true);
    }
  }
  for(const [x,y,a,b] of boardwalks){
    const dx=a-x,dy=b-y,length=Math.hypot(dx,dy);
    // The quay has dedicated paired pier lanterns. Generic lamps at
    // this spacing would stand on the crossing and in the loading lane.
    if(x===a && ferryDecks.some(deck=>deck.x===x && deck.span[1]===y))continue;
    if(x<300 && y>=quayHeader && y<=quayEnd)continue;
    if(x===a && marinaLights.some(([u])=>x===u)){
      // Short fingers already have a pair of lanterns. On the long
      // return, seat each lamp between the projecting life rings.
      if(x===marinaExit.x)place(x-6,764,true);
      continue;
    }
    if(x===estatePier[0] && x===a && y===estatePier[1]){
      // Opposite the angler and rescue rings, midway between piles.
      for(let d=24;d<length-8;d+=48)place(x+6,y+d,true);
      continue;
    }
    if(isLagoonPier(x,y,a,b)){
      // Mid-bay, between the posts at multiples of sixteen.
      for(let d=24;d<length-8;d+=48)place(x-lagoonHalfWidth,y+d,true);
      continue;
    }
    const inset=5;
    for(let d=15;d<length-5;d+=52){
      const u=x+(dx*d-inset*dy)/length,v=y+(dy*d+inset*dx)/length;
      if(clearOfJoint(u,v) && quayMarkers.every(m=>Math.hypot(m.x-u,m.y-v)>18))place(u,v,true);
    }
  }
  for(const y of [-298,-248])place(-65,y,false);
  for(const y of [-496,-368,-208]){
    for(const x of [68,113,190,232,302,354,450,506,578,626,704,750]) place(x,y,false);
  }
  return sites;
}

// Cache the unlit hardware separately from its lens and reflected light.
// The anchor is at the foot of the plinth in both day and night passes.
function streetPost(path:boolean){
  const canvas=document.createElement('canvas');
  const height=path?9:15;
  canvas.width=48;
  canvas.height=(height+8)*4;
  const g=canvas.getContext('2d')!;
  g.scale(4,4);
  g.translate(6,height+4);
  const bar=(x:number,y:number,w:number,h:number,color:string)=>{
    g.fillStyle=color;
    g.fillRect(x,y,w,h);
  };
  bar(-5,0,7,1.25,'#17213b48');
  bar(-3,-.5,6,1.25,'#17213b77');
  bar(-1,-height,2,height,'#18273c');
  bar(-.65,-height,.65,height-2,'#8599a5');
  bar(-1.6,-3,3.2,3,'#263649');
  bar(-1.6,-3,3.2,.6,'#cc9c58');
  bar(-2.2,-1,4.4,1,'#17263d');
  bar(-3,-height-2,6,5,'#18273c');
  bar(-2,-height-2.75,4,1,'#2d4556');
  bar(-2,-height-2.75,3,.4,'#a8c9cd');
  bar(-3,-height-1.9,6,.55,'#c4995b');
  bar(-2,-height-1,4,3,'#8baeb8');
  bar(-1.75,-height-.8,1,2.4,'#d7ece6');
  bar(-2,-height+1.6,4,.4,'#55727e');
  return {canvas,height};
}
// Two reusable heads replace a viewport-sized glow canvas that had to
// be cleared, repainted and composited on every pan and zoom frame.
function streetHead(path:boolean){
  const radius=path?16:23;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=radius*8;
  const g=canvas.getContext('2d')!;
  g.scale(4,4);
  lamp(g,radius,radius,radius,.34,'amber');
  lamp(g,radius,radius,path?7:10,.82,'amber');
  g.fillStyle=path?'#fff4cf':'#fff8d8';
  g.fillRect(radius-2,radius-1,4,3);
  return {canvas,radius};
}
export function streetLighting(lots?:Record<string,Lot>,benches?:Seats){
  let sites:Point[]|undefined;
  const roadDrops:{x:number;y:number}[]=[];
  let posts:ReturnType<typeof streetPost>[]|undefined;
  let heads:{path:ReturnType<typeof streetHead>;road:ReturnType<typeof streetHead>}|undefined;
  return (c:CanvasRenderingContext2D, night:number, pass: 'fixtures' | 'glow', sky='', time=0, sparse=false)=>{
    const wet=sky==='rain';
    if(pass==='glow' && night<.02)return;
    sites??=lightSites(lots,benches,roadDrops);
    const {width,height}=c.canvas;
    const m=c.getTransform();
    // Solid fixtures sit behind traffic. Only the light crosses the night tint.
    if(pass==='fixtures'){
      c.save();
      c.scale(2,2);
      const detail=!sparse && m.a>.55;
      if(wet && detail)for(const {x,y} of roadDrops){
        const u=m.e+x*2*m.a,v=m.f+y*2*m.d;
        if(u < -36*m.a || u > width+36*m.a || v < -16*m.d || v > height+60*m.d)continue;
        particles(c,'rain',x,y,time+Math.abs(x*.17+y*.33)%2,.44,.77);
      }
      posts??=[streetPost(false),streetPost(true)];
      for(const {x,y,path} of sites){
        const u=m.e+x*2*m.a,v=m.f+y*2*m.d;
        if(u < -66*m.a || u > width+66*m.a || v < -48*m.d || v > height+66*m.d)continue;
        const post=posts[Number(path)];
        if(night>=.02){
          c.globalAlpha=night;
          lampPool(c,x,y,path,wet,time,!sparse && m.a>.4);
          // Reflect only installed lanterns on the open-water stretch.
          if(x===lagoonPier[0]-lagoonHalfWidth && y>lagoonPier[1] && y<lagoonPier[3]-48){
            for(let i=0;i<8;i++){
              const drift=Math.sin(time*2.7+y+i*1.6);
              c.globalAlpha=night*(.66-.07*i);
              c.fillStyle=i%3?'#ffc478':'#fff4c2';
              c.fillRect(x-7+drift,y+2+i*1.8,3+drift,.9);
            }
          }
          c.globalAlpha=1;
        }
        if(detail&&sky)streetFlurry(c,sky,x,y,path,time,night);
        c.drawImage(post.canvas,x-6,y-post.height-4,12,post.height+8);
      }
      c.restore();
      return;
    }
    heads??={path:streetHead(true),road:streetHead(false)};
    c.save();
    c.scale(2,2);
    c.globalAlpha=night;
    c.globalCompositeOperation='screen';
    for(const {x,y,path} of sites){
      const {canvas,radius}=path?heads.path:heads.road;
      const top=y-(path?9:15);
      if(m.e+2*(x+radius)*m.a<0 || m.e+2*(x-radius)*m.a>width ||
        m.f+2*(top+radius)*m.d<0 || m.f+2*(top-radius)*m.d>height)continue;
      c.drawImage(canvas,x-radius,top-radius,radius*2,radius*2);
    }
    const lensY=resortDeck.y-14;
    if(m.f+2*(lensY+14)*m.d>=0 && m.f+2*(lensY-14)*m.d<height){
      for(const x of walkLights){
        if(m.e+2*(x+14)*m.a<0 || m.e+2*(x-14)*m.a>width)continue;
        lamp(c,x,lensY,13,.58,'amber');
        lamp(c,x,lensY,3,.94,'amber');
      }
    }
    for(const {x,y} of pickupLights){
      lamp(c,x,y,10,.53,'amber');
      lamp(c,x,y,3,.94,'amber');
    }
    for(const {x,y} of porchLights)lamp(c,x,y,8,.52,'amber');
    c.restore();
  };
}

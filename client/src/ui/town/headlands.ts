import { fairLook } from './fairResidents';
import { bulb, spill, fairFloor, boardingDecks } from '../../art/town/fairLights';
import { swingDeck, midway, returnLane, deckLeft, deckRight, transferLights } from '../../art/town/rides';
import { midwayOptics } from './midwayOptics';
import { streetCover } from './trackedWalker';
import { fixture } from './streetFurniture';
import type { StreetLayer } from './frontage';
import { fireLayer } from './campfire';
import { orchardPit as fireRing } from './forestCamp';
import { floweringBack, seatWalk, marker, seatMarkers, seatLighting } from './benchVerge';
import { northTide } from './southBeachPlan';
import { lowlandBank } from './northernCoast';
import { sandShoulder } from './airportMeadow';
import { lakeBays, lakeMargins } from './alpineCrossings';
import { streamBed } from './glacialFlow';
import { paintParking } from './parking';
import { ridgeParking,nearParking,venueCurb } from './parkingPlan';
import { deckBounds } from './deckProfile';
import { creekMouth, creekMargins, creekChannel, creekTimber, creekLife, creekGlow, creekDecks } from './creek';
import { bridgeKerb } from './fireflyRiver';
import { canopyClearance } from './canopyClearance';
import { hillRoad, hillWalks } from './hillPlan';
import { joinedTrails, stoneMouths, trailEnds, trailPath } from './ridgeTrail';
import { forestFootprint, forestBounds, forestCacheBounds } from './forestBounds';
import { gardenFence, hedge, grove as plantGrove } from './gardenStreets';
import { edgedWalk } from './walkEdges';
import { gardenLights, orchardBays, valleyRear, valleyRows, valleyLanes, valleySeats } from './valley';
import { mountainWater, ridgeDecks, reserveLife } from './reserve';
import { alpineLake,alpineRiver,valleyDecks } from './reservePlan';
import { hillGround,hillPlanting } from './hillside';
import { coversCrane } from './quayPlan';
import { fairLettering, fairSign } from './publicSigns';
import { coversTramDeck } from './throughTram';
import { shuttleRoad, terminalAccess } from './expansion';
import { groundPitch } from '../../art/town/projection';
import { meadowMaterial } from './mapTerrainDetails';
import { terrainProbe } from './pathMask';
import { forestLayer } from './forestLayer';
import { asphalt, ridgePaving, sidewalkStone } from './streetMaterials';
import { attractions } from '../../art/town/midway';
import { fairground } from '../../art/town/greenway';
import { cottagePaths, residentialPlot, residentialGround } from './residential';
import { groundFinish } from '../../art/town/surfaces';
import { bed, wind } from '../../art/town/horticulture';
import { dryCoast, snowDepth, aridity } from './biomes';
import { fairBays, ridgeBays, creekBays, creekLandings, ridgeFootpaths } from './ridge';
import { cityWidth, roads, riverBridge } from './geography';
import { bluffGates, parkingTrails, valleyInlet } from './summitPlan';
import { ridgeLinks } from './mainland';
import { streetProp } from './streetProps';

// Scenic land beyond the road tunnels, in the same half-scale units as coast.
// The contour returns along the inside edge, leaving the town and docks clear.
import { headlandNorth } from './stadiumPlan';
export const rimNorth = 584;
export const margin = { side: 156, north: headlandNorth, south: 48 };

export const ridgeLand = lowlandBank+
  ' C138 -532 182 -596 302 -560 Q378 -530 452 -546 C514 -530 554 -566 634 -556 C752 -532 824 -572 854 -536 Q874 -526 884 -504 ' +
  'C912 -548 1050 -472 1210 -531 Q1410 -586 1556 -430 C1652 -386 1620 -570 1832 -534 Q1940 -500 2064 -538 ' +
  'C2256 -582 2402 -416 2352 -308 Q2300 -228 2376 -156 L2350 -84 ' +
  'C2330 -34 2384 20 2370 106 Q2356 154 2372 244 C2392 332 2348 349 2364 427 ' +
  'C2384 514 2368 579 2299 625 L2286 619 Q2322 580 2321 543 V3 H3Z';
export const ridgeRiver = creekChannel;
// Channel irrigation and raised rows on the two terraces beside the farm lane.
// Raised borders sit in the gaps
// between the walking loop and the seats, leaving their fronts open.
const borders = [
  [216, -35, 28],
  [402, -13, 30], [236, -8, 48], [426, -14, 36],
  // Fit one low flower box between successive deck lights. Stop before
  // the boarding spur and keep the south kerb clear all the way along.
  ...transferLights.slice(0,-2).map(x=>[x+2,midway.walk-10,14]),
];

export function* headlands() {
  const tile = document.createElement('canvas');
  tile.width = 3*(cityWidth + 2 * margin.side);
  tile.height = 3*(rimNorth + 800);
  const c = tile.getContext('2d', { willReadFrequently: true })!;
  c.scale(3,3);
  c.translate(margin.side, rimNorth);
  const mask = terrainProbe(c);
  const probe=(p:Path2D,x:number,y:number,fill=false)=>mask(p,x*3,y*3,fill);
  const land = new Path2D(ridgeLand);
  function stroke(path: Path2D, width: number, color: string) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  c.lineJoin = 'round';
  c.save();c.clip(land);
  c.fillStyle = '#82ad59';
  c.fill(land);
  yield;
  meadowMaterial(c, land);
  yield;
  dryCoast(c);
  const shore=new Path2D(lowlandBank);
  sandShoulder(c,shore);
  const river = new Path2D(ridgeRiver);

  stroke(river, 35, '#496749');
  stroke(river, 32, '#88975d');
  stroke(river, 29, '#8bdac8');
  stroke(river, 26, '#4ab6bc');
  stroke(river, 22, '#3199b7');
  stroke(river, 15, '#287fa7');
  c.lineCap = 'round';
  // This stream is shared with the summit above. Clipping every opaque
  // band to the hill contour leaves a hairline of meadow across the water.
  // The cache top cuts only through the shared reach, below the last bridge.
  c.restore();
  const cascade=new Path2D(valleyInlet);
  c.lineCap='butt';
  stroke(cascade,66,'#466942');
  stroke(cascade,60,'#d7c281');
  stroke(cascade,54,'#8de6ca');
  stroke(cascade,48,'#298fa1');
  streamBed(c);
  c.save();c.clip(land);
  mountainWater(c);
  c.lineCap='round';
  const alpine=new Path2D(alpineRiver+' '+alpineLake), pool=new Path2D(alpineLake);
  // Both terrain caches must carry the same approaches across their seam.
  const approaches=[...bluffGates,1024].map(x=>[x,-600,x,x===1024?-448:-528]);
  const trail=joinedTrails(c,[
    {paths:[...ridgeFootpaths,...parkingTrails],scale:.68},
    {paths:approaches,scale:1},
  ]);
  ridgeDecks(c);
  const landings=[...ridgeBays,...valleySeats];
  // The paths already run below each bench. Keep their gravel grain
  // and kerbs continuous under the feet instead of stamping a sand disc.
  let seed = 937;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Small clumps along the verge. Use a separate seed to keep tree positions stable.
  let grass = 251;
  const jitter = () => (grass = (grass * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6200; i++) {
    if (i%256===0) yield;
    const x = jitter() * 868,
      y = -jitter() * 220;
    const px = x + margin.side,
      py = y + rimNorth;
    c.lineWidth = 35;
    if (probe(river, px, py) || snowDepth(x, y) > 0) continue;
    c.lineWidth = 20;
    if (probe(trail, px, py)) {
      c.lineWidth=10;
      if (i % 4 === 0 && probe(trail,px,py)) {
        c.fillStyle = '#ab834766';
        c.fillRect(x, y, 1.3, 0.65);
      }
      continue;
    }
    // Snap to the three-sample terrain cache so stems retain hard edges.
    const u=Math.round(x*3)/3, v=Math.round(y*3)/3;
    c.fillStyle='#386134';
    c.fillRect(u-1,v,2,1/3);
    c.fillRect(u-1/3,v-5/3,2/3,5/3);
    c.fillStyle='#568543';
    c.fillRect(u-1,v-1,2/3,2/3);
    c.fillRect(u+1/3,v-4/3,2/3,1);
    c.fillStyle=i%13===0?'#ffe87e':i%11===0?'#ffbfdb':'#aad466';
    c.fillRect(u-1/3,v-2,2/3,2/3);
    c.fillRect(u+2/3,v-5/3,1/3,2/3);
  }
  // The midway overlay fades into the surrounding gravel paths.
  const pad = document.createElement('canvas');
  pad.width = 288 * 3;
  pad.height = 96 * 3;
  const pavers = pad.getContext('2d')!;
  pavers.scale(3, 3);
  pavers.translate(-164, 96);
  pavers.lineJoin = pavers.lineCap = 'round';
  // The ring toss queue and bench share a single landing. Close the
  // narrow void between the two spurs before laying the plank courses.
  const court=new Path2D();
  const [,top,,height]=boardingDecks[3];
  const [seatX,seatY]=fairBays[2];
  const sill=top+height;
  court.moveTo(midway.east-6,sill);
  court.lineTo(426,sill);
  court.lineTo(426,-36);
  court.lineTo(seatX,seatY+12);
  court.lineTo(midway.east-6,seatY+12);
  court.closePath();
  ridgePaving(pavers, trail);
  pavers.fillStyle=groundFinish(pavers,'hearth');
  pavers.fill(court);
  // Fade the last few courses into gravel at each trail junction.
  pavers.save();
  pavers.globalCompositeOperation = 'destination-in';
  for (const gradient of [
    pavers.createLinearGradient(164, 0, 452, 0),
    pavers.createLinearGradient(0, -96, 0, -10),
  ]) {
    gradient.addColorStop(0, '#0000');
    gradient.addColorStop(.09, '#000');
    gradient.addColorStop(.91, '#000');
    gradient.addColorStop(1, '#0000');
    pavers.fillStyle = gradient;
    pavers.fillRect(164, -96, 288, 96);
  }
  pavers.restore();
  // One timber surface under both transfers. Draw the kerb around the
  // whole path before the boards so the two ends merge without seams.
  const transfer=new Path2D();
  transfer.moveTo(271,midway.boarding);
  transfer.lineTo(376,midway.boarding);
  transfer.moveTo(deckLeft,midway.boarding);
  for(let u=deckLeft+1;u<=deckRight;u++)transfer.lineTo(u,returnLane(u));
  for(const x of [swingDeck.west,swingDeck.east]){
    transfer.moveTo(x,swingDeck.rear);
    transfer.lineTo(x,midway.boarding);
  }
  for(const [width,color] of [[15,'#4c3040'],[13,'#e4ad66'],[11,groundFinish(pavers,'hearth')]] as const){
    pavers.lineWidth=width;
    pavers.strokeStyle=color;
    pavers.stroke(transfer);
  }
  for(const x of transferLights){
    pavers.fillStyle='#563141';
    pavers.fillRect(x-1.6,-32,3.2,3);
    pavers.fillStyle='#ffdc87';
    pavers.fillRect(x-1,-31.25,2,1.5);
  }
  // Timber aprons end at the path edge. Side railings leave the centre
  // open for the boarding line and the two return lanes.
  for (const [x, y, w, h] of boardingDecks) {
    pavers.fillStyle='#594044';
    pavers.fillRect(x,y,w,h);
    const boards=Math.round((w-2)/3),pitch=(w-2)/boards;
    for(let j=0;j<boards;j++){
      const i=1+j*pitch;
      pavers.fillStyle=j%2?'#ca925f':'#e2af77';
      pavers.fillRect(x+i,y+.7,pitch-.25,h-1.6);
      pavers.fillStyle='#ffdc96';pavers.fillRect(x+i,y+1,.5,h-2);
      pavers.fillStyle='#814941';pavers.fillRect(x+i+.7,y+h-2.4,.85,.85);
      pavers.fillStyle='#805348';
      pavers.fillRect(x+i+.7,y+1,1,1);
    }
    for(const u of [x,x+w-2]) {
      pavers.fillStyle='#523144';
      pavers.fillRect(u,y-3,2,h+2);
      pavers.fillStyle='#ffcf70';
      pavers.fillRect(u,y-4,2,2);
    }
  }

  for(const [x,y] of fairBays){
    for(const [u,v] of seatMarkers(x,y)){
      // The pavement cache is composited after the ground. Keep each
      // marker in the same layer as its planks, including the rear bays.
      marker(v>=-94?pavers:c,u,v);
    }
  }
  // Reserve the entire frontage, including the back fences, before
  // scattering any forest. The thresholds share the walking grid.
  c.save();
  // The upper gravel walk has a wider shoulder than the paved lane.
  // Leave room for the seven-unit crown at the rear of each plot.
  for(const {lane,doors} of valleyRows){
    const rear=valleyRear(lane),front=lane-14;
    c.fillStyle=groundFinish(c,'grass');
    for(const x of doors)c.fillRect(x-30,rear,60,front-rear);
    for(const [i,x] of doors.entries()){
      hedge(c,x-27,rear,x+27,rear);
      const left=i && doors[i-1]===x-60?x-30:x-27;
      hedge(c,left,rear+4,left,front);
      if(doors[i+1]!==x+60)hedge(c,x+27,rear+4,x+27,front);
      const side=(i+(lane===-80?1:0))%2?1:-1;
      const trunk=x+side*13,root=rear+30;
      const tree=streetProp(i%4===2?'pine':'tree',trunk,root,0,true);
      const scale=Math.min(.73,(root-rear+2)/tree.ay);
      c.drawImage(tree.canvas,trunk-tree.ax*scale,root-tree.ay*scale,tree.width*scale,tree.height*scale);
      const centre=x-side*13;
      if(i%3===1)plantGrove(c,centre-12,rear+3,centre+12,rear+30);
      else bed(c,centre-10,root-3,20,(i+Number(side>0))%4);
      gardenFence(c,x-28,x-9,front);
      gardenFence(c,x+9,x+28,front);
    }
  }
  // The valley grid and orchard frontage share the city stone origin.
  // Routing loops at the benches serve a single paved approach.
  const seatPaths=valleySeats.flatMap(([x,y])=>[[x,-144,x,y],seatWalk(x,y)]);
  const streets=[...valleyLanes,cottagePaths[0]];
  const thresholds=stoneMouths(streets,ridgeFootpaths);
  // A rounded corner would pull away from the gravel at the outer gates.
  const paving=trailPath([...valleyLanes,...seatPaths],trailEnds([...valleyLanes,...seatPaths,...thresholds]));
  const frontage=trailPath([cottagePaths[0]]);
  const mouths=trailPath(thresholds);
  c.lineCap=c.lineJoin='round';
  edgedWalk(c,sidewalkStone(c),[[paving,14],[frontage,11],[mouths,12.6,'butt']]);
  // Narrow mixed borders between the long western walk and the first gardens.
  for(const [top,bottom] of [[-312,-225],[-188,-96]]){
    // Alternate disjoint planting slots instead of covering the stems
    // with a planter. A bed rises 18 units and drops two before scaling.
    let start=top;
    for(let y=top+22;y<bottom;y+=32){
      plantGrove(c,966,start,977,y-10);
      c.save();c.translate(966,y);c.scale(.48,.48);
      bed(c,0,0,23,1);c.restore();
      start=y+2;
    }
    if(bottom-start>=10)plantGrove(c,966,start,977,bottom);
  }
  // Each corner bed faces the shared path. Leave the two seat bays open.
  for(const left of [1525,1587]){
    const right=left+36;
    for(const [top,bottom] of [[-194,-170],[-130,-94]]){
      c.fillStyle='#729449';
      c.fillRect(left,top,right-left,bottom-top);
      hedge(c,left,top,right,top);
      if(bottom===-170)plantGrove(c,left,top+3,right,bottom-3);
      gardenFence(c,left,right,bottom);
    }
    bed(c,left,-104,right-left,left<1576?1:2);
  }
  c.restore();
  hillGround(c);
  lakeMargins(c,trail);
  creekMargins(c,trail);
  creekMouth(c);
  creekTimber(c);
  // Low planting stays inside the return loop, clear of the two seat bays.
  c.save();
  c.translate(15,-53);
  c.scale(.4,.4);
  bed(c,0,0,25,2);
  c.restore();
  for(const [x,y] of creekLandings){
    for(const [u,v] of seatMarkers(x,y))marker(c,u,v);
  }
  for(const [x,y] of creekBays){
    hedge(c,x-11,y-10,x+11,y-10);
    floweringBack(c,x,y-10,11);
    gardenFence(c,x-12,x+12,y-7);
  }
  // Leave the diagonal sight line open from the hill to the orchard.
  plantGrove(c,731,-112,761,-95);
  plantGrove(c,760,-120,783,-94);
  // Stay below the inside edge of the bend, clear of the lower lane.
  plantGrove(c,577,-175,601,-162);
  plantGrove(c,601,-180,627,-162);
  plantGrove(c,627,-175,647,-162);
  for(const [x,y] of [...lakeBays,...orchardBays]){
    hedge(c,x-12,y-8,x+12,y-8);
    floweringBack(c,x,y-8,12);
    gardenFence(c,x-12,x+12,y-6);
  }
  for(const [x,y] of gardenLights){
    c.fillStyle='#322e40';c.fillRect(x-1,y-7,2,9);
    c.fillStyle='#af7d4a';c.fillRect(x-.65,y-5,.65,6);
    c.fillStyle='#253143';c.fillRect(x-2.5,y-11,5,6);
    c.fillRect(x-3.5,y-11,7,1);
    c.fillStyle='#ffbe69';c.fillRect(x-1.6,y-10,3.2,4);
    c.fillStyle='#fff4c2';c.fillRect(x-1,y-10,1.3,3);
  }
  residentialGround(c,true);
  // Clip terrain only. The bluff trees and viewing decks project
  // beyond the land mask and must keep their whole silhouette.
  c.restore();
  hillPlanting(c);
  paintParking(c,ridgeParking);
  c.clip(land);
  // Continue the eastern half of the pavement past the city tile.
  c.fillStyle=sidewalkStone(c);
  const {turn,walk,returnWalk,north:cross,south}=venueCurb;
  c.fillRect(cityWidth-2,turn-6,walk+9-cityWidth,south-turn+12);
  c.beginPath();
  c.roundRect(walk-1,turn-6,returnWalk-walk+7,cross-turn+12,6);
  c.fill();
  const centre=(walk+returnWalk)/2;
  hedge(c,centre,turn+13,centre,cross-10);
  plantGrove(c,centre-4,turn+10,centre+4,cross-10);
  gardenFence(c,centre-4,centre+4,cross-7);
  // Continue the northern expressway across the terrain cache seam.
  const north = new Path2D(roads[4]);
  const viaduct = new Path2D([shuttleRoad,...terminalAccess].join(' '));
  c.save();
  c.beginPath();
  c.rect(0, -10, 850, 11);
  c.clip();
  for (const [w, color] of [[48,'#343049'],[46,'#eab675'],[44,'#fff0d3'],[42,'#25263d']] as const)
    stroke(north, w, color);
  c.strokeStyle = asphalt(c);
  c.lineWidth = 40;
  c.stroke(north);
  bridgeKerb(c,riverBridge,-1);
  c.restore();
  // The saddle trail is painted by the adjoining terrain tile.
  for(const [x,y,...rest] of ridgeLinks){
    trail.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)trail.lineTo(rest[i],rest[i+1]);
  }
  const edges=new Path2D();
  // Reserve the entire painted frontage, including the moving rides,
  // raised planters and fire circle, against wind at both extremes.
  for(const [x,y,w,h] of attractions)edges.rect(x-1,y-1,w+2,h+2);
  for(const [x,y,w] of borders)edges.rect(x,y-10,w*.55+2,12);
  edges.rect(280,-70,104,42); // transfer deck and marquee
  edges.rect(fireRing.x-15,fireRing.y-18,30,28);
  for(const {lane,doors} of valleyRows){
    const back=valleyRear(lane);
    for(const x of doors)edges.rect(x-30,back-7,60,lane-7-back);
  }
  for(const span of valleyDecks)edges.rect(...deckBounds(span,2));
  for(const x of bluffGates)edges.rect(x-12,-584,24,56);
  trail.addPath(paving);trail.addPath(frontage);trail.addPath(mouths);
  for(const [x,y] of landings)edges.rect(x-14,y-17,28,26);
  for(const {x,y,length,vertical} of creekDecks){
    edges.rect(...deckBounds([x,y,x+(vertical?0:length),y+(vertical?length:0)],2));
  }
  // Check the paved approach beyond each trail endpoint as well as the road.
  // Reserve the entire swaying crown beside the moving surf, tunnel
  // cuttings and curb. The road surface includes its raised outer lip.
  // Reserve the west edge of the city from the tunnel to the quay.
  // The outside curb extends past x=0 on the commercial bend.
  edges.rect(-6,0,36,773);
  edges.rect(-74,-234,52,55);
  edges.rect(814,-378,52,52);
  const room=canopyClearance(c,[
    {path:shore,radius:5},
    {path:north,radius:26},
    {path:trailPath(hillWalks),radius:11},
    {path:edges,radius:1,solid:true},
    {path:trail,radius:8},{path:new Path2D(hillRoad),radius:19},
    {path:river,radius:14},{path:cascade,radius:28},{path:alpine,radius:12}
  ]);
  // The scrub follows the bank rather than the rectangular map tile.
  // Reserve each grouping before the wind-animated forest is generated.
  const ledges=new Path2D();
  for(const {x,y,nx,ny,step} of northTide){
    if(y<=-540 || x>0 || step%5 || Math.cos(step*.09)+Math.sin(step*.22)<.28)continue;
    const distance=18+3*Math.sin(step*.64);
    const u=x-nx*distance,v=y-ny*distance;
    if(u> -14 || !probe(land,u+margin.side,v+rimNorth,true)||!room(u,v+3,17,14))continue;
    const rock=streetProp('rock',u,v,Math.abs(step)%4);
    const size=.41+.11*Math.cos(step*.48);
    ledges.rect(u-9,v-11,18,14);
    c.fillStyle='#15393148';c.beginPath();c.ellipse(u,v,7,2,0,0,Math.PI*2);c.fill();
    c.drawImage(rock.canvas,u-rock.ax*size,v-rock.ay*size,rock.width*size,rock.height*size);
    for(let i=0;i<5;i++){
      const base=u-7+i;
      c.beginPath();c.moveTo(base-1,v);c.lineTo(base+i-2,v-4-2*Math.sin(step+i));c.lineTo(base+1,v);
      c.fillStyle=i%2?'#b7c969':'#477846';c.fill();
    }
  }
  const clearLedges=canopyClearance(c,[{path:ledges,radius:1,solid:true}]);
  const forest: { x: number; y: number; k: number; ax: number; ay: number; canvas: HTMLCanvasElement }[] = [];
  // Cluster trees along the south side of the valley walk. Keep the
  // gaps at the cross streets and the view towards the city open.
  for(const [left,right] of [[968,1080],[1114,1202],[1258,1374],[1412,1492],[1532,1624]]){
    for(let i=0;left+i*11<right;i++){
      const x=left+i*11,y=-39+4*Math.sin(i+left);
      const s=streetProp(i%4===0?'pine':'tree',x,y,i%2,true);
      if(!probe(land,x+margin.side,y+rimNorth,true))continue;
      for(const scale of [.49+.07*Math.sin(x*.13),.39,.31]){
        const {width,rise,drop}=forestFootprint(s.width,s.height,s.ay,scale,groundPitch);
        if(!room(x,y+drop,width,rise+drop))continue;
        const density=s.canvas.width/s.width;
        forest.push({x,y,k:scale/density,ax:s.ax*density,ay:s.ay*density,canvas:s.canvas});
        break;
      }
    }
  }
  yield;
  for (let y = -556; y < 770; y += 9) {
    yield;
    for (let x = -140; x < 2460; x += 10) {
      if (x>2300 && (Math.abs(y-138)<46 || Math.abs(y-556)<30)) continue;
      if (y > 5 && x > 10 && x < 2310) continue;
      const a = x + rand() * 9,
        b = y + rand() * 8;
      const px = a + margin.side,
        py = b + rimNorth;
      if (!probe(land, px, py, true)) continue;
      c.lineWidth = 45;
      if (probe(cascade,px,py-22)||probe(cascade,px,py)||probe(river, px, py) || (a>1760 && b<0 && (probe(alpine,px,py)||probe(pool,px,py,true)))) continue;
      c.lineWidth = 27;
      if (probe(trail, px, py)) continue;
      if (attractions.some(([x,y,w,h])=>a>x-4 && a<x+w+4 && b>y && b<y+h+8)) continue;
      if (a > 456 && a < 530 && b > -146 && b < -65) continue;
      if (Math.hypot(a-fireRing.x,b-fireRing.y) < 23) continue;
      if (a < 450 && a > 188 && b > -80 && b < 0 &&
          borders.some(([x, y, w]) => b > y - 10 && b < y + 22 && a > x - 10 && a < x + w * .55 + 10))
        continue;
      const frost = snowDepth(a, b) > 0;
      if (frost && rand() < 0.38) continue;
      const s = streetProp(rand() * (frost ? 7 : 10) < 7 ? 'pine':'tree',a,b);
      const k = a>850 && b< -80 ? .6+rand()*.54 : 0.35 + rand() * 0.44;
      const {width,rise:height,drop}=forestFootprint(s.width,s.height,s.ay,k,groundPitch);
      // A trunk can clear the path while its crown still hides the walker.
      c.lineWidth = 15 + k * s.width;
      if (probe(trail, px, py - height * 0.6)) continue;
      // Open gaps among the palms as the coastal forest gives way to scrub.
      const clearing = Math.sin(a / 26 + b / 31) * 0.13 + Math.cos(a / 14 - b / 42) * 0.11;
      const valley=a>858 && b< -340;
      const gap = a > cityWidth ? 0.25 + 0.63 * aridity(a, b) : valley ? .06 : .16;
      if (!frost && Math.abs(Math.sin(a * 2.3 + b)) < gap + clearing) continue;
      const canvas = s.canvas;
      if (a>1772 && a<1860 && b> -277 && b< -192) continue;
      if (residentialPlot(a, b) || (a >= 246 && a <= 388 && b >= -86 && b <= -26)) continue;
      // Allow for the canopy above the final jittered foot, including both landings.
      if (a >= 2240 && [132,556].some(lane => b >= lane-14 && b-height <= lane+14)) continue;
      if (coversCrane(a,b,s.width*k,height)) continue;
      if (coversTramDeck(a, b, s.width*k, s.ay*k/groundPitch)) continue;
      c.lineWidth = 48 + k * s.width;
      if (probe(north, px, py) || probe(north, px, py - height)) continue;
      c.lineWidth = 24 + k * s.width;
      if (a > 2260 && (probe(viaduct, px, py) || probe(viaduct, px, py - height))) continue;
      if (a>858 && b<0) {
        if (a>958 && a<1648 && b>=-340 && b< -32) continue;
        // A riparian belt behind the houses, with gaps on the city side.
        const stand=Math.sin(a/61+b/38)+Math.cos(a/44-b/50);
        if (b> -340 && stand<.64) continue;
        if (b<=-340 && stand< -1.32) continue;
      }
      if ((b< -440 || a>2300) && nearParking(a,b,s.width*k,height))continue;
      if(!room(a,b+drop,width,height+drop))continue;
      if(a<20 && !clearLedges(a,b+drop,width,height+drop))continue;
      const density = canvas.width / s.width;
      forest.push({ x: a, y: b, k: k / density, ax: s.ax * density, ay: s.ay * density, canvas });
    }
  }
  c.globalAlpha = 1;

  // The ground can be cached across frames. Draw only the visible rows of
  // canopy, rooted to the same wind field as the trees inside the city.
  forest.sort((a, b) => a.y - b.y);
  // At overview the maximum wind excursion is subpixel. Bake this LOD
  // once in map space instead of replaying every tree while the camera pans.
  const distant = document.createElement('canvas');
  const cache=forestCacheBounds(forest,groundPitch);
  distant.width=cache.width;
  distant.height=cache.height;
  const grove = distant.getContext('2d', { willReadFrequently: true })!;
  grove.scale(1,groundPitch ** -1);
  for (const [i,{x,y,k,ax,ay,canvas}] of forest.entries()) {
    if(i%512===0) yield;
    grove.drawImage(canvas,x-cache.x-ax*k,(y-cache.y)*groundPitch-ay*k,
      canvas.width*k,canvas.height*k);
  }
  const canopy = forestLayer(forest);
  function drawTrees(ctx: CanvasRenderingContext2D, t: number) {
    const m = ctx.getTransform();
    const {x0,x1,y0,y1}=forestBounds(ctx.canvas.width,ctx.canvas.height,m.a,m.d,m.e,m.f);
    if (x0 > 20 && x1 < 2310 && y0 > 14) return;
    ctx.save();
    if (x1 > 164 && x0 < 452 && y0 < 0 && y1 > -96) {
      ctx.save();
      ctx.imageSmoothingEnabled = m.a < 3;
      ctx.drawImage(pad, 164, -96, 288, 96);
      ctx.restore();
    }
    if (m.a<=.48 && !grove.isContextLost?.()) {
      ctx.drawImage(distant,cache.x,cache.y);
      ctx.restore();
      return;
    }
    if (canopy.draw(ctx,m,t)) { ctx.restore(); return; }
    // The trees are sorted by foot height. Skip the entire north forest
    // when following a visitor at the shoreline.
    let lo = 0, hi = forest.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (forest[mid].y < y0) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < forest.length; i++) {
      const { x, y, k, ax, ay, canvas } = forest[i];
      if (y > y1) break;
      if (y < y0 || x < x0 || x > x1) continue;
      ctx.setTransform(m.a * k, 0, m.a * k * wind(x, y, t), m.a * k, m.e + x * m.a, m.f + y * m.d);
      ctx.imageSmoothingEnabled = m.a < 3;
      ctx.drawImage(canvas, -ax, -ay);
    }
    ctx.restore();
  }
  return { tile, drawTrees, disposeForest: canopy.dispose };
}

function marquee(c:CanvasRenderingContext2D,t:number,night:number){
  // Paint on the moving layer so the marquee and blooms resolve at camera scale.
  c.save();
  c.fillStyle = '#42243b';
  c.translate(fairSign.x, 0);
  c.scale(fairSign.stretch, 1);
  c.translate(-335, 0);
  for (const x of [316, 351]) {
    c.fillRect(x, -66, 3, 21);
    c.fillStyle = '#ffbd68';
    c.fillRect(x + .65, -66, .8, 20);
    c.fillStyle = '#42243b';
  }
  c.beginPath();
  // Scalloped double arch and a sunburst over the ticket sign.
  for(const [color,radius] of [['#39213d',15],['#ffb859',14],['#79284b',13]] as const){
    c.fillStyle=color;c.beginPath();c.arc(335,-68,radius,Math.PI,2*Math.PI);c.fill();
  }
  for(let i=1;i<12;i++){
    const a=i*Math.PI/12;
    c.fillStyle=(i+Math.floor(t*4))%3?'#ffd477':'#fff9cf';
    bulb(c,335-11*Math.cos(a),-68-11*Math.sin(a),i,t,night,.78);
    c.fillRect(334-11*Math.cos(a),-69-11*Math.sin(a),2,2);
  }
  c.fillStyle='#ffcd75';c.fill(new Path2D('M335 -78L337 -75L342 -75L338 -72L339 -68H331L332 -72L328 -75H333Z'));
  c.fillStyle='#42243b';
  c.beginPath();
  c.roundRect(335-fairSign.width/2,fairSign.y,fairSign.width,fairSign.height,4);
  c.fill();
  c.strokeStyle = '#ffb859';
  c.lineWidth = .85;
  c.stroke();
  c.fillStyle = '#a51f50';
  c.beginPath();
  c.roundRect(316.5,-68.5,37,13,3);
  c.fill();
  c.textAlign = 'center';
  c.font = '900 10px sans-serif';
  c.fillStyle = '#4d173c';
  c.fillText('FAIR',335,fairSign.y+12.6,26);
  c.translate(335,fairSign.y);
  spill(c,0,8,19,8,'#ff8368',night*.37);
  fairLettering(c,t);
  for(let i=0;i<9;i++)for(const y of [1,15]){
    bulb(c,-16+i*4,y,i+(y===1?0:2),t,night,.72);
  }
  c.restore();
}

// Feet and support posts share the street queue. A guest walking north
// behind a ride is occluded by the ride, including the entrance marquee.
// Each ride has a separate baseline. Bounds include the wheel's moving
// cabins and the raised hands at the ring toss, in landscape units.
export const fairParts=[
  // part, centre, feet, half span, rise, drop
  ['festoon',309,-70,138,63,10],
  ['carousel',208,-60,34,64,5],
  ['toss',418,-55,25,52,4],
  ['marquee',fairSign.x,-45,19,45,2],
  ['swing',371,swingDeck.rest+3,19,56,9],
  ['wheel',281,-34,45,92,9],
  ['upperWalk',358,-86,28,30,19],
  ['rearWalk',330,-64,55,28,22],
  ['frontWalk',325,-33,64,49,6],
] as const;

export const fairLayers:StreetLayer[]=fairParts.map(([part,x,y,half,rise,drop])=>{
  function draw(c:CanvasRenderingContext2D,t:number,night:number,active?:ReadonlySet<string>){
    c.save();
    if(part==='marquee')marquee(c,t,night);
    else fairground(c,t,night,part,seed=>fairLook(seed,active));
    c.restore();
  }
  // Rasterize only on overlap. Use the same ride phase as the visible
  // frame so open spokes, swinging chains and gaps remain transparent.
  let mask:CanvasRenderingContext2D|undefined;
  function silhouette(t=0){
    if(!mask){
      const tile=document.createElement('canvas');
      tile.width=half*4;
      tile.height=(rise+drop)*2;
      mask=tile.getContext('2d')!;
    }
    mask.setTransform(2,0,0,2,(half-x)*2,(rise-y)*2);
    mask.clearRect(x-half,y-rise,2*half,rise+drop);
    draw(mask,t,0);
    return mask.canvas;
  }
  const cover=streetCover(2*x,2*y,4*half,2*rise,2*drop,silhouette);
  const occluder=Object.assign(cover.occluder,{animatedSource:silhouette});
  return {x:x*2,y:y*2,extent:cover.extent,occluder,
    paint(c,t,_doors,night=0,_drill,_visitors,_age,_theme,_lift,_bypass,_hour,active){
      c.save();
      c.scale(2,2);
      draw(c,t,night,active);
      c.restore();
    },
  };
});
// Render the deck before any moving silhouettes. Its bounds extend south
// beyond the festoon posts, including when only the promenade is visible.
fairLayers.push({
  x:618,y:-240,extent:{halfWidth:276,above:0,below:200},
  groundPass:midwayOptics,
  paint(c,t,_doors,night=0){
    if(night<=.01)return;
    c.save();c.scale(2,2);
    fairFloor(c,t,night);
    c.restore();
  },
});
fairLayers.push(fireLayer(fireRing),...[...fairBays,...creekLandings].map(([x,y])=>seatLighting(2*x,2*y)));
// The crossings are too far apart for a single point-culling anchor.
for(const [index,{x,y,length,vertical}] of creekDecks.entries()){
  fairLayers.push({x:2*x+(vertical?0:length),y:2*y+(vertical?length:0),paint(){},
    glow:(c,t,night)=>creekGlow(c,t,night,index)});
}
for(const [x,y,w] of borders){
  const size=1.1;
  fairLayers.push(fixture('fair-bed/'+x%3,2*x/size+w/2,2*y/size,w/2+2,18,
    c=>bed(c,-w/2,0,w,x%3),size));
}

export function ridgeLife(c: CanvasRenderingContext2D, t: number, night=0) {
  reserveLife(c,t,true,night);
  creekLife(c,t);

}

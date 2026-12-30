import { northTide } from './southBeachPlan';
import { lowlandBank } from './northernCoast';
import { sandShoulder } from './airportMeadow';
import { lakeBays, lakeMargins } from './alpineCrossings';
import { streamBed } from './glacialFlow';
import { paintParking } from './parking';
import { ridgeParking,nearParking,venueCurb } from './parkingPlan';
import { deckBounds } from './deckProfile';
import { creekMouth, creekMargins, creekChannel, creekTimber, creekLife, creekDecks } from './creek';
import { bridgeKerb } from './fireflyRiver';
import { canopyClearance } from './canopyClearance';
import { hillRoad, hillWalks } from './hillPlan';
import { ridgeTrail, trailPath } from './ridgeTrail';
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
import { fairBays, creekBays, creekLandings, ridgeFootpaths } from './ridge';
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
const fireRing={x:526,y:-174};
const borders = [
  [216, -35, 28], [309, -44, 24],
  [402, -13, 30], [236, -8, 48], [292, -12, 42], [344, -12, 42], [426, -14, 36],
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
  const trail=trailPath(ridgeFootpaths);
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
  const trunk=trailPath(approaches);
  trail.addPath(trailPath(parkingTrails));
  trail.addPath(trunk);
  ridgeTrail(c,trail,[...ridgeFootpaths,...approaches,...parkingTrails],.68,trunk);
  ridgeDecks(c);
  const landings=[...lakeBays,...creekLandings,...orchardBays,...valleySeats,...fairBays];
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
  ridgePaving(pavers, trail);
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
  // Timber aprons end at the path edge. Side railings leave the centre
  // open for the boarding line and the two return lanes.
  for (const [x, y, w, h] of [[181,-72,54,10],[258,-43,46,10],[355,-50,30,13],[398,-71,40,17]]) {
    pavers.fillStyle='#594044';
    pavers.fillRect(x,y,w,h);
    for(let i=1;i<w-1;i+=3) {
      pavers.fillStyle=i%2?'#ca925f':'#e2af77';
      pavers.fillRect(x+i,y+.7,2.7,h-1.6);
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
  const paving=trailPath([...valleyLanes,...valleySeats.map(([x,y])=>[x,-144,x,y])]);
  const frontage=trailPath([cottagePaths[0]]);
  c.lineCap=c.lineJoin='round';
  edgedWalk(c,sidewalkStone(c),[[paving,14],[frontage,11]]);
  // Carry the paving through the kerb where a gravel path meets the grid.
  c.fillStyle=sidewalkStone(c);
  for(const [x,y] of [[956,-208],[956,-80],[1232,-208],[1636,-208]]){
    c.beginPath();c.roundRect(x-9,y-9,18,18,4);c.fill();
  }
  for(const x of [492,652,808]){
    c.beginPath();c.roundRect(x-7,-19,14,14,3);c.fill();
  }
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
  // The midway planks composite after terrain. Cut out the stone inlays
  // from that layer so they survive both near and overview rendering.
  // Reserve the queue beside the ring-toss stall.
  const padRadius=(x:number,y:number)=>x===fairBays[2][0]&&y===fairBays[2][1]?9:13;
  pavers.save();
  pavers.globalCompositeOperation='destination-out';
  for(const [x,y] of fairBays){
    const r=padRadius(x,y);
    pavers.beginPath();pavers.roundRect(x-r,y-7,2*r,13,3);pavers.fill();
  }
  pavers.restore();
  c.save();
  c.translate(325,-45);
  c.scale(.48,.48);
  bed(c,0,0,46,3);
  c.restore();
  // Give the creek benches a level stone landing, open toward the trail.
  for(const [x,y] of landings){
    const r=padRadius(x,y);
    c.fillStyle='#79563c';
    c.beginPath();c.roundRect(x-r,y-7,2*r,13,3);c.fill();
    c.fillStyle=sidewalkStone(c);
    c.beginPath();c.roundRect(x-r+1,y-6,2*r-2,11,2);c.fill();
  }
  for(const [x,y] of creekBays){
    hedge(c,x-11,y-10,x+11,y-10);
    gardenFence(c,x-12,x+12,y-7);
  }
  // Leave the diagonal sight line open from the hill to the orchard.
  plantGrove(c,739,-118,778,-94);
  // Stay below the inside edge of the bend, clear of the lower lane.
  plantGrove(c,598,-179,625,-162);
  for(const [x,y] of [...lakeBays,...orchardBays]){
    hedge(c,x-12,y-8,x+12,y-8);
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
  edges.rect(321,-69,31,26); // marquee, feet and flower border
  edges.rect(fireRing.x-15,fireRing.y-18,30,28);
  for(const {lane,doors} of valleyRows){
    const back=valleyRear(lane);
    for(const x of doors)edges.rect(x-30,back-7,60,lane-7-back);
  }
  for(const span of valleyDecks)edges.rect(...deckBounds(span,2));
  for(const x of bluffGates)edges.rect(x-12,-584,24,56);
  trail.addPath(paving);trail.addPath(frontage);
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

  c.translate(fireRing.x,fireRing.y);
  const ash=c.createRadialGradient(0,0,1,0,0,8);
  ash.addColorStop(0,'#342332');ash.addColorStop(1,'#523d3366');
  c.fillStyle=ash;
  c.beginPath();
  c.ellipse(0,0,8,4,0,0,Math.PI*2);
  c.fill();
  for (let i = 0; i < 14; i++) {
    const x = 8 * Math.cos((i * Math.PI) / 7),
      y = 4 * Math.sin((i * Math.PI) / 7);
    c.fillStyle = '#474255';
    c.fillRect(x - 2, y - 1, 4, 3);
    c.fillStyle = '#b8ae98';
    c.fillRect(x - 2, y - 1, 3, 1.5);
  }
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

function marquee(c:CanvasRenderingContext2D,t:number){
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
  c.fillText('FAIR',335,-57,26);
  c.translate(335,fairSign.y);
  fairLettering(c,t);
  c.restore();
}

// Feet and support posts share the street queue. A guest walking north
// behind a ride is occluded by the ride, including the entrance marquee.
export const fairLayers = ([
  ['festoon',-70], ['midway',-56], ['marquee',-45],
  ['swing',-38], ['wheel',-34], ['walkers',-29],
] as const).map(([part,base])=>({
  x:620,y:base*2,extent:{halfWidth:292,above:188,below:32},
  paint(c:CanvasRenderingContext2D,t:number,_doors:unknown,night=0){
    c.save();
    c.scale(2,2);
    if(part==='marquee')marquee(c,t);
    else fairground(c,t,night,part);
    c.restore();
  },
}));

export function ridgeLife(c: CanvasRenderingContext2D, t: number, night=0) {
  reserveLife(c,t,true,night);
  for (const [x, y, w] of borders) {
    c.save();
    c.translate(x, y);
    c.scale(0.55, 0.55);
    bed(c, 0, 0, w, x % 3);
    c.restore();
  }

  creekLife(c,t,night);
  c.save();
  c.translate(fireRing.x,fireRing.y);
  const light = c.createRadialGradient(0, -3, 1, 0, -3, 17 + Math.sin(t * 7));
  light.addColorStop(0, '#ffb329aa');
  light.addColorStop(1, '#ff942400');
  c.fillStyle = light;
  c.fillRect(-19, -22, 38, 38);
  c.lineCap = 'round';
  for (const side of [-1,1]) {
    c.beginPath();
    c.moveTo(-7,side*3); c.lineTo(7,-side*3);
    c.strokeStyle='#44283a'; c.lineWidth=3.5; c.stroke();
    c.strokeStyle='#ba6034'; c.lineWidth=1.5; c.stroke();
  }
  for (let i=-1;i<=1;i++) {
    c.save();
    c.translate(i*3,-1);
    const h=14-Math.abs(i)*5+2*Math.sin(t*6+i);
    for(const color of ['#ee5020','#ffb82d','#fff4a8']){
      c.beginPath(); c.moveTo(0,0);
      c.bezierCurveTo(-7,-3,1,-h*.6,-2+Math.sin(t*6+i)*2,-h);
      c.bezierCurveTo(4,-h*.5,5,1,0,0);
      c.fillStyle=color;c.fill(); c.scale(.72,.74);
    }
    c.restore();
    c.fillStyle='#ffec84';
    c.fillRect(i*4+Math.sin(i+t*2)*2,-7-((t*8+i*7+14)%15),.75,1.2);
  }
  c.restore();
}

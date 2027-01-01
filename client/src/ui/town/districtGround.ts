import { saddleBank } from './northernCoast';
import { airportMeadow, sandShoulder } from './airportMeadow';
import { marketCounters, stallLayer } from './quayMarket';
import { gardenLandings, gardenEdge } from './reservePlan';
import { timberWalk } from './resortWalk';
import { coveLanding } from './resortCove';
import { fishingPier } from "./resortLayout";
import { venueCurb } from "./parkingPlan";
import { airportParking,paintParking } from './parking';
import { campusParking } from './parkingPlan';
import { dunePaving, duneWalk, marketWalk, deckPaths } from './southBeachPlan';
import { expressArrows } from './roadMarkings';
import { terminalY,terminalCrossings,airportStop } from './terminalPlan';
import { lakeFrontage, shoreSpurs, shoreSeats, sideLanterns, sideApproaches, sidePaths, arrivalPaths, plazaGardens, plazaLights, fanSeats, fanPaths, tennisSeatPaths, capeLookout, promenadeBeds, promenadeGroves, tennisGates, seaWalk, seaPaving, seaTerrace, lakeCourts, lakeRim, stadiumScale, lakeHomes, stadiumTrails, headlandNorth, gateWalk, stadiumCentre, stadiumGate, lakeSpine, lakeDeckPaths } from './stadiumPlan';
import { edgedWalk } from './walkEdges';
import { railing, campusYards, hedge, gardenFence, grove } from './gardenStreets';
import { coastalWaves, southBeachGround, southBeachLife, southBeachDeck } from './southBeach';
import { eastLimit } from './stadiumPlan';
import { lakeBridge, coastalBelt, eastCampus, stadiumCrossings, raceDay } from './eastCampus';
import { campusBuildings } from './campusBuildings';
import { marinaDecks, marinaFronts } from './marinaFront';
import { eastLots } from './eastLots';
import { roadspec, markings } from './roadProfiles';
import { paintCycleways } from './cycleways';
import { paintCircle, terminalCircle } from './precinctCircle';
import { paintSurface, streetSurface } from './sidewalks';
import { docks, pierCenters, quayFurniture, marinaSpans, quaySeats } from './marinaPlan';
import { sportsBays } from './tennis';
import { pierLantern, bridges, jetty, waterFeatures } from './gardenWater';
import { enamel } from './facadeGlass';
import { asphalt, sidewalkStone } from './streetMaterials';
import { estateArt } from './estateArt';
import { streetProp } from './streetProps';
import {basin,fountainLayer} from './fountain';
import { resort, resortLights } from './resort';
import { courtyardLayers, courtyardFurniture, furnish, readingLights, gardenFurniture } from './courtyardFurniture';
import { groundFinish, lotFloor } from '../../art/town/surfaces';
import { tools } from '../../world/render/drawingTools';
import { streetTree, streetBench, streetBed } from './streetFurniture';
import { bed } from '../../art/town/horticulture';
import { gardenPavilions } from './gardenPavilions';
import { strokeStadiumRoads, parkingRows, gardenEntries, campusWalks, estateWalks, estateSeats, zooLinks, farmRoad, causeways, terminalGate, rescueWalk, resortCrossings, shuttleCrossings, terminalApron, campusCrossings, beachRescue, footbridges, districtCoast, districtShore, avenues, estate, expanded, airportLink, terminalParking, shuttleRoad } from './expansion';
import type { StreetLayer } from './frontage';
import { memorialGarden } from './sanctuary';

type C = CanvasRenderingContext2D;

// A walled fountain court and a separate timber picnic deck at the aviary.
function zooCourts(c:C){
  const {box}=tools(c);
  lotFloor(c,'grove',2954,400,142,272,10);
  hedge(c,3042,432,3042,468);
  for(const y of [424,484])bed(c,3060,y,30,2);
  basin(c,2992,416);
  lotFloor(c,'hearth',3072,630,126,42,5);
  for(const x of [3080,3120,3160]){
    box(x,644,28,14,'#573a44');
    for(let j=0;j<4;j++)box(x+1,645+3*j,26,2.5,'#e3a362');
    for(const y of [638,661]){
      box(x+1,y,26,5,'#4c3341');box(x+2,y,24,3,'#c47942');box(x+2,y,24,.8,'#ffcb71');
    }
    for(let i=0;i<4;i++)box(x+10,645+i*3,8,3,i%2?'#ffebc5':'#bc4450');
    for(const u of [x+5,x+22]){
      tools(c).oval(u,650,3,2,'#f8eaca');tools(c).oval(u,650,2,1.3,'#629088');
    }
  }
}
// The south headland and its paths overlap the resort tile at both corners.
// Lay the continuous deck after those ground layers, before actors and lamps.
export function resortBoardwalk(c:C){
  coveLanding(c);
  timberWalk(c);
}

export function* districtGround(layers: StreetLayer[]) {
  // The awning, trays and feet share one sort point with passing agents.
  for(const counter of marketCounters)layers.push(stallLayer(counter));
  // The interactive seats on the island and four decks are drawn once
  // by harbor. Keep trees and planters in that same sorted street queue.
  layers.push(...gardenFurniture());
  for(const [x] of quaySeats)for(const d of [-1,1])layers.push(streetBed(x+d*23-6,312,12,2));
  for(const x of [3429,3450,3590])layers.push(streetTree(x,232,x===3450?.72:.93));
  for(const {x,index,left,right} of quayFurniture){
    layers.push(index%3===1?streetBench(x,316):index%3===2?
      streetBed(x-11,316,22,index%2):streetTree(x,316,.68));
    if(x+22<right && left===3328 && Math.abs(x+11-3500)>20 &&
       !pierCenters.some(u=>Math.abs(u-x-11)<21))
      layers.push(streetBed(x,183,22,x%3));
  }
  layers.push(...estateArt(), ...courtyardLayers(), ...gardenPavilions(), ...campusBuildings(), ...readingLights(), fountainLayer(402,-288), fountainLayer(2992,416), ...resortLights(), ...waterFeatures(), ...marinaFronts());
  // Bake just the shrine and its paths. The coast and boulevards stay vector.
  const tile = document.createElement('canvas');
  tile.width = estate[2] * 3;
  tile.height = estate[3] * 3;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  g.translate(-estate[0], -estate[1]);
  layers.push(memorialGarden(g));
  layers.push({
    y: 704,
    paint(c, t, _doors, night, _drill, _visitors, _zoo, _theme, _lift, _bypass, _hour, outdoor) {
      const m = c.getTransform();
      c.save();
      c.scale(2, 2);
      coastalWaves(c,t);
      if (2320 * m.a + m.e <= c.canvas.width) {
        districtLife(c, t, night ?? 0);
        raceDay(c,t,night??0,outdoor,_hour);
        southBeachLife(c,t,night??0,outdoor,_hour);
      }
      c.restore();
    },
  });
  yield; // Street layers are registered before the distant raster is built.
  const shore = new Path2D(districtShore);
  const exposed=new Path2D(saddleBank+" "+districtCoast);
  const fanAprons=new Path2D();
  for(const [x,y] of fanSeats){
    fanAprons.moveTo(x-32,y+4);fanAprons.lineTo(x+32,y+4);
  }
  const dunePath=new Path2D();
  // Join the stone apron in the curb pass so no return line runs into the walk.
  const lookoutApron=new Path2D();
  const {left,right,back,aisle,lamps}=capeLookout;
  const mid=(back+aisle)/2;
  lookoutApron.moveTo(left,mid);lookoutApron.lineTo(right,mid);
  const walks = new Path2D(),porches=new Path2D();
  for (const line of [...avenues,...stadiumTrails]) {
    // The gate has a flush landing instead of a round path cap.
    if(shoreSpurs.includes(line)||arrivalPaths.includes(line)||fanPaths.includes(line)||tennisSeatPaths.includes(line))continue;
    if(line===gateWalk || line===marketWalk || deckPaths.includes(line) || line===fishingPier)continue;
    if(lakeDeckPaths.includes(line) || seaTerrace.paths.includes(line) || capeLookout.paths.includes(line))continue;
    if(line===lakeSpine){
      const [x,start,,end]=line;
      walks.moveTo(x,start);walks.lineTo(x,420);
      walks.moveTo(x,668);walks.lineTo(x,end);
      continue;
    }
    if(sidePaths.includes(line)||tennisGates.includes(line)){
      porches.moveTo(line[0],line[1]);porches.lineTo(line[2],line[3]);continue;
    }
    if(line===seaWalk){walks.addPath(new Path2D(seaPaving));continue;}
    if(line===duneWalk){
      for(let i=0;i<dunePaving.length;i+=2)dunePath.lineTo(dunePaving[i],dunePaving[i+1]);
      continue;
    }
    const [x,y,...rest]=line;
    if(line.length===4 && lakeHomes.some(h=>h.x===x && h.y===y && h.lane===line[3])){
      porches.moveTo(x,y);porches.lineTo(x,line[3]);continue;
    }
    // The bridge apron stops at the sidewalk. A round cap centred on
    // the crossing at 148 previously covered the expressway's north lane.
    walks.moveTo(x === 2260 && y === venueCurb.south ? venueCurb.walk : x, x === 2260 && y === 148 ? 132 : y);
    for (let i = 0; i < rest.length; i += 2) walks.lineTo(rest[i], rest[i + 1]);
  }
  // The perimeter, diagonal and zebra end independently at the east
  // junction. Weld their butt caps before painting the common stone edge.
  const [rimX,rimY]=lakeRim.slice(-2);
  walks.moveTo(rimX,rimY+8);walks.lineTo(rimX,rimY);walks.lineTo(rimX+8,rimY);
  // Fill the pinched turf between the road shoulder and the sea walk
  // with the same paving pass, before the road curb is composited.
  walks.moveTo(5874,110);walks.lineTo(5892,156);walks.lineTo(5892,rimY);
  // Close the narrow tips between the return and the diagonal where
  // the remaining turf would taper to a single pixel beneath the light.
  for(const {lane,side} of lakeCourts){
    walks.moveTo(lane+side*8,604);
    walks.lineTo(lane+side*38,604);
  }
  // Join the stone mouths in the same pass as the main path, so the
  // sidewalk outline cannot cut across either approach.
  const trailMouths=new Path2D();
  const pavedShore=new Path2D(shore);
  for(const x of gardenLandings){
    trailMouths.moveTo(x,1040);
    trailMouths.lineTo(x,gardenEdge);
    // The west corner curves inward over the underlying delta. Include
    // both shoulders in the paving clip until the straight gravel seam.
    pavedShore.rect(x-10,1040,20,gardenEdge-1040);
  }
  const cloisters = new Path2D();
  for (const [x,y,...rest] of estateWalks) {
    cloisters.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2) cloisters.lineTo(rest[i],rest[i+1]);
  }
  // Construct once in local coordinates, outside the per-tile paint callback.
  const approach = streetSurface(eastLimit-2280,1020+headlandNorth,ctx=>{
    ctx.translate(-2280,headlandNorth);
    // The parallel shuttle tracks are 20 units apart. Unite their inner
    // edges before tracing the curb, including the two U-turns.
    ctx.lineWidth=roadspec.median.width;
    ctx.stroke(new Path2D('M2308 98H2487Q2510 98 2510 121V340Q2510 368 2538 368H4055'));
    ctx.lineWidth=roadspec.shuttle.width;
    ctx.stroke(new Path2D(shuttleRoad));
    ctx.stroke(new Path2D('M2268 98H2312'));
    ctx.stroke(new Path2D(terminalParking));
    // Include each parking apron in the union so the curb follows the
    // perimeter instead of sealing off the turning aisle.
    for(const y of parkingRows) ctx.fillRect(4036,y-9,51,54);
    ctx.beginPath();
    ctx.arc(terminalCircle.x,terminalCircle.y,22,0,2*Math.PI);
    ctx.fill();
    ctx.lineWidth=terminalApron.radius*2;
    ctx.stroke(new Path2D(`M${terminalApron.left} 368H${terminalApron.right}`));
    ctx.lineWidth=roadspec.access.width;
    ctx.stroke(new Path2D(airportLink));
    ctx.lineWidth=roadspec.local.width;
    strokeStadiumRoads(ctx);
    // Fill the spine between opposite tracks before extracting the curb.
    ctx.lineWidth=roadspec.median.width;
    ctx.stroke(new Path2D('M4048 368H4092Q4118 368 4118 394V640Q4118 670 4148 670H4356'));
    ctx.lineWidth=roadspec.shuttle.width;
    ctx.stroke(new Path2D(beachRescue));
    ctx.stroke(new Path2D(farmRoad));
  // This is a carriageway union. Keep its boundary direct so a tight
  // airport/service join cannot smooth into a triangular sidewalk wedge.
  },4,false);
  const airportRoads = new Path2D();
  airportRoads.addPath(approach,new DOMMatrix().translate(2280,-headlandNorth));
  const paintBelt=yield* coastalBelt(shore,walks);
  function* paintDistrict(c:C){
    const { box, oval, stroke } = tools(c);
    c.lineJoin = c.lineCap = 'round';
    c.save();
    c.clip(shore);
    airportMeadow(c);
    // Trace only the open coast. The western closing edge runs inland.
    sandShoulder(c,exposed);
    const [fx,fy,fw,fh]=expanded.park;
    lotFloor(c,'grass',fx-fw/2-14,fy-fh-14,fw+28,fh+28,14);
    grove(c,4400,652,4510,690);
    c.restore();
    yield;
    southBeachGround(c);
    yield;
    paintBelt(c);
    yield;
    eastCampus(c);
    yield;
    const stone = 'promenade';
    c.fillStyle=sidewalkStone(c);c.fillRect(...estate);
    lotFloor(c,'grass',2500,400,440,292,20);
    const shade=c.createRadialGradient(2720,546,60,2720,546,229);
    shade.addColorStop(0,'#34295326');
    shade.addColorStop(1,'#34295300');
    c.fillStyle=shade;
    c.fillRect(...estate);
    // Yew cloisters, rose walks and moon pools around the central sanctuary.
    for (const x of [2506, 2810]) {
      const w = x === 2506 ? 104 : 122;
      for (const y of [416, 562]) {
        const u = x + w / 2;
        lotFloor(c,'grass',x,y,w,114,10);
        lotFloor(c,stone,u-33,y,66,114);
        // Preserve the full east-west aisle through each walled garden.
        for(const side of [x+4,x+w-4]){
          hedge(c,side,y+7,side,y+44);
          hedge(c,side,y+76,side,y+109);
        }
        gardenFence(c,x+3,x+w-3,y+(y===562?8:4));
        for(const a of [x+1,x+w-20]){
          grove(c,a,y+2,a+19,y+36);
          grove(c,a,y+71,a+19,y+101);
        }
        for (const offset of [43,110]) {
          bed(c, x + 8, y + offset, 18, 2);
          bed(c, x + w - 26, y + offset, 18, 2);
        }
        if(y===562)continue;
        if(x===2810){
          // Bell pavilion footing. Sculptures are sorted with visitors.
          oval(u,523,22,4,'#221b3955');
          box(u-21,524,42,3,'#b59279');
          continue;
        }
        for(const v of [433,507]){
          if(v===433){
            for(const dx of [-10,10]){
              const pine=streetProp('pine',u+dx,v);
              c.drawImage(pine.canvas,u+dx-11,v-20,22,36);
            }
            continue;
          }
          oval(u, v, 23, 17, '#251f37');
          oval(u, v - 2, 22, 16, '#c29d6c');
          oval(u, v - 2, 20, 14, '#566187');
          const water=c.createLinearGradient(u,v-15,u,v+10);
          water.addColorStop(0,'#1c374f');water.addColorStop(.55,'#26788a');water.addColorStop(1,'#51b7ad');
          c.fillStyle=water;c.beginPath();c.ellipse(u,v-3,18,12,0,0,Math.PI*2);c.fill();
          for(let i=0;i<18;i++){
            const a=i*Math.PI/9;
            oval(u+21*Math.cos(a),v-2+15*Math.sin(a),.85,.68,'#ffeabd');
          }
        }
      }
      for (let j = 0; j < 6; j++) bed(c, x + j * (w / 6), 546, 15, 2);
    }

    yield;
    // A sheltered orchard outside the keep and an evergreen buffer behind
    // the chapel. Leave both sides of the crosswalk open at the memorial.
    for(const [x,y,w,h] of [[2622,594,72,32],[2622,646,72,16],[2716,406,72,30]]){
      gardenFence(c,x,x+w,y+h);
      hedge(c,x,y+h-4,x+w,y+h-4);
      grove(c,x,y,x+w,y+h-6);
    }
    // A continuous stone bond through the gates. The narrow centre aisle
    // passes between the castle and cemetery without covering their facades.
    c.save();
    c.strokeStyle=sidewalkStone(c);
    c.lineJoin='round';
    c.lineCap='butt';
    c.lineWidth=12;
    c.stroke(cloisters);
    c.restore();
    for(const [x,y] of estateSeats){
      for(const sign of [-1,1]) furnish(c,'plant_tall',x+sign*20,y,'bonsai');
    }

    // Ground under the zoo annex and the school's entrance square.

    lotFloor(c,'promenade',3364,396,104,286);
    lotFloor(c,'promenade',3656,394,200,138);
    lotFloor(c,'grove',3060,542,155,134,14);
    zooCourts(c);
    // The parking aisle joins the terminal loop on its north side.
    // The four foot exits are all on the opposite side of the stalls.
    const pavement = asphalt(c);
    // Paired butterfly beds beside the zoo exit, between the two through paths.
    for(const x of [3248,3304]){
      box(x,630,44,20,'#34563e');
      box(x+1,631,42,18,'#8faa50');
      bed(c,x+3,646,38,x===3248?2:1);
    }
    // A single, staggered paving bond continues through every district.
    c.save();
    c.clip(pavedShore);
    c.lineJoin='round';
    c.lineCap='butt';
    const links=new Path2D();
    for(const [x,y,...rest] of [...zooLinks,...campusWalks]){
      links.moveTo(x,y);
      for(let i=0;i<rest.length;i+=2)links.lineTo(rest[i],rest[i+1]);
    }
    const paving=sidewalkStone(c);
    // The three east-west library walks form one paved reading court.
    // Include it in the same union so curbs only trace the outside edge.
    const readingCourt=new Path2D('M3360 610H3464');
    edgedWalk(c,paving,[[readingCourt,80],[walks,roadspec.pedestrian.sidewalk*2],[trailMouths,16],[links,12],[porches,14],[dunePath,16],[lookoutApron,aisle-back],[fanAprons,32]]);
    for(const id of ['court','football','pool'] as const){
      const [x,y,w]=expanded[id];
      for(const d of [-1,1])hedge(c,x+d*16,y+2,x+d*(w/2-9),y+2);
    }
    c.strokeStyle=paving;
    const gateSill=stadiumCentre.y+562*stadiumScale;
    c.fillStyle=c.strokeStyle;
    c.fillRect(stadiumCentre.x-35,gateSill,70,stadiumGate-gateSill);
    for(const dx of [-34,32]){
      box(stadiumCentre.x+dx,gateSill,2,16,'#ae894f');
      box(stadiumCentre.x+dx,gateSill,1,16,'#ffe9b6');
    }
    // Fill the narrow lens between the coastal walk and the viewing
    // terrace in one bond, then cap the exposed edge with a low rail.
    const {west:lo,east:hi,level,seats}=seaTerrace;
    c.save();
    c.fillStyle=paving;
    c.fillRect(lo-14.5,level-28,hi-lo+29,60);
    railing(c,lo-14.5,hi+14.5,level-28);
    for(const [x] of seats){
      for(const d of [-1,1])bed(c,x+d*18-6,level-14,12,d<0?1:2);
      const centre=x+6*Math.sign(x-seaTerrace.centre[0]);
      hedge(c,centre-27,level+67,centre+27,level+67);
    }
    c.restore();
    yield;
    // Seat spurs are part of the plaza, never individual path caps.
    c.save();
    for(const [a,b,u,v] of promenadeGroves)grove(c,a,b,u,v);
    railing(c,left+2,right-2,back+1);
    for(const [x,y] of lamps){
      box(x-2,y-5,4,6,'#293048');box(x-1,y-4,2,4,'#a67848');
      pierLantern(c,x,y);
    }
    for(const d of [-1,1])bed(c,lamps[1][0]+d*9-5,aisle-15,10,d<0?1:2);
    // Mirror the small gardens around the crossing gates. The staggered
    // returns preserve the open view of the road from both approaches.
    for(const {x,y,side} of promenadeBeds){
      hedge(c,x-40,y,x+40,y);
      gardenFence(c,x-41,x+41,y+7);
      for(const d of [-1,1])bed(c,x+d*21-12,y+5,24,d===side?2:1);
    }
    c.restore();
    lakeBridge(c);
    c.fillStyle=c.strokeStyle;
    for(const {x,y,width,end} of gardenEntries)c.fillRect(x-width/2,y,width,end-y);
    c.restore();
    yield;
    // Carry the footways all the way to the kerb on both sides.
    c.save();c.clip(shore);
    c.fillStyle=sidewalkStone(c);
    c.fillRect(2516,326,1520,70);
    // Clip the promenade to the cut-outs so it follows the full curved quay.
    c.fillRect(2516,174,1520,152);
    c.fillRect(2516,137,1520,37);
    c.fillRect(2478,150,55,238);
    c.restore();
    for (const [start,end,level] of footbridges) {
      // The eastern island clip stops at the water. Join the other bank
      // to the first plank independently of that clip.
      if(level===venueCurb.south){
        c.fillStyle=paving;
        c.fillRect(venueCurb.walk,level-9,start-venueCurb.walk,18);
      }
      c.save();
      c.translate(0, level - 148);
      for (let x = start; x < end; x += 4) {
        box(x, 139, 3.8, 18, '#af6441');
        box(x, 139, 1, 18, '#f6b972');
        if ((x - start) % 24 === 0)
          for (const y of level === 132 ? [157] : [139, 157]) {
            box(x - 2, y - 6, 4, 8, '#412f41');
            oval(x, y - 6, 3, 2, '#ffdf87');
          }
      }
      c.restore();
    }
    // Low hedges along the terminal, broken by all three step-free
    // crossings and the actual boarding platform on the north verge.
    const [west,centre,east]=terminalCrossings;
    for(const [a,b] of [[west+22,airportStop[0]-24],[centre+22,east-22]]){
      const y=terminalY+31;
      hedge(c,a,y,b,y);
      railing(c,a-3,b+3,y+4);
    }
    // Arrival courts flank the bus loop. Keep the centre free for the
    // tram entrance, coach shelter and the direct walk to the marina.
    c.fillStyle=sidewalkStone(c);
    c.fillRect(2778,0,958,139);
    for(const [left,right] of [[2552,2770],[3750,4012]]){
      lotFloor(c,'grass',left,44,right-left,83,9);
      grove(c,left+4,47,right-4,106);
      hedge(c,left+6,117,right-6,117);
      railing(c,left+4,right-4,127);
    }
    for(const [left,right] of [[2828,2964],[3596,3684]]){
      lotFloor(c,'grass',left,84,right-left,38,5);
      grove(c,left+3,84,right-3,118);
      railing(c,left+3,right-3,122);
    }
    // A continuous stone apron joins both seating bays to the lake walk.
    // Keep the backs planted and the two seat approaches free of furniture.
    for(const [x,y] of shoreSeats){
      c.fillStyle=paving;
      c.beginPath();c.roundRect(x-32,y-10,64,32,5);c.fill();
      hedge(c,x-30,y-18,x+30,y-18);
      railing(c,x-31,x+31,y-13);
      for(const d of [-1,1])bed(c,x+d*24-6,y,12,d<0?1:2);
    }
    yield;
    sportsBays(c);
    for(const [left,right] of plazaGardens){
      lotFloor(c,'grass',left,44,right-left,47,5);
      grove(c,left+10,45,right-10,74);
      hedge(c,left+5,79,right-5,79);
      railing(c,left+2,right-2,89);
      const n=Math.floor((right-left)/30);
      for(let i=0;i<n;i++){
        const x=left+(i+.5)*(right-left)/n;
        bed(c,x-11,89,22,i%2?1:2);
      }
    }
    for(const [x,y] of plazaLights){
      box(x-1.6,y-5,3.2,6,'#233c4d');
      pierLantern(c,x,y);
    }
    // Bridge decks sit below the road surface. Their outside rails stop
    // short of both promenades so the pedestrian crossings stay open.
    for(const {left,right} of marinaSpans) {
      box(left+3,193,right-left+3,110,'#18314e66');
      box(left,174,right-left,143,sidewalkStone(c));
      for(const x of [left,right-2]){
        box(x,180,2,130,'#214054');
        box(x+.4,180,.7,130,'#efba69');
        for(let y=180;y<=310;y+=13){
          box(x-1,y-2,4,5,'#243249');
          box(x-.5,y-2,3,2,'#ffde97');
        }
      }
    }
    // The forecourt ends at the north curb. Paint it before the road so
    // the terminal cannot cover the carriageway or the stop lines.
    // Rasterize the entire apron in street coordinates. The facade cache
    // must stay transparent between buildings, all the way to the curb.
    const {lot:[gate,apron,span,depth],art:[artWidth,height],door:[,sill]}=eastLots.airport;
    const apronTop = apron - depth * (1 - 49 / height);
    const plazaTop = apron - depth * (1 - (sill - 1) / height);
    const inset = 2 * span / artWidth;
    c.fillStyle=sidewalkStone(c);
    c.fillRect(gate-span/2+inset,apronTop,span-2*inset,plazaTop-apronTop+1);
    c.fillRect(gate-span/2,plazaTop,span,apron+10-plazaTop);
    for(const d of [-1,1]){
      const start=d<0?gate-span/2:gate+12;
      box(start,apron+4,span/2-12,1.5,'#ffde82');
      for(let x=start;x<start+span/2-12;x+=8)box(x,apron+4,.8,1.5,'#835650');
    }
    c.save();
    c.beginPath();
    c.rect(2280,-headlandNorth,eastLimit-2280,1020+headlandNorth);
    c.clip();
    paintCycleways(c,true);
    yield;
    paintSurface(c,airportRoads,pavement,true);
    c.restore();
    yield;
    // Guide the one-way return across the head of the bays. The turn
    // leads back to the aisle, never through the walking strip.
    stroke('M4055 61L4060 64L4055 67 M4063 89L4058 92L4063 95',1.3,'#fff0cc');
    for(const y of parkingRows){
      // Two full-size bays on the south side. Keep a continuous turning
      // aisle and a separate strip for the foot exit at the east edge.
      for(let j=0;j<=2;j++)box(4048+j*18,y+10,1,33,'#feebbc');
      for(let j=0;j<2;j++){
        box(4052+j*18,y+41,10,2,'#e5af54');
      }
      for(let j=0;j<5;j++)box(4080,y-6+2.6*j,6,1.3,'#ffecbb');
    }
    // Reserve the entire crossing and turning envelope before painting any
    // centre lines. The parking spur used to be hidden under the road fill.

    // The square concourse and round kerb diverge slightly near the bends.
    // Carry the paving across the resulting slivers behind the tactile strips.
    for(const {ring,inner} of sideApproaches){
      const dir=Math.sign(inner-ring);
      c.fillStyle=paving;
      c.fillRect(ring+dir*19,stadiumCentre.y-101,dir*22,202);
    }
    // The frontage follows the curb already in the road surface. Pave
    // just the west return so the asphalt and tactile strips stay intact.
    const [westReturn,backWalk,,frontWalk]=lakeFrontage;
    c.fillStyle=paving;
    c.fillRect(westReturn-7,frontWalk,14,backWalk-frontWalk);
    for(const [x,y] of sideLanterns){
      box(x-1.6,y-5,3.2,6,'#233c4d');
      pierLantern(c,x,y);
    }
    stadiumCrossings(c);
    for(const lot of campusParking)paintParking(c,lot);
    airportParking(c);
    southBeachDeck(c);
    paintCircle(c,terminalCircle);

    c.save();
    // One divider between opposed lanes. Leave both turning heads,
    // crossings, and T junctions unmarked. Never use overlapping even-odd
    // cutouts here, as their intersection would restore the paint.
    c.lineCap='butt';
    const {length,gap,width,color}=markings.service;
    c.setLineDash([length,gap]);
    stroke('M4084 368H4092Q4118 368 4118 394V520 M4118 544V624 M4119 648Q4125 670 4148 670H4340',width,color);
    stroke('M2320 98H2486Q2510 98 2510 122V132 M2510 340Q2510 368 2536 368',width,color);
    stroke(`M2510 ${shuttleCrossings[0]+12}V${shuttleCrossings[1]-12}`,width,color);
    function divider(left:number,right:number,y:number,gaps:number[]){
      let start=left;
      for(const end of [...gaps.map(x=>x-12),right]){
        const count=Math.floor((end-start+gap)/(length+gap));
        if(count>0){
          const inset=(end-start-(count*(length+gap)-gap))/2;
          stroke('M'+(start+inset)+' '+y+'H'+(end-inset),width,color);
        }
        start=end+24;
      }
    }
    divider(2536,terminalCircle.x-26,368,campusCrossings.filter(x=>x<terminalCircle.x));
    divider(terminalCircle.x+26,rescueWalk-12,368,[...campusCrossings.filter(x=>x>terminalCircle.x),3712,4036].sort((a,b)=>a-b));
    c.setLineDash([]);
    const expressArrow=new Path2D('M-7 -0.8H1V-3L7 0L1 3V0.8H-7Z');
    c.save();c.fillStyle='#fff1c7';
    for(const {x,y,angle} of expressArrows()){
      c.save();c.translate(x,y);c.rotate(angle);c.fill(expressArrow);c.restore();
    }
    c.restore();
    c.setLineDash([length,gap]);
    divider(2530,4026,144,[...causeways,terminalGate].sort((a,b)=>a-b));
    for(const x of causeways) stroke('M'+x+' 176V316',.8,'#fff0bb');
    stroke('M4036 340V291 M4036 269V227 M4036 205V167 M4036 132V103',width,color);
    c.setLineDash([]);
    for(const x of causeways){
      for(const y of [177,318])box(x-5,y,4.5,1,'#fff0cc');
    }
    for(const x of campusCrossings)for(const d of [-1,1])
      box(x+d*10-.5,d>0?351:369,1,16,'#fff0cc');
    c.restore();
    for(const side of [-1,1]){
      box(rescueWalk+side*10-.5,side>0?351:369,1,16,'#fff0cc');
      for(const y of [532,636]){
        box(side>0?4101:4119,y+side*10,16,1,'#fff0cc');
        box(4117+side*20,y-7,2,14,'#efb651');
      }
    }
    for(const y of [345,386])box(rescueWalk-7,y,14,2,'#efb651');
    // Break the raised kerb at each driveway. Stop lines stay outside
    // the turning envelope of the scheduled bus.
    box(2286,99,1,7,'#fff0c4');

    box(4029,345,14,1,'#fff0c4');
    for(const y of shuttleCrossings)for(const side of [-1,1]){
      box(2501+side*9,y-side*10,16,1,'#fff2cd');
      box(2509+side*20,y-7,2,14,'#efb651');
    }
    // Timber quay ties the floating fingers into a single landing per
    // basin. The shore walk stays on stone, above the waterline.
    for(const {piers,club} of docks){
      const left=piers[0]-32, right=piers[piers.length-1]+32;
      const stripe=club===2620?'#ec9c38':club===3800?'#de5249':'#268a99';
      box(left,174,right-left,10,'#20324b');
      for(let x=left+1;x<right-2;x+=4){
        box(x,175,3.8,7,x%8===1?'#e7ab68':'#cd8c55');
        box(x,175,1,7,'#ffdea3');
      }
      box(left,182,right-left,1,stripe);
      for(let x=left+4;x<right;x+=16){
        if(piers.some(u=>Math.abs(u-x)<13))continue;
        box(x-2,180,4,6,'#293048');
        box(x-1,180,2,2,'#fee4a4');
      }
    }
    for (const {piers,end} of docks) for (const u of piers) {
      jetty(c,u,174,end,16);
      // Short hammerhead with two mooring cleats and a ladder.
      box(u-10,end-5,20,9,'#482f39');
      for(let row=0;row<3;row++) box(u-9,end-4+row*2.4,18,2,'#d39352');
      for(const d of [-1,1]){
        box(u+d*8-1,end-3,2,3,'#25324a');
        box(u+d*8-1,end-3,2,1,'#ffdea4');
        box(u+d*2,end+1,1,7,'#e1ece0');
      }
      for(const v of [4,6])box(u-2,end+v,5,.75,'#547282');
    }
    marinaDecks(c);
    // A narrow garden shelf leaves the southern channel clear for boats.
    oval(3512,231,103,27,'#265064');
    oval(3512,229,102,26,'#dca969');
    oval(3512,228,99,24,'#ffde99');
    oval(3512,227,96,23,'#759553');
    jetty(c,3500,173,221,18);
    lotFloor(c,'hearth',3460,219,104,30,4);
    oval(3538,243,25,4,'#221b3955');
    // Lower the kerb through each crossing. The landing spans the same
    // envelope as the pedestrian reservation, including the airport ramps.
    for(const {x,y,stripes,verticalRoad,reach} of resortCrossings){
      const half=(verticalRoad?stripes[0][3]:stripes[0][2])/2+1;
      const dx=verticalRoad?reach:half,dy=verticalRoad?half:reach;
      c.fillStyle=pavement;
      c.fillRect(x-dx,y-dy,2*dx,2*dy);
      for(const [u,v,w,h] of stripes)box(u,v,w,h,'#fff2cd');
    }
    for(const x of campusCrossings)
      for(const y of [345,386])box(x-7,y,14,2,'#f1bb59');
    // Extend the boarding pad under the accessible waiting seat.
    lotFloor(c,'transit',4280,638,68,13,3);
    yield;
    resort(c);
    courtyardFurniture(c);
    yield;
    campusYards(c);
    // Each bus platform stays on the pedestrian side of the loop.
    for(const x of [2560,2856,3228,3320,3432,3572,3916]){
      c.fillStyle=groundFinish(c,'transit');
      c.fillRect(x-16,x===2856?394:391,32,5);
      for(let j=-12;j<=12;j+=3)box(x+j,x===2856?396:393,1.8,1.5,'#ffcb71');
    }
    c.drawImage(tile, ...estate);
  };
  // At overview scale a single wheel step used to repaint every eastern
  // road, garden and court. Keep a single world-pixel background for
  // navigation. At street scale signal the caller to resolve vector detail
  // once the gesture settles. The animated layers are always native scale.
  const west=2000,north=-headlandNorth,south=1180;
  // Budget the initial draw alongside the other terrain generators so
  // entering the eastern viewport never has to build the cache on input.
  const overview=document.createElement('canvas');
  overview.width=eastLimit-west;
  overview.height=south-north;
  const small=overview.getContext('2d',{willReadFrequently:true})!;
  function* prepareOverview(){
    small.setTransform(1,0,0,1,-west,-north);
    yield* paintDistrict(small);
  }
  yield* prepareOverview();
  overview.addEventListener('contextrestored',()=>{
    for(const _ of prepareOverview()){ /* restore before the next draw */ }
  });
  return (c:C,moving:boolean)=>{
    const m=c.getTransform();
    if(2250*m.a+m.e>c.canvas.width || eastLimit*m.a+m.e<0 ||
      south*m.d+m.f<0 || north*m.d+m.f>c.canvas.height)return false;
    const close=Math.max(m.a,m.d)>1;
    if((close && !moving) || small.isContextLost?.()){
      for(const _ of paintDistrict(c)){ /* complete this visible frame */ }
      return false;
    }
    c.imageSmoothingEnabled=true;
    c.drawImage(overview,west,north);
    return close;
  };
}

// A reed lake and a continuous walking circuit reuse the old airstrip.
export function lake(c: C) {
  const { oval, stroke } = tools(c);
  const shore =
    'M1450 39 Q1510 13 1580 40 T1740 39 Q1780 18 1850 39 T2040 32 Q2096 33 2052 74 Q2014 112 1920 84 T1756 91 Q1688 111 1640 82 Q1608 63 1548 86 Q1452 118 1423 78 Q1405 54 1450 39Z';
  for (const [w, color] of [
    [37, '#567849'],
    [34, '#f9d597'],
    [21, '#88b360'],
    [8, '#558052'],
    [5, '#fff0bb'],
  ] as const)
    stroke(shore, w, color);
  const depth=c.createLinearGradient(0,20,0,103);
  depth.addColorStop(0,'#88dfbf');depth.addColorStop(.4,'#248f9c');
  depth.addColorStop(.67,'#277c92');depth.addColorStop(1,'#70d6b9');
  c.fillStyle=depth;
  c.fill(new Path2D(shore));
  stroke(shore, 2, '#acede0');
  for (let i = 0; i < 38; i++) {
    const x = 1448 + i * 15,
      v = 60 + Math.sin(i * 1.72) * 8;
    oval(x, v, 5, 0.65, '#d4f7dd');
    if (i % 5 === 0) {
      oval(x, v, 8, 4, '#37777a');
      oval(x, v - 1, 7, 3, '#87b151');
      oval(x, v - 3, 2, 2, '#ffc3cd');
    }
  }
  for(const x of bridges){
    jetty(c,x,18,134,15);
    for(const v of [26,108]){
      c.fillStyle=groundFinish(c,'hearth');c.fillRect(x-11,v-5,22,10);
      enamel(c,'coast',x,v);
    }
  }
}

export function districtLife(c: C, t: number, night: number) {
  const { box, oval } = tools(c);
  for (const [x, y] of estateSeats) {
    for (let i = 0; i < 8; i++) {
      const u = x + Math.sin(i * 4 + t * 0.6) * 26,
        v = y + Math.cos(i * 3 + t) * 28;
      oval(u, v, 3, 3, '#a4ffdc33');
      oval(u, v, 0.8, 0.8, i % 2 ? '#e7ffd1' : '#c6fbff');
    }
  }
  // Ripples and reflected light stay within the western pool's stone lip.
  c.save();
  c.beginPath();c.ellipse(2558,504,17,11,0,0,Math.PI*2);c.clip();
  for(const side of [-1,1]){
    const a=t*.66+side*1.57;
    c.save();c.translate(2558+10*Math.cos(a),504+5*Math.sin(a));
    c.rotate(Math.atan2(5*Math.cos(a),-10*Math.sin(a)));
    oval(-.6,1,3.8,1.3,'#10203860');
    oval(-3.2,Math.sin(t*7)*.7,1.6,1.05,'#fff2bb');
    oval(0,0,2.7,1.25,side>0?'#ff8b43':'#fff4ce');
    oval(1,-.3,1,.9,side>0?'#fff5cf':'#f77c48');
    c.restore();
  }
  for(let i=0;i<6;i++){
    const x=2558+Math.cos(i)*13,y=504+Math.sin(i)*8;
    oval(x,y,2.5,1.65,'#28644d');oval(x,y-.5,2.3,1.45,'#8dc45b');
    if(i%2){
      oval(x,y-1,2.2,1.2,'#ee82ab');oval(x,y-2,1.2,1,'#ffecdb');
    }
  }
  for(let i=0;i<4;i++){
    const f=(t*.35+i*.25)%1;
    c.globalAlpha=(1-f)*.7;
    c.strokeStyle='#acf7ee';c.lineWidth=.5;
    c.beginPath();c.ellipse(2558+Math.cos(i*4)*7,504+Math.sin(i*3)*4,1+f*10,.5+f*5,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
  for(let i=0;i<9;i++){
    const x=3268+(i%2)*54+17*Math.sin(t*.8+i*12);
    const y=633+7*Math.cos(t*1.35+i*2.7);
    for(const d of [-1,1]){
      const wing=.5+1.4*Math.abs(Math.sin(t*7+i));
      oval(x+d*wing,y,wing,1.8,i%2?'#ffbf45':'#8d70e3');
      oval(x+d*wing,y-.6,.6,.7,'#fff6d8');
    }
    box(x-.4,y-1,.8,3,'#402443');
  }
  // Taxiing baggage carts pause at the loading bays and reverse.
  for (const x of [2630, 3790]) {
    const phase = t * 0.32 + x;
    const u = x + 54 * (1 + Math.sin(phase));
    const sign = Math.cos(phase) > 0 ? 1 : -1;
    c.save();
    c.translate(u, 132);
    c.scale(sign, 1);
    for (let i = 0; i < 3; i++) {
      const a = -13 * i;
      box(a - 7, 0, 14, 2, '#22263c');
      box(a - 6, -6, 11, 6, '#424865');
      box(a - 5, -5, 9, 4, i ? '#c37841' : '#ffb753');
      if (!i) {
        box(a - 3, -9, 6, 6, '#2c415f');
        box(a - 2, -8, 4, 4, '#85dbed');
      }
      for (const d of [-4, 3]) oval(a + d, 1, 1.6, 1.6, '#212238');
    }
    c.restore();
  }
  for (const [start,end,y] of footbridges)
    for (let x = start; x < end; x += 24) {
      for(const cap of y===132?[y+3]:[y-15,y+3]){
        oval(x,cap,2,2,'#ffec9d');
        if(night>.1)oval(x,cap,8,8,`rgba(255,220,115,${.32*night})`);
      }
    }
}

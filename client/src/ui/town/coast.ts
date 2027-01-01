import { streetCover } from './trackedWalker';
import { shelterOptics } from './streetOptics';
import { maximumWind } from '../../art/town/wind';
import { fireLayer } from './campfire';
import {campPath,woodsPit,stools,campSeat} from './forestCamp';
import {trailPath} from './ridgeTrail';
import { estateWalk } from './quayPlan';
import { joinedTrails } from './ridgeTrail';
import { villaGate, villaBeds, valleyApproach } from './reservePlan';
import { cityParking } from './parking';
import { extraParking, venueCurb, venueParking } from './parkingPlan';
import { venueGardens } from './entertainmentBlock';
import { civicLots, hallBeds, civicGardens, theatreBanks, financeGardens } from './commercialPlan';
import { railing, cafeTrees, cityBorders, plantedBorders, grove, hedge, gardenFence } from './gardenStreets';
import { pondFootprint } from './koiCrossing';
import { roadClearance } from './streetTrack';
import { coversCrane } from './quayPlan';
import { poolLedges } from './pierLife';
import { finishPiers } from './pierJoints';
import { coversTramDeck } from './throughTram';
import { canopyClearance } from './canopyClearance';
import { forestFootprint } from './forestBounds';
import { bridgeKerb, cascadeBanks, riverBed } from './fireflyRiver';
import { passageLayers, tradingGallery } from './passages';
import { planBlocks } from '../../art/town/blocks';
import { roadspec } from './roadProfiles';
import { furnish } from './courtyardFurniture';
import { tools } from '../../world/render/drawingTools';
import { paintCycleways } from './cycleways';
import { plantingSpace, overlaps } from './planting';
import { apron, circle, entertainmentCircle, paintCircle } from './precinctCircle';
import { streetSurface, paintSurface } from './sidewalks';
import { insideJunction, laneArrows, paintRoadDashes } from './roadMarkings';
import { lamp } from './lamplight';
import { fountainLayer } from './fountain';
import { civicPockets, neighborhoodSquare } from './courtyardFurniture';
import { publicSquares } from './publicSquares';
import { groundFinish, lotFloor } from '../../art/town/surfaces';
import { lake } from './districtGround';
import { lotCourts } from '../../art/town/lotCourts';
import { asphalt, sidewalkStone } from './streetMaterials';
import { terrainProbe } from './pathMask';
import { forecourt, setback } from '../../art/town/forecourt';
import { expanded, terminalAccess, transferGate, transferBays, transferRows } from './expansion';
import { terraceTrees, residences, residentialPlot, residentialLayers, residentialGardens, residentialGround } from './residential';
import { bays, serviceLots } from './serviceDoors';
import { beacon } from './beacon';
import { trailGate } from './regional';
import { dryCoast } from './biomes';
import { facadeHeight, groundPitch } from '../../art/town/projection';
import { courtyards } from './courtyards';
import { sideCar } from './vehicles';
import { plaza } from './plaza';
import { chapelRise, memorial, sanctuary } from './sanctuary';
import { eastSignBounds, eastStreetCutout, eastYards, eastBacks } from './eastLots';
import { eastArt, isEast } from './eastArt';
import { promenadeGround } from '../../art/town/greenway';
import { wind, bed } from '../../art/town/horticulture';
import { spring } from './highlands';
import {
  cityWidth,
  coveSeats, quayStops, quayBoardingY,
  ambulanceExit, hospitalEmergency, hotelParking,
  precinct,
  fleetSizes,
  cityHeight,
  estateShore,
  shoreline,
  river,
  roads as centerlines,
  turningBays,
  crossings,
  verticalCrossings,
  crossingRadius,
  stripeOffset,
  boardwalks, isLagoonPier, eastQuay,
  lighthouseBase,
  riverBridge,
  tunnel,
} from './geography';
import { dock, dockLights, pier } from './waterfront';
import { receivingBay, accessLanes, prisonYard, depotMarkings, serviceMarkings } from './dispatch';
import { projectedWings } from './metropolitan';
import { crossingSignal, type SignalPhase } from './crossingSignal';
import { frontage, type StreetLayer } from './frontage';
import { streetProp } from './streetProps';
import { meadowMaterial } from './mapTerrainDetails';
import type { StreetProp } from './streetProps';
import { outdoors } from './outdoors';

import type { WalkGrid } from '../../world/path/grid';
export function* coast(
  doors: Record<string, [number, number, number, number]>,
  lanes: string[],
  network: WalkGrid,
  signals: { served: ReadonlySet<number>; phase: (index: number) => SignalPhase },
  reuseGround=false,
) {
  const blocks=planBlocks({...doors,...expanded});
  const layers: StreetLayer[] = [...residentialLayers(), ...residentialGardens(), ...passageLayers(), tradingGallery()];
  const tile = document.createElement('canvas');
  tile.width = cityWidth * 3;
  tile.height = cityHeight * 3;
  const c = tile.getContext('2d', { willReadFrequently: true })!;
  // Retain full world coordinates for the path probes and seeded prop
  // sequence. On a hit, keep live layers but skip static rasterization.
  if(reuseGround){c.beginPath();c.clip();}
  c.scale(3, 3);
  let seed = 762;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  const { box: r, disc } = tools(c);
  const roads = new Path2D([...centerlines, ...turningBays].join(' '));
  // The north express uses 11.5-unit offsets and 15-unit-wide coaches.
  // Leave one unit beyond each mirror along the whole through route.
  const express = new Path2D(centerlines[4]);
  const rail = new Path2D(lanes.slice(fleetSizes.length).join(' '));
  const driveways = accessLanes();
  const emergency = new Path2D(hospitalEmergency);
  const water = new Path2D(river);
  const clearing=trailPath([campPath.flat()]);
  clearing.moveTo(campPath[0][0],campPath[0][1]+6);clearing.lineTo(...campPath[0]);
  const campEdge=new Path2D();
  campEdge.arc(woodsPit.x,woodsPit.y,19,0,Math.PI*2);
  campEdge.rect(campSeat[0]-11,campSeat[1]-13,22,16);
  campEdge.moveTo(78,228);
  campEdge.arc(51,228,27,0,Math.PI*2);
  campEdge.rect(86,170,10,16);
  campEdge.rect(108,186,38,16);
  const plantingMask=terrainProbe(c,true);
  const woodRoom=canopyClearance(c,[
    {path:water,radius:18},{path:clearing,radius:8},{path:campEdge,radius:1,solid:true},
  ],plantingMask);
  // Road furniture and canopies share one transform and clearance cache.
  // The conservative band still delegates borderline positions to Canvas.
  const blocksRoad=roadClearance(centerlines);
  function near(path: Path2D, x: number, y: number, width: number) {
    c.lineWidth = width;
    return plantingMask(path, x * 3, y * 3);
  }

  const aprons = (['depot', 'fire'] as const).map((id) => {
    const [x, y] = serviceLots[id];
    return { x, y, ...bays[id] };
  });
  const shadeGroves=[
    {left:1056,top:16,right:1108,bottom:72},
    {left:1160,top:32,right:1216,bottom:88},
  ];
  const wells = [
    ...terraceTrees.map(([x,y])=>({x,y,k:.39})),
    ...cafeTrees.map(([x,y])=>({x,y,k:.38})),
    ...cityBorders.flatMap(({x,width,roots})=>roots.map(y=>({x,y,k:width/37}))),
  ].map(({x,y,k})=>{
    const tree=streetProp('tree',x,y),{width,rise,drop}=forestFootprint(tree.width,tree.height,tree.ay,k,groundPitch);
    return {tree,x,y,k,left:x-width/2,right:x+width/2,top:y-rise,bottom:y+drop};
  });
  const planted=plantingSpace([...wells,...shadeGroves,...venueGardens,...eastBacks,
    ...eastYards,...theatreBanks,...civicGardens,...financeGardens,...hallBeds]);
  const corridor=canopyClearance(c,[
    {path:express,radius:25.5},{path:roads,radius:21.5},{path:rail,radius:15.5},
    {path:driveways,radius:16},{path:emergency,radius:16},
  ],plantingMask);
  const shore=new Path2D(shoreline);
  const inland=canopyClearance(c,[{path:shore,radius:2}],plantingMask);
  const facades=blocks.flatMap(({id,lot:[x,y],span})=>{
    if(id in expanded || (!setback(id) && !(id in serviceLots)))return [];
    const half=span/2+1;
    return [{left:x-half,right:x+half,top:y-setback(id)-facadeHeight(id,doors)/groundPitch,bottom:y}];
  });
  function foliage(s: ReturnType<typeof streetProp>, x: number, y: number, k: number) {
    const crown = s.canvas;
    const X = 2 * x,
      Y = 2 * y,
      K = 2 * k;
    const above=s.ay*K,below=(s.height-s.ay)*K,width=s.width*K;
    const cover=streetCover(X,Y,width,above,below,()=>crown,true);
    cover.extent.halfWidth+=maximumWind*Math.max(above,below);
    layers.push({
      x: X,
      y: Y,
      extent:cover.extent,
      occluder:{...cover.occluder,sway:{pivot:above,shear:t=>wind(x,y,t)*groundPitch}},
      groundPass:shelterOptics(X,Y,width,above/groundPitch,10,()=>crown,below/groundPitch),
      paint(ctx, t) {
        const drift = wind(x, y, t);
        ctx.save();
        ctx.transform(K, 0, K * drift, K / groundPitch, X, Y);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(crown, -s.ax, -s.ay, s.width, s.height);
        ctx.restore();
      },
    });
  }
  // Surveyed tree wells have their own clearance and must not consume
  // the random stream for the rest of the city.
  for(const {tree,x,y,k} of wells)foliage(tree,x,y,k);
  function prop(kind: StreetProp, x: number, y: number, k = 0.55) {
    const s = streetProp(kind,x,y,rand(100));
    const {width,rise,drop}=forestFootprint(s.width,s.height,s.ay,k,groundPitch);
    const top=y-rise,bottom=y+drop,height=rise+drop;
    if(extraParking(x,bottom,width,height))return;
    if (x > 878 && x < 980 && y < 94) return; // Clearing for the herd and hare tracks.
    if (near(driveways, x, y, 32) || near(emergency,x,y,32)) return;
    if (aprons.some((site) =>
      bottom >= site.y && top <= site.y + 3 &&
      Math.abs(Math.abs(x - site.x) - site.offset) < (site.width + width) / 2 + 2
    )) return;
    if (Math.abs(x - 111) < 18 && Math.abs(y - 179) < 15) return;
    if (kind === 'tree' || kind === 'pine' || kind === 'flowers' || kind === 'bush') {
      if(x<185 && y<320){
        if(!woodRoom(x,bottom,width,height))return;
      }
      if (residentialPlot(x,bottom,width,height)) return;
      if (pondFootprint(x,y)) return;
      // The trunk may be outside the fire ring while the crown hides a seat.
      if (Math.abs(x-woodsPit.x)<18+k*s.width/2 && y>campSeat[1]-12 && y-s.ay*k/groundPitch<woodsPit.y+16) return;
      if (Math.abs(x-1464)<106+s.width*k/2 && y>215 && y-s.ay*k/groundPitch<354) return;
      if (coversCrane(x,bottom,width,height)) return;
      if (coversTramDeck(x,bottom,width,height)) return;
      if (x > 2270 && y >= 76 && y - s.ay*k/groundPitch < 122) return;
      if (x+width/2 >= 2240 && [132,556].some(lane => bottom >= lane-14 && top <= lane+14)) return;
      if (x+width/2 >= memorial.x - 3 && x-width/2 <= memorial.x + memorial.w + 3 &&
          bottom > memorial.y - 16 && top < memorial.y + memorial.h) return;
      // The tree base may clear a gate while its crown still masks the entrance.
      if (kind === 'pine' || kind === 'tree') {
        for (const [a, b] of [expanded.cemetery, expanded.castle]) {
          if (y >= b && y - b < s.ay * k / groundPitch + 6 && Math.abs(x - a) < 10 + k * s.width / 2)
            return;
        }
      }
      // Reserve the passing lane as well as the asphalt below a canopy.
      if (network.nearestWalkable(Math.round(x/4),Math.round(y/4),1)) return;
      if(blocksRoad(x,bottom,21.5+width/2,height))return;
      if(!corridor(x,bottom,width,height))return;
      if ((x < 75 && y > 195 && y < 258) || !c.isPointInPath(shore, 3 * x, 3 * y)) return;
      // The northern tile edge adjoins the hills. At the waterfront keep
      // the roots and cast shadow on soil, allowing fronds over the water.
      if(y>540 && !inland(x,bottom,width*.55,drop))return;
      const bounds={left:x-width/2,right:x+width/2,top,bottom};
      // The service centreline ends at the truck axle. Reserve the full
      // receiving pad, gate posts and the transfer cart beyond that endpoint.
      if(overlaps({left:214,right:receivingBay.x+13,top:receivingBay.gate-13,
        bottom:receivingBay.bumper+1},bounds))return;
      if(facades.some(f=>overlaps(f,bounds)) || !planted(bounds))return;
      if (kind === 'flowers' && x < 166 && y > 70 && y < 193) {
        // Wildflowers grow directly out of the moss here. Reserve the
        // formal ceramic planter sprites for the station and city streets.
        layers.push({x:2*x,y:2*y,paint(ctx,t){
          const lean = Math.round(12*wind(x,y,t));
          ctx.save();
          ctx.translate(2*x,2*y);
          for(let j=0;j<7;j++){
            const u=j*3-9, v=(x+j*5)%7-3;
            ctx.fillStyle='#254b3b';
            ctx.fillRect(u-2,v,5,2);
            ctx.fillStyle=j%2?'#8ebc58':'#5f984f';
            ctx.fillRect(u,v-3,1,4);
            ctx.fillRect(u-1,v-1,3,1);
            if(j%3===1)continue;
            ctx.fillStyle=j%3?'#ffe9b2':'#df9fbd';
            ctx.fillRect(u-1+lean,v-4,3,2);
            ctx.fillStyle='#ffcb59';
            ctx.fillRect(u+lean,v-4,1,1);
          }
          ctx.restore();
        }});
        return;
      }
      foliage(s, x, y, k);
      return;
    }
    if (kind !== 'lamp' && near(roads, x, y, 26)) return;
    if(kind==='lamp'){
      layers.push({x:x*2,y:y*2,paint(ctx,t,_doors,night=0){
        if(!night)return;
        lamp(ctx,x*2,(y-25*k)*2,32*k,night*(.78+.04*Math.sin(t*2+x)));
      }});
    }
    c.drawImage(s.canvas, x - s.ax * k, y - s.ay * k, s.width * k, s.height * k);
  }
  function line(path: Path2D, width: number, color: string | CanvasPattern, dash: number[] = []) {
    c.setLineDash(dash);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(path);
    c.setLineDash([]);
  }
  const ink = '#242437',
    cream = '#fff0c8';
  c.fillStyle = '#82ad59';
  c.fill(shore);
  c.save();
  c.clip(shore);
  if(!reuseGround){
    meadowMaterial(c, shore);
    yield;
    dryCoast(c);
    // Sandstone courses transition into the market's copper and terracotta paving.
    // Clip under the pedestrian network so the street retains its kerbs.
    c.save();
    const quay=new Path2D('M1578 609H2230Q2228 630 2198 637L2050 645 1760 642 1746 730H1578Z');
    c.clip(quay);
    c.fillStyle=groundFinish(c,'hearth');
    c.fillRect(1578,609,660,122);
    const glaze=c.createLinearGradient(0,614,0,647);
    glaze.addColorStop(0,'#5e35467a');
    glaze.addColorStop(1,'#ffcb7f55');
    c.fillStyle=glaze;
    c.fillRect(1578,609,660,122);
    c.restore();
    yield;
  }
  // Preserve the prop generator's sequence from the former snow tile grid.
  for (let j = 0; j < 158; j += 6) for (let i = 0; i < 1184; i += 9) rand(2);
  yield;
  for (const [x, y, w, h] of [
    [290, 149, 744, 474],
    [2016, 181, 252, 171],
    [2016, 384, 252, 200],
    [0, 505, 312, 258],
    [1008, 620, 270, 117],
  ] as const) {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(24, h / 4));
    c.clip();
    lotFloor(c,'promenade',x,y,w,h,16);
    // Keep vegetation locations stable when changing the material.
    for(let j=0;j<h;j+=6)for(let k=0;k<w;k+=9)rand(2);
    c.restore();
  }
  // The civic paving used to end halfway through the police station.
  // Close the street centreline beneath the asphalt to meet its curved kerb.
  c.save();
  c.clip(new Path2D(precinct + ' Z'));
  c.fillStyle=sidewalkStone(c);
  c.fillRect(910,190,192,138);
  for (const x of [940, 1052]) {
    const strip = new Path2D('M' + x + ' 222v53');
    line(strip, 10, '#7b6858');
    line(strip, 8, '#5b8847');
    for (let i = 0; i < 16; i++) {
      const y = 222 + i * 3.5;
      disc(x + Math.sin(i) * 1.5, y, 2, '#83ad53');
      disc(x + Math.cos(i) * 2, y, 0.9, i % 2 ? '#ffe695' : '#ffc4c5');
    }
  }
  c.restore();
  yield;
  for (let i = 0; i < 16000; i++) r(rand(cityWidth), rand(763), 2, 1, i % 2 ? '#ffffff26' : '#26332a30');
  // Stone quay on the mainland and a separate sheltered cove beyond the bridge.
  c.fillStyle = sidewalkStone(c);
  c.fillRect(1580, 621, 172, 131);
  yield;
  const island = new Path2D(estateShore);
  c.fillStyle = '#81b15d';
  c.fill(island);
  if(!reuseGround)meadowMaterial(c, island);

  for (let j = 0; j < 3100; j++) {
    const x = 1810 + ((j * 47) % 414),
      y = 766 + ((j * 103 + Math.floor(j / 13) * 29) % 224);
    if (c.isPointInPath(island, x * 3, y * 3)) r(x, y, 1.7, 0.85, j % 2 ? '#3b833c75' : '#e6f69775');
  }
  promenadeGround(c);
  for (const x of [1780, 1856, 1948, 2020, 2120, 2212]) {
    prop('lamp', x, 639, 0.55);
    prop('flowers', x + 12, 640, 0.42);
  }

  layers.push({
    x: 222,
    y: 358,
    paint(ctx, t, _, night = 0) {
      trailGate(ctx, t, night);
    },
  });
  // Clumps on the scree, with a clear band along the hiking trail.
  for (const centre of [1007, 1218, 1294, 1342]) {
    for (let k = 0; k < 13; k++) {
      const x = centre + ((k * 17) % 47) - 22,
        y = 96 + ((k * 11) % 23);
      if (x < 1043 || x > 1203) prop('pine', x, y, 0.38 + (k % 4) * 0.08);
    }
  }
  yield;
  // Wild planting belongs to the forest and uplands. Paved blocks use
  // surveyed gardens instead of isolated random trees and flower pots.
  for (let row = 0; row < 780; row += 11) {
    yield;
    for (let col = rand(14); col < cityWidth; col += 14) {
      const x = col + rand(9) - 4,
        y = row + rand(7) - 3;
      if (x < 317 && y > 657) continue;
      if (x >= 2010 && x <= 2276 && y < 153) continue;
      if ((x > 1560 && y >= 626) || (x > 812 && x < 1008 && y >= 541 && y < 618)) continue;
      if ((x > 870 && x < 1285 && y >= 620) || (x > 660 && x < 813 && y > 533)) continue;
      if (x >= 148 && x < 434 && y >= 128 && y <= 301) continue;
      if (x >= 90 && x < 150 && y >= 157 && y <= 235 && (row / 11 + col) % 3) continue;
      if (x > 1260 && x < 1320 && y > 206 && y < 310) continue;
      if (
        (x > 980 && y < 100) ||
        rand(4) === 1 ||
        Object.values(doors).some(
          ([a, b, w, h]) => Math.abs(a - x) < w / 2 + 3 && y > b - h - 3 && y < b + 13,
        )
      )
        continue;
      if (network.nearestWalkable(Math.round(x / 4), Math.round(y / 4), 2)) continue;
      if (x<165 || y<130)
        prop(y<160?'pine':'tree',x,y,.4+rand(30)/100);
    }
  }
  for (const x of [368, 412]) {
    prop('lamp', x, 256, 0.56);
  }
  c.restore();
  if(!reuseGround){
    c.save();
    c.clip(shore);
    // Inset stone pads and paired planting pockets frame the seating area.
    // Pave the access spurs over these pads so they meet the sidewalk seamlessly.
    for (const {
      seat: [u, v],
    } of courtyards) {
      const x = u / 2,
        y = v / 2;
      for (const [inset, tone] of [
        [0, '#796653'],
        [1, '#e6cc98'],
        [2, '#b49e83'],
      ] as const) {
        c.beginPath();
        c.roundRect(x - 19 + inset, y - 6 + inset, 38 - 2 * inset, 12 - 2 * inset, 6 - inset);
        c.fillStyle = tone;
        c.fill();
      }
      for (let j = -2; j <= 2; j++) {
        r(x + j * 4 - 1.8, y - 4, 3.6, 8, '#eddaba');
        r(x + j * 4 - 1.8, y, 3.6, 0.5, '#c2af8d');
      }
      for (const sign of [-1, 1]) {
        const a = x + 14 * sign;
        disc(a, y, 4, '#405841');
        disc(a, y - 1, 3.5, '#6e9e45');
        for (let j = 0; j < 7; j++)
          disc(a + Math.cos(j * 2.4) * 2, y - 1 + Math.sin(j * 2.4) * 2, 0.7, j % 2 ? '#ffe19a' : '#fa858e');
      }
    }
    const pavingFinish = sidewalkStone(c);
    const walks = streetSurface(cityWidth,cityHeight,g=>{
      g.lineWidth=roadspec.local.walkEnvelope;g.stroke(roads);
      // Connect each facade to its public entrance with the same paving bond.
      for(const {id,lot:[x,y],span,depth} of blocks){
        if(id in expanded || !depth) continue;
        const half=span/2+7;
        g.fillRect(x-half,y-depth-3,half*2,depth+13);
      }
      g.lineWidth=roadspec.boulevard.walkEnvelope;g.stroke(express);
      // Keep the transfer car park out of the expressway sidewalk.
      g.lineWidth=roadspec.waterfront.walkEnvelope;g.stroke(new Path2D(terminalAccess.join(' ')));
      g.fillRect(2104,18,168,96);
      // Continuous paved blocks prevent narrow grass spurs between the
      // building apron, the pedestrian grid and each of the four curbs.
      // Fill the complete blocks. Isolated gaps between curb strokes used
      // to show up as leaf-shaped scraps of terrain beside the houses.
      g.fillRect(1034,174,290,361);
      g.fillRect(1260,396,348,202);
      g.fillRect(1324,165,284,231);
      g.fillRect(160,36,336,104);
      g.fillRect(1608,165,2284-1608,368-165);
      g.fillRect(1608,368,2148-1608,598-368);
      // The point samples for the bench approaches leave grass islands
      // between adjacent spurs. Join the full promenade to the block above.
      // The shared shoreline clip trims the outer edge to the actual bay.
      g.fillRect(1000,598,580,156);
      g.fillRect(1752,598,482,58);
      for(let y=0;y<network.h;y++) for(let x=0;x<cityWidth/4;x++){
        if(network.walkable(x,y)) g.fillRect(x*4-11,y*4-11,22,22);
      }
    // Walk surfaces are a raster union of the full pedestrian network. Keep
    // the surveyed curb boundary direct at junctions so smoothing cannot bow a
    // sidewalk into the carriageway or leave a wedge over a lot entrance.
    },7,false);
    c.save();
    c.clip(shore);
    paintSurface(c,walks,pavingFinish,false);
    // A continuous stone coping follows the water even around the quay corners.
    c.save();
    c.beginPath();c.rect(1020,620,1204,134);c.clip();
    c.lineJoin='round';
    line(shore,8,'#826046');
    line(shore,6,'#e1bd87');
    line(shore,3,'#fff0c8');
    c.restore();
    // Back each seat with a planted border. Leave the stone approach
    // open on the south side, including the second walking column.
    for(const [index,[x,y]] of coveSeats.entries()){
      for(const side of [-1,1]){
        const left=x+(side<0?-21:10);
        lotFloor(c,'grass',left,y-7,11,12,2);
        c.save();c.translate(left+.5,y+3);c.scale(.5,.5);
        bed(c,0,0,20,(index+(side>0?1:0))%4);
        c.restore();
      }
      hedge(c,x-18,y-6,x+18,y-6);
    }
    // The walk mask spans the road bridge. Cut the channel back through
    // that stone before the asphalt and its railing close over the stream.
    riverBed(c, water);
    cascadeBanks(c);
    // Courtyards replace the paving within their parcel only. Carriageways,
    // accessible crossings and cycle tracks are cut over the ground later.
    lotCourts(c, blocks, network);
    residentialGround(c,false);
    spring(c);
    c.restore();
    yield;
  }
  layers.push(...publicSquares(c), ...civicPockets(c));
  if(!reuseGround){
    paintCycleways(c,false);
    // The local aisle has a narrower section than the through road. Maintain
    // a clear surface across the former grass gap at the transfer loop.
    const pavement = asphalt(c);
    const access = new Path2D(terminalAccess.join(' '));

    for (const [x, y] of quayStops) {
      // Match the eight-unit bypass to the curb without paving over the sea.
      lotFloor(c,'promenade',x-18,quayBoardingY,36,y+10-quayBoardingY);
      for(const dx of [-17,16])r(x+dx,quayBoardingY,1,y-quayBoardingY,'#876a55');
      for(let i=-16;i<16;i+=2)r(x+i,quayBoardingY+3,1.3,1,'#ffcc65');
      for (let i = -14; i <= 14; i += 2) r(x + i, y + 1, 1.5, 0.8, '#d49347');
    }
    c.restore();
    c.lineJoin = 'round';
    const carriageway = streetSurface(cityWidth,cityHeight,g=>{
      g.lineWidth=roadspec.local.width;g.stroke(roads);
      // Merge the lay-bys before outlining the curb so there is no internal lip.
      for(const {top,bottom} of venueParking)
        g.fillRect(venueCurb.road,top,venueCurb.outer-venueCurb.road,bottom-top);
      // Trace the spur and avenue together, including the diagonal merge.
      g.lineWidth=15;g.stroke(driveways);
      g.fillRect(...prisonYard);
      g.lineWidth=ambulanceExit.width;g.stroke(emergency);
      g.fill(new Path2D(apron));
      g.beginPath();
      g.arc(entertainmentCircle.x,entertainmentCircle.y,21,0,Math.PI*2);
      g.fill();
      g.lineWidth=42;
      g.stroke(new Path2D('M2098 368h100'));
      g.lineWidth=roadspec.boulevard.width;g.stroke(express);
      g.lineWidth=roadspec.waterfront.width;g.stroke(access);
      for(const x of transferBays)g.fillRect(x-2,24,31,36);
      // Opposed fillets must not leave a curb tooth in the through aisle.
      g.fillRect(2143,90,30,16);
    },3,false);
    c.save();
    c.lineCap=c.lineJoin='round';
    // The plaza stops at the near curb. Keep the existing paving bond
    // continuous across the theatre approach and the tram sidewalk.
    const [hallX,hallY]=civicLots.hall;
    c.fillStyle=sidewalkStone(c);
    const steps=hallY-setback('hall');
    c.fillRect(hallX-64,steps,128,268-steps);
    for(const {left,right,top,bottom} of hallBeds){
      const w=right-left;
      lotFloor(c,'grass',left,top,w,bottom-top,3);
      const outer=left<hallX?left+5:right-5;
      const inside=left<hallX?left+11:left+2;
      hedge(c,left+3,top+3,right-3,top+3);
      bed(c,inside,bottom-1,w-13,1);
      gardenFence(c,left+1,right-1,bottom);
      foliage(streetProp('tree',outer,bottom-3),outer,bottom-3,.55);
    }
    for(const dx of [-13,12]){
      r(hallX+dx,steps,1,hallY-steps,'#af8655');
      r(hallX+dx+.3,steps,.4,hallY-steps,'#ffe9b6');
    }
    const parking=new Path2D(hotelParking);
    c.fillStyle=pavement;c.fill(parking);c.strokeStyle='#9a816c';c.lineWidth=1;c.stroke(parking);
    for(const x of [610,674]){
      for(let i=1;i<3;i++)r(x+i*9,271,0.6,11,cream);
      r(x+1,270,26,1,'#ffd987');
    }
    c.restore();
    // One final asphalt pass trims every forecourt to the actual curved curb.
    paintSurface(c,carriageway,pavement,true);
    // The shared curb already follows the asphalt union.
    c.save();
    c.clip(carriageway,'evenodd');
    const district = (color:string)=>{
      const shade=c.createRadialGradient(724,435,225,724,435,390);
      shade.addColorStop(0,color);
      shade.addColorStop(1,'#15274b00');
      return shade;
    };
    c.fillStyle=district('#11275284');
    c.fillRect(334,45,780,780);
    c.restore();
    paintCircle(c,circle);
    paintCircle(c,entertainmentCircle);

    // Paint furniture on the two raised islands after the pavement union.
    for(const x of [2120,2248]){
      hedge(c,x,118,x+14,118);
      gardenFence(c,x-2,x+16,123);
    }
    c.save();
    for(const x of transferBays){
      r(x,28,27,3,ink);
      for(let j=0;j<3;j++)r(x+1+9*j,28,7,1,'#eee0ba');
      r(x+7,29,13,2,'#fcc868');
      r(x,31,.8,19,cream);
      r(x,49,27,.8,cream);
      r(x+26,31,.8,19,cream);
      c.save();
      c.translate(x+13,40);
      c.scale(.92,.92);
      sideCar(c,(x+39)%5,true,0,false);
      c.restore();
    }
    for (const u of [2128, 2204]) {
      r(u, 70, 44, 14, '#e6b866');
      r(u + 1, 71, 42, 12, '#277566');
      // Glazed charging canopy, segmented solar glass and cable pedestals.
      for (let j = 0; j < 4; j++) {
        const x = u + 2 + j * 10;
        r(x, 70, 9, 12, '#152849');
        r(x + 1, 71, 7, 8, '#387096');
        r(x + 1, 74, 7, 1, '#80cfda');
        r(x + 4, 71, 1, 8, '#80cfda');
        r(x + 3, 81, 4, 6, '#14243c');
        r(x + 4, 82, 2, 2, '#81ffd7');
      }
    }
    c.restore();
    for(const y of transferRows){
      for(let i=-6;i<=6;i+=3)r(transferGate+i-.8,y-7,1.6,14,cream);
      for(const side of [-1,1]){
        r(transferGate+side*11-.5,side>0?y-7:y+.5,1,6.5,cream);
        r(transferGate-7,y+side*9-1,14,2,'#d7a552');
        for(let j=-5;j<=5;j+=2)r(transferGate+j-.5,y+side*9-.5,1,1,cream);
      }
    }
    line(new Path2D('M2158 125V112 M2140 98H2128Q2116 98 2116 86V72Q2116 60 2128 60H2174 M2202 60H2248Q2260 60 2260 72V85 M2174 98H2168 M2202 98H2208 M2230 98H2246 M2272 98H2284 M2219 125V112'),.75,'#efd997',[4,5]);
  }
  const roofBands=projectedWings(doors);
  const arrows=laneArrows(roofBands);
  paintRoadDashes(c,arrows);
  // The curb must be cut after the expressway strokes. Keep the raised
  // pedestrian strip on the parking side of the through lanes.
  for (const x of [2158, 2219]) {

    for (let i = 0; i < 6; i++) r(x - 7.5 + i * 2.7, 133, 1.5, 8, cream);
    r(x - 7, 130, 6, 1, cream);
  }
  bridgeKerb(c,riverBridge,1);
  for (const [x, y] of [...verticalCrossings, ...crossings]) {
    const vertical = verticalCrossings.some(([u, v]) => u === x && v === y);
    c.save();
    c.translate(x, y);
    if (vertical) c.rotate(Math.PI / 2);
    const radius = crossingRadius(y);
    for (const side of [-1, 1]) {
      r(-10,side*(radius-1)-0.7,3,1.4,'#222637');
      for(let j=0;j<3;j++)r(-9.8+j,side*(radius-1)-0.5,.4,1,'#88929d');
      r(-5.6,side*(radius+1)-1.3,11.2,2.6,'#87705f');
      r(-5, (radius+1) * side - 1, 10, 2, '#d8a85f');
      for (let j = -4; j <= 4; j += 2) r(j, (radius+1) * side - 0.5, 1, 1, '#ffe094');
      // End each approach at its own lane, short of the pedestrian stripes.
      const offset=side*8;
      if(!insideJunction(x+(vertical?0:offset),y+(vertical?offset:0)))
        r(offset-.6,side>0?1-radius:1,1.2,radius-2,cream);
    }
    c.restore();
  }
  // Road clearance alone cannot see a tall foreground wing. Project each
  // roof to the street so a signal on the far curb keeps its own silhouette.

  for (const [index, [x, y]] of [...crossings, ...verticalCrossings].entries()) {
    const vertical = index >= crossings.length;
    const radius = crossingRadius(y);
    for (let stripe = -6; stripe <= 6; stripe++) {
      const j = stripeOffset(x,y,stripe) - .65;
      const span = roadspec.local.crossing;
      if (vertical) r(x + j, y - span/2, 1.3, span, cream);
      else r(x - span/2, y + j, span, 1.3, cream);
    }
    const served = signals.served.has(index);
    if (vertical && !served) continue;
    for (const side of [-1, 1]) {
      const curb = side * (radius + 2);
      // Project signal heads away from both passing lanes. A south post
      // on a vertical street would put its lens directly over the walker.
      const offsets=vertical ? [-side*10,-side*14,-side*18] : [14,-14,18,-18];
      const candidates=offsets.map(offset=>({
        col:x+(vertical?curb:side*offset),row:y+(vertical?side*offset:curb),
      }));
      // Retain every legal fallback when the entire approach is occluded.
      const hidden=({col,row}:typeof candidates[number])=>Number(roofBands.some(
        b=>col>=b.left && col<=b.right && row>=b.top && row<b.bottom));
      if(served)candidates.sort((a,b)=>hidden(a)-hidden(b));
      for (const {col,row} of candidates) {
        if (near(roads, col, row, 34) || near(rail, col, row, 16) || near(driveways, col, row, 32) || near(emergency,col,row,22)) continue;
        if (Object.values(doors).some(([a, b]) => Math.abs(col - a) < 10 && Math.abs(row - b) < 15)) continue;
        // Keep the signal head and post clear of the cottages' approach.
        if (residences.some(home => Math.abs(col - home.x) < 8 && row >= home.y && row <= home.lane + 16)) continue;
        if (network.walkable(Math.round(col / 4), Math.round(row / 4))) continue;
        if (served) {
          if (!vertical) rand(100); // Preserve the landscape seed of the replaced lamp.
          layers.push(crossingSignal(col, row, () => signals.phase(index), vertical ? 0 : curb));
        } else prop('lamp', col, row, 0.45);
        break;
      }
    }
  }
  line(rail, 16, '#211d3644');
  line(rail, 12, ink);
  line(rail, 10, '#78747b');
  line(rail, 9, '#373542', [2, 2]);
  line(rail, 6, '#b0a998');
  line(rail, 4, '#353441');
  tunnel(c, false);
  neighborhoodSquare(c);
  layers.push(fountainLayer(1518,272));
  // Front gates flank the walk to the stop. Plant a taller screen only
  // where the setback is deep enough to keep branches off the marquee.
  for(const {left,right,top,bottom} of venueGardens){
    if(bottom-top<6){
      bed(c,left+1,bottom-1,right-left-2,left%3);
      continue;
    }
    lotFloor(c,'grass',left,top,right-left,bottom-top,2);
    if(right-left<12){
      hedge(c,(left+right)/2,top+4,(left+right)/2,bottom-3);
      grove(c,left,top,right,bottom-6);
    }else{
      hedge(c,left+3,top+5,right-3,top+5);
      if(bottom-top>14)grove(c,left,top,right,bottom-1);
      else bed(c,left+3,bottom-1,right-left-6,left%3);
    }
    gardenFence(c,left,right,bottom);
  }
  // Keep the cycle racks by the rear walk, outside the garden gates.
  for (const x of [2038, 2174]) {
    const u=x+65,v=404;
    layers.push({
      x: u * 2,
      y: v * 2,
      paint(ctx) {
        ctx.save();
        ctx.scale(2, 2);
        ctx.translate(u, v);
        ctx.fillStyle = '#25243c45';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        for (const a of [-6, 6]) {
          ctx.beginPath();
          ctx.arc(a, -3, 3.3, 0, 2 * Math.PI);
          ctx.strokeStyle = '#1f2136';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.lineWidth = 0.5;
          ctx.strokeStyle = '#e2d9bf';
          ctx.stroke();
        }
        ctx.strokeStyle = x === 2038 ? '#d64531' : '#288cb3';
        ctx.lineWidth = 1.1;
        ctx.stroke(new Path2D('M-6 -3L-2 -8L0 -3H-6M0 -3L4 -7L-2 -7M6 -3L3 -10'));
        ctx.strokeStyle = '#232037';
        ctx.stroke(new Path2D('M-4 -8H-1M2 -10H6M-1 -3H1'));
        ctx.restore();
      },
    });
  }
  plantedBorders(c);
  for(const {left,right,top,bottom} of [...eastBacks,...theatreBanks]){
    lotFloor(c,'grass',left,top,right-left,bottom-top,5);
    grove(c,left+1,top,right-1,bottom-4);
    railing(c,left+1,right-1,bottom);
  }
  for(const {left,right,top,bottom} of [...eastYards,...civicGardens]){
    lotFloor(c,'grass',left,top,right-left,bottom-top,3);
    const mid=(left+right)/2;
    if(right-left<8){
      hedge(c,mid,top+4,mid,bottom-2);
      continue;
    }
    hedge(c,mid,top+6,mid,bottom-5);
    grove(c,left,top,right,bottom-10);
    gardenFence(c,left+1,right-1,bottom);
  }
  for (const {left:x,right,top,bottom} of financeGardens) {
    const w=right-x;
    lotFloor(c,'grass',x,top,w,bottom-top,3);
    const inset=Math.min(11,w*.21);
    for(const edge of [x,right-inset])grove(c,edge,top,edge+inset,bottom-4);
    c.save();
    // Leave a clear center between both tree beds and the front rail.
    c.translate(x+w/2,(top+bottom)/2-1);
    c.scale((w-2*inset)/26,(bottom-top-6)/32);
    c.translate(-x-w/2,-583);
    // Two winding perennial borders around a stone birdbath.
    const mid = x + w / 2;
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4,
        radius = 6 + (i % 6);
      const u = mid + Math.cos(a) * radius,
        v = 583 + Math.sin(a) * radius * 1.25;
      disc(u, v, 2.1, '#294842');
      disc(u, v - 0.8, 1.8, i % 2 ? '#79aa45' : '#49824f');
      if (i % 4) {
        disc(
          u,
          v - 1.6,
          1.1,
          (w > 40 ? ['#ffb550', '#f6697a', '#fff2c0'] : ['#bcbaff', '#7f6ccd', '#fff3cb'])[i % 3],
        );
        disc(u, v - 1.9, 0.42, '#fff5b4');
      }
    }
    c.restore();
    c.save();
    c.translate(mid,(top+bottom)/2-1);
    c.scale(.82,.6);
    c.translate(-mid,-583);
    disc(mid, 584, 4, '#405154');
    disc(mid, 583, 3.8, '#efd5ae');
    disc(mid, 582.7, 2.8, '#44a8ae');
    disc(mid - 1, 581.8, 1, '#bdffef');
    c.restore();
    railing(c,x+1,right-1,bottom);

    layers.push({
      x: mid * 2,
      y: 1154,
      paint(ctx, t) {
        for (const d of [-1, 1]) {
          const u = mid * 2 + d * 14 * Math.sin(t * 0.7 + mid),
            v = 1142 + Math.cos(t * 1.7 + d) * 7;
          ctx.fillStyle = d === 1 ? '#ffe784' : '#ffd1f4';
          for (const side of [-1, 1]) ctx.fillRect(u, v, side * (1.6 + Math.sin(14 * t)), 2);
        }
      },
    });
  }
  for (const x of [824, 894, 916, 970]) prop('lamp', x, 594, 0.48);
  // The waterfront services share one paved square with a pedestrian median.
  for (const x of [1010, 1154, 1277]) for (let y = 640; y < 730; y += 21) prop('lamp', x, y, 0.45);
  // Only the prison has parking here. Both engine doors need a clear apron.
  for (const x of [1024, 1046, 1090, 1112]) {
    r(x, 715, 1, 8, cream);
    r(x, 723, 8, 1, cream);
  }
  // Tie the landing to the estate walk. Keep the corner and both passing
  // lanes free of planting, including the outstretched crown of each palm.
  const estatePath=new Path2D();
  estatePath.moveTo(estateWalk[0],estateWalk[1]);
  estatePath.lineTo(estateWalk[2],estateWalk[3]);
  estatePath.lineTo(estateWalk[4],estateWalk[5]);
  c.save();
  c.lineCap='round';
  c.lineJoin='round';
  c.strokeStyle=sidewalkStone(c);
  c.lineWidth=15;
  c.stroke(estatePath);
  c.restore();
  bed(c,2128,801,14,2);
  for(const y of [833,865,897]) hedge(c,2179,y,2179,y+15);
  // The paths stay open between clusters. South-facing plants use the same
  // animated canopy and shadows as gardens on the mainland.
  for (const [x, y, k] of [
    [1848, 838, 0.82],
    [1861, 856, 0.58],
    [1838, 873, 0.67],
    [1849, 895, 0.76],
    [1866, 920, 0.58],
    [1851, 924, 0.41],
    [1891, 811, 0.59],
    [1912, 803, 0.55],
    [1974, 796, 0.62],
    [2047, 796, 0.51],
    [2072, 804, 0.62],
    [2196, 841, 0.65],
    [2203, 864, 0.59],
    [2194, 881, 0.48],
    [2200, 906, 0.71],
    [2196, 926, 0.55],
  ])
    prop('tree', x, y, k);
  // Carry the tile apron through the gate, up to the gravel trail.
  c.fillStyle=sidewalkStone(c);
  const {axis,half,start,end}=villaGate;
  const shoulder=9;
  c.beginPath();
  c.moveTo(axis-half,start);
  c.lineTo(axis+half,start);
  c.lineTo(axis+half,end-8);
  c.lineTo(axis+shoulder,end);
  c.lineTo(axis-shoulder,end);
  c.lineTo(axis-half,end-8);
  c.closePath();
  c.fill();
  // Narrow the stone edging to the gravel shoulder without a bar across the path.
  for(const d of [-1,1]){
    for(let i=8;i<end-start;i++){
      const inset=Math.max(0,i-(end-start-8))*(half-shoulder)/8;
      const x=axis+d*(half-inset);
      r(x-1,start+i,2,1,'#755c47');
      r(x-.65,start+i,1.3,1,'#ffdea2');
    }
  }
  for(const [left,right] of villaBeds){
    hedge(c,left+3,964,right-3,964);
    if(right-left>40){
      const mid=(left+right)/2;
      railing(c,left,mid-13,970);
      railing(c,mid+13,right,970);
      bed(c,mid-12,973,24,2);
    }else railing(c,left,right,970);
  }
  for (const [x, y] of [
    [2152, 801],
    [2177, 815],
    [2177, 937],
    [2080, 953],
    [1974, 953],
    [1874, 953],
  ])
    prop('lamp', x, y, 0.6);
  // Keep the entire canopy above the pavement mask, with the feet on grass.
  for(const {left,right,top,bottom} of shadeGroves){
    grove(c,left,top,right,bottom-2);
    gardenFence(c,left+2,right-2,bottom);
  }
  // Slatted front fences break at the door walk and any through path.
  for (const id of ['suburb', 'homes', 'school']) {
    const [x, y, w] = doors[id];
    for (let a = Math.ceil(x - w * 0.48); a < x + w * 0.48; a += 2) {
      if (
        Math.abs(x - a) < 16 ||
        near(roads, a, y + 6, 32) ||
        network.nearestWalkable(Math.round(a / 4), Math.round((y + 6) / 4), 1)
      )
        continue;
      r(a, y + 2, 1.4, 5, ink);
      r(a + 0.3, y + 1.6, 0.7, 4.7, '#a08d7e');
      r(a, y + 3, 2, 1, '#655765');
      r(a, y + 6, 2, 1.5, '#493f4a');
      r(a, y + 6, 2, 0.6, '#d4bea6');
    }
  }
  if(!reuseGround){
    dock(c);
    // WalkGrid turns at these same points. Keep the deck beneath the feet.
    for (const span of boardwalks) {
      // The full lagoon span belongs to the delta tile. Only cap its
      // junction here, otherwise the near half gets another shadow.
      const [x,y,u,v]=span;
      if(isLagoonPier(x,y,u,v))continue;
      // The pier end cap projects five units inland. Start its timber
      // beyond the paved promenade, leaving the full landing unobstructed.
      const start = y===632 && x<=736 && x===u && v>y ? 644 : y;
      pier(c,x,start,u,v);
    }
    // Carry the same paving pattern around the corner and over the inland
    // end cap. The lower aisle stays open all the way to the timber.
    const {x:axisX,inner,upper,lip,half:edge}=eastQuay;
    c.fillStyle=sidewalkStone(c);
    c.fillRect(inner,upper-4,axisX+edge-inner,lip-upper+4);
    // Finish both exposed ends of the produce row in the same stone.
    for(const x of [746,inner-15])c.fillRect(x,upper-13,7,21);
    for(const [offset,color] of [[0,'#493538'],[-1,'#edc28a'],[-2,'#ffecbc']] as const){
      r(axisX+edge+offset,upper,1,lip-upper,color);
      r(axisX+edge+offset,upper+2+offset,7-offset,1,color);
    }
    finishPiers(c);
    poolLedges(c);
    lake(c);
    cityParking(c);
    c.save();
    // The headland already carries the northern bend and the bridge.
    // Continue the same curve and paving on the city side of the tile.
    c.beginPath();c.rect(2076,0,54,148);c.clip();
    joinedTrails(c,[{paths:[valleyApproach],scale:.68}]);
    c.restore();
  }
  for(let j=0;j<29;j++){
    const x=1392+j*24;
    if([1540,1740,1952,2092].every(u=>Math.abs(u-x)>16))prop(j%3?'tree':'pine',x,116+j%3*3,.52);
  }
  layers.push(beacon(...lighthouseBase));

  // Carry the public sidewalk across the bay exit between the two curbs.
  const {x:exit,walk,width:laneWidth}=ambulanceExit;
  for(let dx=-4;dx<=4;dx+=2) r(exit+dx-.5,walk-3,1,6,cream);
  r(exit-laneWidth/2+1,walk-5,laneWidth-2,1,cream);
  serviceMarkings(c);
  depotMarkings(c);
  for (const { x, y, offset, width } of aprons) {
    // Maintenance pad at the left stall. Only the right stall has a through lane.
    const left = x - offset - width / 2;
    // The maintenance stall drains at the threshold. Continue the public
    // paving in front of it instead of painting a disconnected road stub.
    r(left, y, width, 1.8, '#454356');
    for (let j = .4; j < width; j += 1) r(left + j, y, .35, 1.5, '#a99b87');
    for (const u of [left, left + width - 1]) {
      r(u, y + 2, 1, 3, '#907753');
      r(u + .2, y + 2, .6, 3, '#ffdc88');
    }
  }
  yield;
  for (const {id,lot:[x,y,w,h],span,depth,facade} of blocks) {
    if (isEast(id) || id === 'cemetery' || id === 'zoo') {
      layers.push({
        signBounds: eastSignBounds(id),
        streetCutout: eastStreetCutout(id),
        y: 2 * y,
        paint(ctx, t, openings, night, _drill, visitors, _age, theme, _lift, _bypass, hour) {
          const m = ctx.getTransform();
          if (
            (2 * x + w) * m.a + m.e < 0 ||
            (2 * x - w) * m.a + m.e > ctx.canvas.width ||
            2 * y * m.d + m.f < 0 ||
            2 * (y - h*(id==='cemetery'?1+chapelRise/80:1)) * m.d + m.f > ctx.canvas.height
          )
            return;
          ctx.save();
          ctx.scale(2, 2);
          if (isEast(id)) eastArt(ctx, id, x, y, w, h, t, openings.get(id) ?? 0, night, visitors?.get(id), theme === 'christmas', hour);
          else sanctuary(ctx, id, x, y, w, h, t);
          ctx.restore();
        },
      });
      continue;
    }
    if (id in expanded) {
      if(id==='school'||id==='castle') layers.push(frontage(id,x,facade.base,span,facadeHeight(id, {...doors,...expanded})));
      continue;
    }
    c.save();
    if (id === 'forest') {
      // The meadow and river are already painted. The trail, gate and fire
      // ring use world coordinates, while fireflies roam within the lot.
      c.lineCap = 'round';
      // Return the station's timber boundary to the outside of the gate.
      hedge(c,123,193,142,193);
      gardenFence(c,119,147,200);
      // Recess the path into the meadow with a gravel shoulder and
      // staggered stone courses matching the station approach.
      line(clearing, 15, '#476740');
      line(clearing, 13, '#977759');
      line(clearing, 11, '#e7c493');
      c.lineCap='butt';
      line(clearing, 9, '#b69670');
      line(clearing, 9, '#dfba87',[4.5,.65]);
      line(clearing, 7, '#ebcc9d',[4.5,.65]);
      c.lineCap='round';
      // Level the last step into the public walk at (92,208).
      for(let j=0;j<4;j++){
        const w=10+j*1.5;
        r(x-w/2,y+j*3,w,3,'#937555');
        r(x-w/2+.5,y+j*3,w-1,2.5,'#dfc299');
        r(x-w/2+.5,y+j*3,w-1,.5,'#fff0c8');
      }
      // Low stone lanterns flank the landing outside the through aisle.
      const lanterns=[[91,184],[114,201]] as const;
      for(const [u,v] of lanterns){
        r(u-3,v-1,7,2,'#35284455');
        r(u-2,v-5,4,5,'#394258');
        r(u-1,v-5,2,4,'#aaa59a');
        r(u-3,v-2,6,2,'#555765');
        r(u-3,v-10,6,6,'#28374a');
        r(u-2,v-9,4,4,'#e88b44');
        r(u-1,v-9,2,3,'#fff6b8');
        r(u-4,v-11,8,2,'#303041');
        r(u-3,v-12,6,2,'#437478');
        r(u-1,v-13,2,1,'#ffcb71');
      }
      furnish(c,'bench',...campSeat);
      for(const [u,v] of stools)furnish(c,'stool',u,v);
      layers.push(fireLayer(woodsPit));
      for (let j = 0; j * 13 + 13 < h; j++) {
        for (let i = 0; i * 14 + 10 < w; i++) {
          const u = x - w / 2 + i * 14 + rand(6) + 4,
            v = y - h + j * 13 + rand(7) + 8;
          if (near(clearing, u, v, 26) || Math.hypot(u-woodsPit.x,v-woodsPit.y) < 20) continue;
          if (near(water, u, v, 42) || network.nearestWalkable(Math.round(u / 4), Math.round(v / 4), 2))
            continue;
          prop((i + j) % 4 ? 'pine' : 'tree', u, v, 0.48 + rand(25) / 100);
          if ((i + j) % 5 === 0) prop('flowers', u + 3, v + 3, 0.34);
        }
      }
      layers.push({
        x: 2 * x,
        y: 2 * y,
        glow(ctx,t,night){
          for(const [u,v] of lanterns)lamp(ctx,u*2,(v-7)*2,20,night*.68);
        },
        paint(ctx, t) {
          ctx.save();
          ctx.scale(2, 2);
          for (let i = 0; i < 32; i++) {
            const a = x - w / 2 + (i % 2 ? 39 : 109) + Math.sin(i * 3 + t * 0.8) * 17,
              b = y - h + 21 + i * 4 + Math.cos(i + t) * 6;
            ctx.globalAlpha = 0.55 + 0.4 * Math.sin(i + t * 2);
            ctx.fillStyle = '#ffec6055';
            ctx.fillRect(a - 1, b - 1, 3, 3);
            ctx.fillStyle = '#fffa8a';
            ctx.fillRect(a, b, 1.3, 1.3);
          }
          for (let i = 0; i < 8; i++) {
            const a = x - w / 2 + 10 + ((i * 43 + Math.floor(t * 11)) % Math.max(32, w - 24));
            const b = y - h + 12 + ((i * 29 + Math.floor(t * 7)) % Math.max(32, h - 24));
            const pulse = .35 + .65 * (0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.7));
            ctx.globalAlpha = pulse;
            ctx.fillStyle = '#fff59a';
            ctx.fillRect(a, b, 1.5, 1.5);
            ctx.globalAlpha = pulse * .32;
            ctx.fillStyle = '#d9ff87';
            ctx.beginPath(); ctx.arc(a + .75, b + .75, 4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        },
      });
    } else if (outdoors.some((o) => o === id)) {
      // Live activity areas are composed after the static terrain.
    } else if (id === 'port') {
      layers.push(...dockLights());
    } else if (id === 'square') {
      layers.push(plaza(c, x, y, w, h));
      for (const dx of [-39, 39])
        for (const dy of [-16, -94]) {
          prop('tree', x + dx, y + dy, 0.5);
          prop('lamp', x + dx * 0.62, y + dy + 6, 0.44);
        }
    } else if (id !== 'court' && id !== 'football' && id !== 'pingpong') {
      const doorstep = facade.base;
      const height = facadeHeight(id, doors);
      forecourt(c, id, x, y, span);
      if (id === 'theatre') {
        // Keep the central tram approach and the crosswalk behind the benches clear.
        for (const dx of [-75, 23]) {
          r(x + dx, y + 5, 52, 11, '#897365');
          r(x + dx, y + 4, 52, 10, '#fff0c1');
          lotFloor(c, 'grass', x + dx + 1, y + 5, 50, 8);
          for (let j = 0; j < 5; j++)
            prop(j % 2 ? 'bush' : 'flowers', x + dx + 6 + j * 10, y + 12, .48);
        }
        r(x - 11, y, 22, 19, '#742840');
        for (const dx of [-10, 9]) r(x + dx, y, 1, 19, '#f4c679');
        r(x - 9, y + 17, 18, 1, '#f4c679');
      }
      layers.push(frontage(id, x, doorstep, span, height));
      // Contact, sun and reflected light share the frontage ground pass.
      if (!depth) for (const dx of [-0.42, 0.42]) {
        prop('bush', x + dx * w, y + 2, 0.45);
        prop('flowers', x + dx * w + 4, y + 3, 0.43);
      }
    }
    c.restore();
  }
  return { tile, layers, arrows };
}

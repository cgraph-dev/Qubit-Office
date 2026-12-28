import { venueGardens } from './entertainmentBlock';
import { civicLots, hallBeds, civicGardens, theatreBanks, financeGardens } from './commercialPlan';
import { cityBorders, plantedBorders, grove, hedge, gardenFence } from './gardenStreets';
import { pondFootprint } from './koiCrossing';
import { roadClearance } from './streetTrack';
import { coversCrane } from './quayPlan';
import { finishPiers } from './pierJoints';
import { coversTramDeck } from './throughTram';
import { riverBed } from './fireflyRiver';
import { passageLayers, tradingGallery } from './passages';
import { planBlocks } from '../../art/town/blocks';
import { roadspec } from './roadProfiles';
import { furnish } from './courtyardFurniture';
import { tools } from '../../world/render/drawingTools';
import { paintCycleways } from './cycleways';
import { plantingSpace, overlaps } from './planting';
import { apron, circle, entertainmentCircle, paintCircle } from './precinctCircle';
import { streetSurface, paintSurface } from './sidewalks';
import { insideJunction, paintRoadDashes } from './roadMarkings';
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
import { expanded, terminalAccess } from './expansion';
import { terraceTrees, residences, residentialPlot, residentialLayers, residentialGround } from './residential';
import { bays, serviceLots } from './serviceDoors';
import { beacon } from './beacon';
import { trailGate } from './regional';
import { dryCoast } from './biomes';
import { facadeHeight, groundPitch } from '../../art/town/projection';
import { courtyards } from './courtyards';
import { sideCar, roadVehicle } from './vehicles';
import { plaza } from './plaza';
import { memorial, sanctuary } from './sanctuary';
import { eastSignBounds, eastStreetCutout, eastYards, eastBacks } from './eastLots';
import { eastArt, isEast } from './eastArt';
import { promenadeGround } from '../../art/town/greenway';
import { wind, bed } from '../../art/town/horticulture';
import { spring, refuge } from './highlands';
import {
  cityWidth,
  quayStops,
  hospitalEmergency, hotelParking,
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
  boardwalks,
  lighthouseBase,
  riverBridge,
  tunnel,
} from './geography';
import { dock, dockLights, pier } from './waterfront';
import { receivingBay, accessLanes, depotLanes, depotMarkings, serviceRoads } from './dispatch';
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
) {
  const blocks=planBlocks({...doors,...expanded});
  const layers: StreetLayer[] = [...residentialLayers(), ...passageLayers(), tradingGallery()];
  const tile = document.createElement('canvas');
  tile.width = cityWidth * 3;
  tile.height = cityHeight * 3;
  const c = tile.getContext('2d', { willReadFrequently: true })!;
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
  const water = new Path2D(river);
  const probe = terrainProbe(c);
  const blocksRoad=roadClearance(centerlines);
  function near(path: Path2D, x: number, y: number, width: number) {
    c.lineWidth = width;
    return probe(path, x * 3, y * 3);
  }

  const aprons = (['depot', 'fire'] as const).map((id) => {
    const [x, y] = serviceLots[id];
    return { x, y, ...bays[id] };
  });
  const planted=plantingSpace();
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
    layers.push({
      x: X,
      y: Y,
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
  for (const [x,y] of terraceTrees) foliage(streetProp('tree', x, y), x, y, .39);
  for(const {x,width,roots} of cityBorders){
    for(const y of roots) foliage(streetProp("tree",x,y),x,y,width/37);
  }
  function prop(kind: StreetProp, x: number, y: number, k = 0.55) {
    const s = streetProp(kind,x,y,rand(100));
    if (x > 878 && x < 980 && y < 94) return; // Clearing for the herd and hare tracks.
    if (near(driveways, x, y, 32)) return;
    if (aprons.some((site) =>
      y >= site.y && y - site.y <= s.ay * k / groundPitch + 3 &&
      Math.abs(Math.abs(x - site.x) - site.offset) < (site.width + k * s.width) / 2 + 2
    )) return;
    if (Math.abs(x - 111) < 18 && Math.abs(y - 179) < 15) return;
    if (kind === 'tree' || kind === 'pine' || kind === 'flowers' || kind === 'bush') {
      if (residentialPlot(x, y)) return;
      if (pondFootprint(x,y)) return;
      // The trunk may be outside the fire ring while the crown hides a seat.
      if (Math.abs(x-133)<18+k*s.width/2 && y>126 && y-s.ay*k/groundPitch<162) return;
      if (Math.abs(x-1464)<106+s.width*k/2 && y>215 && y-s.ay*k/groundPitch<354) return;
      if (coversCrane(x,y,s.width*k,s.ay*k/groundPitch)) return;
      if (coversTramDeck(x, y, s.width*k, s.ay*k/groundPitch)) return;
      if (x > 2270 && y >= 76 && y - s.ay*k/groundPitch < 122) return;
      if (x >= 2240 && [132,556].some(lane => y >= lane-14 && y-s.ay*k/groundPitch <= lane+14)) return;
      if (x >= memorial.x - 3 && x <= memorial.x + memorial.w + 3 &&
          y > memorial.y - 16 && y < memorial.y + memorial.h + s.ay * k / groundPitch) return;
      // The tree base may clear a gate while its crown still masks the entrance.
      if (kind === 'pine' || kind === 'tree') {
        for (const [a, b] of [expanded.cemetery, expanded.castle]) {
          if (y >= b && y - b < s.ay * k / groundPitch + 6 && Math.abs(x - a) < 10 + k * s.width / 2)
            return;
        }
      }
      // Reserve the passing lane as well as the asphalt below a canopy.
      if (network.nearestWalkable(Math.round(x/4),Math.round(y/4),1)) return;
      const clearance = 43 + k * s.width;
      if(blocksRoad(x,y,clearance/2,s.ay*k/groundPitch))return;
      if (
        [0, 0.5, 1].some(
          (f) =>
            near(roads, x, y - (f * s.ay * k) / groundPitch, clearance) ||
            near(express, x, y - (f * s.ay * k) / groundPitch, clearance + 8) ||
            near(rail, x, y - (f * s.ay * k) / groundPitch, clearance - 12),
        )
      )
        return;
      if (
        near(roads, x, y, 40) ||
        near(roads, x, y - s.ay * k, 32) ||
        near(roads, x, y - (s.ay * k) / 2, 36) ||
        near(rail, x, y, 37) ||
        near(rail, x, y - s.ay * k, 28) ||
        near(water, x, y, 34)
      )
        return;
      if ((x < 75 && y > 195 && y < 258) || !c.isPointInPath(shore, 3 * x, 3 * y)) return;
      const reach=k*(s.width/2+s.ay*.05);
      const bounds={left:x-reach,right:x+reach,top:y-s.ay*k/groundPitch,bottom:y+(s.height-s.ay)*k/groundPitch};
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
    stone = '#cec1aa',
    cream = '#fff0c8';
  const shore = new Path2D(shoreline);
  // The northern ridge and both wooded headlands continue beyond this tile.
  // Reserve masonry and surf for the exposed southern coastline.
  const exposed=new Path2D('M0 598 H2230 V806 H2180 Q2130 926 1904 920 L1800 1000 H0Z');
  c.save();
  c.beginPath();
  c.rect(0, 598, cityWidth, cityHeight - 598);
  c.clip(exposed);
  c.clip();
  line(shore, 30, '#38ddeb55');
  line(shore, 13, '#b3ffea99');
  c.restore();
  c.fillStyle = '#82ad59';
  c.fill(shore);
  c.save();
  c.clip();
  c.clip(exposed);
  line(shore, 8, '#525267');
  line(shore, 6, stone);
  line(shore, 5, '#837562', [1, 6]);
  c.restore();
  c.save();
  c.clip(shore);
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
  c.save();c.clip(exposed);
  line(island, 14, '#acebdb');
  line(island, 11, '#fff0bd');
  line(island, 8, '#eab571');
  c.restore();
  c.fillStyle = '#81b15d';
  c.fill(island);
  meadowMaterial(c, island);
  c.save();c.clip(exposed);line(island, 2, '#c7ce79');c.restore();
  for (let j = 0; j < 3100; j++) {
    const x = 1810 + ((j * 47) % 414),
      y = 766 + ((j * 103 + Math.floor(j / 13) * 29) % 224);
    if (c.isPointInPath(island, x * 3, y * 3)) r(x, y, 1.7, 0.85, j % 2 ? '#3b833c75' : '#e6f69775');
  }
  // Airport arrivals court. The forecourt meets the north sidewalk,
  // with two drop-off lanes and pedestrian islands between the bays.
  c.save();
  c.beginPath();
  c.roundRect(2108, 19, 162, 121, 10);
  c.clip();
  r(2108, 19, 162, 121, '#e8c889');
  r(2111, 22, 156, 115, '#39425b');
  // Brass wheel stops and shaded pavers leave the through aisle clear.
  for (const x of [2116,2144,2205,2233]) {
    const y=26;
    r(x,y-2,27,5,'#262c44');
    for (let j=0;j<3;j++) {
      r(x+1+9*j,y-1,7,3,'#937564');
      r(x+1+9*j,y-1,7,1,'#eee0ba');
    }
    r(x+7,y,13,2,'#fcc868');
  }
  // Keep the south apron clear for vehicles entering from the avenue.
  const row=39;
  for (const u of [2116, 2144, 2205, 2233]) {
    r(u, row - 10, 1, 21, cream);
    r(u, row + 10, 27, 1, cream);
    c.save();
    c.translate(u + 13, row);
    sideCar(c, (u + row) % 5, true, 0, false);
    c.restore();
  }
  for (const x of [2116, 2130, 2144, 2158, 2206, 2220, 2234, 2248]) r(x, 56, 7, 1, '#ffecbc');
  for (const u of [2116, 2204]) {
    r(u, 70, 56, 14, '#e6b866');
    r(u + 1, 71, 54, 12, '#277566');
    // Glazed charging canopy, segmented solar glass and cable pedestals.
    for (let j = 0; j < 4; j++) {
      const x = u + 2 + j * 13;
      r(x, 65, 12, 12, '#152849');
      r(x + 1, 66, 10, 8, '#387096');
      r(x + 1, 69, 10, 1, '#80cfda');
      r(x + 5, 66, 1, 8, '#80cfda');
      r(x + 4, 76, 4, 6, '#14243c');
      r(x + 5, 77, 2, 2, '#81ffd7');
    }
  }
  c.restore();
  promenadeGround(c);
  for (const x of [1780, 1856, 1948, 2020, 2120, 2212]) {
    prop('lamp', x, 639, 0.55);
    prop('flowers', x + 12, 640, 0.42);
  }

  line(new Path2D('M1010 62 Q1010 78 1027 84 Q1046 90 1060 128'), 7, '#c2b9ae');
  layers.push({
    x: 2020,
    y: 124,
    paint(ctx, t, _, night = 0) {
      refuge(ctx, 1010, 62, t, night);
    },
  });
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
  riverBed(c, water);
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
    g.clearRect(2108,19,162,88);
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
  // Courtyards replace the paving within their parcel only. Carriageways,
  // accessible crossings and cycle tracks are cut over the ground later.
  lotCourts(c, blocks, network);
  residentialGround(c,false);
  spring(c);
  c.restore();
  yield;
  layers.push(...publicSquares(c), ...civicPockets(c));
  paintCycleways(c,false);
  // The local aisle has a narrower section than the through road. Maintain
  // a clear surface across the former grass gap at the transfer loop.
  const pavement = asphalt(c);
  const access = new Path2D(terminalAccess.join(' '));

  for (const y of [56]) {
    r(2177, y - 7, 22, 14, '#39425b');
    for (let i = 0; i < 5; i++) r(2180, y - 6 + 3 * i, 16, 1.5, cream);
  }
  for (const [x, y] of quayStops) {
    // Match the eight-unit bypass to the curb without paving over the sea.
    lotFloor(c,'promenade',x-18,y-3,36,13);
    for (let i = -14; i <= 14; i += 2) r(x + i, y + 1, 1.5, 0.8, '#d49347');
  }
  c.restore();
  c.lineJoin = 'round';
  const carriageway = streetSurface(cityWidth,cityHeight,g=>{
    g.lineWidth=roadspec.local.width;g.stroke(roads);
    // Trace the spur and avenue together, including the diagonal merge.
    g.lineWidth=15;g.stroke(depotLanes());
    g.fill(new Path2D(apron));
    g.beginPath();
    g.arc(entertainmentCircle.x,entertainmentCircle.y,21,0,Math.PI*2);
    g.fill();
    g.lineWidth=42;
    g.stroke(new Path2D('M2098 368h100'));
    g.lineWidth=roadspec.boulevard.width;g.stroke(express);
    g.lineWidth=roadspec.waterfront.width;g.stroke(access);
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
  // The animated ambulance owns the bay itself. Join its east edge to the street.
  const emergency=new Path2D(hospitalEmergency);
  for(const [w,tone] of [[17,'#363348'],[15,'#d7c09d'],[13,pavement]] as const){
    c.lineWidth=w;c.strokeStyle=tone;c.stroke(emergency);
  }
  const parking=new Path2D(hotelParking);
  c.fillStyle=pavement;c.fill(parking);c.strokeStyle='#9a816c';c.lineWidth=1;c.stroke(parking);
  for(const x of [610,674]){
    for(let i=1;i<3;i++)r(x+i*9,271,0.6,11,cream);
    r(x+1,270,26,1,'#ffd987');
  }
  c.restore();
  for(const [x,model] of [[615,1],[688,2]]){
    c.save();c.translate(x,277);c.scale(.48,.48);
    roadVehicle(c,model,-Math.PI/2,0,false,true);
    c.restore();
  }
  // One final asphalt pass trims every forecourt to the actual curved curb.
  paintSurface(c,carriageway,pavement,true);
  // Shade the inside of the unified carriageway. A single contour leaves
  // intersections open and carries the concrete drainage lip through bends.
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
  for(const [width,color] of [[5,'#12172f99'],[3,'#7c8799'],[1.45,'#ece2c8']] as const){
    c.lineWidth=width;
    c.strokeStyle=district(color);
    c.stroke(carriageway);
  }
  c.restore();
  paintCircle(c,circle);
  paintCircle(c,entertainmentCircle);

  // Separate approach markings from both junctions and pedestrian bars.
  for(let i=0;i<6;i++)r(2180+i*3,91,1.5,14,cream);
  line(new Path2D('M2158 125V113Q2158 98 2173 98H2176 M2200 98H2208 M2230 98H2284 M2219 125V109'),.75,'#efd997',[4,5]);
  paintRoadDashes(c);
  // The curb must be cut after the expressway strokes. Keep the raised
  // pedestrian strip on the parking side of the through lanes.
  for (const x of [2158, 2219]) {

    for (let i = 0; i < 6; i++) r(x - 7.5 + i * 2.7, 133, 1.5, 8, cream);
    r(x - 7, 130, 6, 1, cream);
  }
  const [west, mid, east] = riverBridge;
  for (const v of [mid - 23, mid + 20]) {
    r(west, v, east - west, 3, ink);
    for (let i = west; i < east; i += 5) r(i, v, 4, 2, cream);
  }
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
  const roofBands=projectedWings(doors);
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
        if (near(roads, col, row, 34) || near(rail, col, row, 16) || near(driveways, col, row, 32)) continue;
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
    grove(c,left,top,right,bottom);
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
    for(const edge of [x,right-11])grove(c,edge,top,edge+11,bottom);
    gardenFence(c,x+1,right-1,bottom);
    c.save();
    c.translate(x+w/2,top);
    c.scale(.72,.52);
    c.translate(-x-w/2,-565);
    // Two winding perennial borders around a stone birdbath.
    const mid = x + w / 2;
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4,
        radius = 6 + (i % 6);
      const u = mid + Math.cos(a) * radius * (w / 52),
        v = 583 + Math.sin(a) * radius * 1.25;
      disc(u, v, 2.1, '#294842');
      disc(u, v - 0.8, 1.8, i % 2 ? '#79aa45' : '#49824f');
      if (i % 3) {
        disc(
          u,
          v - 1.6,
          1.1,
          (w > 50 ? ['#ffb550', '#f6697a', '#fff2c0'] : ['#bcbaff', '#7f6ccd', '#fff3cb'])[i % 3],
        );
        disc(u, v - 1.9, 0.42, '#fff5b4');
      }
    }
    disc(mid, 584, 4, '#405154');
    disc(mid, 583, 3.8, '#efd5ae');
    disc(mid, 582.7, 2.8, '#44a8ae');
    disc(mid - 1, 581.8, 1, '#bdffef');
    c.restore();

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
  for (const x of [1024, 1046, 1090, 1112, 1174, 1196, 1240, 1262]) {
    r(x, 715, 1, 8, cream);
    r(x, 723, 8, 1, cream);
  }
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
    [2187, 833, 0.74],
    [2194, 854, 0.59],
    [2184, 873, 0.48],
    [2190, 906, 0.81],
    [2185, 926, 0.55],
  ])
    prop('tree', x, y, k);
  for (let i = 0; i < 60; i++) {
    const x = 1875 + i * 4.85,
      y = 964 + 5 * Math.sin(i * 0.32);
    disc(x, y, 3.8, '#41693b');
    disc(x, y - 1, 3.4, i % 3 ? '#689e46' : '#8baa42');
    for (let j = 0; j < 3; j++)
      disc(x + j * 1.6 - 2, y - 2 + Math.cos(i + j), 0.88, (i + j) % 3 ? '#f58e8c' : '#fff79d');
  }
  for (const [x, y] of [
    [2123, 783],
    [2177, 815],
    [2177, 937],
    [2080, 953],
    [1974, 953],
    [1874, 953],
  ])
    prop('lamp', x, y, 0.6);
  // Keep the entire canopy above the pavement mask, with the feet on grass.
  grove(c,1056,16,1108,70);
  grove(c,1160,32,1216,86);
  gardenFence(c,1058,1106,72);
  gardenFence(c,1160,1214,88);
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
  // WalkGrid turns at these same points. Keep the deck beneath the feet.
  for (const [x, y, u, v] of boardwalks) {
    // The pier end cap projects five units inland. Start its timber
    // beyond the paved promenade, leaving the full landing unobstructed.
    const start = y===632 && x<=736 && x===u && v>y ? 644 : y;
    pier(c,x,start,u,v);
  }
  finishPiers(c);
  lake(c);
  c.save();
  c.lineCap='round';
  for(const [w,hue] of [[14,'#766c4a'],[13,'#c5ad70'],[10,'#dbc587']] as const){
    c.lineWidth=w;c.strokeStyle=hue;
    c.stroke(new Path2D('M2092 2 V136'));
  }
  c.restore();
  for(let j=0;j<29;j++){
    const x=1392+j*24;
    if([1540,1740,1952,2092].every(u=>Math.abs(u-x)>16))prop(j%3?'tree':'pine',x,116+j%3*3,.52);
  }
  layers.push(beacon(...lighthouseBase));

  // Service mouths cut the outer curb but never repaint through traffic.
  c.save();
  const serviceArea=new Path2D(carriageway);
  serviceArea.rect(-64,-64,cityWidth+128,cityHeight+128);
  c.clip(serviceArea,"evenodd");
  serviceRoads(c);
  c.restore();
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
            2 * (y - h) * m.d + m.f > ctx.canvas.height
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
      const clearing = new Path2D(`M${x} ${y+6} C${x} ${y-4} 116 196 113 176 Q108 154 133 146`);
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
      disc(133, 146, 19, '#707e3f');
      disc(133, 146, 17, '#dbb476');
      furnish(c,'bench',133,137);
      furnish(c,'stool',121,149);
      furnish(c,'stool',145,149);
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6;
        disc(133 + Math.cos(a) * 7, 146 + Math.sin(a) * 4, 2, '#4d4045');
        disc(133 + Math.cos(a) * 7, 145 + Math.sin(a) * 4, 1.6, '#a69383');
      }
      for (let j = 0; j * 13 + 13 < h; j++) {
        for (let i = 0; i * 14 + 10 < w; i++) {
          const u = x - w / 2 + i * 14 + rand(6) + 4,
            v = y - h + j * 13 + rand(7) + 8;
          if (near(clearing, u, v, 26) || Math.hypot(u - 133, v - 146) < 20) continue;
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
          lamp(ctx,266,286,36,night*(.4+.06*Math.sin(t*7)+.04*Math.cos(t*13)));
        },
        paint(ctx, t) {
          ctx.save();
          ctx.scale(2, 2);
          ctx.fillStyle = '#ffb04044';
          ctx.beginPath();
          ctx.arc(133, 146, 10 + Math.sin(t * 7), 0, Math.PI * 2);
          ctx.fill();
          for (let j = -2; j <= 2; j++) {
            const flame = Math.round(8 - Math.abs(j) * 2 + 2 * Math.cos(t * 10 + j));
            ctx.fillStyle = '#d94223';
            ctx.fillRect(132 + j * 2, 147 - flame, 2, flame);
            ctx.fillStyle = '#ffdf63';
            ctx.fillRect(132 + j * 2, 149 - flame, 2, flame - 2);
          }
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
      dock(c);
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
      // Buildings shade a rectangular footprint, with a short cast shadow
      // on the east edge. Keep steps and the pedestrian approach centred.
      if (!['cave', 'dungeon', 'zoo'].includes(id)) {
        const half = span * 0.457;
        const shade = c.createLinearGradient(x + half - 2, 0, x + half + 5, 0);
        shade.addColorStop(0, '#24183155');
        shade.addColorStop(1, '#24183100');
        c.fillStyle = shade;
        const shadowRise = height * (id === 'tower' ? .37 : .69);
        c.fillRect(x + half, doorstep - shadowRise, 7, shadowRise);
        r(x - half, doorstep - 3, half * 2 + 3, 4, '#34243655');
        r(x - half + 1, doorstep + 1, half * 2 + 3, 1, '#34243633');
        // The facade already owns the three risers used by stairPose.
        // Leave the approach at pavement level, including narrow corners.
      }
      if (!depth) for (const dx of [-0.42, 0.42]) {
        prop('bush', x + dx * w, y + 2, 0.45);
        prop('flowers', x + dx * w + 4, y + 3, 0.43);
      }
    }
    c.restore();
  }
  return { tile, layers };
}

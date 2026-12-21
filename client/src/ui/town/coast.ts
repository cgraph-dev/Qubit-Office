import {fountainLayer} from './fountain';
import { groundFinish } from '../../art/town/surfaces';
import { commons, lake } from './districtGround';
import { lotCourts } from '../../art/town/lotCourts';
import { roadGrain } from './streetMaterials';
import { motif } from '../../world/render/districtArt';
import { finishes } from '../../world/layout/roomStyle';
import { terrainProbe } from './pathMask';
import { forecourt, setback } from '../../art/town/forecourt';
import { expanded, terminalAccess } from './expansion';
import { ruinCourt } from './ruinCourt';
import { residentialPlot, residentialLayers } from './residential';
import { bays, serviceLots } from './serviceDoors';
import { beacon } from './beacon';
import { trailGate } from './regional';
import { dryCoast, regionalTree, snowfield, paving } from './biomes';
import { facadeHeight, groundPitch, frontageWidth } from '../../art/town/projection';
import { courtyards } from './courtyards';
import { sideCar } from './vehicles';
import { plaza } from './plaza';
import { memorial, sanctuary } from './sanctuary';
import { eastArt, isEast } from './eastArt';
import { promenadeGround } from '../../art/town/greenway';
import { bed, wind, turf } from '../../art/town/horticulture';
import { highlands, spring, refuge } from './highlands';
import {
  cityWidth,
  quayStops,
  precinct,
  fleetSizes,
  cityHeight,
  estateShore,
  shoreline,
  river,
  roads as centerlines,
  turningBays,
  junctions,
  crossings,
  verticalCrossings,
  boardwalks,
  lighthouseBase,
  riverBridge,
  tunnel,
  roadHierarchy,
} from './geography';
import { dock, pier } from './waterfront';
import { accessLanes, serviceRoads } from './dispatch';
import { crossingSignal, type SignalPhase } from './crossingSignal';
import { frontage, type StreetLayer } from './frontage';
import { propSprite } from '../../world/render/props';
import { meadowMaterial } from './mapTerrainDetails';
import type { ExteriorProp } from '../../world/layout/types';
import { outdoors } from './outdoors';
import { exteriorDistrict } from '../../art/town/exteriorPlans';

import type { WalkGrid } from '../../world/path/grid';
export function* coast(
  doors: Record<string, [number, number, number, number]>,
  lanes: string[],
  network: WalkGrid,
  signals: { served: ReadonlySet<number>; phase: (index: number) => SignalPhase },
) {
  const district = exteriorDistrict(doors);
  const layers: StreetLayer[] = residentialLayers();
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
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const disc = (x: number, y: number, s: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
  };
  const local = new Path2D(roadHierarchy.local.join(' '));
  const roads = new Path2D([...centerlines, ...turningBays].join(' '));
  // The north express uses 11.5-unit offsets and 15-unit-wide coaches.
  // Leave one unit beyond each mirror along the whole through route.
  const express = new Path2D(centerlines[4]);
  const crossingRadius = (y: number) => y === 16 || y === 165 ? 20 : 16;
  const primary = new Path2D(roadHierarchy.primary.join(' '));
  const collectors = new Path2D(roadHierarchy.collector.join(' '));
  const rail = new Path2D(lanes.slice(fleetSizes.length).join(' '));
  const driveways = accessLanes();
  const water = new Path2D(river);
  const probe = terrainProbe(c);
  function near(path: Path2D, x: number, y: number, width: number) {
    c.lineWidth = width;
    return probe(path, x * 3, y * 3);
  }

  const aprons = (['depot', 'fire'] as const).map((id) => {
    const [x, y] = serviceLots[id];
    return { x, y, ...bays[id] };
  });
  function prop(kind: ExteriorProp['kind'], x: number, y: number, k = 0.55) {
    const s = propSprite({ kind, x, y, seed: rand(100) });
    if (x > 878 && x < 980 && y < 94) return; // Clearing for the herd and hare tracks.
    if (near(driveways, x, y, 32)) return;
    if (aprons.some((site) =>
      y >= site.y && y - site.y <= s.ay * k / groundPitch + 3 &&
      Math.abs(Math.abs(x - site.x) - site.offset) < (site.width + k * s.canvas.width) / 2 + 2
    )) return;
    if (Math.abs(x - 111) < 18 && Math.abs(y - 179) < 15) return;
    if (kind === 'tree' || kind === 'pine' || kind === 'flowers' || kind === 'bush') {
      if (residentialPlot(x, y)) return;
      if (x > 2270 && y >= 76 && y - s.ay*k/groundPitch < 122) return;
      if (x >= 2240 && [132,556].some(lane => y >= lane-14 && y-s.ay*k/groundPitch <= lane+14)) return;
      if (x >= memorial.x - 3 && x <= memorial.x + memorial.w + 3 &&
          y > memorial.y - 16 && y < memorial.y + memorial.h + s.ay * k / groundPitch) return;
      // The tree base may clear a gate while its crown still masks the entrance.
      if (kind === 'pine' || kind === 'tree') {
        for (const [a, b] of [doors.cemetery, doors.dungeon]) {
          if (y >= b && y - b < s.ay * k / groundPitch + 6 && Math.abs(x - a) < 10 + k * s.canvas.width / 2)
            return;
        }
      }
      const clearance = 32 + k * s.canvas.width;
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
      const crown = kind === 'pine' || kind === 'tree' ? regionalTree(s, kind === 'pine', x, y) : s.canvas;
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
          if(kind==='flowers') bed(ctx,-15,0,30,Math.floor(x+y)%4);
          else ctx.drawImage(crown, -s.ax, -s.ay, s.canvas.width, s.canvas.height);
          ctx.restore();
        },
      });
      return;
    }
    if (kind !== 'lamp' && near(roads, x, y, 26)) return;
    c.drawImage(s.canvas, x - s.ax * k, y - s.ay * k, s.canvas.width * k, s.canvas.height * k);
  }
  function line(path: Path2D, width: number, color: string, dash: number[] = []) {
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
  c.save();
  c.beginPath();
  c.rect(0, 598, cityWidth, cityHeight - 598);
  c.clip();
  line(shore, 30, '#38ddeb55');
  line(shore, 13, '#b3ffea99');
  c.restore();
  c.fillStyle = '#82ad59';
  c.fill(shore);
  c.save();
  c.clip();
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
  snowfield(c, false);
  // Preserve the prop generator's sequence from the former snow tile grid.
  for (let j = 0; j < 158; j += 6) for (let i = 0; i < 1184; i += 9) rand(2);
  yield;
  for (const [x, y, w, h, color] of [
    [290, 149, 744, 474, '#bdb39b'],
    [2016, 181, 252, 171, '#b2aaa1'],
    [2016, 384, 252, 200, '#a97d68'],
    [0, 505, 312, 258, '#7f7976'],
    [1008, 620, 270, 117, '#848388'],
  ] as const) {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(24, h / 4));
    // Recessed mortar and the sunlit outer lip of each block.
    c.strokeStyle = '#554f4944';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = '#ffecc0b0';
    c.lineWidth = 1.4;
    c.stroke();
    c.clip();
    c.fillStyle=groundFinish(c,x===290?'civic':x===2016?'theatre':'transit');
    c.fillRect(x,y,w,h);
    r(x,y,w,h,color+'33');
    // Keep vegetation locations stable when changing the material.
    for(let j=0;j<h;j+=6)for(let k=0;k<w;k+=9)rand(2);
    c.restore();
  }
  // The civic paving used to end halfway through the police station.
  // Close the street centreline beneath the asphalt to meet its curved kerb.
  c.save();
  c.clip(new Path2D(precinct + ' Z'));
  c.fillStyle=groundFinish(c,'civic');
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
  r(1580, 621, 172, 131, '#936a5f');
  for (let y = 622; y < 752; y += 6) for (let x = 1580; x < 1752; x += 12) r(x, y, 11.5, 5.5, '#bf9479');
  yield;
  const island = new Path2D(estateShore);
  line(island, 14, '#acebdb');
  line(island, 11, '#fff0bd');
  line(island, 8, '#eab571');
  c.fillStyle = '#81b15d';
  c.fill(island);
  meadowMaterial(c, island);
  line(island, 2, '#c7ce79');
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
  // Two ranks of parking, with a central pedestrian spine.
  for (const row of [39, 114]) {
    for (const u of [2116, 2144, 2205, 2233]) {
      r(u, row - 10, 1, 21, cream);
      r(u, row + 10, 27, 1, cream);
      if (row === 114 && (u === 2144 || u === 2205)) continue;
      c.save();
      c.translate(u + 13, row);
      sideCar(c, (u + row) % 5, row === 39, 0, false);
      c.restore();
    }
  }
  for (const y of [56, 95]) {
    for (const x of [2116, 2130, 2144, 2158, 2206, 2220, 2234, 2248]) r(x, y, 7, 1, '#ffecbc');
  }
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
  highlands(c);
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
  spring(c);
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
      if (x < 165 || y < 130 || x > 1040 || rand(3) === 0)
        prop(y < 160 || (x > 1020 && rand(4)) ? 'pine' : 'tree', x, y, 0.4 + rand(30) / 100);
      else prop(rand(2) ? 'flowers' : 'bush', x, y);
    }
  }
  for (const x of [368, 412]) {
    for (const y of [168, 194, 220]) prop('tree', x, y, 0.63);
    prop('lamp', x, 256, 0.56);
  }
  c.restore();
  disc(51, 228, 27, '#527954');
  disc(51, 228, 24, '#80e1d3');
  disc(51, 228, 21, '#308dbc');
  line(water, 35, '#527954');
  line(water, 29, '#80e1d3');
  line(water, 24, '#308dbc');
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
  lotCourts(c, doors, network);
  // Paint every path border before the paving, otherwise every new grid
  // cell cuts a dark seam across the previous one, especially on bends.
  for (const [radius, color] of [
    [4.5, '#937f67'],
    [3.5, '#e7d4b0'],
  ] as const) {
    c.fillStyle = color;
    for (let y = 0; y < network.h; y++)
      for (let x = 0; x < network.w; x++)
        if (network.walkable(x, y)) c.fillRect(4 * x - radius, 4 * y - radius, 2 * radius, 2 * radius);
  }
  for (let y = 0; y < network.h; y++) {
    if (y % 8 === 0) yield;
    for (let x = 0; x < network.w; x++)
      if (network.walkable(x, y)) {
        const u = x * 4 - 2,
          v = y * 4 - 2;
        const style = v>=618 && u>1578 && u<2224 ? 'hearth' : district(u + 2, v + 2);
        const [ink, enamel, brass] = finishes[style];
        const first = (x+y)%2===0;
        const block = Math.floor((x+y)/2);
        c.fillStyle=groundFinish(c,style);
        c.fillRect(u,v,4,4);
        if (first && (block + 3 * y) % 7 === 0 && network.walkable(x + 1, y)) {
          c.save();
          c.translate(u + 4, v + 2);
          c.rotate(Math.PI / 4);
          r(-1.5, -1.5, 3, 3, ink);
          r(-1.2, -1.2, 2.4, 2.4, brass);
          r(-1, -1, 2, 2, enamel);
          c.rotate(-Math.PI / 4);
          c.scale(.25, .25);
          motif(c, style, -3.5, -3.5, brass);
          c.restore();
        }
      }
  }
  yield;
  // The local aisle has a narrower section than the through road. Maintain
  // a clear surface across the former grass gap at the transfer loop.
  const access = new Path2D(terminalAccess.join(' '));
  line(access,18,'#283245');
  line(access,16,'#424d62');
  line(access,.75,'#efd997',[4,5]);
  for (const y of [56, 95]) {
    r(2177, y - 7, 22, 14, '#39425b');
    for (let i = 0; i < 5; i++) r(2180, y - 6 + 3 * i, 16, 1.5, cream);
  }
  for (const [x, y] of quayStops) {
    // Match the eight-unit bypass to the curb without paving over the sea.
    r(x - 18, y - 3, 36, 13, '#75665f');
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 9; col++) {
        const u = x - 18 + col * 4, v = y - 3 + row * 4;
        r(u, v, 3.8, 3.8, paving(u, v));
        r(u, v, 3.8, 0.4, '#fae5c4');
      }
    }
    for (let i = -14; i <= 14; i += 2) r(x + i, y + 1, 1.5, 0.8, '#d49347');
  }
  c.restore();
  c.lineJoin = 'round';
  line(roads, 40, '#343049');
  line(express, 48, '#343049');
  line(roads, 38, '#ceb490');
  line(primary, 38, '#eab675');
  line(express, 46, '#eab675');
  line(collectors, 38, '#b8c2c9');
  line(roads, 36, '#fff0d3');
  line(express, 44, '#fff0d3');
  line(roads, 34, '#25263d');
  line(express, 42, '#25263d');
  line(roads, 32, '#42475d');
  // Local streets are warm stone, the main freight spine slate blue.
  // Lay all surfaces before the crossing and signal passes.
  line(local, 32, '#696070');
  line(primary, 32, '#374861');
  line(express, 40, '#374861');
  c.save();
  c.strokeStyle = roadGrain(c);
  c.lineWidth = 32;
  c.stroke(roads);
  c.lineWidth = 40;
  c.stroke(express);
  // Clip only the paint, leaving the continuous asphalt intact at junctions.
  // Intersect exclusions separately. A single even-odd path brings paint
  // back where two nearby junctions overlap (notably the farm approach).
  for (const [x, y] of junctions) {
    const paint = new Path2D();
    paint.rect(0, 0, cityWidth, cityHeight);
    paint.rect(x - 16, y - 16, 32, 32);
    c.clip(paint, 'evenodd');
  }
  line(primary, 1.15, '#ffcb79', [9, 5]);
  line(collectors, 1, '#fff0cc', [6, 6]);
  line(local, .85, '#e8d4b8', [2, 7]);
  c.restore();
  // The curb must be cut after the expressway strokes. Keep the raised
  // pedestrian strip on the parking side of the through lanes.
  for (const x of [2158, 2219]) {
    r(x - 8, 125, 16, 22, '#424d62');
    for (let i = 0; i < 5; i++) r(x - 7 + i * 3, 135, 1.5, 9, cream);
    r(x - 7, 132, 6, 1, cream);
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
    r(-6, -radius, 12, radius * 2, '#424654');
    for (const side of [-1, 1]) {
      r(-10,side*(radius-1)-0.7,3,1.4,'#222637');
      for(let j=0;j<3;j++)r(-9.8+j,side*(radius-1)-0.5,.4,1,'#88929d');
      r(-5.6,side*(radius+1)-1.3,11.2,2.6,'#87705f');
      r(-5, (radius+1) * side - 1, 10, 2, '#d8a85f');
      for (let j = -4; j <= 4; j += 2) r(j, (radius+1) * side - 0.5, 1, 1, '#ffe094');
      r(8 * side, side > 0 ? -9 : 1, 1, 8, cream);
    }
    c.restore();
  }
  for (const [index, [x, y]] of [...crossings, ...verticalCrossings].entries()) {
    const vertical = index >= crossings.length;
    const radius = crossingRadius(y);
    for (let j = 1-radius; j <= radius-1; j += (radius-1)/6) {
      if (vertical) r(x + j, y - 5, 1.3, 10, cream);
      else r(x - 5, y + j, 10, 1.3, cream);
    }
    const served = signals.served.has(index);
    if (vertical && !served) continue;
    for (const side of [-1, 1]) {
      const curb = side * (radius + 2);
      for (const offset of [8, -8, 14, -14]) {
        const col = x + (vertical ? curb : side * offset);
        const row = y + (vertical ? side * offset : curb);
        if (near(roads, col, row, 34) || near(rail, col, row, 16) || near(driveways, col, row, 32)) continue;
        if (Object.values(doors).some(([a, b]) => Math.abs(col - a) < 10 && Math.abs(row - b) < 15)) continue;
        if (network.walkable(Math.round(col / 4), Math.round(row / 4))) continue;
        if (served) {
          if (!vertical) rand(100); // Preserve the landscape seed of the replaced lamp.
          layers.push(crossingSignal(col, row, () => signals.phase(index)));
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
  // Path aprons taper from the matching local garden paths to the sidewalks.
  for (const id of ['garden', 'farm']) {
    const [x, y, , h] = doors[id];
    const left = id === 'garden' ? 1292 : 1352,
      right = id === 'garden' ? 1592 : 1576;
    const row = y - (h * 76) / 224;
    for (const [weight, color] of [
      [11, '#aa845d'],
      [9, '#e9c38b'],
    ] as const) {
      line(new Path2D('M' + left + ' ' + row + 'H' + right), weight, color);
      line(
        new Path2D('M' + x + ' ' + (id === 'garden' ? 416 : 208) + 'V' + (id === 'garden' ? 608 : y)),
        weight,
        color,
      );
    }
  }
  // Two planted strips separate the music venues from the main road.
  for (const x of [2038, 2174]) {
    for (const y of [398, 562]) {
      for (let j = 0; j < 2; j++) {
        const left = x + j * 52;
        // A bike stand and a planted curb leave a gap at the door.
        if (j === 1) {
          const u = left + 13,
            v = y + 6;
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
        } else {
          line(new Path2D('M' + (left + 4) + ' ' + (y + 5) + 'h20'), 9, '#876651');
          line(new Path2D('M' + (left + 4) + ' ' + (y + 5) + 'h20'), 7, '#569153');
          for (let i = 0; i < 5; i++) prop(i % 2 ? 'bush' : 'flowers', left + 4 + i * 5, y + 6, 0.46);
        }
      }
    }
  }
  // Terraced pocket garden east of the tower, divided by a through path.
  for (const [x, w] of [
    [830, 58],
    [922, 42],
  ]) {
    r(x - 1, 565, w + 2, 37, '#826449');
    r(x, 566, w, 34, '#ead2a3');
    r(x + 1, 567, w - 2, 32, '#64954b');
    turf(c, x + 1, 567, w - 2, 32);
    for (const u of [x + 8, x + w - 8]) {
      prop('tree', u, 582, 0.56);
      prop('flowers', u, 597, 0.57);
    }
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
    layers.push({
      x: mid * 2,
      y: 1166,
      paint(ctx, t) {
        for (const d of [-1, 1]) {
          const u = mid * 2 + d * 14 * Math.sin(t * 0.7 + mid),
            v = 1151 + Math.cos(t * 1.7 + d) * 7;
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
  // Slatted front fences break at the door walk and any through path.
  for (const id of ['suburb', 'homes', 'school', 'hall']) {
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
  for (const [x, y, u, v] of boardwalks) pier(c, x, y, u, v);
  // The waterfront cove retains its small boardwalk and swimming buoys.
  for(const [x,y,w,h,kind] of [
    [62,369,116,82,1],[190,350,92,44,0],[190,409,68,58,1],
    [170,40,266,80,2],[520,38,70,62,1],[602,44,74,60,2],
    [1306,426,124,150,0],[1456,426,124,150,1],
    [1038,350,72,68,2],[1130,448,66,44,2],
    [750,650,222,96,0],
  ]){
    commons(c,x,y,w,h,kind);
    if(h>=66) layers.push(fountainLayer(x+w/2,y+h/2));
  }
  lake(c);
  for(let j=0;j<29;j++){
    const x=1392+j*24;
    if([1540,1740,1952].every(u=>Math.abs(u-x)>16))prop(j%3?'tree':'pine',x,116+j%3*3,.52);
  }
  layers.push(beacon(...lighthouseBase));

  serviceRoads(c, driveways);
  for (const { x, y, offset, width } of aprons) {
    // Maintenance pad at the left stall. Only the right stall has a through lane.
    const left = x - offset - width / 2;
    r(left - 1, y - 2, width + 2, 13, '#68616a');
    r(left, y, width, 10, '#827c7c');
    for (const u of [left, left + width - 0.75]) r(u, y, 0.75, 10, cream);
    for (let j = 0; j < width; j += 2) r(left + j, y + 9, 1, 1, '#e4bb69');
  }
  yield;
  for (const [id, [x, y, w, h]] of Object.entries({...doors,...expanded})) {
    if (isEast(id) || id === 'cemetery' || id === 'zoo') {
      layers.push({
        y: 2 * y,
        paint(ctx, t, openings, night, _drill, visitors) {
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
          if (isEast(id)) eastArt(ctx, id, x, y, w, h, t, openings.get(id) ?? 0, night, visitors?.get(id));
          else sanctuary(ctx, id, x, y, w, h, t);
          ctx.restore();
        },
      });
      continue;
    }
    if (id in expanded) {
      if(id==='dungeon') layers.push(frontage(id,x,y-66,w,68));
      if(id==='school'||id==='castle') layers.push(frontage(id,x,y-setback(id),frontageWidth(id,w),facadeHeight(id, doors)));
      continue;
    }
    c.save();
    if (id === 'forest') {
      // A winding dirt trail leads from the pedestrian network to a fire ring.
      const clearing = new Path2D('M92 196 Q116 192 113 176 Q108 154 133 146');
      line(clearing, 12, '#7d7843');
      line(clearing, 10, '#d4a867');
      disc(133, 146, 19, '#707e3f');
      disc(133, 146, 17, '#dbb476');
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
        }
      }
      layers.push({
        x: 2 * x,
        y: 2 * y,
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
            const a = (i % 2 ? 39 : 133) + Math.sin(i * 3 + t * 0.8) * 17,
              b = 59 + i * 4 + Math.cos(i + t) * 6;
            ctx.globalAlpha = 0.55 + 0.4 * Math.sin(i + t * 2);
            ctx.fillStyle = '#ffec6055';
            ctx.fillRect(a - 1, b - 1, 3, 3);
            ctx.fillStyle = '#fffa8a';
            ctx.fillRect(a, b, 1.3, 1.3);
          }
          ctx.restore();
        },
      });
    } else if (outdoors.some((o) => o === id)) {
      // Live activity areas are composed after the static terrain.
    } else if (id === 'port') {
      dock(c);
    } else if (id === 'dungeon') {
      layers.push(ruinCourt(c, x, y), frontage(id, x, y - 66, w, 68));
    } else if (id === 'square') {
      layers.push(plaza(c, x, y, w, h));
      for (const dx of [-39, 39])
        for (const dy of [-16, -94]) {
          prop('tree', x + dx, y + dy, 0.5);
          prop('lamp', x + dx * 0.62, y + dy + 6, 0.44);
        }
    } else if (id !== 'court' && id !== 'football' && id !== 'pingpong') {
      if (id === 'theatre')
        layers.push({
          x: 764,
          y: 504,
          paint(ctx, t) {
            ctx.fillStyle = '#cfffff';
            for (let i = 0; i < 12; i++) {
              const f = (t * 1.1 + i / 12) % 1;
              ctx.fillRect(764 + (i % 2 ? 1 : -1) * 16 * f, 498 + 6 * f - 16 * Math.sin(f * Math.PI), 2, 3);
            }
          },
        });
      const depth = setback(id);
      const doorstep = y - depth;
      const span = frontageWidth(id, w);
      const height = facadeHeight(id, doors);
      forecourt(c, id, x, y, span);
      layers.push(frontage(id, x, doorstep, span, height));
      // Buildings shade a rectangular footprint, with a short cast shadow
      // on the east edge. Keep steps and the pedestrian approach centred.
      if (!['cave', 'dungeon', 'zoo'].includes(id)) {
        const half = span * 0.457;
        const shade = c.createLinearGradient(x + half - 2, 0, x + half + 5, 0);
        shade.addColorStop(0, '#24183155');
        shade.addColorStop(1, '#24183100');
        c.fillStyle = shade;
        c.fillRect(x + half, doorstep - height * 0.69, 7, height * 0.69);
        r(x - half, doorstep - 3, half * 2 + 3, 4, '#34243655');
        r(x - half + 1, doorstep + 1, half * 2 + 3, 1, '#34243633');
        for (let j = 0; j < 3; j++) {
          const v = doorstep + 1 + j * 1.6;
          if (near(roads, x, v, 34) || near(rail, x, v, 23)) break;
          const span = Math.min(13, w * 0.13) + j * 0.6;
          r(x - span, v, span * 2, 1.7, '#956f59');
          r(x - span, v, span * 2, 0.95, '#e5cbaa');
          for (const d of [-1, 1]) r(x + d * (span - 1), v, 1, 1.2, cream);
        }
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

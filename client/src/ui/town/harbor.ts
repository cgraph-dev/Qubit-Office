import {terminalPlaza} from './eastLots';
import { isPackaged, detailTerrain, terrainBlocks, readLand, storeLand } from './terrainPreview';
import { terrainCrop, terrainShift, terrainWindow, coastWindow } from './terrainWindow';
import { surfaceLight } from '../../art/town/surfaceLight';
import {paintFleetResident} from './fleetResidents';
import {activityFurniture} from './outdoorSeats';
import {squareCentres,campusTables} from './expansion';
import {terminalY,terminalSpan,terminalGate} from './terminalPlan';
import {campPath,forestGate} from './forestCamp';
import {seatLighting} from './benchVerge';
import {channelLights,paintHighDecks,highDecks,fairway} from './harborChannel';
import { gardenBreakers, inletSurf, clubSurf, beaconSurf } from './gardenCoast';
import { lakeReturns } from './alpineCrossings';
import { lakeFrontage } from './stadiumPlan';
import { pierReflections } from './resortWalk';
import { coveRipples } from './resortCove';
import { riverLight } from './glacialFlow';
import { resortSurf } from './resort';
import { parkingTraffic } from './parkingTraffic';
import { northPassage,northFootway,venueGardenWalk,venueParkingWalk,carParks,terminalParkingWalk,avenueParkingWalk,pickupWalks,ridgeParking,exitBay } from './parkingPlan';
import { orchardBays } from './valley';
import { bridgeRows, bridgeTraffic } from './bridgeTraffic';
import { shorelinePainter } from "./shoreUnderlay";
import { paintLifts } from "./tideGates";
import { harborFleet } from './harborFleet';
import { coastalYacht } from './yacht';
import { eastLimit } from './stadiumPlan';
import { buildMainland,ridgeLinks,southLinks } from './mainland';
import { buildSummit, lakeLife, terraceLanterns } from './summit';
import { lodge, mountainLots, summitPaths } from './summitPlan';
import { stadiumTrails } from './stadiumPlan';
import { cafePocket, cafeLeft, cafeWalk, cityBorders } from './gardenStreets';
import { harborReturns, marinaBenches, benchGeometry, harborTrails } from './soundPlan';
import { buildSailHarbor, sailHarborLife } from './sailHarbor';
import { marketBank, buildDelta, reserveLife, valleyReflections } from './reserve';
import { deltaBenches,deltaTrails } from './reservePlan';
import { hillWalks, hillCircuit, hillApproach } from './hillPlan';
import { connectPond } from './koiCrossing';
import { waitingBays } from "./railSchedule";
import { entertainmentLots, venueGardens, venueWalks } from './entertainmentBlock';
import { drawPlatform, platforms, stationDeck } from './publicSigns';
import { cityRise, inspectionHeight } from './metropolitan';
import { setback } from '../../art/town/forecourt';
import { hallBeds, civicWalks, civicGardens, theatreBanks, civicLots, commercialLots, commercialWalks, financeGardens, passages, tradingRow } from './commercialPlan';
import { estateWalk, ferryDecks, quayHeader, quayEntrance, shippingOffice } from './quayPlan';
import { dockWalks, quayWalks } from './marinaPlan';
import { bikePaths } from './bikePaths';
import { cycleRoute, cyclistAt } from './cycling';
import { reserveStreetFeet } from './streetClearance';
import { landingLights } from './landingLights';
import { linkApproaches, joinVerges, widenPromenades } from './sidewalks';
import { garageCrossingY } from './dispatch';
import { greenhouseWalks, squareWalks } from './publicSquares';
import {groundPitch} from '../../art/town/projection';
import { promenadeBenches, resortSeats, resortPaths } from './resortAccess';
import { cafeSeats, singleFacing, courtSeats, loungerSeats, duneSeats } from './southBeachPlan';
import { parkedFleet } from './parkedFleet';
import { parkingRows, transferGate, lookoutWalk, campusWalks, estateWalks, zooLinks, zooDecks, beachWalks, annexPitch, annexOffset, avenues, expanded, publicSeats } from './expansion';
import { districtGround, resortBoardwalk } from './districtGround';
import { exteriorDistrict } from '../../art/town/exteriorPlans';
import {track} from './streetTrack';
import { streetBench } from './streetFurniture';
import { facadeHeight } from '../../art/town/projection';
import type { Lane, Lot } from '../../world/town/catalog';
import { cottages, residences, terracePaths } from './residential';
import { zooAnnex } from './zoo';
import { eastLots, eastYards, eastBacks } from './eastLots';
import { groundTiles } from './groundTiles';
import { serviceLots } from './serviceDoors';
import { trainAt, railLines, stationCrossing } from './railSchedule';
import { railCar } from './rollingStock';
import { frontageStop, zooTour } from './excursions';
import { courtyards, birdSeats } from './courtyards';
import { fairBays, ridgeBenches, ridgePaths } from './ridge';
import { excludeTraffic } from './pavement';
import { rimNorth, headlands, margin, fairLayers, ridgeLife } from './headlands';
import { turnSignal, type StreetVehicle } from './vehicles';
import { traffic } from './yielding';
import { orchard, alpineLife, gondolas } from "./ridgeWildlife";
import { cascade, springSite } from './highlands';
import { drivingLine } from './driving';
import { cityWidth, cityHeight, coveSeats, marinaExit, northAlignment, hotelCrossingX, crossings, verticalCrossings, crossingRadius, waterfrontCircuit, roadPortals, estatePier, beachPier, boardwalks, lighthouseSeat, quayStops, eastQuay, fleetSizes, tunnel, portals, railLanes, vehicleLanes } from './geography';
import { sea, ocean } from './waterfront';
import { coast } from './coast';
import { WalkGrid, FREE, BLOCKED, SEAT } from '../../world/path/grid';
import { PathFinder } from '../../world/path/astar';
import { pot } from './roomPlants';
import { drawTerrainFx } from './terrainFx';
import { paintThroughTram } from './throughTram';
import { elevationSortKey } from './elevation';

// Art coordinates are authored against a 1620 x 800 proof, doubled for Office sprites.
export const width = eastLimit * 2,
  height = 1704 * 2;
const inland: Record<string, Lot> = {
  ...commercialLots,
  restaurant: [456,504,94,58],
  ...civicLots,
  police: [996, 284, 120, 75],
  hospital: [824, 268, 132, 108],
  station: [108, 292, 100, 65],
  cafe: [368, 448, 65, 98],
  court: [224, 472, 80, 64],
  // The playing field moved to expanded. Reserve the cafe garden at
  // y=44, leaving a continuous landing on the ridge sidewalk at y=40.
  football: [636, 116, 86, 72],
  school: [556, 108, 74, 74],
  cinema: entertainmentLots.cinema,
  ...Object.fromEntries(Object.entries(eastLots).map(([id, plot]) => [id, plot.lot])),
  airport: [1740,136,720,134],
  cabaret: entertainmentLots.cabaret,
  alley: entertainmentLots.alley,


  studio: entertainmentLots.studio,
  square: [540, 420, 112, 112],
  garden: [1444, 588, 280, 168],
  pingpong: [608, 592, 84, 31],
  suburb: [732, 116, 90, 79],
  homes: [1168, 252, 94, 66],
  park: [304, 136, 288, 104],
  pool: [236, 400, 104, 54],
  zoo: [120, 460, 124, 96],
  forest: [...forestGate, 136, 158],

};
const waterfrontLots: Record<string, Lot> = {
  beach: [872, beachPier, 256, beachPier - 648],
  marina: [632, 712, 167, 72],
  port: [shippingOffice.x, shippingOffice.gate, 223, 105],
  depot: serviceLots.depot,
  prison: [1072, 712, 136, 86],
  fire: serviceLots.fire,
};
const mainland = {...inland,...waterfrontLots};
// Dispatch seeds depend on the catalog order. Keep the four destinations
// between Forest and Beach without reserving their abandoned footprints.
const doors: Record<string,Lot> = {
  ...inland, castle:expanded.castle, cemetery:expanded.cemetery,
  dungeon:mountainLots.dungeon, cave:mountainLots.cave, ...waterfrontLots, ...expanded,
};
// Camera extents include the sprite padding and projected crown. Keep
// the navigation lot and clickable footprint at their surveyed dimensions.
export const commercialViews = Object.fromEntries(Object.keys(doors).filter(id => cityRise(id)>0).map(id => {
  const [x,y,w] = doors[id];
  const height = 2 * (setback(id) + (inspectionHeight(id, facadeHeight(id, doors)) + 10) / groundPitch);
  return [id, { x: 2*x, y: 2*y-height/2, w: 2*w+120, h: height+144 }];
}));
export const policeHeight = facadeHeight('police', doors);
export const prisonHeight = facadeHeight('prison', doors);
export const lots: typeof doors = Object.fromEntries(
  Object.entries(doors).map(([id, [x, y, w, h]]) => [id, [x * 2, y * 2, w * 2, h * 2]]),
);
const gardenSeats=coveSeats.map(([x,y])=>[2*x,2*y] as const);
// Centre the seat between the two crossings, far enough north for a
// seated visitor's feet to clear the projected fire lookout.
const refugeSeat = {x:1204, y:568};
export const benches = [
  ...ridgeBenches,
  ...marinaBenches,
  ...deltaBenches,
  ...birdSeats,
  [344, 552],
  [536, 816],
  [1144, 856],
  [1600, 568],
  [1336, 1200],
  // Greenway and table-tennis spectators sit on the pedestrian side of the curb.
  ...waitingBays.flatMap(x=>[-10,10].map(dx=>[(x+dx)*2,568] as const)),
  [1152, 1200],
  [1192, 1200],
  [1256, 1200],
  [1296, 1200],
  [2640, 256],
  [2432, 832],
  [2*refugeSeat.x, 2*refugeSeat.y],
  [3680, 1280],
  [3840, 1280],
  [4096, 1280],
  [4368, 1280],
  ...gardenSeats,
  ...publicSeats.map(([x,y])=>[x*2,y*2] as const),
  [2 * lighthouseSeat[0], 2 * lighthouseSeat[1]],
  ...cafeSeats,
  ...courtSeats,
  ...loungerSeats,
  ...duneSeats,
  ...resortSeats,
  ...promenadeBenches,
] as const;
export const promenade = [
  [686, 266],
  [755, 253],
  [866, 273],
  [955, 280],
  [1030, 280],
  [345, 453],
  [399, 453],
  [568, 509],
  [628, 509],
  [694, 600],
  [782, 600],
  [198, 257],
  [305, 257],
].map(([x, y]) => ({ x: x * 2, y: y * 2 }));
export const network = new WalkGrid(width / 8, height / 8);
function trace(grid: WalkGrid, offset: number, points: readonly number[]) {
  if (points.some((n) => !Number.isInteger(n / 4)))
    throw new RangeError('Walk paths must follow the four-unit grid');
  let x = points[0] / 4,
    y = points[1] / 4 + offset;
  grid.set(x, y, FREE);
  for (let i = 2; i < points.length; i += 2) {
    const u = points[i] / 4,
      v = points[i + 1] / 4 + offset,
      dx = Math.abs(u - x),
      dy = Math.abs(v - y);
    let error = dx - dy;
    while (x !== u || y !== v) {
      const e = error * 2;
      if (e > -dy) {
        x += Math.sign(u - x);
        error -= dy;
        grid.set(x, y, FREE);
      }
      if (e < dx) {
        y += Math.sign(v - y);
        error += dx;
        grid.set(x, y, FREE);
      }
    }
  }
}
function street(...points: number[]) {
  trace(network, 0, points);
}
street(
  108,
  292,
  160,
  292,
  160,
  276,
  364, 276, 364, 236, 424, 236, 424, 276,
  456,
  276,
  596,
  276,
  620,
  288,
  700,
  288,
  700,
  272,
  760,
  272,
  760,
  284,
  888,
  284,
  892,
  264,
  932,
  264,
  932,
  304,
  1000,
  304,
  1064,
  304,
  1064,
  248,
  1120,
  248,
  1120,
  184,
  1024,
  184,
  1024,
  112,
  1124,
  108,
);
street(152, 200, 164, 200);
street(356, 144, 448, 144, 456, 120, 468, 120, 468, 276);
street(...forestGate, 92, 208, 144, 208, 152, 200);
// Both sides of the theatre lead to the park. The west walk also serves
// the station forecourt without cutting through its platform.
street(304, 136, 304, 144, 356, 144, 356, 276);
street(304, 144, 164, 144, 164, 276, 160, 276);
// Keep transfers on the landward edge of T1, clear of the track at 308.
street(160, 292, 256, 292);
street(144, 208, 164, 208);
street(468, 120, 480, 120, 480, 36, 684, 36, 684, 120, 732, 120);
street(480, 120, 684, 120);
street(588, 120, 588, 156, 712, 156, 712, 272);
street(556, 108, 556, 120);
street(640, 112, 640, 120);
street(712, 156, 864, 156, 888, 180, 1024, 180);
street(256, 252, 256, 276, 256, 292);
street(824, 116, 756, 116, 756, 156);
street(940, 156, 940, 180);
// A continuous perimeter walk leaves the fountain and four garden beds clear.
street(532, 260, 532, 304, 480, 304, 480, 420, 600, 420, 600, 316, 580, 316, 580, 304, 532, 304);
street(540, 420, 532, 420, 532, 444);
// Connect the mountain trail and east promenade to the main walking network.
street(1124, 108, 1124, 128, 1280, 128);
street(
  1280,
  128,
  1364,
  128,
  1364,
  208,
  1464,
  208,
  1548,
  208,
  1576,
  236,
  1576,
  416,
  1544,
  416,
  1464,
  416,
  1464,
  208,
);
street(1364, 208, 1352, 220, 1352, 416, 1464, 416);
street(1444, 416, 1444, 420);
street(1352, 416, 1292, 416, 1292, 584, 1312, 608, 1444, 608, 1444, 588);
street(1444, 608, 1576, 608, 1592, 592, 1592, 416, 1544, 416);
// Connect the west walk to the gardens without the mountain detour.
// Cross the east avenue on its straight section, clear of the waterfront bend.
street(1216, 468, 1292, 468);
street(1592, 540, 1628, 540, 1628, 576, 1712, 576);
// South garden loop follows the sheltered cove without crossing the quay.
street(
  1312,
  608,
  1312,
  648,
  1332,
  668,
  1368,
  668,
  1392,
  656,
  1424,
  656,
  1440,
  640,
  1488,
  640,
  1504,
  632,
  1552,
  632,
  1576,
  608,
);
street(1444, 608, 1444, 640);
for(const [x,y,lane] of coveSeats)street(x,lane,x,y,x+4,y,x+4,lane);
street(1224, 128, 1224, 188, 1216, 188, 1216, 416);
street(1164, 356, 1216, 356);
street(1216, 416, 1216, 556, 1184, 556, 1184, 624);
street(1184, refugeSeat.y, refugeSeat.x, refugeSeat.y);
street(1164, 516, 1216, 516);
street(1216, 712, 1216, 728, 1072, 728, 1072, 712);
for(const walk of civicWalks)street(...walk);
street(656, 260, 656, 288, hotelCrossingX, 288, hotelCrossingX, 324, 756, 324);
street(824, 268, 824, 284);
street(996, 284, 996, 304);
street(996, 304, 996, 340, 1120, 340);
street(1120, 356, 1164, 356);
// Reach the existing precinct zebra from both the front desk and homes.
street(1120, 248, 1120, 252, 1168, 252);
for (const {
  seat: [x, y],
  walk,
} of courtyards)
  street(x / 2, y / 2, x / 2, walk);

street(108, 292, 108, 344, 288, 344, 292, 356, 292, 416, 332, 416, 332, 448);
street(400, 524, 512, 524, 536, 524, 536, 444);
// Pass east of the rail curve. Cross the street beyond the station portal.
street(332,416,332,348,356,348,356,340,420,340,420,276,424,276);
street(120, 460, 120, 472, 128, 472);
for (const path of terracePaths) street(...path);
street(1168, 252, 1216, 252, 1216, 344);

street(128, 472, 276, 472, 276, 404);
// The deck has its own dry-side entrance and a bypass to the pool crossing.
street(236, 400, 236, 404, 292, 404);
street(276, 416, 292, 416);
street(...cafeWalk);
street(332, 448, 368, 448, 408, 448, 408, 440, 440, 440);
street(440, 440, 480, 440, 512, 444, 512, 524);
street(512, 444, 536, 444);
street(600, 316, 604, 316, 604, 324, 756, 324, 772, 324, 772, 412, 756, 412, 600, 412);
street(456,504,456,524);
for (const walk of commercialWalks) street(...walk);
street(772, 360, 820, 360, 824, 320);
street(820, 360, 820, 376, 940, 376, 940, 352);
street(756, 412, 756, 444, 816, 444, 816, 588, 968, 588, 968, 580, 1008, 580, 1008, 444, 988, 420, 920, 420, 872, 436, 816, 448);

// Step east of the FX side wall after the crossing and rejoin the quay walk.
street(920, 376, 920, 432, 924, 432, 924, 556, 920, 556, 920, 588);
street(816,560,884,560);
street(920, 556, 1008, 556);
street(968, 556, 968, 580);

street(1120, 248, 1120, 288, 1120, 356, 1120, 424, 1076, 424, 1008, 480);
street(1076, 424, 1104, 424, 1104, 472, 1104, 516, 1164, 516);
street(536, 524, 656, 524, 656, 504);
// Use the east sidewalk of the marina junction. Cross at the zebra stripes.
street(568, 524, 568, 552, 552, 552, 552, 600, 800, 600, 816, 580);
street(736, 600, 736, 632);
street(600, 412, 600, 420, 532, 420);
street(676, 460, 676, 600);
street(676, 460, 700, 444, 756, 444);
street(904, 580, 904, 592, 816, 592);
street(608, 600, 608, 632);
street(608, 592, 608, 600);
street(1144, 624, 1144, 728);

// Follow the public edge of the sand to the waterfront promenade.
street(eastQuay.x, eastQuay.lip, eastQuay.x, 728, 1072, 728);
// Continue around the depot's west wall after the zoo crossing.
street(128, 512, 28, 512, 28, 624, 148, 624);
street(148, 620, 172, 620, 172, 624, 404, 624, 404, 632, 500, 632);
// Keep the diagonal sidewalk clear of the curved road at the café.
street(340, 448, 352, 448, 352, 464, 400, 512, 400, 524);
street(128, 472, 128, 512, 196, 512, 196, 532, 260, 532, 260, garageCrossingY, 296, garageCrossingY, 296, 624, 196, 624, 148, 624, ...quayEntrance);
street(296, 624, 328, 624, 352, 584, 424, 600, 500, 600, 500, 632);
street(500, 632, 716, 632);
street(716, 632, 736, 632);
street(940, 632, 940, 644, 956, 644);
street(956, 644, 1016, 576, 1016, 540);

street(1016, 576, 1100, 576, 1100, 472, 1104, 472);
street(1100, 576, 1100, 624, 1184, 624);
// Keep the authored pavements where possible. Bridge cut segments on buildable ground.
// East bank. Keep the two sidewalks separate except at marked crossings.
street(1576, 236, 1628, 236, 1628, 188, 1792, 188, 1792, 576);
street(1712, 188, 1712, 148, 1740, 148, 1740, 136);
street(1740, 144, transferGate, 144, transferGate, 28);
street(1628, 236, 1628, 344, 1932, 344);
street(1904, eastLots.base.lot[1], 1904, 344);
street(1712, 332, 1712, 344);
street(1824, 344, 1824, 576);
street(1712, 552, 1712, 576, 1904, 576, 1904, 552);
street(1752, 576, 1752, 728);
for (const points of boardwalks) street(...points);
// Shore promenade connects the island footbridge to the eastern nightlife district.
street(1752, 628, 1784, 628, 1800, 632, 1864, 632, 1900, 628, 1984, 628, 2024, 632, 2184, 632, 2224, 624);
for(const [x,y] of [[1840,632],[1920,628],[2048,632],[2184,632]])street(x,y,x,640,x-4,640,x-4,y);
street(2096, 576, 2096, 632);
// A promenade connects the private landing to the front gate around the east wing.
street(...estateWalk, 2016, 944, 1844, 944);
street(1752, 740, 1664, 740, 1664, 732);
// Both sides of the boulevard have a continuous walk, with marked crossings at the ends.
street(1928, 352, 1932, 352, 1932, 344, 2260, 344, 2260, 556, 2240, 576, 1904, 576);
street(1752, 148, 2016, 148, 2148, 148, 2260, 148);
street(1712, 148, 1752, 148);
street(2032, 344, 2020, 344, 2020, 148);
street(2260, 344, 2260, 148);

street(2032, 344, 2032, 392, 2024, 392, 2024, 576);
street(2032, 392, 2128, 392, 2128, 576);
street(2168, 576, 2168, 392, 2260, 392);
for(const walk of venueWalks)street(...walk);
// Tie both sidewalks of each new crossing to a through route.
street(480, 112, 512, 112, 512, 120);
street(424, 276, 424, 252, 460, 252, 460, 276);
street(884, 580, 920, 580, 920, 588, 940, 588, 940, 632);
street(1016, 480, 1052, 480, 1100, 480);
// Connect each shopfront before pruning road crossings and blocked parcels.
for (const [id, [x, y, w]] of Object.entries(mainland)) {
  if (!frontageStop(id)) continue;
  const r = Math.min(24, Math.floor(w / 12) * 4);
  street(x - r, y, x + r, y);
}
function connect() {
  const plan = new WalkGrid(network.w, network.h);
  plan.cells.fill(SEAT);
  const {left,right,front:rowFront,back}=tradingRow;
  plan.fill(left/4,back/4,(right-left)/4+1,(rowFront-back)/4+1,BLOCKED);
  for (const [x, y, w, h] of Object.values(mainland)) {
    const l = Math.ceil((x - w / 2) / 4),
      top = Math.ceil((y - h) / 4);
    plan.fill(l, top, Math.floor((x + w / 2) / 4) - l + 1, y / 4 - top, BLOCKED);
  }
  for(const left of [1364,1472])plan.fill(left/4,55,23,33,BLOCKED);
  for(const {left,right,top,bottom} of [...venueGardens,...eastYards,...eastBacks,...theatreBanks,...hallBeds,...civicGardens,...financeGardens]){
    const start=Math.ceil(left/4),row=Math.ceil(top/4);
    plan.fill(start,row,Math.floor(right/4)-start+1,Math.floor(bottom/4)-row+1,BLOCKED);
  }
  for(let y=cafePocket.top;y<=cafePocket.bottom;y+=4)
    plan.fill(cafeLeft(y)/4,y/4,(cafePocket.right-cafeLeft(y))/4+1,1,BLOCKED);
  for(const {x,top,bottom,width} of cityBorders){
    const left=Math.ceil((x-width/2)/4);
    plan.fill(left,top/4,Math.floor((x+width/2)/4)-left+1,(bottom-top)/4+1,BLOCKED);
  }
  // Projecting shop wings extend beyond the main parcel. Reserve their returns too.
  for(const {x,y,w} of passages){
    const left=Math.round((x-w/2-2)/4),right=Math.round((x+w/2+2)/4);
    plan.fill(left,Math.round((y-5)/4),right-left+1,2,BLOCKED);
  }
  // A widened sidewalk must stop at a residential wall.
  for(const {x,y,width,height} of residences){
    if(y<0)continue;
    const left=Math.ceil((x-width/2)/4),top=Math.ceil((y-height/groundPitch)/4);
    plan.fill(left,top,Math.floor((x+width/2)/4)-left+1,y/4-top,BLOCKED);
  }
  // Reserve the warehouse side returns and crane rails beyond the catalog parcel.
  plan.fill(7, 165, 65, 20, BLOCKED);
  // Preserve the single public corridor before routing and flood filling the decks.
  trace(plan, 0, quayEntrance);
  // Reserve the entire masonry footprint and the turning track up to the platform.
  const [mouth, lip] = portals[1];
  plan.fill((mouth - 16) / 4, (lip - 28) / 4, 9, 15, BLOCKED);
  for (let i = 0; i < plan.cells.length; i++) {
    if (!plan.cells[i]) network.cells[i] = BLOCKED;
    else if (network.cells[i]) plan.cells[i] = FREE;
  }
  // Reserve the lane beneath the hotel except for marked crossings.
  for (let x = 624; x <= 876; x += 4) if (x !== hotelCrossingX && x !== 824) plan.fill(x / 4, 75, 1, 5, BLOCKED);
  for (const [cx, cy] of [
    [912, 264],
    [1100, 248],
    [736, 272],
  ]) {
    for (let y = 224; y <= 288; y += 4) if (y !== cy) plan.fill(cx / 4 - 3, y / 4, 7, 1, BLOCKED);
  }
  const curb = excludeTraffic(plan);
  // The cargo pier and lighthouse are separated by an open shipping channel.
  // Auto-connectors may only cross this channel along the shore.
  for (let row = 168; row < plan.h; row++)
    for (let col = 0; col < 128; col++)
      if ((row >= 194 || col >= 80) && plan.cells[row * plan.w + col] === SEAT) plan.set(col, row, BLOCKED);
  const routed = [mainland.port, mainland.vice, mainland.island, mainland.garden, mainland.beach, mainland.prison, mainland.fire];
  const routing = new PathFinder(plan);
  const path: number[] = [];
  for (const [x, y] of [
    ...Object.values(mainland),
    ...railLines.flatMap(line => line.stops.map(([x, y]) => [x, y])),
    ...benches.filter(([x, y]) => y >= 0 && y < 2080 && x < 4900).map(([x, y]) => [x / 2, y / 2]),
  ]) {
    plan.set(Math.round(x / 4), Math.round(y / 4), FREE);
    // These sites have continuous authored paths around the mountain road
    // and over the two bridges. A second connection can cut across water.
    if (
      (x === lighthouseSeat[0] && y === lighthouseSeat[1]) ||
      gardenSeats.some(([u, v]) => x * 2 === u && y * 2 === v) ||
      routed.some(([u, v]) => x === u && y === v)
    )
      continue;
    routing.find(Math.round(x / 4), Math.round(y / 4), mainland.tower[0] / 4, mainland.tower[1] / 4, path);
    for (let i = 0; i < path.length; i += 2) plan.set(path[i], path[i + 1], FREE);
  }
  network.cells.fill(BLOCKED);
  const queue = [mainland.tower[0] / 4, mainland.tower[1] / 4];
  for (let i = 0; i < queue.length; i += 2) {
    const x = queue[i],
      y = queue[i + 1];
    if (plan.get(x, y) !== FREE || network.walkable(x, y)) continue;
    network.set(x, y, FREE);
    queue.push(x - 1, y, x + 1, y, x, y - 1, x, y + 1);
  }
  // Expand only along connected runs. Read from the original grid so a
  // shoulder cannot grow another shoulder or turn a pier into a plaza.
  const spine = network.cells.slice();
  const w = network.w;
  for (let y = 6; y <= 147; y++) {
    for (let x = 39; x <= 565; x++) {
      const i = y * w + x;
      if (!spine[i]) continue;
      for (const step of [1, w]) {
        if (!spine[i - step] || !spine[i + step]) continue;
        const lateral = step === w ? 1 : w;
        for (const j of [i - lateral, i + lateral]) {
          if (plan.cells[j] !== SEAT || curb[j]) continue;
          const u = (j % w) * 4, v = Math.floor(j / w) * 4;
          if (u <= 408 && v >= 244 && v <= 320 && (v >= 296 || u >= 380)) continue;
          if (u >= 752 && u <= 1000 && Math.abs(v - 135) < 12) continue;
          network.cells[j] = FREE;
        }
      }
    }
  }
  joinVerges(network,plan);
  // The market arcade opens onto the original zebra and both side walks.
  const [gate,front]=[1464,352];
  for(let y=front+4;y<=376;y+=4) street(1352,y,1576,y);
  street(gate,front,gate,376);
  return plan;
}
street(464, 0, 464, 36, 480, 36);
street(664, 0, 664, 40);
// End each marked walk on paving beyond the curb, rounding outward on
// the four-unit routing grid. The ridge owns the negative rows.
for (const [x,y] of crossings) {
  const reach = crossingRadius(y) + 1;
  street(x, Math.max(0, 4*Math.floor((y-reach)/4)), x, 4*Math.ceil((y+reach)/4));
}
for (const [x,y] of verticalCrossings) {
  const reach = crossingRadius(y) + 1;
  street(4*Math.floor((x-reach)/4), y, 4*Math.ceil((x+reach)/4), y);
}
// Run the dry-side promenade past both marina crossings instead of
// forcing pedestrians to turn along the edge of the traffic lane.
street(404,632,404,636,716,636,716,632);
const reserved = connect();
// The former beach parcel was excluded during island migration. Its new
// quay walk links both pier and zebra after the old parcel mask is cleared.
street(marinaExit.x, marinaExit.y, 956, marinaExit.y, 956, 644, 940, 644, 940, 632);
// Only riders should approach the bench. Through traffic uses the paved
// seaward edge, connected back to the existing sidewalk on both sides.
for (const [x, y] of quayStops) {
  for (let dx = -12; dx <= 12; dx += 4) network.set((x + dx) / 4, y / 4, BLOCKED);
  street(x - 16, y, x - 16, y + 8, x + 16, y + 8, x + 16, y);
  street(x, y, x, y + 8);
  street(x, y, x - 4, y, x - 4, y + 8);
}
// Separate the plaza's spectator row from the promenade. Each seat has a
// short spur, leaving the gate and the zebra crossing free for through walks.
for (let x = 564; x <= 680; x += 4) network.set(x / 4, 600 / 4, BLOCKED);
street(560, 600, 560, 604, 684, 604, 684, 600);
street(608, 592, 608, 604);
for (const [x, y] of benches) {
  if (y === 1200 && x >= 1152 && x <= 1336) {
    const outer = x / 2 + (x < 1232 ? -4 : 4);
    street(x / 2, 604, x / 2, 600, outer, 600, outer, 604);
  }
}
for(const path of squareWalks)street(...path);
street(152,344,152,352,164,352,164,344);
street(1728,144,1920,144);
for (const path of avenues) street(...path);
street(...venueParkingWalk);
street(...venueGardenWalk);
widenPromenades(network);
for (const path of [...dockWalks,...quayWalks,...campusWalks,...estateWalks,...zooLinks,...zooDecks]) street(...path);
// Shared landings at the park and garrison. The northern edge of each
// boulevard is reached only via its zebra, never across unmarked lanes.
for (const y of [44,48]) street(164,y,464,y,464,36);
for (const y of [192,196]) street(1840,y,1968,y);
street(1872,140,1872,196);
// At 148 pedestrian feet sat three units inside the expressway. Keep
// both through rows north of the curb. Only the marked zebras enter it.
for (const y of [136,140]) street(1712,y,2260,y);
for (let x=1712;x<=2260;x+=4) {
  if (!crossings.some(([u,v]) => u===x && v===165)) network.set(x/4,37,BLOCKED);
}
// Leave the container stacks behind the header and meet the office gate.
street(shippingOffice.x,quayHeader,shippingOffice.x,shippingOffice.gate,
  shippingOffice.x+4,shippingOffice.gate,shippingOffice.x+4,quayHeader);
// Twin approaches on the deck itself. Keep both ferry gangways centred.
for (const deck of ferryDecks) {
  for (const lane of deck.approaches) street(...lane);
  street(...deck.cross);
}
street(632, 712, 632, 716, 652, 716, 652, 712);
street(400, 756, 404, 756, 404, 764, 400, 764);
street(384, 780, 384, 784, 400, 784, 400, 780);
street(1664, 732, 1668, 732, 1668, 740);
// Return the two frontage walks to their shared waterfront promenade.
for (const x of [1048, 1096, 1192, 1240]) {
  const centre = x < 1150 ? 1072 : 1216;
  street(x, 712, x, 720, centre, 720);
}
linkApproaches(network,reserved);
connectPond(network);
// Preserve saved city coordinates and the original coastline mesh.
export const northRows = Math.ceil(margin.north / 4);
for(const path of deltaTrails) street(...path);
const routes = new WalkGrid(network.w, network.h + northRows);
routes.cells.set(network.cells, northRows * network.w);
// One-way-in shop aisles terminate at doors, off the through street grid.
for(const points of greenhouseWalks) trace(routes,northRows,points);
for(const path of avenues)if(path.some((n,i)=>i%2===1 && n<0))trace(routes,northRows,path);
for(const path of stadiumTrails)trace(routes,northRows,path);
for(const {route} of carParks)trace(routes,northRows,route);
for(const route of [lakeFrontage,northPassage,northFootway,terminalParkingWalk,avenueParkingWalk,...pickupWalks])trace(routes,northRows,route);
trace(routes,northRows,lookoutWalk);
for(const points of resortPaths) trace(routes,northRows,points);
for(const points of beachWalks) trace(routes,northRows,points);
for (const points of ridgePaths) trace(routes, northRows, points);
for (const points of southLinks) trace(routes,northRows,points);
for (const points of harborTrails) trace(routes,northRows,points);

for (const points of hillWalks) trace(routes, northRows, points);
for (const points of ridgeLinks) trace(routes,northRows,points);
for (const points of summitPaths) trace(routes, northRows, points);
// The ten-unit ridge paths fit a second four-unit return beside the seats
// and cottage thresholds. Keep the creek bridge on its existing deck.
for (const [x,y] of [...orchardBays,...fairBays.slice(0,4),
  [208,-60],[420,-56],[280,-36],...cottages.map(({x,y})=>[x,y])]) {
  trace(routes,northRows,[x,y,x+4,y,x+4,y+4,x,y+4]);
}
for (const [x,y] of [[364,-40],fairBays[4],[484,-4]]) {
  trace(routes,northRows,[x,y,x+4,y,x+4,y-4,x,y-4]);
}
for(const line of [...bridgeRows,...lakeReturns,...harborReturns])trace(routes,northRows,line);
// Add pedestrian-only aisles after the pavement mask is baked. They
// terminate at the seats and never create a new road crossing.
export const activitySeats=activityFurniture(expanded);
const snapSeat=(v:number)=>Math.round(v/4)*4;
const aisle=(...points:number[])=>trace(routes,northRows,points.map(snapSeat));
for(const path of activitySeats.paths)aisle(...path);
for(const x of squareCentres){
  aisle(x,356,x,296);
  for(const row of [305,323]){
    for(const dx of [-31,-11,11,31])aisle(x,row+6,x+dx,row+6,x+dx,row);
  }
}
for(const [x,y] of campusTables)for(const d of [-10,10]){
  const connector=y<500?460:504;
  aisle(x+d,connector,x+d,y);
}
for(const x of [3082,3102])aisle(x,620,x,607);
for(const {seat} of terminalPlaza().bays){
  const x=terminalGate+terminalSpan*(seat/544-.5);
  aisle(x,terminalY+8,x,terminalY);
}
// Short spurs into the recessed reading, promenade and shop pockets.
// Stop on the approach side so a walker never cuts through a bench.
for(const x of [620,656])aisle(x,116,x,104);
aisle(404,180,388,180,388,176);
aisle(224,472,224,464);
aisle(1064,404,1076,404);
aisle(2120,540,2108,540);
aisle(2252,548,2240,548);
aisle(...campPath.flat());
aisle(112,152,120,152,120,148);
aisle(124,132,144,132,144,148);
reserveStreetFeet(routes, northRows, benches, promenade);
export const walking = {
  walkable(x: number, y: number) {
    return routes.walkable(x, y + northRows);
  },
  nearestWalkable(x: number, y: number, maxR = 12) {
    const p = routes.nearestWalkable(x, y + northRows, maxR);
    return p && { x: p.x, y: p.y - northRows };
  },
};
const finder = new PathFinder(routes);
export const bikeNetwork = bikePaths(routes, northRows);
const bridgePenalty=bridgeTraffic(routes.w,northRows);
const cyclingPenalty=(from:number,to:number)=>bridgePenalty(from,to)+bikeNetwork.penalty(from,to);
export function directions(x: number, y: number, tx: number, ty: number, bike = false) {
  const result: number[] = [];
  finder.find(x / 8, y / 8 + northRows, tx / 8, ty / 8 + northRows, result, bike ? cyclingPenalty : bridgePenalty);
  return result.map((v, i) => (v - (i % 2 ? northRows : 0)) * 8);
}

export type RoutePoint = { x: number; y: number };
export type CityRoute = { start: RoutePoint; end: RoutePoint; path: number[]; bike: boolean };

// Public routing entry point. Callers may provide any world position near a
// sidewalk or bike section. Both ends snap to the same eight-unit walk grid
// used by agents, while the bike flag applies the protected-lane penalty.
export function routeBetween(origin: RoutePoint, target: RoutePoint, bike = false, radius = 3): CityRoute | null {
  const start = walking.nearestWalkable(Math.round(origin.x / 8), Math.round(origin.y / 8), radius);
  const end = walking.nearestWalkable(Math.round(target.x / 8), Math.round(target.y / 8), radius);
  if (!start || !end) return null;
  const sx = start.x * 8, sy = start.y * 8, ex = end.x * 8, ey = end.y * 8;
  const path = directions(sx, sy, ex, ey, bike);
  if (!path.length && (sx !== ex || sy !== ey)) return null;
  return { start: { x: sx, y: sy }, end: { x: ex, y: ey }, path, bike };
}

export const laneCatalog: Lane[] = [
  ...vehicleLanes,
  ...railLanes,
];
export const lanes = laneCatalog.map(lane => lane.path);
let reverseNorth: ReturnType<typeof track> | undefined;
let tracks: ReturnType<typeof track>[] | undefined;
let waterfront: ReturnType<typeof track> | undefined;
let eastBypass: ReturnType<typeof track> | undefined;
export function streetFleet() {
  tracks ??= lanes.map((d, i) => {
    const path = track(i===3 ? hillApproach+northAlignment : d);
    if (i === 3) reverseNorth = drivingLine(path, i, true);
    return i < fleetSizes.length ? drivingLine(path, i) : path;
  });
  const northbound = reverseNorth!;
  const paths = tracks;
  // Turn south on the distributor, rejoin westbound before the market crossing.
  eastBypass ??= drivingLine(track(
    'M2028 368H2120Q2148 368 2148 396V572Q2148 600 2120 600H2028Q2000 600 2000 572V396Q2000 368 2028 368Z',
  ), 4);
  waterfront ??= drivingLine(track(waterfrontCircuit), 2);
  // Keep rail indices stable. Local traffic shares reservations and braking with the mainland.
  const local = track(hillCircuit).map(({x,y,angle})=>({
    x:x-6*Math.sin(angle), y:y+6*Math.cos(angle), angle,
  }));
  const vehicles = traffic([...paths.slice(0,fleetSizes.length),local], [...fleetSizes,8], northbound, eastBypass, waterfront);
  return { vehicles, northbound, paths };
}

export function harbor() {
  const build = buildHarbor();
  let step = build.next();
  while (!step.done) step = build.next();
  return step.value;
}

const atlasScale=.2;
const atlasWidth=Math.ceil((width+4*margin.side)*atlasScale);
const atlasHeight=Math.ceil((height+2*(margin.north+margin.south))*atlasScale);
export async function prepareHarbor() {
  const [preview,streets]=await Promise.all([
    readLand('island',atlasWidth,atlasHeight),
    readLand('streets',cityWidth*3,cityHeight*3),
  ]);
  const build = buildHarbor(preview,true,streets);
  const scheduler = (globalThis as {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
  let deadline = performance.now() + 10;
  for (;;) {
    const step = build.next();
    if (step.done) return step.value;
    if (performance.now() < deadline) continue;
    // Release the main thread for input, style and compositor updates.
    if(scheduler?.yield) await scheduler.yield();
    else await new Promise<void>(resolve => setTimeout(resolve, 0));
    deadline = performance.now() + 10;
  }
}

function* buildHarbor(preview?:ImageBitmap, persist=false, streets?:ImageBitmap) {
  const { vehicles, paths } = streetFleet();
  const ridgeExit=exitBay(ridgeParking);
  const parking=parkingTraffic(()=>vehicles.fleets[vehicles.fleets.length-1].some(car=>{
    const p=car.lane.points[Math.floor(car.position)];
    return Math.abs(p.y-ridgeParking.road)<17 && p.x>=ridgeExit-76 && p.x<=ridgeExit+22;
  }),x=>vehicles.fleets[3].some(({lane,position})=>{
    const i=Math.floor(position);
    const p=lane.points[lane.reverse?lane.length-1-i:i];
    // Westbound followers already yield to the car leaving the avenue.
    if(x===2000 && lane.reverse)return false;
    const approach=(p.x-x)*(lane.reverse?1:-1);
    return Math.abs(p.y-165)<24 && approach>=-26 && approach<96;
  }));
  const { tile, layers, arrows } = yield* coast(mainland, lanes, network, vehicles,!!streets);
  if(streets)tile.width=tile.height=0;
  else if(persist)storeLand('streets',tile);
  const districtBuild=districtGround(layers);
  districtBuild.next();
  layers.push(...landingLights(), ...fairLayers);
  const paintCoast = streets
    ? (c:CanvasRenderingContext2D)=>c.drawImage(streets,0,0,cityWidth*2,cityHeight*2)
    : yield* groundTiles(tile);

  layers.push({
    y: doors.zoo[1] * 2 - 1,
    paint(c, t, _doors, _night, _drill, _visitors, age) {
      const current = age === undefined ? undefined : zooTour(age);
      c.save();
      c.translate(annexOffset[0]*2,annexOffset[1]*2);
      c.scale(1,annexPitch);
      zooAnnex(c, t, current?.index, current?.elapsed, _night);
      c.restore();
    },
  });
  for (const { x, y } of promenade) {
    // Preserve the reserved footprint but keep public counters visible.
    const low = ['hospital', 'police'].some(id => {
      const [cx, base, span] = lots[id];
      return Math.abs(x - cx) < span / 2 && Math.abs(y - base) <= 16;
    });
    layers.push({ x, y, paint: (c, t) => canopy(c, x, y, t, low) });
  }
  const district = exteriorDistrict(doors);
  // The parasol sprite owns the chair art. Keep the same interaction
  // and reservation records without painting street benches on top.
  for (const bench of benches) {
    if(singleFacing.has(bench))continue;
    const [x,y]=bench;
    const finish = district(x / 2, y / 2);
    const {half}=benchGeometry(bench);
    layers.push(streetBench(x,y,finish,half,1));
  }
  for(const [x,y] of [...deltaBenches,...marinaBenches])layers.push(seatLighting(x,y));
  const sortLayers=()=>layers.sort((a,b)=>elevationSortKey((a.x??0)/2,(a.y??0)/2,a.y??0)-elevationSortKey((b.x??0)/2,(b.y??0)/2,b.y??0));
  sortLayers();
  const water=ocean();
  function* surroundings(){
    const extra:typeof layers=[];
    const drawDistrict=yield* districtBuild;
    const paintSound=yield* buildSailHarbor(extra);
    const {paintSummit,saddleTrees}=yield* buildSummit(extra);
    const {tile:rim,drawTrees,disposeForest}=yield* headlands();
    const paintRim=yield* groundTiles(rim);
    const paintDelta=yield* buildDelta();
    const paintMainland=yield* buildMainland(saddleTrees);
    // Publish the new layers together, never a partially sorted district.
    layers.push(...extra);
    sortLayers();
    return {drawDistrict,paintSound,paintSummit,drawTrees,disposeForest,paintRim,paintDelta,paintMainland};
  }
  const pending=surroundings();
  const initial=preview?undefined:yield* pending;
  let land=initial;
  let stopped=false;
  let timer=0;
  const detail=detailTerrain(terrainBlocks(-2*margin.side,-2*margin.north,
    width+4*margin.side,height+2*(margin.north+margin.south)),()=>{cached=undefined});
  function disposeForest(){
    detail.close();
    stopped=true;
    clearTimeout(timer);
    streets?.close();
    preview?.close();
    land?.disposeForest();
  }
  const paintShore=shorelinePainter();
  // Cut the market and fishing inlets out of the preview so baked shadows
  // cannot bleed into open water underneath the native piling sprites.
  const west=marinaExit.x-16,top=eastQuay.upper-16;
  const span=eastQuay.x+16-west,depth=fairway.north+32-top;
  const basin=new Path2D();
  basin.rect(2*west,2*top,2*span,2*depth);
  // The west bank of the estate is wholly on the coast tile. Stop before
  // its eastern garden joins the delta and before the southern footpath.
  const [pierX,pierY,,pierEnd]=estatePier;
  const fishingWest=pierX-128,fishingEast=pierX+112;
  basin.rect(2*fishingWest,2*(pierY-48),2*(fishingEast-fishingWest),2*(pierEnd-pierY+48));
  const outsideBasin=new Path2D(basin);
  outsideBasin.rect(-2*margin.side,-2*margin.north,atlasWidth/atlasScale,atlasHeight/atlasScale);
  let bank:HTMLCanvasElement|undefined;
  function paintLand(ctx: CanvasRenderingContext2D,moving=false) {
    if(!land){
      const m=ctx.getTransform();
      const {core,visible}=coastWindow(m,ctx.canvas.width,ctx.canvas.height,cityWidth,cityHeight);
      if(!core && preview){
        const market=m.e+2*west*m.a<ctx.canvas.width && m.e+2*(west+span)*m.a>0 &&
          m.f+2*top*m.d<ctx.canvas.height && m.f+2*(top+depth)*m.d>0;
        const fishing=m.e+2*fishingWest*m.a<ctx.canvas.width && m.e+2*fishingEast*m.a>0 &&
          m.f+2*(pierY-48)*m.d<ctx.canvas.height && m.f+2*pierEnd*m.d>0;
        ctx.save();
        if(market || fishing)ctx.clip(outsideBasin,'evenodd');
        ctx.drawImage(preview,-2*margin.side,-2*margin.north,atlasWidth/atlasScale,atlasHeight/atlasScale);
        detail.paint(ctx);
        ctx.restore();
        if(market || fishing){
          if(market && !bank){
            bank=document.createElement('canvas');
            bank.width=span*3;bank.height=depth*3;
            const b=bank.getContext('2d')!;
            b.scale(3,3);b.translate(-west,-top);
            marketBank(b);
          }
          ctx.save();
          ctx.clip(basin);
          paintShore(ctx);
          ctx.imageSmoothingEnabled=m.a<1.5;
          if(market && bank)ctx.drawImage(bank,2*west,2*top,2*span,2*depth);
          ctx.restore();
        }
      }
      // The coast bitmap already includes the quays, tidal pools, market
      // and estate pier. Its transparent pixels preserve the surrounding
      // delta preview. Only wholly inland views can skip that preview.
      if(visible){
        ctx.save();
        if(core)paintShore(ctx);
        ctx.imageSmoothingEnabled=m.a<1.5;
        paintCoast(ctx);
        ctx.scale(2,2);roadPortals(ctx);ctx.restore();
      }
      return false;
    }
    const {paintSummit,paintRim,paintDelta,drawDistrict,paintMainland,paintSound}=land;
    paintShore(ctx);
    paintSummit(ctx);
    ctx.imageSmoothingEnabled = ctx.getTransform().a < 1.5;
    ctx.save();
    ctx.translate(-margin.side * 2, -rimNorth * 2);
    paintRim(ctx);
    ctx.restore();
    paintDelta(ctx);
    paintCoast(ctx);
    ctx.save();
    ctx.scale(2,2);
    const districtPreview=drawDistrict(ctx,moving);
    roadPortals(ctx);
    ctx.restore();
    paintMainland(ctx);
    paintSound(ctx);
    // Both trail caches end on the deck axis. Lay the timber last so the
    // rounded gravel ends tuck under the planks at both approaches.
    ctx.save();ctx.scale(2,2);resortBoardwalk(ctx);ctx.restore();
    return districtPreview;
  }
  // Reuse the surrounding terrain while panning at the same scale. Keep the water behind
  // its transparent shoreline and all animated layers on their original clocks.
  const coastView = document.createElement('canvas');
  // Match groundTiles' software-backed canvases. On WebKit a GPU-backed
  // intermediate can drop large, magnified tiles on the second frame.
  const g = coastView.getContext('2d', { willReadFrequently: true })!;
  let previousScale = 0;
  let previewLand = false;
  let cached: ReturnType<typeof terrainWindow> | undefined;
  coastView.addEventListener('contextrestored', () => { cached = undefined; });
  const ground = (c: CanvasRenderingContext2D, t: number, passengers: number[] = [], night=0, crew?:ReadonlySet<string>,sun=surfaceLight(12),moving=false) => {
    c.save();
    c.imageSmoothingEnabled = true;
    c.save();
    c.scale(2, 2);
    water(c,t,sun,night);
    const paintHulls=harborFleet(c,t,night,paintFleetResident,crew,sun);

    c.restore();
    const view = c.getTransform();
    const w = c.canvas.width,
      h = c.canvas.height;
    const available = !g.isContextLost?.();
    // A shifted window may still contain preview pixels from an earlier
    // eastern strip. Never carry them into the settled street view.
    if(!moving && previewLand)cached=undefined;
    let crop=available ? terrainCrop(cached,view,w,h) : undefined;
    // A wheel step often lasts two frames. Compose it once at exact
    // viewport size. Only a pan beyond that crop needs a padded rebuild.
    // One-off overview renders can still paint straight into their target.
    const sameScale = previousScale === view.a;
    if (available && !crop && (moving || sameScale)) {
      const target=terrainWindow(view,w,h,sameScale);
      const shift=terrainShift(cached,target);
      const area=shift?.area ?? target;
      if (coastView.width !== area.width) coastView.width = area.width;
      if (coastView.height !== area.height) coastView.height = area.height;
      g.resetTransform();
      g.save();
      if (shift) {
        // Canvas snapshots the source before a self-copy. Replace transparent
        // sea pixels too, otherwise the old coastline bleeds through the new one.
        g.globalCompositeOperation='copy';
        g.drawImage(coastView,shift.dx,shift.dy);
        g.globalCompositeOperation='source-over';
        g.beginPath();
        g.rect(0,0,area.width,area.height);
        g.rect(shift.x,shift.y,shift.width,shift.height);
        g.clip('evenodd');
        g.beginPath();
      }
      g.clearRect(0,0,area.width,area.height);
      g.setTransform(area.a,0,0,area.d,area.e,area.f);
      g.imageSmoothingEnabled = true;
      previewLand=paintLand(g,moving) || (!!shift && previewLand);
      g.restore();
      cached = area;
      crop=terrainCrop(area,view,w,h);
    }
    previousScale=view.a;
    if (crop) {
      c.save();
      c.resetTransform();
      c.drawImage(coastView,crop.x,crop.y,w,h,0,0,w,h);
      c.restore();
    } else paintLand(c,moving);
    c.save();
    c.scale(2, 2);

    // Bounds are in half-scale art coordinates. Cull only entire effects
    // including the widest drift, keeping the global phase on re-entry.
    const visible = (x: number, y: number, right: number, bottom: number) =>
      view.e + right * 2 * view.a >= 0 && view.e + x * 2 * view.a < w &&
      view.f + bottom * 2 * view.d >= 0 && view.f + y * 2 * view.d < h;
    if(visible(2188,622,2540,1518))inletSurf(c,t,night);
    if(visible(2480,1290,3550,1600))clubSurf(c,t,night);
    if(visible(3640,1250,4360,1610))beaconSurf(c,t,night);
    if(visible(-340,630,1800,1210)){
      c.save();
      // The elevated northern approaches continue beyond the trusses.
      c.beginPath();c.rect(-500,500,2500,900);
      for(const {x,half} of highDecks)c.rect(x-half,fairway.approach,2*half,fairway.north-fairway.approach);
      c.clip('evenodd');
      paintHulls();
      c.restore();
    }
    if(visible(398,832,894,974)){
      paintHighDecks(c);
      channelLights(c,t,night);
    }
    coastalYacht(c,t,night,crew);
    drawTerrainFx(c, t);
    if(visible(1170,-980,1990,-310))riverLight(c,t,night);
    if(visible(1800,-350,2450,0))valleyReflections(c,t,night,true);
    if(visible(80,1316,2380,1650))gardenBreakers(c,t,night);
    if(visible(240,1180,2260,1460))valleyReflections(c,t,night,false);
    if(visible(4260,944,4520,1104))coveRipples(c,t,night);
    if(visible(3016,970,4136,1076))resortSurf(c,t,night);
    if(visible(3016,1044,4136,1080))pierReflections(c,t,night);
    land?.drawTrees(c,t,sun);
    if (visible(455,-149,531,-74)) orchard(c,t);
    if (visible(650,-908,892,-632)) gondolas(c,t,night);
    if (visible(lodge.x-164,lodge.y-130,lodge.x+70,lodge.y+28)) alpineLife(c,t,night);
    c.restore();
    if (view.f > 0) {
      c.save();
      c.scale(2, 2);
      ridgeLife(c, t, night);
      if (visible(300,-1840,2020,-750)) lakeLife(c,t,night);
      terraceLanterns(c,t,night);
      c.restore();
    }
    c.beginPath();
    c.rect(0, 0, width, height);
    c.clip();
    c.scale(2, 2);

    sea(c, t,crew,night);
    if(visible(2330,660,2490,1310))paintLifts(c,t,night);
    if(visible(3220,1200,3964,1690))sailHarborLife(c,t,night,crew,sun);
    if(visible(170,812,2840,1650))reserveLife(c,t,false,night);
    if (visible(springSite.x-14, springSite.y-18, springSite.x+14, springSite.y+18)) cascade(c, t);
    c.save();
    const [keep,lane]=expanded.castle;
    const bx = keep + Math.sin(t * 1.5) * 28,
      by = lane-100 + Math.cos(t * 2) * 6;
    for (const d of [-1, 1])
      for (let i = 0; i < 7; i++) {
        c.fillStyle = '#291935';
        c.fillRect(bx + d * i, by + Math.sin(t * 10) * i * 0.68, 1.5, 5 - i * 0.5);
      }
    c.restore();
    let occupied = 0;
    for (const [i, path] of paths.entries()) {
      if (i < fleetSizes.length) continue;
      const line = i - fleetSizes.length;
      const train = trainAt(line, t);
      const rail = railLines[line];
      c.save();
      for(const platform of platforms[line]){
        const {deck,sign,top,depth}=platform;
        if(!visible(deck.left-1,Math.min(top,sign.y)-1,deck.right+1,Math.max(top+depth,platform.foot.y)+2))continue;
        drawPlatform(c,platform,train.stopped && train.index+rail.origin===platform.x);
      }
      const {x:crossing,track}=stationCrossing;
      if (line===0 && visible(crossing-11,track-9,crossing+11,track+9)) stationDeck(c,t);
      c.beginPath();
      const [ax, ay] = portals[(i - fleetSizes.length) * 2],
        [bx, by] = portals[(i - fleetSizes.length) * 2 + 1];
      if (ay === by) c.rect(ax, ay - 18, bx - ax, 36);
      else c.rect(ax, by, bx - ax + 18, ay - by + 18);
      c.clip();
      // The bent track rises as path indices increase. Paint from its
      // north end toward the viewer, retaining each car's actual identity.
      for (let order = 0; order < rail.cars; order++) {
        const j = ay !== by && train.dir < 0 ? rail.cars - 1 - order : order;
        const u = train.index - train.dir * j * 34;
        if (!path[u]) continue;
        const {x:cx,y:cy}=path[u];
        if (Math.hypot(cx-ax,cy-ay)<38) occupied |= 1 << (line*2);
        if (Math.hypot(cx-bx,cy-by)<38) occupied |= 2 << (line*2);
        // Portal occupancy is independent of whether the coach is visible.
        if(!visible(cx-38,cy-52,cx+38,cy+38))continue;
        railCar(c, path, u, j, ay === by, train.opening, j === 0 ? passengers[line] : 0, train.dir);
      }
      // Fade the carriage into the bore before the masonry occludes it.
      // On the bend only the west entrance faces sideways.
      for (let end=0;end<(ay===by?2:1);end++){
        // The lip casts the same shadow on empty track. Occupancy changes
        // the signal only, so no rectangular flash appears on approach.
        const lip=end?bx:ax;
        const exit=lip+(end?-18:18);
        const shade=c.createLinearGradient(lip,0,exit,0);
        shade.addColorStop(0,'#0c1123');
        shade.addColorStop(.24,'#0c1123ed');
        shade.addColorStop(.62,'#14223d66');
        shade.addColorStop(1,'#14223d00');
        c.fillStyle=shade;
        c.fillRect(Math.min(lip,exit),ay-17,18,24);
      }
      if (ay !== by) {
        const shade = c.createLinearGradient(0,by,0,by+20);
        shade.addColorStop(0,'#090d21');
        shade.addColorStop(1,'#11153500');
        c.fillStyle=shade;
        c.fillRect(bx-9,by,18,20);
        const proximity = Math.max(0,...Array.from({length:rail.cars},(_,j)=>{
          const at=path[train.index-train.dir*j*34];
          return at ? 1-Math.hypot(at.x-bx,at.y-by)/36 : 0;
        }));
        if (proximity>0) {
          c.globalAlpha=proximity;
          const spill=c.createRadialGradient(bx,by+3,0,bx,by+3,15);
          spill.addColorStop(0,train.dir<0?'#fff5b4b0':'#719bff66');
          spill.addColorStop(1,'#7cbaff00');
          c.fillStyle=spill;
          c.fillRect(bx-15,by,30,18);
        }
      }
      c.restore();
    }
    tunnel(c, true, occupied);
    paintThroughTram(c, t, passengers[2]);
    c.restore();
  };
  const styles = [0, 1, 2, 3, 4, 5, 7, 8, 9];
  const tour = cycleRoute(walking, directions);
  const duration = tour[tour.length-1].at;
  function cyclists(t:number) {
    return Array.from({length:6}, (_, i) => cyclistAt(tour, t + duration * i / 6,i));
  }
  const stationary = parkedFleet(parkingRows);
  function passingCars() {
    const cars: StreetVehicle[] = parking.fleet();
    for (const [i, fleet] of vehicles.fleets.entries()) {
      for (const [j, car] of fleet.entries()) {
        const path = car.lane.points;
        const u = Math.floor(car.position);
        const reverse = i === 3 && j % 2 === 1;
        const { x, y, angle } = reverse ? path[path.length - 1 - u] : path[u];
        const ahead = reverse ? path[Math.max(0, path.length - 1 - u - 24)]
          : path[i === 3 ? Math.min(path.length - 1, u + 24) : (u + 24) % path.length];
        cars.push({
          x: x * 2, y: y * 2, angle, model: styles[(i + j) % styles.length],
          distance: car.distance, signal: turnSignal(angle, ahead.angle, vehicles.elapsed),
          index: car.position, braking: car.speed < 23, north: i === 3,
        });
      }
    }
    cars.push(...stationary);
    return cars;
  }
  function bakeDetail(){
    void detail.bake(c=>{
      paintLand(c);
      c.scale(2,2);
      land?.drawTrees(c,0,surfaceLight(12));
    }).catch(()=>{ /* The current session already has live terrain. */ });
  }
  function warm(){
    if(stopped)return;
    const deadline=performance.now()+5;
    do{
      const step=pending.next();
      if(step.done){
        land=step.value;
        bank=undefined;
        detail.release();
        performance.mark('city-terrain-ready');
        if(isPackaged(preview))timer=window.setTimeout(save,0);
        else bakeDetail();
        cached=undefined;
        preview?.close();
        preview=undefined;
        return;
      }
    }while(performance.now()<deadline);
    timer=window.setTimeout(warm,16);
  }
  function save(){
    if(stopped || !land)return;
    const atlas=document.createElement('canvas');
    atlas.width=atlasWidth;atlas.height=atlasHeight;
    const g=atlas.getContext('2d',{willReadFrequently:true})!;
    g.scale(atlasScale,atlasScale);
    g.translate(2*margin.side,2*margin.north);
    paintLand(g,true);
    g.scale(2,2);
    land.drawTrees(g,0,surfaceLight(12));
    storeLand('island',atlas);
    bakeDetail();
  }
  if(persist)timer=window.setTimeout(preview?warm:save,preview?1000:0);
  return { ground, layers, arrows, vehicles, parking, passingCars, cyclists, disposeForest };
}

// Merge foreground props with pedestrians at their ground contact, not sprite center.
export function canopy(c: CanvasRenderingContext2D, x: number, y: number, t: number, low = false) {

  c.save();
  c.translate(x, y);
  c.fillStyle = '#192e4655';
  c.beginPath();
  c.ellipse(4, 1, 13, 4, 0, 0, Math.PI * 2);
  c.fill();
  c.transform(0.89, 0, Math.sin(t * 1.7 + x) * 0.032, 0.89, 0, 0);
  pot(c, 0, 0, low ? 13 : 30, low ? 'flower' : x % 3 === 0 ? 'monstera' : 'ficus', x % 11);
  c.restore();
}

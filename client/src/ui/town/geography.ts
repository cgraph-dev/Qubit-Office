import {fairway} from './harborChannel';
import { venueCurb } from "./parkingPlan";
import { ferryDecks, quayEnd, quayHeader, quayWalks, quayPassage, shippingOffice } from './quayPlan';
import { financeLink, marketBend } from './commercialPlan';
import { roadspec } from './roadProfiles';
import { tools } from '../../world/render/drawingTools';
// Authored in harbor units. The renderer and Chromium geometry audit consume the same paths.
export const cityWidth = 2324;
export const cityHeight = 1000;
export const estateShore =
  'M1816 877 Q1804 804 1860 780 C1920 756 1958 770 2018 768 C2078 766 2160 778 2216 780 Q2240 870 2190 952 Q2154 991 2016 980 Q1850 996 1828 942Z';
// Bench centre and through-lane ordinate in ground units.
export const coveSeats=[[1352,652,668],[1472,628,640],[1536,620,632]] as const;
export const beachPier = 816;
// Two adjacent walk columns connect the produce row across the timber.
export const farmLanding=[868,872] as const;
export const beachShore = 774;
export const shoreline =
  'M0 0H2324V550Q2324 650 2224 650C2136 671 2056 639 1988 648S1824 642 1752 650V728Q1752 752 1728 752H1600Q1580 752 1580 730V650Q1432 650 1300 728Q1288 748 1250 748H1020Q1000 748 1000 ' + beachShore + 'H744V642H420L318 672V773H0Z ' +
  estateShore;
export { channel as river } from './fireflyRiver';
// Shared by the transit timetable, the waiting bays and the promenade bypasses.
// The waiting shelters sit inland from the boarding edge of the road.
export const quayBoardingY=618+roadspec.local.width/2+2;
export const quayStops = [
  [768, 656, 'marina'], [824, 656, 'tower'], [880, 656, 'tech'], [936, 656, 'farm'],
] as const;
// The east finger runs parallel to the seawall. A short timber apron
// carries the existing walk across the wall to the first shelter.
export const marinaExit={x:736,y:quayStops[0][1],end:quayStops[0][0]-18,half:6} as const;
// The two paved aisles meet before the timber starts on the east shore.
export const eastQuay={x:1008,inner:992,upper:744,lower:764,lip:768,half:7} as const;
export const marketWalks=[
  [marinaExit.x,716,eastQuay.inner,716,eastQuay.inner,eastQuay.upper,eastQuay.x,eastQuay.upper],
  [marinaExit.x,764,756,764],
  [eastQuay.inner,eastQuay.upper,eastQuay.inner,eastQuay.lower,988,eastQuay.lower],
  [eastQuay.inner,eastQuay.lower,eastQuay.x,eastQuay.lower],
];
export const marinaOpenings=[
  marinaExit,
  {...marinaExit,y:marketWalks[0][1]},
  {...marinaExit,y:marketWalks[1][1]},
];
export const marinaLights=[
  [508,660,7],[540,660,7],[716,660,7],[marinaExit.x,684,7],[1008,800,7],
] as const;

// Both sides of the old fishing jetty meet the lighthouse approach.
// Turn south west of the tug's turning circle, then pass below the buoy.
export const lighthouseSeat = [384, 780] as const;
export const lighthouseBase = [400, 736] as const;
export const lagoonPier = [432,780,432,988] as const;
export const lagoonHalfWidth=10;
export const lagoonFork=1024;
export const lightDeck={
  left:lighthouseSeat[0]-16,right:lighthouseBase[0]-6,
  top:lighthouseSeat[1]-12,bottom:lighthouseSeat[1]+12,
};
export const lagoonPosts=Array.from({length:Math.floor((lagoonPier[3]-lagoonPier[1])/16)},
  (_,i)=>lagoonPier[1]+16*(i+1));
// The last two pairs are on the sand and grass of the southern bank.
export const wetPosts=lagoonPosts.filter(y=>y<fairway.north-5);
export function isLagoonPier(x:number,y:number,u:number,v:number){
  return x===lagoonPier[0] && y===lagoonPier[1] && u===lagoonPier[2] && v===lagoonPier[3];
}
export const estatePier=[1752,728,1752,944] as const;
export const fishingBay={west:estatePier[0]-22,east:estatePier[0]-6,north:854,south:878};
export const marketLink=[716,712,marinaExit.x,712] as const;
export const boardwalks = [
  [...lagoonPier],
  [508, 632, 508, 700],
  [540, 632, 540, 700],
  [540, 700, 456, 700],
  [456, 700, 456, lighthouseSeat[1]],
  [456, lighthouseSeat[1], ...lighthouseSeat],
  [lighthouseBase[0], lighthouseSeat[1], lighthouseBase[0], lighthouseBase[1] + 20],
  ...ferryDecks.map(deck => deck.span),
  [...estatePier],
  [1752, 944, 1844, 944],
  [quayWalks[0],quayHeader,quayWalks[1],quayHeader],
  [quayPassage.x,quayPassage.landing,quayPassage.x,quayHeader],
  [shippingOffice.x,shippingOffice.gate,shippingOffice.x,quayHeader],
  [148,quayHeader,148,quayEnd],
  [quayWalks[0],quayEnd,quayWalks[1],quayEnd],
  ...quayWalks.map(x=>[x,quayHeader,x,quayEnd] as const),
  [716, 632, 716, 712],
  [716, 712, 632, 712],
  marketLink,
  [736, 632, 736, beachPier],
  [736, beachPier, farmLanding[1], beachPier],
  [farmLanding[1], beachPier, 1008, beachPier],
  [eastQuay.x, eastQuay.lip, eastQuay.x, beachPier],
] as const;
export const riverBridge = [40, 16, 90, 16] as const;

// The expressway mouths span both terrain caches. Paint after joining
// the two surfaces and stop the traffic layer at the edge of the roof.
export const roadLip = 10;
export function roadPortals(c: CanvasRenderingContext2D) {
  for (const [x, y, side] of [[0, 16, 1], [cityWidth, 165, -1]]) {
    c.save();
    c.translate(x, y);
    c.scale(side, 1);
    const { box: block } = tools(c);
    block(-16,-24,roadLip+16,48,'#252537');
    block(roadLip,-20,10,40,'#151826');
    for(let i=0;i<10;i++)block(roadLip+i,-20,1,40,`rgba(69,75,94,${i/10})`);
    for (const edge of [-24,20]) {
      block(-17,edge,37,4,'#272639');
      for (let j=-16;j<19;j+=5)block(j,edge+.5,4.6,2.7,'#c7af91');
      block(17,edge+1,2,1.5,'#fff2a1');
    }
    // Grass over the cut, ribbed copper cap and two lit lane indicators.
    block(-15,-19,16,38,'#385948');
    for(let j=0;j<20;j++){
      const u=-14+(j*7)%13, v=-18+(j*11)%34;
      block(u,v,2,2,'#597b4b');
      block(u,v,1.4,.65,'#a4bf63');
    }
    for(let j=-19;j<20;j+=5) {
      block(2,j,6,4.5,'#687384');
      block(2,j,1,4.5,'#b5cad0');
      block(7,j,1,4.5,'#455263');
      block(9,j,1,2.4,'#f1bc64');
    }
    for(const lane of [-11,11]){
      block(4,lane-3,6,6,'#151729');
      block(5,lane-2,3.8,4,lane*side<0?'#fc7856':'#69f6ca');
      block(5,lane-1.6,3,.8,'#ffffce');
    }
    c.restore();
  }
}

// A portal faces the track. Draw the recessed mouth below the train and the
// retaining wall above it. Clip cars at the lip, including the last carriage.
export const railLanes = [
  { id: 'rail-west', path: 'M 10 308 H372 Q396 308 396 284 V254' },
  { id: 'rail-east', path: 'M 765 135 H989' },
];
export const portals = [
  [29, 308, 0],
  [396, 276, Math.PI / 2],
  [784, 135, 0],
  [970, 135, Math.PI],
] as const;
type Corner = [number, number, number?];

export function tunnel(c: CanvasRenderingContext2D, front: boolean, occupied = 0) {
  for (const [index,[x, y, angle]] of portals.entries()) {
    c.save();
    c.translate(x, y);
    const side = angle !== Math.PI / 2;
    if (angle === Math.PI) c.scale(-1, 1);

    // Across the bore, height, then depth into the hillside. Both east and
    // west portals have their near pier at the bottom of the screen. The
    // vertical track gets an upright south-facing arch at the end of its bend.
    function face(col: string, ...points: Corner[]) {
      c.beginPath();
      for (const [u, z, depth = 0] of points) {
        if (side) c.lineTo(9 - u * 0.65 - depth, u * 0.62 - z);
        else c.lineTo(u, 8 - depth - z);
      }
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    function panel(col: string, a: number, b: number, low: number, high: number, d = 0) {
      face(col, [a, low, d], [b, low, d], [b, high, d], [a, high, d]);
    }
    const ink = '#202439';
    const gold = '#ffbd50';
    const depth = side ? 22 : 9;
    if (!front) {
      if (side) {
        face('#32324a66', [-15, 0], [15, 0], [15, 0, -4], [-15, 0, -4]);
        face('#575669', [-9, 0], [-14, 0], [-14, 0, -2], [-9, 0, -2]);
      }
      panel('#0c1123', -13, 13, 0, 23);
      // Rails receding under the stonework. Keep the dark recess behind
      // the moving carriages, including the leading and trailing couplers.
      for (const u of [-4, 4]) {
        face('#798798', [u, 0, 10], [u + 1, 0, 10], [u + 1, 0, -6], [u, 0, -6]);
      }
      for (let d = 0; d < 9; d++) {
        face('#0c102040', [-8, 0, d], [8, 0, d], [8, 0, 10], [-8, 0, 10]);
      }
    } else if (side) {
      // The far pier sits behind the train. Only redraw the near half
      // and the arch above the roofline as the leading cab passes.
      c.beginPath();
      c.rect(-24, -36, 33, 54);
      c.rect(9, -36, 14, 20.5);
      c.clip();
    }

    // Only the near return wall and crown pass in front of the consist.
    // The stepped intrados leaves the complete 10-unit tall car in view.
    if (side) {
      face(ink, [14, 0], [14, 0, depth], [14, 24, depth], [14, 24]);
      for (let row = 0; row < 5; row++) {
        const h = 1 + row * 4.5;
        const seam = row % 2 ? 8 : 14;
        for (const [a, b] of [[1, seam], [seam + 0.6, depth - 1]]) {
          face(row % 2 ? '#6d6c7d' : '#777888', [14, h, a], [14, h, b],
            [14, h + 4, b], [14, h + 4, a]);
        }
      }
      face('#3f465d', [14, 0], [14, 0, depth], [14, 3, depth], [14, 3]);
    }
    const arch = [[-14, 0], [-9, 0], [-9, 11], [-8, 15], [-5, 18],
      [0, 19], [5, 18], [8, 15], [9, 11], [9, 0], [14, 0]] as const;
    face(ink, ...arch.map(([u, z]): Corner => [u, z]), [14, 24], [-14, 24]);
    for (const dir of [-1, 1]) {
      const a = dir * 9.6, b = dir * 13.5;
      for (let j = 0; j < 3; j++) {
        panel(j === 1 ? '#c1bba8' : '#a6a4a1', a, b, j * 4 + 0.5, j * 4 + 4);
      }
      panel(ink, a, b, 2, 8);
      for (const h of [2.4, 5.4]) {
        face(gold, [a, h], [b, h + 1], [b, h + 2.4], [a, h + 1.4]);
      }
      face('#b2aead', [a, 11.6], [b, 12], [b, 18], [dir * 8.7, 15.1]);
      face('#d2cabc', [dir * 8.5, 15.7], [b, 18.6], [b, 22.4], [dir * 5.6, 18.4]);
      face('#b6b5b4', [dir * 5, 18.8], [dir * 12, 22.4], [dir * 2.8, 22.4], [dir * 2, 19.5]);
    }
    face('#f4db9f', [-1.6, 19.4], [1.6, 19.4], [2.2, 23], [-2.2, 23]);
    // Project the cap backwards along the tracks. Its lip catches the light.
    face('#959aa7', [-15, 24], [15, 24], [15, 24, depth], [-15, 24, depth]);
    face('#c6c6bd', [-13, 24, 1], [13, 24, 1], [13, 24, depth - 1], [-13, 24, depth - 1]);
    for (const d of side ? [6, 12, 18] : [4]) {
      face('#858895', [-13, 24, d], [13, 24, d], [13, 24, d + 0.6], [-13, 24, d + 0.6]);
    }
    face('#474b61', [15, 22], [15, 24], [15, 24, depth], [15, 22, depth]);
    // Copper cornice, recessed enamel fascia and paired signal housings.
    panel(ink, -15, 15, 22.5, 25, -1);
    panel('#348085', -15, 15, 23, 24.5, -1);
    panel('#ffe4a8', -15, 15, 24.5, 25, -1);
    for(const dir of [-1,1]){
      const u=dir*11.6;
      panel('#474459', u-2.6,u+2.6,8.4,14,-1);
      panel(ink,u-2,u+2,9,13.4,-1);
      panel(occupied & (1 << index) ? '#ff7854' : '#69efc1',u-1.3,u+1.3,10,12.4,-1);
      panel('#ede2c9',u-2.6,u+2.6,13.4,14,-1);
      for(let j=0;j<3;j++){
        const a=dir*(3+j*3.5);
        panel('#8bc3bc',a,a+dir*.8,23,24.5,-1);
      }
    }
    panel(ink,-3,3,20,25,-1);
    panel('#ffce77',-2,2,21,24,-1);
    panel('#27767e',-1,1,21.5,23.5,-1);
    c.restore();
  }
}

// A shared street is drawn once even when several lines of traffic use it.
// Paths start/end at junction centres. Vehicle-only turns stay inside these nodes.
export const west =
  'M510 618 H448 Q415 618 396 606 L264 500 Q253 491 230 491 H62 Q18 491 18 448 V399 Q18 366 74 328 H282 Q312 328 312 358 V441 Q312 457 332 472 L392 529 Q400 537 426 537 H510';
const commercialApproach =
  marketBend + financeLink;
const commercialReturn = ' Q963 618 944 618 H558';
export const east = commercialApproach + ' Q1034 544 1018 560 L976 605' + commercialReturn;
export const waterfrontCircuit = commercialApproach +
  ' Q1034 535 1050 535 H1116 Q1136 535 1136 555 V585 Q1136 605 1116 605 H976' + commercialReturn +
  ' Q534 618 534 594 V561 Q534 537 558 537 Z';
// Shared westbound approach through the hospital, hotel and City Hall.
const civicFrontage = ' H638 C621 308 616 284 573 284 H478';
export const civicAvenue = 'M911 308 H862' + civicFrontage;
const civic = 'M862 308' + civicFrontage +
  ' Q442 284 442 265 V203 Q442 138 504 138 H690 Q734 138 734 165 V284';
// Painted clearance ring outside the precinct island.
export const policeRoundabout = 'M911 302 C919 302 919 314 911 314 C903 314 903 302 911 302 Z';
// The bay spans 764–810 at y=263–277. Cross the public walk at grade.
export const ambulanceExit = { x:780, bay:272, walk:284, avenue:308, width:13 } as const;
export const hospitalEmergency = `M${ambulanceExit.x} ${ambulanceExit.bay} V${ambulanceExit.avenue}`;
// Eastern end of the hotel promenade, between the Lab and HQ rooflines.
export const hotelCrossingX = 688;
export const hotelParking = 'M610 269 H638 V284 H610 Z M674 269 H702 V284 H674 Z';
export const precinct =
  'M911 275 V217 Q911 187 942 187 H1040 Q1100 187 1100 253 Q1100 326 1035 326 H974 Q942 326 911 308';
export const northAlignment =
  'H784 Q822 16 830 67 Q837 94 869 94 H967 Q992 94 1012 117 Q1027 134 1058 134 H1098 Q1117 134 1138 150 Q1158 165 1186 165 H2364';

const north = 'M-40 16 '+northAlignment;
export const roads = [
  west,
  east,
  civic,
  precinct,
  north,
  'M1808 165V600 M1608 165V560Q1608 598 1648 598H1710Q1730 600 1740 600H2000 M2000 600V165 M1608 368H2000',
  // Two distributor streets join the airport approach, studios and night waterfront.
  'M2000 368H2284 M2284 368V165 M2284 368V534Q2284 600 2218 600H2000 M2148 165V600',
  'M1261 396H1608',
  'M510 537H558 M510 618H558 M534 537V618',
  'M734 284V308 M862 308H911 M911 275V308',
  'M496 16V138',
  'M1030 535H1260 M1136 535V605',
  'M976 605H1220 Q1260 605 1260 565 V410 Q1260 380 1284 356 L1312 328 Q1324 316 1324 286 V165',
  // Precinct relief streets on either side of the police approach.
  'M1064 134V190',
  'M962 325V396',
  // Station approach below the tram and an exchange connection west
  // of the S bend. Neither cuts across the central fountain square.
  'M312 360L328 319H452Q468 319 468 303V284',
  'M798 308V424',
];
// Road hierarchy used by the exterior renderer and the path audit. The first
// spine keeps cross-island traffic predictable while collectors feed districts
// and local streets remain visually quieter.
export const roadHierarchy = {
  primary: [roads[4], roads[5], roads[7], roads[12]],
  collector: [roads[0], roads[1], roads[2], roads[3], roads[6], roads[10], roads[11]],
  local: [roads[8], roads[9], roads[13], roads[14], roads[15], roads[16]],
} as const;
// Seven evenly spaced cars keep the two passes through the civic junction out of phase.
export const fleetSizes = [10, 7, 10, 16, 8] as const;
export const vehicleLanes = [
  { id: 'west', path: west + ' Q534 537 534 561 V594 Q534 618 510 618 Z' },
  { id: 'civic', path: 'M870 308 H862 ' +
    civic.slice('M862 308 '.length) +
    ' Q734 308 758 308 H870 ' +
    'H911 Q942 326 974 326 H1035 Q1100 326 1100 253 Q1100 187 1040 187 H942 Q911 187 911 217 V284 Q911 308 887 308 H870 Z' },
  { id: 'east', path: east + ' Q534 618 534 594 V561 Q534 537 558 537 Z' },
  { id: 'north', path: north },
  { id: 'outer', path: 'M2028 368H2256Q2284 368 2284 396V534Q2284 600 2218 600H2028Q2000 600 2000 572V396Q2000 368 2028 368Z' },
];
export const vehicleRoutes = vehicleLanes.map(lane => lane.path);
export const junctions = [
  ...[1608, 1808, 2000].flatMap((x) => [
    [x, 165],
    [x, 368],
  ]),
  [1064, 134], [1064, 190], [962, 325], [962, 396], [1324, 165],
  [1808, 600],
  [1261, 396],
  [1608, 396],
  [2148, 165],
  [2148, 368],
  [2148, 600],
  [2284, 368],
  [2284, 165],
  [2000, 600],
  [534, 537],
  [534, 618],
  [734, 308],
  [312, 360], [468, 284], [798, 308], [798, 424],
  [496, 16],
  [496, 138],
  [1031, 535], [1136,535], [1260,535],
  [1136, 605],
  [976, 605],
  [911, 308],
] as const;
// The two expressways carry wider coaches. Paint and walking routes
// must agree on where the outer curb begins.
export const crossingRadius = (y: number) => (y === 16 || y === 165 ? roadspec.boulevard : roadspec.local).width/2;

// Limit the painted span to the exposed asphalt. The northern expressway
// meets the ridge at row zero and the station has a rail bed to its north.
export function stripeOffset(x:number, y:number, stripe:number) {
  const end = crossingRadius(y) - 1.6;
  const start = x === 108 && y === 328 ? -12 : Math.max(-end, 1.5 - y);
  return start + (stripe + 6) * (end - start) / 12;
}

export const verticalCrossings = [
  [496, 112],
  [442, 252],
  [798, 360],
  [1034, 480],
  [2000, 344],
  [2000, 576],
  [2148, 344],
  [2148, 576],
  [1260, 468],
  [1608, 540],
  [1608, 236],
  [1808, 344],
  [1808, 576],
  [911, 264],
  [1100, 248],
  [734, 272],
  [312, 416],
  [2282, 556],
  [venueCurb.road,venueCurb.north],
] as const;
export const crossings = [
  [464, 16],
  [664, 16],
  [940, 618],
  [2020, 165],
  [2260, 165],
  [1352, 396],
  [1464, 396],
  [1576, 396],
  [2032, 368],
  [2260, 368],
  [1752, 600],
  [2096, 600],
  [1712, 165],
  [1792, 368],
  [1824, 368],
  [532, 284],
  [996, 326],
  [hotelCrossingX, 308],
  [1224, 165],
  [1364, 165],
  [1184, 605], [1216, 535],
  [824, 308],
  [128, 491],
  [1100, 605],
  [756, 424], [920, 396],
  [608, 618],
  [736, 618],
  [500, 618],
  [108, 328], [420, 319],
  [588, 138],
  [568, 537],
  [1872, 165],
] as const;

// A quarter turn tangent to both legs. The centre path must bend more
// gently than the outer kerb radius or the inner sidewalk forms a cusp.
function returns(x:number,y:number,arms:string) {
  const turns:string[]=[];
  for(const [h,dx] of [['W',-1],['E',1]] as const)
    for(const [v,dy] of [['N',-1],['S',1]] as const){
      if(!arms.includes(h)||!arms.includes(v))continue;
      const a=27*dx,b=(y===165?31:27)*dy;
      turns.push('M'+(x+a)+' '+y+'C'+(x+a*.45)+' '+y+' '+x+' '+(y+b*.45)+' '+x+' '+(y+b));
    }
  return turns.join(' ');
}

// Round the inside kerbs without drawing extra centre lines at the turning bays.
export const turningBays = [
  ...[1608,2148].map(x=>returns(x,165,'WES')),
  returns(2284,165,'WS'),
  returns(798,424,'WEN'), returns(962,396,'WEN'),
  returns(1136,535,'WES'), returns(1136,605,'WEN'),
  returns(1260,535,'WNS'), returns(1608,368,'ENS'),
  returns(1608,396,'WNS'),
  returns(2000,368,'ENS'), returns(2148,368,'WENS'),
  returns(2284,368,'WNS'),
  returns(2148,600,'WEN'), returns(2000,600,'EN'),
  // The orchard approach branches off the diagonal, before the straight.
  'M1304 396Q1260 396 1260 440 M1320 396Q1255 396 1298 342',
  'M2256 368Q2284 368 2284 396 M2028 600Q2000 600 2000 572 M2000 396Q2000 368 2028 368',
  'M496 537 Q534 537 534 575 M572 537 Q534 537 534 575',
  'M496 618 Q534 618 534 580 M572 618 Q534 618 534 580',
  'M911 280 Q911 308 883 308 M734 280 Q734 308 762 308',
];

// Authored in harbor units. The renderer and Chromium geometry audit consume the same paths.
export const cityWidth = 2324;
export const cityHeight = 1000;
export const estateShore =
  'M1816 877 Q1804 804 1860 780 Q1920 760 2018 773 Q2130 752 2186 795 Q2240 870 2190 952 Q2154 991 2016 980 Q1850 996 1828 942Z';
export const shoreline =
  'M0 0H2324V550Q2324 650 2224 650C2136 671 2056 639 1988 648S1824 642 1752 650V728Q1752 752 1728 752H1600Q1580 752 1580 730V650Q1432 650 1300 728Q1288 748 1250 748H1020Q1008 748 1000 749H744V642H420L318 672V773H0Z ' +
  estateShore;
export const river = 'M78 -20 Q43 52 98 77 Q116 101 61 150 Q18 218 51 228';
export const boardwalks = [
  [1816, 632, 1816, 672],
  [2112, 760, 2112, 788],
  [1752, 728, 1752, 944],
  [1752, 944, 1844, 944],
  [148, 760, 148, 832],
  [72, 832, 240, 832],
  [72, 768, 72, 832],
  [240, 768, 240, 832],
  [716, 632, 716, 712],
  [716, 712, 632, 712],
  [736, 632, 736, 784],
  [736, 784, 872, 784],
] as const;
export const riverBridge = [40, 16, 90, 16] as const;

// A portal faces the track. Draw the recessed mouth below the train and the
// retaining wall above it. Clip cars at the lip, including the last carriage.
export const portals = [
  [29, 308, 0],
  [417, 262, Math.PI / 2],
  [784, 135, 0],
  [970, 135, Math.PI],
] as const;
export function tunnel(c: CanvasRenderingContext2D, front: boolean, t = 0) {
  for (const [x, y, angle] of portals) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const r = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    if (!front) {
      r(-16, -18, 28, 36, '#1b2136');
      r(-7, -16, 18, 31, '#0e1221');
      for (const i of [-4, 4]) r(-7, i, 20, 1, '#919fb3');
      for (let j = 0; j < 10; j++) r(j, -14, 1, 27, 'rgba(9,12,25,' + (10 - j) * 0.07 + ')');
    } else {
      // Retaining blocks wrap the bore. The projecting cap obscures
      // the roof as the train enters and the rails remain visible.
      r(-20, -19, 21, 38, '#262838');
      for (let j = 0; j < 6; j++) {
        const y = -18 + j * 6;
        r(-19, y, 16, 5.6, j % 2 ? '#817a77' : '#a79c8a');
        r(-19, y, 16, 1, '#d7cdb5');
        r(-15 + (j % 2) * 6, y, 1, 5.6, '#504f60');
      }
      r(-8, -19, 10, 38, '#414057');
      r(-7, -19, 4, 38, '#b5b4b1');
      r(-7, -19, 1, 38, '#ede5d3');
      r(-2, -18, 2, 36, '#726e74');
      for (const d of [-1, 1]) {
        c.save();
        c.scale(1, d);
        r(-4, 10, 17, 9, '#292438');
        r(-3, 11, 15, 7, '#837f81');
        r(-3, 11, 15, 2, '#c4c0b5');
        r(-1, 13, 11, 4, '#424257');
        for (let i = 0; i < 3; i++) r(i * 4, 13, 2, 4, '#ffbf57');
        for (let i = 0; i < 4; i++) r(1 + i, 6 + i, 1, 5, '#5d6072');
        c.restore();
      }
      r(-7, -6, 6, 12, '#29384e');
      r(-6, -5, 4, 10, '#418bc0');
      r(8, 11, 5, 6, '#171b2e');
      r(9, 12, 3, 3, Math.sin(t * 3 + x) > 0.55 ? '#89ffd5' : '#3da686');
    }
    c.restore();
  }
}

// A shared street is drawn once even when several lines of traffic use it.
// Paths start/end at junction centres. Vehicle-only turns stay inside these nodes.
export const west =
  'M510 618 H448 Q415 618 396 606 L264 500 Q253 491 230 491 H62 Q18 491 18 448 V399 Q18 366 74 328 H268 Q294 328 294 356 V441 Q294 457 314 472 L392 529 Q400 537 426 537 H510';
export const east =
  'M558 537 H624 Q660 537 660 496 V448 Q660 424 691 424 H790 Q836 424 836 379 V352 Q836 325 883 351 L1009 422 Q1034 441 1034 479 V519 Q1034 544 1018 560 L976 605 Q963 618 944 618 H558';
const civic =
  'M862 308 H638 C615 308 615 288 573 288 H478 Q442 288 442 265 V203 Q442 138 504 138 H690 Q734 138 734 165 V284';
export const precinct =
  'M911 275 V217 Q911 192 942 192 H1040 Q1100 192 1100 253 Q1100 326 1035 326 H974 Q942 326 911 308';
const north =
  'M-40 16 H784 Q822 16 830 67 Q837 94 869 94 H974 Q1000 94 1029 127 L1064 153 Q1080 165 1100 165 H2364';

export const roads = [
  west,
  east,
  civic,
  precinct,
  north,
  'M1808 165V600 M1608 165V560Q1608 600 1648 600H2000 M2000 600V165 M1608 368H2000',
  // Two distributor streets join the airport approach, studios and night waterfront.
  'M2000 368H2284 M2284 368V165 M2284 368V534Q2284 600 2218 600H2000 M2148 165V600',
  'M1262 396H1608',
  'M510 537H558 M510 618H558 M534 537V618',
  'M734 284V308 M862 308H911 M911 275V308',
  'M496 16V138',
  'M1030 535H1136V605',
  'M976 605H1220 Q1260 605 1260 565 V410 Q1260 380 1284 356 L1312 328 Q1324 316 1324 286 V165',
];
// Eleven evenly spaced cars keep the two passes through the civic junction out of phase.
export const fleetSizes = [10, 11, 10, 10, 8] as const;
export const vehicleRoutes = [
  west + ' Q534 537 534 561 V594 Q534 618 510 618 Z',
  'M870 308 H862 ' +
    civic.slice('M862 308 '.length) +
    ' Q734 308 758 308 H870 ' +
    'H911 Q942 326 974 326 H1035 Q1100 326 1100 253 Q1100 192 1040 192 H942 Q911 192 911 217 V284 Q911 308 887 308 H870 Z',
  east + ' Q534 618 534 594 V561 Q534 537 558 537 Z',
  north,
  'M2028 368H2256Q2284 368 2284 396V534Q2284 600 2218 600H2028Q2000 600 2000 572V396Q2000 368 2028 368Z',
];
export const junctions = [
  ...[1608, 1808, 2000].flatMap((x) => [
    [x, 165],
    [x, 368],
  ]),
  [1808, 600],
  [1264, 396],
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
  [496, 16],
  [496, 138],
  [1031, 535],
  [1136, 605],
  [976, 605],
  [911, 308],
] as const;
export const verticalCrossings = [
  [496, 112],
  [442, 252],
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
  [294, 416],
] as const;
export const crossings = [
  [464, 16],
  [684, 16],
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
  [532, 288],
  [656, 308],
  [1224, 165],
  [1364, 165],
  [1184, 605],
  [824, 308],
  [128, 491],
  [1100, 605],
  [756, 424],
  [616, 618],
  [736, 618],
  [500, 618],
  [108, 328],
  [684, 138],
  [568, 537],
] as const;

// Round the inside kerbs without drawing extra centre lines at the turning bays.
export const turningBays = [
  'M2256 368Q2284 368 2284 396 M2028 600Q2000 600 2000 572 M2000 396Q2000 368 2028 368',
  'M496 537 Q534 537 534 575 M572 537 Q534 537 534 575',
  'M496 618 Q534 618 534 580 M572 618 Q534 618 534 580',
  'M911 280 Q911 308 883 308 M734 280 Q734 308 762 308',
];

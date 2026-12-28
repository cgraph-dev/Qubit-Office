// The oval, stands and inner promenade keep their full physical scale.
export const stadiumCentre = {x:3424,y:-1560};
export const headlandNorth = 2384;
export const stadiumGate = stadiumCentre.y + 600;
export const stadiumCrosswalks = [3024,3680];
export const stadiumRing = 'M2884 -2188H3964Q4412 -2188 4412 -1740V-1352Q4412 -908 3964 -908H2884Q2436 -908 2436 -1352V-1740Q2436 -2188 2884 -2188';
export const stadiumAccess = 'M4092 64V-788Q4092 -860 4020 -860H3912Q3872 -860 3872 -900V-908';

// Close the loop below the main gate. Each approach stays outside the
// runway perimeter, including the turns behind the northern apron.
export const northConcourse = [
  2884,-2128,3964,-2128,4124,-2104,4244,-2036,4324,-1912,4352,-1740,
  4352,-1352,4324,-1188,4244,-1064,4124,-988,3964,stadiumGate,
  2884,stadiumGate,2724,-988,2604,-1064,2524,-1188,2496,-1352,
  2496,-1740,2524,-1912,2604,-2036,2724,-2104,2884,-2128,
];
export const gateWalk=[3392,stadiumGate,3392,-992,3456,-992,3456,stadiumGate];
export const stadiumTrails = [
  northConcourse,
  [2992,24,2516,24,2516,-768,2600,-832,3024,-832,3024,stadiumGate],
  [3568,24,4056,24,4056,-772,4004,-816,3680,-816,3680,stadiumGate],
  gateWalk,
];

// Beach promenade and lake retain their own entrance and pier axis.
export const lakeGate = 352;
export const lakeAxis = 5520;
export const lakeWalks = [
  [4592,192,4736,296,4980,lakeGate,6060,lakeGate,6304,296,6452,192],
  ...[5144,lakeAxis,5896].map(x=>[x,lakeGate,x,740]),
  [4800,652,4920,552,5144,552],
  [5896,552,6120,552,6240,652],
];
export const lakeOutline = 'M5212 520 C5256 401 5370 380 5472 440 Q5520 468 5580 424 C5690 359 5812 432 5834 532 C5852 612 5750 691 5640 650 Q5532 611 5440 668 C5324 732 5164 641 5212 520Z';

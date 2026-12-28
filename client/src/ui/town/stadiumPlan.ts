// Track distances stay in metres. Only the site projection is compressed.
export const stadiumScale=.42;
export const stadiumCentre={x:3296,y:-348};
export const headlandNorth=2084; // Includes the higher western peaks.
export const stadiumGate=-92;
export const ringSouth=-48;
export const stadiumCrosswalks=[3144,3424];
export const stadiumRing='M3080 -648H3512Q3744 -648 3744 -416V-280Q3744 -48 3512 -48H3080Q2848 -48 2848 -280V-416Q2848 -648 3080 -648';
export const stadiumAccess='M2612 -348H2848 M3744 -348H3948';
export const northConcourse=[
  3080,-608,3512,-608,3584,-596,3652,-556,3692,-488,3704,-416,
  3704,-280,3692,-208,3652,-144,3584,-104,3512,stadiumGate,
  3080,stadiumGate,3008,-104,2940,-144,2900,-208,2888,-280,
  2888,-416,2900,-488,2940,-556,3008,-596,3080,-608,
];
export const gateWalk=[3280,stadiumGate,3280,-112,3312,-112,3312,stadiumGate];
export const stadiumTrails=[
  northConcourse,
  [2520,-468,2684,-468],
  [3144,-748,3144,-608], [3424,-748,3424,-608],
  [2684,-748,2684,-104,2764,-72,2872,24,2992,24],
  [3880,-748,3880,-104,3800,-72,3688,24,3568,24],
  [2872,24,3688,24],
  ...stadiumCrosswalks.map(x=>[x,24,x,stadiumGate]),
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

// A narrow headland follows the approach bends, opening onto the sea
// between the two marked crossings. The inner path serves both banks.
export const lakeShore =
  'C4636 -104 4756 -188 4848 -76 C4912 4 4960 118 5104 92 '+
  'C5232 72 5308 174 5440 144 C5592 112 5644 184 5776 120 '+
  'C5952 32 6016 124 6124 68 C6232 12 6384 -116 6496 12 ';
export const seaWalk=[
  4472,-72,4588,-48,4720,-48,4800,-20,4900,112,5000,188,
  5144,196,5328,212,5520,204,5708,216,5896,188,6060,188,
  6152,152,6264,36,6332,8,6396,4,6456,20,6508,60,6544,120,6552,160,6552,192,6452,192,
];
export const lakeCrossings=[5144,5896];
export const lakeHomes=[4956,5024,5092,5948,6016,6084].map((x,i)=>({
  x,y:524,lane:552,district:i%2?'homes' as const:'suburb' as const,
}));

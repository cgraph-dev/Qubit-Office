// Plan coordinates. Retain the resort's existing boardwalk on the north side.
export const sailHarbor={x:3632,y:1332,w:1576,h:572};
export const headlands=[
  'M3040 1156 C3140 1096 3256 1144 3272 1212 Q3288 1268 3248 1320 C3192 1408 3288 1412 3392 1428 Q3540 1444 3488 1512 C3420 1600 3232 1496 3104 1536 Q3050 1558 2992 1558 Q2900 1558 2928 1420 Q2952 1352 2912 1280 Q2872 1180 3040 1156Z',
  'M3940 1176 C4076 1104 4252 1116 4312 1216 Q4360 1280 4288 1352 C4248 1416 4328 1484 4168 1548 C4072 1588 3968 1508 3824 1544 Q3664 1572 3696 1488 C3724 1416 3892 1452 3896 1344 Q3860 1212 3940 1176Z',
];
export const slipways=[3376,3520,3664,3808];
export const harborDecks=[[3220,1224,3964,1224]];
export const fingerWidth=20;
export const fingerEnd=1376;
// Each pier carries two adjacent navigation columns. Centre the planks
// between them and split the seaward rail around the full deck width.
export const fingers=slipways.map(x=>({x:x+2,left:x+2-fingerWidth/2,right:x+2+fingerWidth/2}));
// Short routes from the resort trail to both ends of the quay.
export const quayLinks=[3200,3984].map(x=>[x,1144,x,harborDecks[0][1]]);
export const harborApproaches=[
  ...quayLinks,
  [3008,1080,3008,1224,3008,1352,3072,1456,3200,1464,3376,1464,3424,1488,3376,1512,3200,1496,3056,1496,2980,1420,3008,1352],
  [3008,1352,3200,1352,3200,1224,3008,1224],
  [3200,1224,3220,1224],[3964,1224,3984,1224,4144,1224,4144,1080],
  [3984,1224,3984,1392,3888,1472,3776,1472,3744,1496,3784,1516,3968,1488,4112,1488,4208,1416,4208,1272,4144,1224],
  [3984,1392,4208,1392],
  [3100,1352,3100,1340,3108,1340,3108,1352],
  [4028,1488,4028,1476,4036,1476,4036,1488],
];
export const harborTrails=[
  ...harborApproaches,...harborDecks,
  ...slipways.map(x=>[x,1224,x,fingerEnd-8,x+4,fingerEnd-8,x+4,1224]),
];
export const harborSeats=[[2980,1420],[3160,1352],[3376,1512],[3776,1472],[4104,1392],[4208,1272]];

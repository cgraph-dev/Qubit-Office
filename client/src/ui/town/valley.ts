// Plan coordinates. Keep the two blocks open at the cross street and
// leave an uninterrupted path behind the gardens for the ridge trail.
export const valleyRows=[
  {lane:-208,doors:[1012,1072,1132,1192,1276,1336,1396,1456,1516,1576]},
  {lane:-80,doors:[1012,1072,1132,1192,1276,1336,1396,1456]},
];
export const valleyRear=(lane:number)=>lane-(lane===-208?107:112);
export const valleyHomes=valleyRows.flatMap(({lane,doors},row)=>doors.map((x,i)=>({
  x,y:lane-24,lane,district:(i+row)%3===1?'homes' as const:'suburb' as const,
})));
// The garden path continues the last front door to the lower lane.
// Seat approaches branch off the through walk, never through a hedge.
export const valleySeats=[[1552,-160],[1600,-160]] as const;
export const valleyLanes=[
  [956,-208,1636,-208,1636,-80,956,-80,956,-208],
  [1232,-208,1232,-80],[1512,-208,1512,-80],
  [1512,-144,1636,-144],[1576,-208,1576,-80],
];
export const valleyPaving=[
  ...valleyLanes,
  ...valleySeats.map(([x,y])=>[x,-144,x,y,x+4,y,x+4,-144]),
];
export const valleyGravel=[
  [800,-400,896,-400,956,-332,1024,-332,1232,-332,1636,-332,1748,-252],
  [956,-332,956,-208],[1636,-208,1748,-252],
  [1024,-448,1024,-332],[1232,-332,1232,-208],[1636,-332,1636,-208],
  [800,-200,956,-208],[956,-80,844,-68],
];
export const valleyPaths=[
  ...valleyGravel,
  ...valleyPaving,
  ...valleyHomes.map(({x,y,lane})=>[x,lane,x,y,x+4,y,x+4,lane]),
];

// Seat centres and their connections to the through trail. Preserve the
// order of the seats in the ridge reservation list.
export const orchardBays=[
  [500,-168,500,-152],[688,-132,704,-116],
  [800,-112,800,-84],[788,-156,788,-140],[752,-156,752,-132],
] as const;
export const orchardSpurs:number[][]=orchardBays.map(([x,y,u,v])=>[u,v,x,y]);
export const gardenLights=[...orchardBays,...valleySeats].flatMap(([x,y])=>
  [x-11,x+11].map(u=>[u,y] as const));

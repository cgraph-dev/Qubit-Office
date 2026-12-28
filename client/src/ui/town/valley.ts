// Plan coordinates. Keep the two blocks open at the cross street and
// leave an uninterrupted path behind the gardens for the ridge trail.
export const valleyRows=[
  {lane:-208,doors:[1012,1072,1132,1192,1276,1336,1396,1456,1516,1576]},
  {lane:-80,doors:[1012,1072,1132,1192,1276,1336,1396,1456]},
];
export const valleyHomes=valleyRows.flatMap(({lane,doors},row)=>doors.map((x,i)=>({
  x,y:lane-24,lane,district:(i+row)%3===1?'homes' as const:'suburb' as const,
})));
export const valleyPaths=[
  [800,-400,896,-400,956,-332,1024,-332,1232,-332,1636,-332,1748,-252],
  [956,-332,956,-208,1232,-208,1636,-208,1748,-252],
  [1024,-448,1024,-332],[1232,-332,1232,-80],[1636,-332,1636,-208],
  [800,-200,956,-208,956,-80,844,-68],
  [956,-80,1232,-80,1512,-80,1512,-208],
  ...valleyHomes.map(({x,y,lane})=>[x,lane,x,y,x+4,y,x+4,lane]),
];

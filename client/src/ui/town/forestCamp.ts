// Plan coordinates shared by the exterior artwork and private visitor path.
export const forestGate=[92,196] as const;
export const woodsPit={x:133,y:146,k:.79};
export const orchardPit={x:526,y:-174,k:1};
export const campSeat=[woodsPit.x,woodsPit.y-14] as const;
export const stools=[-12,12].map(dx=>[woodsPit.x+dx,woodsPit.y+3] as const);
export const campApproach=[forestGate,[100,193],[107,188],[112,180],[113,173],[112,164],[112,150]] as const;
export const campAisle=[[113,141],[117,135],[124,132],campSeat] as const;
export const campPath=[...campApproach,...campAisle];
export function gateOffset([x,y]:readonly [number,number]):[number,number]{
  return [(x-forestGate[0])*2,(y-forestGate[1])*2];
}

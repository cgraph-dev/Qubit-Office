import type { Dir } from '../art';
type Resident = {recent?:string[];visits?:number;name:string;target:string;x:number;y:number;route:number[];entered:number;pause:number;outside:string};
// Include the pre-compaction east coast (6624 plan units) and camera margins.
function coordinate(n:number,index:number){
  return Number.isFinite(n) && Math.abs(n)<(index%2 ? 10000 : 14000);
}
function validRoute(a:unknown):a is number[]{
  return Array.isArray(a)&&a.length<=5000&&a.length%2===0&&a.every(coordinate);
}
export type View = {layout?:number;stadiumSeat?:number;bike?:boolean;route?:number[];walkers?:Resident[];classic:boolean;zoom:number;cx:number;cy:number;labels:boolean;x:number;y:number;dir:Dir;clock:number;venue?:string};
function key(){return 'qubit-city:view:2:'+location.pathname+location.search;}
export function saveCity(view:View|null){
  try{sessionStorage.setItem(key(), JSON.stringify(view && {...view,layout:1}));}catch{/* Storage may be disabled. */}
}
function read():View|null|undefined{
  try{
    if((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type!=='reload')return;
    const raw=sessionStorage.getItem(key());
    if(!raw)return;
    const v:View|null=JSON.parse(raw);
    if(v===null)return null;
    if(!validRoute(v.route))delete v.route;
    if(v.bike!==true || v.classic || !v.route?.length)delete v.bike;
    if(!Array.isArray(v.walkers) || !v.walkers.every(w=>w && validRoute(w.route)
      && [w.x,w.y,w.entered,w.pause].every(Number.isFinite)))delete v.walkers;
    if(typeof v.classic==='boolean' && typeof v.labels==='boolean' &&
      [v.cx,v.cy,v.x,v.y,v.zoom,v.clock].every(Number.isFinite) &&
      [v.cx,v.cy,v.x,v.y].every(coordinate) &&
      v.zoom>=1 && v.zoom<=48 && v.clock>=0 && v.clock<1e9 &&
      ['left','right','up','down'].includes(v.dir))return v;
  }catch{/* Fall back to the default view. */}
}
export const resumedCity=read();

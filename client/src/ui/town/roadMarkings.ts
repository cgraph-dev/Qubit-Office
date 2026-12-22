import { crossings, junctions, roadHierarchy, verticalCrossings } from './geography';
import { track } from './streetTrack';

type Point = { x:number; y:number };
type Class = keyof typeof roadHierarchy;
const paint = {
  primary: { color:'#ffce82', width:1.15, length:9, gap:5 },
  collector: { color:'#fff0cc', width:1, length:7, gap:5 },
  local: { color:'#fff0cc', width:1, length:7, gap:5 },
};

export function insideJunction(x:number,y:number) {
  return junctions.some(([u,v]) =>
    Math.abs(x-u) <= 17 && Math.abs(y-v) <= (v===16 || v===165 ? 21 : 17));
}

function reserved({x,y}:Point) {
  return insideJunction(x,y) ||
    crossings.some(([u,v])=>Math.abs(x-u)<=10 && Math.abs(y-v)<=21) ||
    verticalCrossings.some(([u,v])=>Math.abs(x-u)<=17 && Math.abs(y-v)<=10);
}

// Fit complete stripes to the usable distance on either side of each crossing.
// Sampling the traffic curves keeps the dashes tangent through S bends.
export function roadDashes() {
  const dashes:{kind:Class; points:Point[]}[]=[];
  for(const kind of Object.keys(roadHierarchy) as Class[]){
    const {length,gap}=paint[kind];
    for(const road of roadHierarchy[kind])for(const segment of road.split(/(?=M)/)){
      const path=track(segment);
      let start=0;
      for(let end=0;end<=path.length;end++){
        if(end<path.length && !reserved(path[end]))continue;
        const span=end-start-1;
        const count=Math.floor((span+gap)/(length+gap));
        const first=start+Math.floor((span-count*length-(count-1)*gap)/2);
        for(let i=0;i<count;i++){
          const from=first+i*(length+gap);
          dashes.push({kind,points:path.slice(from,from+length+1)});
        }
        start=end+1;
      }
    }
  }
  return dashes;
}

export function paintRoadDashes(c:CanvasRenderingContext2D) {
  c.save();
  c.lineCap='butt';
  c.setLineDash([]);
  const paths={primary:new Path2D(), collector:new Path2D(), local:new Path2D()};
  for(const {kind,points} of roadDashes()){
    const path=paths[kind];
    path.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].y);
  }
  for(const kind of Object.keys(paths) as Class[]){
    c.strokeStyle=paint[kind].color;
    c.lineWidth=paint[kind].width;
    c.stroke(paths[kind]);
  }
  c.restore();
}

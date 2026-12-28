import { arrivalsCurve, expressY, terminalCrossings } from './terminalPlan';
import { roadspec, markings } from './roadProfiles';
import { crossingRadius, civicAvenue, cityWidth, roadLip, crossings, junctions, roadHierarchy, verticalCrossings } from './geography';
import { track } from './streetTrack';

type Point = { x:number; y:number };
type Class = keyof typeof roadHierarchy;
const paint=markings;
const laneOffset=roadspec.local.lane/2;
export function insideJunction(x:number,y:number) {
  if(Math.abs(x-2148)<23 && Math.abs(y-368)<23)return true;
  // Include the two narrower transfer lanes at the north expressway.
  if (Math.abs(y-165)<=21 && (Math.abs(x-2158)<=10 || Math.abs(x-2219)<=10)) return true;
  return junctions.some(([u,v]) =>
    Math.abs(x-u) <= roadspec.local.width/2+1 && Math.abs(y-v) <= crossingRadius(v)+1);
}

function reserved({x,y}:Point) {
  return insideJunction(x,y) ||
    (y===16 && x<roadLip+12) || (y===165 && x>cityWidth-roadLip-12) ||
    crossings.some(([u,v])=>Math.abs(x-u)<=10 && Math.abs(y-v)<=21) ||
    verticalCrossings.some(([u,v])=>Math.abs(x-u)<=17 && Math.abs(y-v)<=10);
}

export function fittedRuns(path:Point[],length:number,gap:number,blocked=reserved) {
  const runs:Point[][]=[];
  let start=0;
  for(let end=0;end<=path.length;end++){
    if(end<path.length && !blocked(path[end]))continue;
    const span=end-start-1;
    // A fixed dash period used to leave most of a dash unpainted at
    // both ends. Fit the gaps too, especially on short intersection links.
    const count=span<length ? 0 : Math.floor((span+gap+1)/(length+gap));
    const spacing=count>1 ? Math.min(gap+2,(span-count*length)/(count-1)) : 0;
    const inset=(span-count*length-(count-1)*spacing)/2;
    for(let i=0;i<count;i++){
      const from=start+Math.round(inset+i*(length+spacing));
      runs.push(path.slice(from,from+length+1));
    }
    start=end+1;
  }
  return runs;
}

// Offsetting a curve stretches the outside lane and compresses the inside.
// Resample each painted lane independently at the same unit used by track().
function laneSamples(lane:Point[]) {
  const samples=[lane[0]];
  let distance=0;
  for(let i=1;i<lane.length;i++){
    const a=lane[i-1], b=lane[i];
    const dx=b.x-a.x,dy=b.y-a.y;
    const span=Math.hypot(dx,dy);
    while(samples.length<=distance+span){
      const t=(samples.length-distance)/span;
      samples.push({x:a.x+dx*t,y:a.y+dy*t});
    }
    distance+=span;
  }
  return samples;
}

// Fit complete stripes to the usable distance on either side of each crossing.
// Sampling the traffic curves keeps the dashes tangent through S bends.
export function roadDashes() {
  const dashes:{kind:Class; points:Point[]}[]=[];
  for(const kind of Object.keys(roadHierarchy) as Class[]){
    const {length,gap}=paint[kind];
    for(const road of roadHierarchy[kind])for(const segment of road.split(/(?=M)/)){
      const path=track(segment);
      for(const points of fittedRuns(path,length,gap))dashes.push({kind,points});
    }
  }
  return dashes;
}

/** Cyan transit guides use the same authored civic avenue as the traffic mask. */
export function roadTransitGuides() {
  // Offset each direction along its normal so the amber centre line remains readable.
  const path = track(civicAvenue);
  const guides: Point[][] = [];
  for (const side of [-1, 1]) {
    const lane = path.map(({x,y,angle}) => ({
      x: x - side * 11 * Math.sin(angle),
      y: y + side * 11 * Math.cos(angle),
    }));
    guides.push(...fittedRuns(laneSamples(lane),10,4));
  }
  return guides;
}

export function paintLaneArrows(c:CanvasRenderingContext2D,arrows:ReturnType<typeof laneArrows>){
  c.fillStyle='#ffefd0';
  const symbol=new Path2D('M-6 -0.75H1V-2.6L6 0L1 2.6V0.75H-6Z');
  for(const {x,y,angle} of arrows){
    c.save(); c.translate(x,y); c.rotate(angle);
    c.fill(symbol);
    c.restore();
  }
}

export function paintRoadDashes(c:CanvasRenderingContext2D,arrows:ReturnType<typeof laneArrows>) {
  c.save();
  c.lineCap='round';
  c.lineJoin='round';
  c.setLineDash([]);
  const paths={primary:new Path2D(), collector:new Path2D(), local:new Path2D()};
  for(const {kind,points} of roadDashes()){
    const path=paths[kind];
    path.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].y);
  }
  for(const kind of Object.keys(paths) as Class[]){
    c.strokeStyle='#161a2b80';
    c.lineWidth=paint[kind].width+1.4;
    c.stroke(paths[kind]);
    c.strokeStyle=paint[kind].color;
    c.lineWidth=paint[kind].width;
    c.stroke(paths[kind]);
  }
  // Lane arrows follow each sampled tangent. Keep short links, transit
  // lanes and the last turning length before each crossing clear.
  paintLaneArrows(c,arrows);
  const transit = new Path2D();
  for (const points of roadTransitGuides()) {
    transit.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) transit.lineTo(points[i].x, points[i].y);
  }
  c.strokeStyle='#122536b0';
  c.lineWidth=2.2;
  c.stroke(transit);
  c.setLineDash([]);
  c.strokeStyle='#58e6e2';
  c.lineWidth=.85;
  c.stroke(transit);
  c.restore();
}

type Wing = {left:number;right:number;top:number;bottom:number};
export function laneArrows(wings:readonly Wing[]=[]){
  const excluded=({x,y}:Point)=>(x<410 && Math.abs(y-319)<14) || y<0 || x<20 || x>2260 || (x>455&&x<930&&y>=258&&y<=340);
  const anchors:{path:ReturnType<typeof track>;i:number}[]=[];
  const marks:{x:number;y:number;angle:number}[]=[];
  for(const road of Object.values(roadHierarchy).flat()){
    for(const segment of road.split(/(?=M)/)){
      const path=track(segment);
      const margin=path.length>100?32:18;
      for(let i=margin;i<path.length-margin;i++){
        const {x,y,angle}=path[i];
        if(excluded(path[i]))continue;
        if(Math.abs(path[i-16].angle-angle)>.015 || Math.abs(path[i+16].angle-angle)>.015)continue;
        if(path.slice(i-16,i+17).some(reserved))continue;
        if(marks.some(p=>Math.hypot(p.x-x,p.y-y)<112))continue;
        const pair=[-1,1].map(side=>({
          x:x-side*laneOffset*Math.sin(angle),y:y+side*laneOffset*Math.cos(angle),
          angle:angle+(side<0?Math.PI:0),
        }));
        if(pair.some(reserved))continue;
        anchors.push({path,i});
        marks.push(...pair);
        i+=110;
      }
    }
  }
  // Test the footprint of the painted arrow, including the two head corners.
  // A square around the centre wrongly rules out lanes parallel to a roof.
  const hidden=(p:typeof marks[number])=>{
    const cos=Math.abs(Math.cos(p.angle)),sin=Math.abs(Math.sin(p.angle));
    const dx=6*cos+2.6*sin,dy=6*sin+2.6*cos;
    return wings.some(b=>p.x+dx>b.left && p.x-dx<b.right &&
      p.y+dy>b.top && p.y-dy<b.bottom);
  };
  anchors.forEach(({path,i},k)=>{
    const a=marks[k*2],b=marks[k*2+1];
    let best=Number(hidden(a))+Number(hidden(b));
    if(!best)return;
    const origin=path[i];
    // Search both ways in distance order. A zebra can divide two usable
    // stretches of the same straight. A bend ends the search on that side.
    const directions=new Set([1,-1]);
    for(let distance=1;distance<=112 && directions.size;distance++){
      for(const dir of directions){
        const j=i+dir*distance;
        const p=path[j];
        if(j<17 || j>=path.length-17 || excluded(p) || Math.abs(p.angle-origin.angle)>.001){
          directions.delete(dir);
          continue;
        }
        if(Math.abs(path[j+16*dir].angle-p.angle)>.015)continue;
        const pair=[a,b].map(m=>({...m,x:m.x+p.x-origin.x,y:m.y+p.y-origin.y}));
        const score=Number(hidden(pair[0]))+Number(hidden(pair[1]));
        if(score>=best || pair.some(reserved))continue;
        // Six units of paint plus four clear of the reserved approach.
        if(path.slice(j-10,j+11).some(reserved))continue;
        if(marks.some((m,index)=>Math.floor(index/2)!==k&&Math.hypot(m.x-p.x,m.y-p.y)<112))continue;
        [marks[k*2],marks[k*2+1]]=pair;
        best=score;
        if(!best)return;
      }
    }
  });
  return marks;
}

// The express timetable drives the authored arrivals loop in reverse.
// Centre arrows on its single lane, leaving the two stadium junctions,
// the ridge crossing, and the terminal zebras clear of the entire glyph.
export function expressArrows(){
  const lane=track('M2800 144'+arrivalsCurve).reverse();
  const arrows:(Point & {angle:number})[]=[];
  const keepOut=[
    [2612,-468],[2612,-348],[3948,-348],
    ...terminalCrossings.map(x=>[x,expressY])
  ];
  for(let i=58;i<lane.length-30;i+=112){
    const p=lane[i];
    if(keepOut.some(([x,y])=>Math.hypot(p.x-x,p.y-y)<34))continue;
    if(p.y===expressY && Math.min(p.x-2660,3900-p.x)<24)continue;
    const a=lane[i-6],b=lane[i+6];
    arrows.push({x:p.x,y:p.y,angle:Math.atan2(b.y-a.y,b.x-a.x)});
  }
  return arrows;
}

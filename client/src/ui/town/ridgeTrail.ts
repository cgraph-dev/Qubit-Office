import { mulberry32 } from '../../../../shared/hash';

type Line=readonly number[];
type TrailGroup={paths:readonly Line[],scale:number};

// A branch ends at the original vertex. Rounding the through path away
// from that point would leave the branch cap protruding past its shoulder.
export function trailEnds(paths:readonly Line[]){
  const ends=new Set<string>();
  const seen=new Set<string>();
  for(const a of paths){
    // Through routes can share an interior vertex without ending there.
    for(let i=2;i<a.length-2;i+=2){
      const key=a[i]+','+a[i+1];
      if(seen.has(key))ends.add(key);
      seen.add(key);
    }
    ends.add(a[0]+','+a[1]);
    ends.add(a[a.length-2]+','+a[a.length-1]);
  }
  return ends;
}

export function joinedTrails(c:CanvasRenderingContext2D,groups:TrailGroup[]){
  const ends=trailEnds(groups.flatMap(g=>g.paths));
  const bands=groups.map(({paths,scale})=>({shape:trailPath(paths,ends),scale}));
  const combined=new Path2D();
  for(const band of bands)combined.addPath(band.shape);
  c.save();
  c.lineJoin=c.lineCap='round';
  // Paint each material across all widths before painting the next band.
  // This keeps the two shoulders out of the junction at the branch.
  function band(width:number,color:string){
    c.strokeStyle=color;
    for(const {shape,scale} of bands){c.lineWidth=width*scale;c.stroke(shape)}
  }
  c.save();c.translate(1,2);band(24,'#1f342948');c.restore();
  for(const [width,color] of [[23,'#665234'],[21,'#c89a5f'],[19,'#f1cb85'],[16,'#d5a467'],[13,'#c89459'],[11,'#dfb374'],[6,'#e5bb7c']] as const){
    band(width,color);
  }
  for(const {paths,scale:grainScale} of groups)for(const path of paths){
    // A shared segment must carry the same texture in either terrain cache.
    const grain=mulberry32(1728+path[0]*137+path[1]*977+path[2]*37+path[3]);
    const chips=mulberry32(933+path[0]*137+path[1]*977);
    let x=path[0],y=path[1],next=0,edge=5;
    function segment(u:number,v:number){
      const dx=u-x,dy=v-y,length=Math.hypot(dx,dy);
      // Keep grain spacing continuous across the short chords of a bend.
      for(;next<length;next+=1.3){
        const off=(grain()-.5)*12*grainScale;
        c.fillStyle=grain()<.52?'#fff5cd73':'#84543150';
        const w=.7+grain()*1.7;
        c.fillRect(x+(dx*next-dy*off)/length-w/2,y+(dy*next+dx*off)/length-.35,w,.7);
      }
      next-=length;
      // Small embedded stones stay inside the gravel, even on narrow links.
      for(;edge<length;edge+=6+chips()*10){
        const off=(chips()<.5?-1:1)*(6.6+chips())*grainScale;
        const u=x+(dx*edge-dy*off)/length,v=y+(dy*edge+dx*off)/length;
        const w=(1.2+chips()*1.5)*grainScale;
        c.fillStyle='#88573496';
        c.fillRect(u-w/2,v,w,1.1*grainScale);
        c.fillStyle='#ffdf9e';
        c.fillRect(u-w/2,v-.45*grainScale,w*.73,.78*grainScale);
      }
      edge-=length;
      x=u;y=v;
    }
    traceBends(path,segment,(cx,cy,u,v)=>{
      const a=x,b=y;
      for(let j=1;j<=6;j++){
        const t=j/6,r=1-t;
        segment(r*r*a+2*r*t*cx+t*t*u,r*r*b+2*r*t*cy+t*t*v);
      }
    },ends);
  }
  c.restore();
  return combined;
}

// Round only the approach to a bend. Keep endpoints and short gate links
// fixed on the navigation lattice and deviation below the walking half-width.
export function trailPath(paths:readonly Line[],ends=trailEnds(paths)){
  const p=new Path2D();
  for(const a of paths){
    p.moveTo(a[0],a[1]);
    traceBends(a,(x,y)=>p.lineTo(x,y),(cx,cy,x,y)=>p.quadraticCurveTo(cx,cy,x,y),ends);
  }
  return p;
}

export function traceBends(a:readonly number[],line:(x:number,y:number)=>void,
  curve:(cx:number,cy:number,x:number,y:number)=>void,ends?:ReadonlySet<string>){
  for(let i=2;i<a.length-2;i+=2){
    const x=a[i],y=a[i+1],dx=x-a[i-2],dy=y-a[i-1],ex=a[i+2]-x,ey=a[i+3]-y;
    const before=Math.hypot(dx,dy),after=Math.hypot(ex,ey);
    if(!before||!after||ends?.has(x+','+y)){line(x,y);continue;}
    const dot=(dx*ex+dy*ey)/(before*after);
    if(Math.abs(dot)>.99999){line(x,y);continue;}
    // Quadratic midpoint offset = trim * sin(turn/2) / 2. Bound it
    // to one navigation cell even at acute switchbacks. Adjacent trims
    // leave at least 36% of each straight for gates and bridge approaches.
    const r=Math.min(28,before*.32,after*.32,8/Math.sqrt((1-dot)/2));
    line(x-r*dx/before,y-r*dy/before);
    curve(x,y,x+r*ex/after,y+r*ey/after);
  }
  line(a[a.length-2],a[a.length-1]);
}

// A stone threshold follows each outgoing gravel tangent. Use vertices on
// the whole stone segment, including T junctions halfway down a frontage.
// Keep the cut perpendicular to travel and inside the first straight.
export function stoneMouths(stone:readonly Line[],gravel:readonly Line[]){
  const mouths:number[][]=[];
  for(const path of gravel)for(let i=0;i<path.length;i+=2){
    const x=path[i],y=path[i+1];
    if(!stone.some(line=>{
      for(let j=2;j<line.length;j+=2){
        const ax=line[j-2],ay=line[j-1],bx=line[j],by=line[j+1];
        if((x-ax)*(by-ay)===(y-ay)*(bx-ax) &&
          (x-ax)*(x-bx)+(y-ay)*(y-by)<=0)return true;
      }
      return false;
    }))continue;
    for(const j of [i-2,i+2]){
      if(j<0||j>=path.length)continue;
      const dx=path[j]-x,dy=path[j+1]-y,d=Math.hypot(dx,dy);
      if(d<9)continue;
      const t=Math.min(11/d,.85);
      mouths.push([x,y,x+t*dx,y+t*dy]);
    }
  }
  return mouths;
}

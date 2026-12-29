import { mulberry32 } from '../../../../shared/hash';

export function ridgeTrail(c:CanvasRenderingContext2D,trail:Path2D,paths:readonly (readonly number[])[],scale=1,trunk?:Path2D,trunkScale=1,branches?:readonly (readonly number[])[]){
  paintTrails(c,[{shape:trail,scale},...(trunk?[{shape:trunk,scale:trunkScale}]:[])],
    paths,path=>branches&&!branches.includes(path)?trunkScale:scale);
}

type Line=readonly number[];
type TrailGroup={paths:readonly Line[],scale:number};

export function joinedTrails(c:CanvasRenderingContext2D,groups:TrailGroup[]){
  const bands=groups.map(({paths,scale})=>({shape:trailPath(paths),scale}));
  const widths=new Map(groups.flatMap(({paths,scale})=>paths.map(p=>[p,scale] as const)));
  paintTrails(c,bands,Array.from(widths.keys()),path=>widths.get(path)!);
}

function paintTrails(c:CanvasRenderingContext2D,bands:{shape:Path2D,scale:number}[],
  paths:readonly Line[],widthFor:(path:Line)=>number){
  c.save();
  c.lineJoin=c.lineCap='round';
  // Paint each material across all widths before painting the next band.
  // This keeps the two shoulders out of the junction at the branch.
  function band(width:number,color:string){
    c.strokeStyle=color;
    for(const {shape,scale} of bands){c.lineWidth=width*scale;c.stroke(shape)}
  }
  c.save();c.translate(1,2);band(24,'#1f342948');c.restore();
  for(const [width,color] of [[23,'#665234'],[21,'#c89a5f'],[19,'#f1cb85'],[16,'#d5a467'],[11,'#dfb374']] as const){
    band(width,color);
  }
  for(const path of paths){
    // A shared segment must carry the same texture in either terrain cache.
    const grain=mulberry32(1728+path[0]*137+path[1]*977+path[2]*37+path[3]);
    const grainScale=widthFor(path);
    let x=path[0],y=path[1],next=0;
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
      x=u;y=v;
    }
    traceBends(path,segment,(cx,cy,u,v)=>{
      const a=x,b=y;
      for(let j=1;j<=6;j++){
        const t=j/6,r=1-t;
        segment(r*r*a+2*r*t*cx+t*t*u,r*r*b+2*r*t*cy+t*t*v);
      }
    });
  }
  c.restore();
}

// Round only the approach to a bend. Keep endpoints and short gate links
// fixed on the navigation lattice and deviation below the walking half-width.
export function trailPath(paths:readonly (readonly number[])[]){
  const p=new Path2D();
  for(const a of paths){
    p.moveTo(a[0],a[1]);
    traceBends(a,(x,y)=>p.lineTo(x,y),(cx,cy,x,y)=>p.quadraticCurveTo(cx,cy,x,y));
  }
  return p;
}

function traceBends(a:readonly number[],line:(x:number,y:number)=>void,
  curve:(cx:number,cy:number,x:number,y:number)=>void){
  for(let i=2;i<a.length-2;i+=2){
    const x=a[i],y=a[i+1],dx=x-a[i-2],dy=y-a[i-1],ex=a[i+2]-x,ey=a[i+3]-y;
    const before=Math.hypot(dx,dy),after=Math.hypot(ex,ey);
    const r=Math.min(11,before*.32,after*.32);
    if(!r || dx*ex+dy*ey<0){line(x,y);continue;}
    line(x-r*dx/before,y-r*dy/before);
    curve(x,y,x+r*ex/after,y+r*ey/after);
  }
  line(a[a.length-2],a[a.length-1]);
}

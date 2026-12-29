import { mulberry32 } from '../../../../shared/hash';

export function ridgeTrail(c:CanvasRenderingContext2D,trail:Path2D,paths:readonly (readonly number[])[],scale=1,trunk?:Path2D,trunkScale=1,branches?:readonly (readonly number[])[]){
  c.save();
  c.lineJoin=c.lineCap='round';
  // Paint each material across both widths before painting the next band.
  // This keeps the two shoulders out of the junction at the branch.
  function band(width:number,color:string){
    c.strokeStyle=color;
    c.lineWidth=width*scale;c.stroke(trail);
    if(trunk){c.lineWidth=width*trunkScale;c.stroke(trunk)}
  }
  c.save();c.translate(1,2);band(24,'#1f342948');c.restore();
  for(const [width,color] of [[23,'#665234'],[21,'#c89a5f'],[19,'#f1cb85'],[16,'#d5a467'],[11,'#dfb374']] as const){
    band(width,color);
  }
  const grain=mulberry32(1728);
  for(const path of paths){
    const grainScale=branches&&!branches.includes(path)?trunkScale:scale;
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const length=Math.hypot(dx,dy);
      for(let d=0;d<length;d+=1.3){
        const off=(grain()-.5)*17*grainScale;
        c.fillStyle=grain()<.52?'#fff5cd73':'#84543150';
        c.fillRect(x+(dx*d-dy*off)/length,y+(dy*d+dx*off)/length,.7+grain()*1.7,.7);
      }
    }
  }
  c.restore();
}

// Round only the approach to a bend. Keep endpoints and short gate links
// fixed on the navigation lattice and deviation below the walking half-width.
export function trailPath(paths:readonly (readonly number[])[]){
  const p=new Path2D();
  for(const a of paths){
    p.moveTo(a[0],a[1]);
    for(let i=2;i<a.length-2;i+=2){
      const x=a[i],y=a[i+1],dx=x-a[i-2],dy=y-a[i-1],ex=a[i+2]-x,ey=a[i+3]-y;
      const before=Math.hypot(dx,dy),after=Math.hypot(ex,ey);
      const r=Math.min(11,before*.32,after*.32);
      if(!r || dx*ex+dy*ey<0){p.lineTo(x,y);continue;}
      p.lineTo(x-r*dx/before,y-r*dy/before);
      p.quadraticCurveTo(x,y,x+r*ex/after,y+r*ey/after);
    }
    p.lineTo(a[a.length-2],a[a.length-1]);
  }
  return p;
}

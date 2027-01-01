type Exclusion = { path:Path2D; radius:number; solid?:boolean };

// Canvas hit tests take device pixels even though lineWidth uses world units.
// Sweep a capsule from the root to the crown, so diagonal paths and curved
// parcel boundaries cannot cut a tree between two isolated probe points.
export function canopyClearance(c:CanvasRenderingContext2D,zones:Exclusion[],probe?:ReturnType<typeof import('./pathMask').terrainProbe>){
  const m=c.getTransform();
  return (x:number,y:number,width:number,height:number)=>{
    // A previous paving pass may leave butt caps or bevels active.
    // The swept crown must also clear the tip of an open trail.
    const old=c.lineWidth,cap=c.lineCap,join=c.lineJoin;
    c.lineCap=c.lineJoin='round';
    const steps=Math.max(1,Math.ceil(height/10));
    const radius=Math.hypot(width/2,height/(steps*2));
    const px=x*m.a+y*m.c+m.e,py=x*m.b+y*m.d+m.f;
    try{
      for(const {path,radius:margin,solid} of zones){
        c.lineWidth=2*(radius+margin);
        if(solid&&(probe ? probe(path,px,py,true) : c.isPointInPath(path,px,py)))return false;
        for(let i=0;i<steps;i++){
          const dy=height*(i+.5)/steps;
          const u=px-dy*m.c,v=py-dy*m.d;
          if(probe ? probe(path,u,v) : c.isPointInStroke(path,u,v))return false;
        }
      }
      return true;
    }finally{c.lineWidth=old;c.lineCap=cap;c.lineJoin=join}
  };
}

// Static scenery uses the sprite's logical draw rectangle, including its
// below-anchor shadow. The art canvas may have a different pixel density.
type Stamp={width:number;height:number;ax:number;ay:number};
export function fitsPlant(room:ReturnType<typeof canopyClearance>,s:Stamp,x:number,y:number,k:number){
  return room(x+(s.width/2-s.ax)*k,y+(s.height-s.ay)*k,s.width*k,s.height*k);
}

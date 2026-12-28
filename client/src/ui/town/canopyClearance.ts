type Exclusion = { path:Path2D; radius:number; solid?:boolean };

// Canvas hit tests take device pixels even though lineWidth uses world units.
// Sweep a capsule from the root to the crown, so diagonal paths and curved
// parcel boundaries cannot cut a tree between two isolated probe points.
export function canopyClearance(c:CanvasRenderingContext2D,zones:Exclusion[]){
  const m=c.getTransform();
  return (x:number,y:number,width:number,height:number)=>{
    const old=c.lineWidth;
    const steps=Math.max(1,Math.ceil(height/10));
    const radius=Math.hypot(width/2,height/(steps*2));
    const px=x*m.a+y*m.c+m.e,py=x*m.b+y*m.d+m.f;
    try{
      for(const {path,radius:margin,solid} of zones){
        c.lineWidth=2*(radius+margin);
        if(solid&&c.isPointInPath(path,px,py))return false;
        for(let i=0;i<steps;i++){
          const dy=height*(i+.5)/steps;
          if(c.isPointInStroke(path,px-dy*m.c,py-dy*m.d))return false;
        }
      }
      return true;
    }finally{c.lineWidth=old}
  };
}

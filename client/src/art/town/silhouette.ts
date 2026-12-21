// Fixed local-space outlines are shared across animation frames and instances.
const paths = new Map<string,Path2D>();
export function silhouette(c: CanvasRenderingContext2D, d:string, fill:string, edge?:string, width=.6) {
  let path=paths.get(d);
  if(!path){
    path=new Path2D(d);
    paths.set(d,path);
  }
  c.save();
  c.lineJoin='round';
  c.fillStyle=fill;
  c.fill(path);
  if(edge){
    c.lineWidth=width;
    c.strokeStyle=edge;
    c.stroke(path);
  }
  c.restore();
}

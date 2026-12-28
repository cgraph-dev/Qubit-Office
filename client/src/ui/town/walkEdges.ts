// Lay each course over the entire network before the next, so a kerb
// follows bends but never runs through a path intersection.
export function edgedWalk(c:CanvasRenderingContext2D,stone:CanvasPattern,
  runs:readonly (readonly [Path2D,number])[]){
  c.save();
  c.lineJoin='round';
  for(const [extra,color] of [[3,'#3542339c'],[2,'#94795b'],[1,'#f1deb2'],[0,stone]] as const){
    c.strokeStyle=color;
    for(const [path,width] of runs){
      c.lineWidth=width+extra;
      c.stroke(path);
    }
  }
  c.restore();
}

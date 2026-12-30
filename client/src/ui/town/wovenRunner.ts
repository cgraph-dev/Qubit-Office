export function wovenRunner(c:CanvasRenderingContext2D,runners:Path2D){
  c.save();
  c.lineJoin='round';c.lineCap='butt';
  for(const [w,tint] of [[10,'#915c3a'],[9,'#327875'],[7,'#c28752']] as const){
    c.lineWidth=w;c.strokeStyle=tint;c.stroke(runners);
  }
  c.lineWidth=7;c.setLineDash([1.65,.35]);
  c.strokeStyle='#f6d79e';c.stroke(runners);
  c.setLineDash([1.65,4.35]);c.strokeStyle='#e6b16b';c.stroke(runners);
  c.restore();
}

// Recessed, flush brass strips at the change of deck direction. The two
// outer fasteners stay on the timber even on the narrow swim pier.
export function deckThreshold(c:CanvasRenderingContext2D,x:number,y:number,width:number,vertical=false){
  c.save();
  c.translate(x,y);
  if(vertical)c.rotate(Math.PI/2);
  const a=width/2;
  c.fillStyle='#56333a';c.fillRect(-a,-2,width,4);
  c.fillStyle='#b57342';c.fillRect(-a+.5,-1.5,width-1,2.5);
  c.fillStyle='#ffe29f';c.fillRect(-a+.5,-1.5,width-1,.8);
  for(const d of [-1,1]){
    c.fillStyle='#422f39';c.fillRect(d*(a-2)-.5,-.5,1,1);
    c.fillStyle='#f9d684';c.fillRect(d*2-1,-1,2,2);
  }
  c.restore();
}

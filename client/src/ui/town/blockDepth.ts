// A bay's return occupies the last part of its surveyed width. Only the
// exposed storeys above the neighbouring setback have a visible side wall.
export function returnWall(c:CanvasRenderingContext2D, edge:number, top:number, bottom:number,
  width:number, depth:number, trim:string, floor:number) {
  if(bottom<=top || width<=0)return;
  c.save();
  c.translate(edge,top);
  c.transform(1,-depth/width,0,1,0,0);
  const height=bottom-top;
  c.fillStyle='#192439';
  c.fillRect(0,0,width,height);
  c.fillStyle='#344566';
  c.fillRect(.6,1,width-1.3,height-1);
  const rows=Math.floor(height/floor);
  for(let i=0;i<rows;i++){
    const y=i*floor;
    c.fillStyle='#172941';
    c.fillRect(.5,y+2,width-1,floor-4);
    for(let j=1;j<width-1.5;j+=2.6){
      c.fillStyle=(i+Math.floor(j))%7===2?'#e1a66b':'#42688a';
      c.fillRect(j,y+2.5,1.7,floor-6);
      c.fillStyle='#9dd8ea66';
      c.fillRect(j,y+2.5,1.7,1);
    }
    c.fillStyle=trim;
    c.fillRect(0,y,width,.65);
  }
  c.restore();
}

// Interior light falls behind the furniture and actors. Use building coordinates so
// the floor pattern, the reflected light and the room move as a single layer.
export function venueLight(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,seed:number,t:number,night:number){
  const cool=seed%3===0;
  const accent=cool?'#69edff':'#ffce75';
  c.save();
  c.translate(x,y);
  c.beginPath();c.rect(8,21,w-16,h-30);c.clip();
  const edge=c.createLinearGradient(0,20,0,h);
  edge.addColorStop(0,'#1b103c80');edge.addColorStop(.25,'#28164212');edge.addColorStop(.81,'#27143800');edge.addColorStop(1,'#180d3280');
  c.fillStyle=edge;c.fillRect(0,0,w,h);
  const a=32+seed%Math.max(1,w-109);
  c.globalCompositeOperation='screen';
  c.fillStyle=accent;c.globalAlpha=.10+.04*night;
  for(const [offset,width] of [[0,20],[23,6],[32,20]]){
    c.beginPath();c.moveTo(a+offset,26);c.lineTo(a+offset+width,26);c.lineTo(a+offset+width+43,h-18);c.lineTo(a+offset+32,h-18);c.fill();
  }
  const pool=c.createRadialGradient(a+26,37,2,a+26,37,98);
  pool.addColorStop(0,accent);pool.addColorStop(1,'transparent');
  c.globalAlpha=.28;c.fillStyle=pool;c.fillRect(0,0,w,h);
  c.fillStyle='#fff7bc';
  for(let i=0;i<9;i++){
    const phase=t*.0009+i*2+seed%83;
    c.globalAlpha=.25+.23*Math.sin(phase);
    c.fillRect(Math.floor(a+13+(i*17)%47+5*Math.sin(phase)),Math.floor(43+(i*23)%97+5*Math.cos(phase)),2,2);
  }
  c.restore();
}

// Occupied cubicles keep the door closed. Short visits show standing feet,
// longer ones a raised pair of shoes. The last beat is the flush.
export function stallMotion(c:CanvasRenderingContext2D,x:number,y:number,elapsed:number,duration:number,seated:boolean){
  if(duration<=0||elapsed<0||elapsed>duration)return;
  const phase=elapsed/duration;
  const shift=Math.round(Math.sin(elapsed*.005));
  c.save();
  c.translate(Math.round(x),Math.round(y));
  // The door ends two pixels above the floor. Keep the shoes in its
  // shadow gap, including the raised toe during the seated shuffle.
  c.fillStyle='#414960';
  c.fillRect(-9,-2,18,2);
  for(const sign of [-1,1]){
    const u=sign*(seated?3:5)-2+(seated?shift:0),v=-2;
    c.fillStyle='#192137';
    c.fillRect(u,v,4,2);
    c.fillStyle='#838ea7';
    c.fillRect(u,v+(seated&&sign===1&&shift===1?1:0),3,1);
  }
  if(phase>.84){
    const t=(phase-.84)/.16;
    c.strokeStyle='#c2fbff';c.lineWidth=1;
    c.beginPath();c.arc(0,-14,4-t*3,t*10,t*10+4.8);c.stroke();
  }else if(phase>.1){
    c.fillStyle=seated?'#fff5cf':'#85e2ff';
    for(let i=0;i<3;i++){
      const t=(elapsed/720+i/3)%1;
      c.fillRect(i*3-4,seated?-12-Math.round(t*5):-17+Math.round(t*5),2,seated?1:2);
    }
  }
  c.restore();
}

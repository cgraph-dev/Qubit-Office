import { houses } from './districtArt';
import { finishes, type Finish } from '../layout/roomStyle';
// Interior light falls behind the furniture and actors. Use building coordinates so
// the floor pattern, the reflected light and the room move as a single layer.
export function venueLight(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,seed:number,t:number,night:number,house:Finish,room:Finish){
  const accent=finishes[house][3], task=finishes[room][3];
  const tilt=houses[house].beam;
  const direction=tilt<0?-1:1;
  c.save();
  c.translate(x,y);
  c.beginPath();c.rect(8,21,w-16,h-30);c.clip();
  const a=Math.round((w-52)/2-tilt/2)+seed%19-9;
  c.globalCompositeOperation='screen';
  c.fillStyle=accent;c.globalAlpha=.035+.02*night;
  for(const [offset,width] of [[0,20],[23,6],[32,20]]){
    c.beginPath();c.moveTo(a+offset,26);c.lineTo(a+offset+width,26);c.lineTo(a+offset+width+tilt+direction*4,h-18);c.lineTo(a+offset+tilt-direction*4,h-18);c.fill();
  }
  const pool=c.createRadialGradient(a+26,37,2,a+26,37,98);
  pool.addColorStop(0,task);pool.addColorStop(1,'transparent');
  c.globalAlpha=.12;c.fillStyle=pool;c.fillRect(0,0,w,h);
  c.fillStyle=finishes[room][2];
  for(let i=0;i<9;i++){
    const phase=t*.0009+i*2+seed%83;
    c.globalAlpha=.25+.23*Math.sin(phase);
    c.fillRect(Math.floor(a+13+(i*17)%47+5*Math.sin(phase)),Math.floor(43+(i*23)%97+5*Math.cos(phase)),2,2);
  }
  c.restore();
}

// A moving signal denotes active work, never an estimated completion percentage.
export function workSignal(c:CanvasRenderingContext2D,x:number,y:number,t:number,working:boolean){
  c.save();
  c.translate(Math.round(x),Math.round(y));
  const color=working?'#55ffe1':'#ffd072';
  const pool=c.createRadialGradient(0,-8,2,0,-8,30);
  pool.addColorStop(0,color);pool.addColorStop(1,'transparent');
  c.globalCompositeOperation='screen';
  c.globalAlpha=working?.24+.07*Math.sin(t/370):.12;
  c.fillStyle=pool;c.fillRect(-30,-38,60,60);
  c.fillStyle=color;
  for(let i=0;i<24;i++){
    const angle=i*Math.PI/12;
    c.globalAlpha=working?.56+.42*Math.cos(angle*2-t/420):.42;
    c.fillRect(Math.round(15*Math.cos(angle)),Math.round(5*Math.sin(angle)),3,2);
  }
  if(working)for(let i=0;i<4;i++){
    const phase=(t/1600+i/4)%1;
    c.globalAlpha=.9*Math.sin(phase*Math.PI);
    c.fillRect(i%2?14:-15,-Math.round(phase*28),2,3);
  }
  c.restore();
}

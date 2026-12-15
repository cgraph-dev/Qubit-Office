import { dragon } from './sky';

// Eight shots follow a dragon carrying the last ember back to a dark city.
// Tied to visit time so leaving and re-entering the cinema keeps the cut.
export function lanternFlight(c:CanvasRenderingContext2D,age:number) {
  const t=Math.max(0,age-8), shot=Math.min(7,Math.floor(t/19)), u=(t%19)/19;
  c.save();
  c.translate(116,15);
  c.beginPath();
  c.rect(0,0,152,74);
  c.clip();
  const sky=c.createLinearGradient(0,0,0,74);
  sky.addColorStop(0,['#213459','#242543','#201734','#161d50','#11223f','#431f58','#804554','#4876a4'][shot]);
  sky.addColorStop(1,['#ffa785','#aa6680','#846697','#5657a3','#217aa4','#ff9156','#ffc267','#ffe2ab'][shot]);
  c.fillStyle=sky;
  c.fillRect(0,0,152,74);
  function light(x:number,y:number,r:number,color:string){
    c.fillStyle=color;
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  light(115-u*16,shot===7?48-30*u:15,shot===3?15:8,'#ffeabd');
  if(shot<6) for(let j=0;j<30;j++) light(j*83%152,j*31%38,.46+.25*Math.sin(t*2+j),'#fff9ce');
  for(let layer=0;layer<3;layer++){
    c.fillStyle=['#585288','#36355e','#1a2039'][layer];
    for(let i=0;i<10;i++){
      const x=i*26-38-(t*(layer+1)*4)%26;
      const y=30+layer*11+Math.sin((i+Math.floor(t*(layer+1)*4/26))*8)*10;
      c.beginPath();c.moveTo(x-25,74);c.lineTo(x,y);c.lineTo(x+28,74);c.fill();
    }
  }
  if(shot===0||shot>=5) for(let i=0;i<12;i++){
    const x=i*14-u*12,y=52+9*Math.sin(i*42);
    c.fillStyle='#141527';c.fillRect(x,y,13,35);
    c.beginPath();c.moveTo(x-1,y);c.lineTo(x+6,y-9);c.lineTo(x+14,y);c.fill();
    for(let j=0;j<6;j++){
      c.fillStyle=shot>=6 || (shot===5 && x<152*u)?'#ffd05f':'#373358';
      c.fillRect(x+3+5*(j%2),y+3+5*Math.floor(j/2),2,3);
    }
  }
  const x=shot===5?152*u:74+Math.sin(t*.58)*28;
  const y=35+Math.sin(t*.82)*6;
  if(shot===2||shot===3) for(let j=0;j<38;j++){
    c.fillStyle='#b9e8ff80';c.fillRect((j*31+152-(t*32)%152)%152,(j*17+t*81)%74,1,4);
  }
  const scale=[.47,.76,.53,.9,.42,.55,.63,.4][shot];
  dragon(c,x,y,t,scale);
  if(shot<6) {
    const glow=c.createRadialGradient(x,y+9,0,x,y+9,12);
    glow.addColorStop(0,'#fff5b4');glow.addColorStop(1,'#ff630000');
    c.fillStyle=glow;c.fillRect(x-12,y-3,24,24);
    light(x,y+9,2,'#ffdf67');
  } else {
    for(let j=0;j<19;j++) light(j*47%152,74-(j*19+u*84)%74,1.3,'#ffbf57');
  }
  c.fillStyle='rgba(12,10,26,'+Math.max(0,1-35*Math.min(u,1-u))+')';
  c.fillRect(0,0,152,74);
  c.restore();
}

export function projectFilm(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,t:number) {
  c.save();
  c.translate(x,y);
  c.scale(w/152,h/74);
  c.translate(-116,-15);
  lanternFlight(c,8+t%152);
  c.restore();
}

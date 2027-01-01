import {wet} from './wetPixels';
import {lamp} from '../../art/town/lamp';
import type {StreetLayer} from './frontage';

type Pit={x:number;y:number;k:number};
export function fireLayer({x,y,k}:Pit):StreetLayer{
  // Depth-sort from the front stones, independently of the entrance.
  const feet=y+5*k;
  return {x:x*2,y:feet*2,extent:{halfWidth:46*k,above:62*k,below:36*k},
    paint(c,t,_doors,night=0){
      c.save();c.scale(2,2);
      campfire(c,x,y,t,night,k);
      c.restore();
    },
    glow(c,t,night){
      t+=x*.31;
      const pulse=.44+.08*Math.sin(t*7)+.035*Math.cos(t*13);
      lamp(c,2*x,2*(y-4*k),37*k,night*pulse);
      lamp(c,2*x,2*(y-4*k),12*k,night*.54);
    },
  };
}

// Plan coordinates. Keep the stones, logs, coals and light together on the
// moving layer so neither cached grass nor a trail can cut through the ring.
export function campfire(c:CanvasRenderingContext2D,x:number,y:number,t:number,night:number,k=1){
  c.save();
  c.translate(x,y);
  c.scale(k,k);
  t+=x*.31;
  const flicker=Math.sin(t*7)+.42*Math.cos(t*13);
  // Ground the pit with a low shadow rather than a separate terrain tile.
  c.beginPath();c.ellipse(-1.3,2,10.6,5.1,0,0,Math.PI*2);
  c.fillStyle='#21182746';c.fill();
  const radius=14+night*6+flicker;
  const glow=c.createRadialGradient(0,-2,1,0,-2,radius);
  glow.addColorStop(0,'#ffb329aa');
  glow.addColorStop(1,'#ff942400');
  c.fillStyle=glow;
  c.fillRect(-23,-25,46,46);
  c.beginPath();c.ellipse(0,1,8.4,4.2,0,0,Math.PI*2);
  c.fillStyle='#422b30';c.fill();
  function rocks(start:number){
    for(let i=start;i<start+8;i++){
      const a=i*Math.PI/8;
      const u=Math.cos(a)*8.6,v=Math.sin(a)*4.5;
      c.fillStyle='#453c49';c.fillRect(u-1.7,v-1,3.6,2.9);
      c.fillStyle=i%3?'#ac9584':'#897678';c.fillRect(u-1.4,v-1.3,2.9,1.8);
      c.fillStyle=start?'#ebba83':'#ffce87';c.fillRect(u-1,v-.9,2,.65);
    }
  }
  rocks(8);
  c.lineCap='round';
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(-6,side*2.7);c.lineTo(6,-side*2.7);
    c.strokeStyle='#301e2b';c.lineWidth=3.1;c.stroke();
    c.strokeStyle='#ae5732';c.lineWidth=1.6;c.stroke();
  }
  for(let i=0;i<11;i++){
    const x=5*Math.cos(i*2.4),y=2.2*Math.sin(i*4);
    c.fillStyle=Math.sin(t*4+i)>.3?'#ffe786':'#e75423';
    c.fillRect(x,y,1.15,.85);
  }
  if(!wet(c,'fire',0,1,t,.63))for(let i=-1;i<=1;i++){
    c.save();
    c.translate(i*2.8,0);
    const h=13-Math.abs(i)*5+2*Math.sin(t*6+i);
    for(const color of ['#ee5020','#ffb82d','#fff4a8']){
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-7,-3,1,-h*.6,-2+Math.sin(t*6+i)*2,-h);
      c.bezierCurveTo(4,-h*.5,5,1,0,0);
      c.fillStyle=color;c.fill();c.scale(.72,.74);
    }
    c.restore();
  }
  rocks(0);
  const opacity=c.globalAlpha;
  for(let i=0;i<5;i++){
    const f=(t*(.55+i*.04)+i*.37)%1;
    c.globalAlpha=opacity*(1-f*f);
    c.fillStyle=i%2?'#ffcd54':'#fff4c2';
    c.fillRect((i-2)*1.7+Math.sin(7*f+i)*2,-5-f*16,1-f*.65,1.4-f);
  }
  c.restore();
}

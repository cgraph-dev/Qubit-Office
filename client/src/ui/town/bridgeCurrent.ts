import {deckRadius} from './deckProfile';

type Point={x:number;y:number};

// Start beyond the downstream rail, even when the stream crosses on a
// diagonal. Sample by distance so the speed is independent of path density.
export function wakeCourse(path:readonly Point[],[x,y,u,v]:readonly number[],run:number){
  const vertical=x===u,edge=deckRadius(vertical)+4;
  const across=(p:Point)=>vertical?p.x-x:p.y-y;
  const along=(p:Point)=>vertical?p.y-y:p.x-x;
  const span=Math.hypot(u-x,v-y);
  let i=path.findIndex((p,j)=>j>0&&along(p)>=0&&along(p)<=span&&
    across(p)>=edge&&across(path[j-1])<edge);
  if(i<1)throw new Error('Current misses downstream rail at '+x+','+y);
  const a=path[i-1],b=path[i];
  const ratio=(edge-across(a))/(across(b)-across(a));
  let px=a.x+ratio*(b.x-a.x),py=a.y+ratio*(b.y-a.y);
  const samples=[];
  let distance=0;
  while(i<path.length && samples.length<25){
    const dx=path[i].x-px,dy=path[i].y-py,length=Math.hypot(dx,dy);
    while(distance<length && samples.length<25){
      samples.push({x:px+dx*distance/length,y:py+dy*distance/length,angle:Math.atan2(dy,dx)});
      distance+=run/24;
    }
    distance-=length;
    px=path[i].x;py=path[i].y;i++;
  }
  if(samples.length<25)throw new Error('Incomplete wake at '+x+','+y);
  return samples;
}

type Course=ReturnType<typeof wakeCourse>;
export function paintWakes(c:CanvasRenderingContext2D,wakes:Course[],t:number,radius:number){
  const opacity=c.globalAlpha;
  for(const [j,wake] of wakes.entries()){
    for(let i=0;i<2*radius;i++){
      const f=(i*.618+j*.37+t*(.4+i%4*.07))%1;
      const pos=f*(wake.length-1),k=Math.floor(pos),a=wake[k],b=wake[k+1];
      const offset=Math.sin(i*2.7+f*.42)*radius;
      const x=a.x+(b.x-a.x)*(pos-k)+Math.sin(a.angle)*offset;
      const y=a.y+(b.y-a.y)*(pos-k)-Math.cos(a.angle)*offset;
      c.globalAlpha=opacity*.72*Math.sin(Math.PI*f);
      c.fillStyle=i%3?'#a1f2eb':'#ffffff';
      c.fillRect(x-1,y-.4,1+i%4,.7+i%2*.5);
    }
  }
  c.globalAlpha=opacity;
}

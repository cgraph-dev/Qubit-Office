import { lamp } from '../../art/town/lamp';

type C=CanvasRenderingContext2D;
export const creekDecks=[
  {x:40,y:-44,length:56,vertical:false},
  {x:260,y:-172,length:56,vertical:true},
] as const;
export const creekHalfWidth=10;
const upper=[420,-194,378,-106,148,-175,90,-85] as const;
const lower=[90,-85,55,-52,69,5] as const;
export const creekChannel='M'+upper.slice(0,2).join(' ')+' C'+upper.slice(2).join(' ')+' Q'+lower.slice(2).join(' ');

export function creekPoint(reach:0|1,t:number){
  const u=1-t;
  function axis(i:number){
    return reach===0 ?
      upper[i]*u**3+3*upper[i+2]*u*u*t+3*upper[i+4]*u*t*t+upper[i+6]*t**3 :
      lower[i]*u*u+2*lower[i+2]*u*t+lower[i+4]*t*t;
  }
  return {x:axis(0),y:axis(1)};
}

// Two walking rows flank the original centre. Keep the end grain and
// handrails outside all three lines, even at the rotated crossing.
export const passingRows=creekDecks.flatMap(({x,y,length,vertical})=>
  [-4,4].map(d=>vertical?[x,y,x+d,y,x+d,y+length,x,y+length]:
    [x,y,x,y+d,x+length,y+d,x+length,y]));

export function creekTimber(c:C){
  for(const {x,y,length,vertical} of creekDecks){
    c.save();
    c.translate(x,y);
    if(vertical)c.rotate(Math.PI/2);
    const w=creekHalfWidth;
    c.fillStyle='#13284366';
    c.fillRect(vertical?3:-2,vertical?-w+2:-w+3,length+3,2*w+1);
    c.fillStyle='#473039';c.fillRect(0,-w,length,2*w);
    for(let i=0;i<length;i+=4){
      c.fillStyle=i%8?'#b97443':'#c38755';c.fillRect(i+.25,1-w,3.55,2*w-2);
      c.fillStyle='#ffce87';c.fillRect(i+.4,1-w,.6,2*w-2);
      for(const d of [-1,1]){
        c.fillStyle='#653a32';c.fillRect(i+1.6,d*(w-3),.85,.85);
      }
    }
    for(const d of [-1,1]){
      const v=d*w;
      c.fillStyle='#372c3b';c.fillRect(0,v-1.6,length,3.2);
      c.fillStyle='#a35637';c.fillRect(0,v-1,length,2);
      c.fillStyle='#ffe0a2';c.fillRect(0,v-1,length,.7);
      for(let j=0;j<=5;j++){
        const a=Math.round(j*length/5);
        c.fillStyle='#392d3b';c.fillRect(a-1.8,v-2,3.6,4);
        c.fillStyle='#ad6746';c.fillRect(a-1.15,v-1.5,2.3,3);
        c.fillStyle=j%5?'#f2b66e':'#ffedab';c.fillRect(a-1.15,v-1.5,2.3,1.4);
      }
    }
    c.restore();
  }
}

export function creekLife(c:C,t:number,night:number){
  c.save();
  for(const reach of [0,1] as const){
    const count=reach===0?36:14;
    for(let i=0;i<count;i++){
      const phase=(i/count+t*(reach===0 ? .045 : .14))%1;
      const p=creekPoint(reach,phase);
      const drift=Math.sin(i*17+t*.62)*6;
      const x=p.x+(reach?drift:0),y=p.y+(reach?0:drift);
      // The road hides the headwater and the lower stream at both tile joins.
      if(y<-183||y>-10||creekDecks.some(d=>d.vertical?
        Math.abs(x-d.x)<15:Math.abs(y-d.y)<15))continue;
      c.fillStyle=i%3?'#88dfed99':'#e0ffface';
      c.fillRect(x-1,y,reach?1.7:3.5,.75);
    }
  }
  if(night>.01)for(const {x,y,length,vertical} of creekDecks){
    for(const a of [0,length])for(const d of [-creekHalfWidth,creekHalfWidth])
      lamp(c,x+(vertical?-d:a),y+(vertical?a:d),11,night*.78);
  }
  c.restore();
}

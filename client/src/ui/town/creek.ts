import { deckLandings, deckRadius } from './deckProfile';
import { lamp } from '../../art/town/lamp';

type C=CanvasRenderingContext2D;
export const creekDecks=[
  {x:40,y:-44,length:56,vertical:false},
  {x:260,y:-184,length:56,vertical:true},
] as const;

const upper=[420,-194,378,-137,148,-203,90,-85] as const;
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

// A single distance axis through both bends keeps speed and direction continuous.
// Sample the curve once for the cached banks and moving surface highlights.
const current=(()=>{
  const samples=[{...creekPoint(0,0),distance:0}];
  for(const reach of [0,1] as const)for(let i=1;i<=128;i++){
    const p=creekPoint(reach,i/128),last=samples[samples.length-1];
    samples.push({...p,distance:last.distance+Math.hypot(p.x-last.x,p.y-last.y)});
  }
  return samples;
})();
const channelLength=current[current.length-1].distance;

export function creekSample(phase:number,offset:number){
  const distance=(phase-Math.floor(phase))*channelLength;
  let lo=0,hi=current.length-1;
  while(hi-lo>1){
    const mid=(hi+lo)>>1;
    if(current[mid].distance<distance)lo=mid;
    else hi=mid;
  }
  const a=current[lo],b=current[hi],span=b.distance-a.distance;
  const dx=(b.x-a.x)/span,dy=(b.y-a.y)/span;
  return {x:a.x+dx*(distance-a.distance)-dy*offset,
    y:a.y+dy*(distance-a.distance)+dx*offset,dx,dy};
}

// Start the wake where the current actually leaves each downstream rail.
// The horizontal span sits on a bend, so its midpoint is not the flow axis.
export const creekOutflows=creekDecks.map(({x,y,vertical,length})=>{
  const across=(p:{x:number,y:number})=>vertical?x-p.x:p.y-y;
  const edge=deckRadius(vertical)+5;
  const i=current.findIndex((p,i)=>{
    const along=vertical?p.y-y:p.x-x;
    return i>0 && along>=0 && along<=length && across(p)>=edge && across(current[i-1])<edge;
  });
  if(i<1)throw new Error('Creek misses the downstream rail at '+x+','+y);
  const a=current[i-1],b=current[i];
  return (a.distance+(b.distance-a.distance)*(edge-across(a))/(across(b)-across(a)))/channelLength;
});

// Hardware, glow and reflections share the same six post positions.
const postRun=(length:number,j:number)=>Math.round(j*length/5);
const litPost=(j:number)=>j===0||j===2||j===3||j===5;
export const creekLamps=creekDecks.flatMap(({x,y,length,vertical},deck)=>{
  const w=deckRadius(vertical);
  return [-w,w].flatMap(d=>[0,2,3,5].map(j=>{
    const a=postRun(length,j);
    return {x:x+(vertical?-d:a),y:y+(vertical?a:d),deck,j,d};
  }));
});

// Only downstream lamps above water make broken trails. Compute the
// lateral offset at the rail and follow that streamline around the bend.
export const creekReflections=creekLamps.flatMap(({x,y,j,d,deck})=>{
  if(d<0||j===0||j===5)return [];
  const start=creekOutflows[deck],p=creekSample(start,0);
  const offset=(y-p.y)*p.dx-(x-p.x)*p.dy;
  if(Math.abs(offset)>10)return [];
  return Array.from({length:9},(_,i)=>{
    const point=creekSample(start+i*1.25/channelLength,offset);
    return {...point,deck,i,phase:j*2+i*.85};
  }).filter(p=>!underDeck(p.x,p.y,4));
});

export function creekGlow(c:C,t:number,night:number,index:number){
  c.save();
  c.scale(2,2);
  for(const {x,y,j,deck} of creekLamps){
    if(index!==deck)continue;
    lamp(c,x,y,10,night*.78,j===2||j===3?'ice':'amber');
    c.fillStyle=j===2||j===3?'#d1ffff':'#fff0bb';
    c.globalAlpha=night;
    c.fillRect(x-1,y-.75,2,1.5);
    c.globalAlpha=1;
  }
  c.globalCompositeOperation='screen';
  for(const {x,y,i,phase,deck} of creekReflections){
    if(index!==deck)continue;
    const wave=Math.sin(t*4-phase);
    c.globalAlpha=night*(1-i/9)*(.48+.25*wave);
    c.fillStyle=i%3?'#51dcff':'#caffff';
    c.fillRect(x-1.3+.5*wave,y,2.6+wave,.65);
  }
  c.restore();
}

export function wakePoint(start:number,i:number,t:number){
  const cycle=(t*.54+i/6)%1;
  const drift=Math.sin(t*2.7+i*1.6);
  const p=creekSample(start+cycle*10/channelLength,drift*1.8+i%3-1);
  return {...p,alpha:Math.sin(Math.PI*cycle),width:3.5+drift+cycle*2};
}

export function underDeck(x:number,y:number,margin:number){
  return creekDecks.some(d=>{
    const along=d.vertical?y-d.y:x-d.x,across=d.vertical?x-d.x:y-d.y;
    return along>=-margin&&along<=d.length+margin&&Math.abs(across)<=deckRadius(d.vertical)+margin;
  });
}

export function creekMargins(c:C,trail:Path2D){
  c.save();
  c.lineWidth=28;
  // Short runs of sedges grow along the outside bank, never on a landing.
  for(const side of [-1,1])for(let i=0;i<94;i++){
    if(i%11>5)continue;
    const {x,y}=creekSample(i/94,side*(18+Math.sin(i*7)));
    const pt=new DOMPoint(x,y).matrixTransform(c.getTransform());
    if(y<-174||y>-19||underDeck(x,y,10)||c.isPointInStroke(trail,pt.x,pt.y))continue;
    c.fillStyle='#15395062';
    c.beginPath();c.ellipse(x,y,3,1.3,0,0,2*Math.PI);c.fill();
    if(i%4===0){
      c.fillStyle='#69736a';c.fillRect(x-2,y-2,4,2);
      c.fillStyle='#d5cc9c';c.fillRect(x-1.6,y-2.6,2.7,1);
      continue;
    }
    for(let j=-1;j<=1;j++){
      const h=3+Math.sin(i*3+j)*1.5;
      c.fillStyle='#325f43';c.fillRect(x+j*1.3,y-h,1.2,h);
      c.fillStyle=i%3?'#a7c753':'#eec060';c.fillRect(x+j*1.3,y-h,.8,1.4);
    }
  }
  c.restore();
}

// The bank disappears under the hillside sidewalk. Cut the opening
// from the actual swept bed, including the oblique angle of entry.
export function creekMouth(c:C){
  const lip=-184;
  let left=Infinity,right=-Infinity;
  for(const p of current){
    if(p.x<320 || Math.abs(p.y-lip)>13)continue;
    const run=Math.sqrt(13**2-(p.y-lip)**2);
    left=Math.min(left,p.x-run);
    right=Math.max(right,p.x+run);
  }
  const a=Math.floor(left),b=Math.ceil(right);
  c.save();
  c.fillStyle='#21334c';
  c.fillRect(a-5,lip-8,b-a+10,8);
  const shade=c.createLinearGradient(0,lip-5,0,lip+2);
  shade.addColorStop(0,'#102038');
  shade.addColorStop(1,'#18445b00');
  c.fillStyle=shade;c.fillRect(a,lip-5,b-a,7);
  for(const x of [a-5,b]){
    c.fillStyle='#333243';c.fillRect(x,lip-8,5,10);
    for(let i=0;i<3;i++){
      c.fillStyle=i%2?'#937965':'#ac9272';
      c.fillRect(x+.6,lip-7+i*3,3.8,2.4);
    }
  }
  c.fillStyle='#564742';c.fillRect(a-6,lip-9,b-a+12,3);
  c.fillStyle='#ebcc96';
  for(let x=a-6;x<b+6;x+=5)c.fillRect(x,lip-9,Math.min(4.6,b+6-x),1.6);
  c.restore();
}

export function creekTimber(c:C){
  // Clip the cast shadow of both decks to the flowing channel. Use the
  // same world-space light for the north-south and east-west crossings.
  c.save();
  c.beginPath();
  for(const {x,y,length,vertical} of creekDecks){
    const w=deckRadius(vertical);
    if(vertical)c.rect(x-w+4,y,2*w,length);
    else c.rect(x,y-w+4,length,2*w);
  }
  c.clip();
  c.strokeStyle='#1328437a';
  c.lineWidth=26;
  c.stroke(new Path2D(creekChannel));
  c.restore();
  for(const {x,y,length,vertical} of creekDecks){
    c.save();
    c.translate(x,y);
    if(vertical)c.rotate(Math.PI/2);
    const w=deckRadius(vertical);
    c.fillStyle='#29273547';
    c.fillRect(0,-w-1,length,2*w+2);
    deckLandings(c,length,vertical,true);
    c.fillStyle='#473039';c.fillRect(0,-w,length,2*w);
    for(let i=0;i<length;i+=4){
      c.fillStyle=i%8?'#b97443':'#c38755';c.fillRect(i+.25,1-w,3.55,2*w-2);
      c.fillStyle='#ffce87';c.fillRect(i+.4,1-w,.6,2*w-2);
      // Recesses between the joists and split grain on the longer boards.
      for(let j=0;j<3;j++){
        const b=(i*17+j*13)%(2*w-9);
        c.fillStyle=j===1?'#ffe3aa60':'#75383060';
        c.fillRect(i+1+((i+j)%3)*.65,b-w+3,.35,2+(i+j)%4);
      }
      for(const d of [-1,1]){
        c.fillStyle='#653a32';c.fillRect(i+1.6,d*(w-3),.85,.85);
      }
    }
    for(const d of [-1,1]){
      const v=d*w;
      c.fillStyle='#45203855';c.fillRect(0,v-d*3,length,d*2);
      c.fillStyle='#372c3b';c.fillRect(0,v-1.6,length,3.2);
      c.fillStyle='#a35637';c.fillRect(0,v-1,length,2);
      c.fillStyle='#ffe0a2';c.fillRect(0,v-1,length,.7);
      for(let j=0;j<=5;j++){
        const a=postRun(length,j);
        c.fillStyle='#392d3b';c.fillRect(a-1.8,v-2,3.6,4);
        c.fillStyle='#ad6746';c.fillRect(a-1.15,v-1.5,2.3,3);
        c.fillStyle='#f2b66e';c.fillRect(a-1.15,v-1.5,2.3,1.4);
        if(litPost(j)){
          c.fillStyle='#243043';c.fillRect(a-1.65,v-1.7,3.3,3.4);
          c.fillStyle=j===2||j===3?'#a2e3ed':'#ffde94';
          c.fillRect(a-1,v-1,2,2);
          c.fillStyle='#fff9dc';c.fillRect(a-1,v-1,1,.75);
        }
      }
    }
    c.restore();
  }
}

export function creekLife(c:C,t:number){
  c.save();
  for(let i=0;i<76;i++){
    const phase=i/76+t*17/channelLength;
    const {x,y,dx,dy}=creekSample(phase,Math.sin(i*17+t*.62)*7);
    if(y<-183||y>-10||underDeck(x,y,4))continue;
    const shimmer=.5+.5*Math.sin(i*13+t*2.7);
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    c.globalAlpha*=.28+.5*shimmer;
    c.fillStyle=i%3?'#8bdeed':'#e0fffa';
    c.fillRect(-1,0,1.6+2*shimmer,.65);
    if(i%4===0)c.fillRect(-2,1.4,1.6,.5);
    c.restore();
  }
  // Foreshorten each reflection across the current. Fade at the wrap
  // so highlights travel out from the timber without popping back.
  for(const start of creekOutflows)for(let i=0;i<6;i++){
    const {x,y,dx,dy,width,alpha}=wakePoint(start,i,t);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(-dx,dy));
    c.globalAlpha*=alpha;
    c.fillStyle=i%2?'#baf6fc99':'#92e8f4aa';
    c.fillRect(-width/2,0,width,.75);
    if(i%2)c.fillRect(-width*.3,1.3,width*.44,.5);
    c.restore();
  }
  c.restore();
}

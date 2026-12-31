import { groundPitch } from '../../art/town/projection';
import { lamp } from '../../art/town/lamp';
import { tideBridges } from './reservePlan';
import { coastalLeg, coastalPose } from './yacht';

// The outbound course crosses each latitude once. Mirror its clearance
// interval on the return leg, including the turn at the seaward berth.
function latitude(y:number){
  let lo=0,hi=coastalLeg-4;
  for(let i=0;i<24;i++){
    const mid=(lo+hi)/2;
    if(coastalPose(mid).y<y)lo=mid;else hi=mid;
  }
  return hi;
}
export const spans=tideBridges.map(([left,y,right])=>{
  const mid=(left+right)/2;
  // Allow the bow to clear the moving tip on the bend as well as
  // the fixed deck. The return journey needs the same margin.
  const start=latitude(y-46),end=latitude(y+52);
  const reverse=2*coastalLeg-4;
  return {left,right,mid,y,windows:[[start,end],[reverse-end,reverse-start]]};
});
export function liftState(span:typeof spans[number],clock:number){
  const period=2*coastalLeg;
  const phase=((clock%period)+period)%period;
  let gap=Infinity,closed=false;
  for(const [from,to] of span.windows){
    const until=(from-phase+period)%period;
    gap=Math.min(gap,until,(phase-to+period)%period);
    if(phase>=from&&phase<=to)gap=0;
    if(until<8)closed=true;
  }
  const u=Math.max(0,1-gap/2);
  return {lift:u*u*(3-2*u),closed:closed||gap<2.25};
}
export function tideTraffic(t:number){
  const gated=spans.filter(span=>liftState(span,t).closed);
  return (p:{x:number;y:number;route:number[]})=>gated.some(({mid,y})=>{
    if(Math.abs(p.y/2-y)>10)return false;
    const now=p.x/2-mid,next=p.route[0]/2-mid;
    // Keep both exits open to people already on the moving portion.
    return (now<=-signal&&next> -signal)||(now>=signal&&next<signal);
  });
}

type Brush=CanvasRenderingContext2D;
const hinge=38, signal=42;

// Leave the last ten units level with the path. Both lower approaches
// turn immediately, so no rail or raised lip should cross their mouths.
function fixedDeck(c:Brush,end:number){
  const run=end-hinge-7,count=Math.max(1,Math.round(run/4)),pitch=run/count;
  c.fillStyle='#513340';c.fillRect(hinge,-9,run,20);
  for(let i=0;i<count;i++){
    const u=hinge+i*pitch;
    c.fillStyle=i%2?'#c68450':'#d99b60';c.fillRect(u,-8,pitch-.35,16);
    c.fillStyle='#fed194';c.fillRect(u,-8,.75,16);
    c.fillStyle='#704337';
    for(const v of [-7,6])c.fillRect(u+pitch/2,v,.9,1);
  }
  // Scarf the outer boards into the path. Keep both turning corners open.
  for(let i=0;i<4;i++){
    const u=end-7+i*2,half=9-i*.5;
    c.fillStyle='#594237';c.fillRect(u,-half,2,2*half);
    c.fillStyle=i%2?'#e4b979':'#d99b60';c.fillRect(u,-half+.6,1.7,2*half-1.2);
    c.fillStyle='#ffe2a0';c.fillRect(u,-half+.6,.5,2*half-1.2);
    for(const d of [-1,1]){
      c.fillStyle='#775036';c.fillRect(u+.6,d*(half-2),.72,.7);
    }
  }
  const last=end-10;
  for(const v of [-9,9]){
    c.fillStyle='#2d263c';c.fillRect(signal,v-2,last-signal,3);
    c.fillStyle='#e3a15e';c.fillRect(signal,v-1.6,last-signal,1.3);
    c.fillStyle='#ffe0a2';c.fillRect(signal,v-1.6,last-signal,.5);
    for(let u=last;u>signal+3;u-=9){
      c.fillStyle='#32273c';c.fillRect(u-1.5,v-3,3,5);
      c.fillStyle='#995035';c.fillRect(u-1,v-2,2,3);
      c.fillStyle='#ffd28c';c.fillRect(u-1,v-2.8,2,1.2);
    }
  }
  // Brass grip strips mark the waiting line on the stationary part.
  for(const x of [signal+1,signal+2.6]){
    c.fillStyle='#ffde8c';c.fillRect(x,-7,.7,14);
  }
}

function bridgeLights(c:Brush,t:number,night:number,closed:boolean){
  const color=closed?'#ff6043':'#74ffc1';
  const power=closed ? .83+.17*Math.sin(t*7) : .8;
  for(const v of [-10,10]){
    c.fillStyle='#21293a';c.fillRect(signal-2,v-8,4,10);
    c.fillStyle='#778196';c.fillRect(signal-1,v-3,.9,4);
    c.fillStyle=color;c.fillRect(signal-1.6,v-7,3.2,3);
    c.fillStyle='#fff5ca';c.fillRect(signal-1.2,v-6.7,1.8,.7);
    lamp(c,signal,v-5.5,9,night*power,closed?'rose':'mint');
  }
  if(night<=0)return;
  // A short broken reflection on the channel side of each masonry pier.
  c.save();
  c.fillStyle=color;
  for(let i=0;i<6;i++){
    const wave=Math.sin(3*t+i*1.7);
    c.globalAlpha=night*power*(.54-.07*i);
    c.fillRect(30+wave,16+i*1.8,4+wave,.9);
  }
  c.restore();
}

export function paintLifts(c:Brush,t:number,night:number){
  for(const span of spans){
    const {mid,y,left,right}=span;
    const {lift,closed}=liftState(span,t);
    const angle=lift*1.46;
    const reach=hinge*Math.cos(angle),rise=hinge*Math.sin(angle)/groundPitch;
    c.save();c.translate(mid,y);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const end=side<0?mid-left:right-mid;
      // Project the shadow from the fixed pivot. Vary the tip with
      // height so the shadow no longer slides as a detached rectangle.
      c.save();
      c.translate(hinge,0);
      c.transform(-reach/hinge,rise*.29/hinge,0,1,0,0);
      for(let j=0;j<4;j++){
        c.fillStyle='#063c5517';
        c.fillRect(0,-5+j,hinge,18);
      }
      c.restore();
      // Fixed landings, masonry pivots and a hinged timber leaf.
      c.fillStyle='#303046';c.fillRect(34,-12,9,29);
      c.fillStyle='#867571';c.fillRect(35,-11,7,25);
      c.fillStyle='#eed1a1';c.fillRect(35,-11,7,2);
      // Project a short reflection below the footing, keeping both
      // ends inside the channel even where the bank turns inland.
      for(let j=0;j<4;j++){
        const drift=Math.sin(t*2.6+side+j*1.9);
        c.fillStyle=j%2?'#a4f3e7a6':'#17405d72';
        c.fillRect(hinge-10+drift*1.5,17+j*1.8,5+drift,.9);
      }
      fixedDeck(c,end);
      c.lineJoin='round';
      c.beginPath();c.moveTo(hinge,7);c.lineTo(hinge-reach,7-rise);
      c.lineTo(hinge-reach-3*lift,11-rise);c.lineTo(hinge,11);c.closePath();
      c.fillStyle='#955333';c.fill();c.strokeStyle='#35293a';c.lineWidth=1.3;c.stroke();
      c.save();c.translate(hinge,0);c.transform(-reach/hinge,-rise/hinge,0,1,0,0);
      c.fillStyle='#532f2a';c.fillRect(0,-10,hinge,19);
      for(let x=0;x<hinge;x+=3.8){
        c.fillStyle='#c77c48';c.fillRect(x,-8,3.4,16);
        c.fillStyle='#fec686';c.fillRect(x,-8,1,16);
      }
      for(const row of [-9,7]){
        c.fillStyle='#e7ad62';c.fillRect(0,row,hinge,1.3);
        for(let x=2;x<hinge;x+=11){
          c.fillStyle='#55333b';c.fillRect(x,row-3,2,5);
          c.fillStyle='#ffe296';c.fillRect(x,row-3,2,1.4);
        }
      }
      c.restore();
      // Riveted end caps and channel lights travel with the free end.
      // Keep their lenses round even when the raised boards are edge-on.
      if(lift>.01){
        c.save();
        c.globalAlpha*=lift;
        const tip=hinge-reach;
        for(const row of [-9,7]){
          const v=row-rise;
          c.fillStyle='#192940';c.fillRect(tip-1.6,v-1.6,3.2,3.4);
          c.fillStyle=side<0?'#ff7856':'#5cffc5';c.fillRect(tip-1,v-1,2,2);
          c.fillStyle='#fff7da';c.fillRect(tip-.7,v-.8,1,.65);
          lamp(c,tip,v,8,night*.92,side<0?'rose':'mint');
        }
        c.restore();
      }
      // The axle stays horizontal in screen space as the leaf rises.
      for(const row of [-10,10]){
        c.fillStyle='#18273b';c.fillRect(hinge-3,row-2,6,5);
        c.fillStyle='#547286';c.fillRect(hinge-2.5,row-1.6,5,3);
        c.fillStyle='#bdd5db';c.fillRect(hinge-2.5,row-1.6,5,.75);
        c.fillStyle='#ffc86b';c.fillRect(hinge-1,row-.8,2,2);
      }
      bridgeLights(c,t,night,closed);
      c.restore();
    }
    c.restore();
  }
}

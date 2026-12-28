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
  const start=latitude(y-37),end=latitude(y+52);
  const reverse=2*coastalLeg-4;
  return {left,right,mid,y,windows:[[start,end],[reverse-end,reverse-start]]};
});
export function liftState(span:typeof spans[number],clock:number){
  const period=2*coastalLeg;
  const phase=clock%period;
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
    return (now<=-42&&next> -42)||(now>=42&&next<42);
  });
}

export function paintLifts(c:CanvasRenderingContext2D,t:number){
  for(const span of spans){
    const {mid,y,left,right}=span;
    const {lift,closed}=liftState(span,t);
    const angle=lift*1.46;
    const reach=38*Math.cos(angle),rise=48*Math.sin(angle);
    c.save();c.translate(mid,y);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const end=side<0?mid-left:right-mid;
      c.fillStyle='#063c554d';c.fillRect(38-reach,1,reach+7,15);
      // Fixed landings, masonry pivots and a hinged timber leaf.
      c.fillStyle='#303046';c.fillRect(34,-12,9,29);
      c.fillStyle='#867571';c.fillRect(35,-11,7,25);
      c.fillStyle='#eed1a1';c.fillRect(35,-11,7,2);
      c.fillStyle='#513340';c.fillRect(38,-9,end-38,20);
      c.fillStyle='#d19960';c.fillRect(38,-8,end-38,16);
      for(let x=39;x<end;x+=4){
        c.fillStyle='#855034';c.fillRect(x,-8,.9,16);
        c.fillStyle='#fed194';c.fillRect(x+1,-8,.7,16);
      }
      c.lineJoin='round';
      c.beginPath();c.moveTo(38,7);c.lineTo(38-reach,7-rise);
      c.lineTo(38-reach-3*lift,11-rise);c.lineTo(38,11);c.closePath();
      c.fillStyle='#955333';c.fill();c.strokeStyle='#35293a';c.lineWidth=1.3;c.stroke();
      c.save();c.translate(38,0);c.transform(-reach/38,-rise/38,0,1,0,0);
      c.fillStyle='#532f2a';c.fillRect(0,-10,38,19);
      for(let x=0;x<38;x+=3.8){
        c.fillStyle='#c77c48';c.fillRect(x,-8,3.4,16);
        c.fillStyle='#fec686';c.fillRect(x,-8,1,16);
      }
      for(const row of [-9,7]){
        c.fillStyle='#e7ad62';c.fillRect(0,row,38,1.3);
        for(let x=2;x<38;x+=11){
          c.fillStyle='#55333b';c.fillRect(x,row-3,2,5);
          c.fillStyle='#ffe296';c.fillRect(x,row-3,2,1.4);
        }
      }
      c.restore();
      for(const v of [-10,10]){
        c.fillStyle='#21293a';c.fillRect(40,v-8,4,10);
        c.fillStyle=closed?'#ff6043':'#74ffc1';c.fillRect(40.4,v-7,3.2,3);
      }
      c.restore();
    }
    c.restore();
  }
}

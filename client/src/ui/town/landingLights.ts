import { facesDivider, quayMarkers } from './pierJoints';
import { poolLights } from './pierLife';
import { marinaLights, marinaExit, lightDeck } from './geography';
import { dividerLights, freightAt, ferryDecks, berthSide, quayHeader, quayWalks } from './quayPlan';
import { tools } from '../../world/render/drawingTools';
import { lamp } from './lamplight';
import { gangway } from './yacht';
import { pierCenters } from './marinaPlan';
import { resortSides } from './expansion';
import type { StreetLayer } from './frontage';

type C = CanvasRenderingContext2D;
type Landing = readonly [number, number, number];
const ink = '#182741';

// Each pair stands just outside the clear deck width. Place the shore end
// far enough down the pier to keep the 22-unit pennants clear of traffic.
export const pierEntrances: Landing[] = [
  ...marinaLights,
  [400,764,7],[1752,744,7],[3500,184,10],
  ...[...quayWalks,148].map(x => [x,quayHeader+28,7] as const),
  ...resortSides.map(([x,start]) => [x,start+8,10] as const),
  ...pierCenters.map(x => [x,181,10] as const),
  ...ferryDecks.map(({x,lightY,half}) => [x,lightY,half] as const),
];

// An arriving service releases people towards the shore. Only the
// final boarding interval leads out to the vessel.
export function ferrySignal(x:number,t:number){
  const ramp=gangway(t);
  return ramp?.x===x ? (ramp.leaving ? 1 : -1) : 0;
}

export function landingLights(): StreetLayer[] {
  const layers:StreetLayer[]=pierEntrances.map(([x,y,span]) => {
    const dryEntrance=resortSides.some(([cx,start])=>cx===x && y===start+8);
    const ferry = ferryDecks.find(deck => deck.x===x && deck.lightY===y);
    const water=y===quayHeader+28 ? berthSide(x) : 0;
    const sides=water?[water]:[-1,1];
    const open = (t:number) => ferry && ferrySignal(x,t)!==0;
    const accent = ferry ? '#d9513e' : x<300 ? '#dc8539' : '#1d857e';
    return {
      x:x*2, y:y*2,
      paint(c:C,t:number,_doors,night=0) {
        c.save();
        c.scale(2,2);
        c.translate(x,y);
        const { box } = tools(c);
        const boarding=open(t);
        const lens=ferry ? boarding?'#6affc0':'#ff995d' : '#ffdf86';
        if(ferry){
          const direction=ferrySignal(x,t);
          for(const [i,v] of ferry.guides.entries()){
            const active=direction && (Math.floor(t*9)-direction*i)%4===0;
            for(const sign of [-1,1]){
              const u=sign*(span-3);
              box(u-1.25,v-y-1.4,2.5,2.8,ink);
              box(u-.65,v-y-.8,1.3,1.6,active?'#eafff8':direction?'#43d9ac':'#df9753');
            }
          }
        }
        for(const side of sides){
          const u=side*span;
          box(u-2,0,6,2,'#19233c70');
          box(u-2,-6,4,7,ink);
          box(u-1.3,-5,2.6,5,'#995039');
          box(u-1.3,-5,1,5,'#e7a154');
          box(u-2,-2,4,1,'#ffde9a');
          box(u-2.5,-11,5,6,ink);
          box(u-1.6,-10,3.2,3.8,lens);
          box(u-1,-10,1,3,'#fffada');
          box(u-3,-12,6,1.3,ink);
          box(u-2,-13,4,1,accent);

          // The two eastern fingers share a narrow slot. Fly a single
          // pennant on the open side, clear of the shore and the other mast.
          if(x!==marinaExit.x && side===(x===716?-1:water||1)){
            c.save();c.translate(u,0);c.scale(side,1);c.translate(-u,0);
            box(u-.6,-21,1.2,9,ink);
            box(u-1,-22,2,2,'#ffda79');
            const wave=1.3*Math.sin(3*t+x);
            c.beginPath();
            c.moveTo(u,-20);
            c.quadraticCurveTo(u+4,-21-wave,u+10,-19+wave);
            c.lineTo(u+7,-17+wave*.6);
            c.lineTo(u+10,-14+wave);
            c.quadraticCurveTo(u+4,-16-wave,u,-15);
            c.closePath();
            c.fillStyle=boarding?'#40dbae':accent;
            c.fill();c.strokeStyle=ink;c.lineWidth=.65;c.stroke();
            box(u+1,-19,1,3,'#ffefbe');
            c.restore();
          }
          // The lantern reflects in the channel beside each piling.
          const planted=facesDivider(x,y,side);
          if(night>0 && !planted && x!==400 && !(x===marinaExit.x && side===1) && (!water || side===water) && !dryEntrance) for(let j=0;j<4;j++){
            const ripple=Math.sin(t*2.7+x+j*1.6);
            c.globalAlpha=night*(.32+.16*ripple);
            const centre=u+side*(water || ferry || x===1008 ? 7 : 3);
            box(centre-1.5+ripple,(ferry?.dir ?? 1)*(4+j*2),3+ripple,.8,lens);
          }
          c.globalAlpha=1;
        }
        c.restore();
      },
      glow(c,t,n) {
        const hue=ferry ? open(t)?'mint':'amber' : 'amber';
        for(const side of sides) lamp(c,2*(x+side*span),2*(y-8),18,n*(.76+.06*Math.sin(t*2+x)),hue);
      },
    };
  });
  for(const {lane,x,y} of dividerLights){
    // Use the same trolley position for the warning and its light pool.
    const near=(t:number)=>Math.abs(freightAt(lane,t).y-y)<14;
    layers.push({x:2*x,y:2*y,
      paint(c,t){
        c.fillStyle=ink;c.fillRect(2*x-2,2*y-4,4,8);
        c.fillStyle=near(t)?'#ff8437':'#9febff';c.fillRect(2*x-1,2*y-2,2,4);
      },
      glow(c,t,n){
        const warn=near(t);
        lamp(c,2*x,2*y,11,n*(warn?.82:.48),warn?'amber':'ice');
      },
    });
  }
  for(const x of [lightDeck.left,lightDeck.right]){
    const y=lightDeck.bottom-3.35;
    layers.push({x:2*x,y:2*y,paint(){},glow(c,t,n){
      lamp(c,2*x,2*y,18,n*.85);
      c.save();
      for(let i=0;i<7;i++){
        const wave=Math.sin(t*3+i*1.7+x);
        c.globalAlpha=n*(7-i)*(.064+.024*wave);
        c.fillStyle='#ffce7e';
        c.fillRect(2*x-4+wave*2,2*(lightDeck.bottom+4)+i*3,8+wave*3,1.5);
      }
      c.restore();
    }});
  }
  for(const {x,y} of quayMarkers){
    layers.push({x:2*x,y:2*y,
      paint(c){
        const {box}=tools(c);
        const u=x*2,v=y*2;
        box(u-4,v-1,10,3,'#22274166');
        box(u-3,v-8,6,9,ink);
        box(u-2,v-5,4,4,'#a05f3e');
        box(u-4,v-11,8,7,ink);
        box(u-3,v-10,6,4,'#ffc075');
        box(u-2,v-10,3,3,'#fff6ca');
        box(u-4,v-12,8,1,'#698090');
      },
      glow(c,t,n){lamp(c,2*x,2*y-8,17,n*.83,'amber');},
    });
  }
  for(const {x,y} of poolLights){
    layers.push({x:2*x,y:2*y,paint(){},glow(c,t,n){
      lamp(c,2*x,2*y,21,n*.78,'ice');
      c.save();
      for(let j=0;j<8;j++){
        const wave=Math.cos(t*3+j+x);
        c.globalAlpha=n*(1-j/8)*(.65+.25*wave);
        c.fillStyle='#adffff';
        c.fillRect(2*x-4+wave*2,2*y+4+j*2,8-j*.68,1.4);
      }
      c.restore();
    }});
  }
  return layers;
}

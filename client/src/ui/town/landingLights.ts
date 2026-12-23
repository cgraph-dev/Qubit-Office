import { lamp } from './lamplight';
import { gangway, landings } from './yacht';
import { docks } from './gardenWater';
import { resortSides } from './expansion';
import type { StreetLayer } from './frontage';

type C = CanvasRenderingContext2D;
type Landing = readonly [number, number, number];
const ink = '#182741';

// Each pair stands just outside the clear deck width. Place the shore end
// far enough down the pier to keep the 22-unit pennants clear of traffic.
export const pierEntrances: Landing[] = [
  [508,660,7],[540,660,7],[716,660,7],[736,668,7],[1008,752,7],
  [400,764,7],[1752,744,7],[3500,184,7],
  ...[72,148,240].map(x => [x,772,7] as const),
  ...resortSides.map(([x,start]) => [x,start+8,10] as const),
  ...docks.flatMap(([x,count]) => Array.from({length:count},(_,i) => [x+i*36,181,6] as const)),
  ...landings.map(([x,y],i) => [x,y+(i?6:-6),7] as const),
];

export function landingLights(): StreetLayer[] {
  return pierEntrances.map(([x,y,span]) => {
    const ferry = landings.some(([u]) => u===x);
    const open = (t:number) => ferry && gangway(t)?.x===x;
    const accent = ferry ? '#d9513e' : x<300 ? '#dc8539' : '#1d857e';
    return {
      x:x*2, y:y*2,
      paint(c:C,t:number,_doors,night=0) {
        c.save();
        c.scale(2,2);
        c.translate(x,y);
        const box=(a:number,b:number,w:number,h:number,tone:string)=>{
          c.fillStyle=tone;
          c.fillRect(a,b,w,h);
        };
        const boarding=open(t);
        const lens=ferry ? boarding?'#6affc0':'#ff995d' : '#ffdf86';
        for(const side of [-1,1]){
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
          if(side===1){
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
          }
          // The lantern reflects in the channel beside each piling.
          if(night>0 && x!==1008 && x!==4144) for(let j=0;j<4;j++){
            const ripple=Math.sin(t*2.7+x+j*1.6);
            c.globalAlpha=night*(.32+.16*ripple);
            box(u+side*3-1.5+ripple,4+j*2,3+ripple,.8,lens);
          }
          c.globalAlpha=1;
        }
        c.restore();
      },
      glow(c,t,n) {
        const hue=ferry ? open(t)?'mint':'amber' : 'amber';
        for(const side of [-1,1]) lamp(c,2*(x+side*span),2*(y-8),18,n*(.76+.06*Math.sin(t*2+x)),hue);
      },
    };
  });
}

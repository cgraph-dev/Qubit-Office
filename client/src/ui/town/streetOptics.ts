import { skyLight } from '../../world/render/skyLight';
import { currentWeather } from '../../world/climate';

type Light = ReturnType<typeof skyLight>;
type C = CanvasRenderingContext2D;
export type GroundPass = (c:C, light:Light, rain:boolean, t:number)=>void;

// The mask is the same stepped section used to reveal a followed agent.
// Keep the sun's projected length short enough for the compressed street plan.
export function castVector(light:Pick<Light,'progress'|'elevation'>,height:number){
  const reach=Math.min(56,height*(.18+.34*(1-light.elevation)));
  return [reach*Math.cos(Math.PI*light.progress),reach*(.42+.28*light.elevation)];
}

export function streetOptics(x:number,y:number,width:number,h:number,tiers:readonly number[][],
  sprite:HTMLCanvasElement,pad:number,
  source?:{left:number; sill:number; width:number; height:number; apron:number}):GroundPass {
  // Reverse the actual lower elevation once. Ripples sample horizontal
  // strips of this image, with the brightest reflection against the sill.
  const mirror=document.createElement('canvas');
  mirror.width=width;
  mirror.height=30;
  const g=mirror.getContext('2d')!;
  g.translate(0,30);
  g.scale(1,-1);
  if(source)g.drawImage(sprite,source.left,source.sill-source.height,source.width,source.height,0,0,width,30);
  else g.drawImage(sprite,pad,sprite.height-pad-30,width,30,0,0,width,30);
  const apron=source?.apron??40;
  // Keep the outside corners transparent. A continuous opaque backing
  // would leave a rectangular patch under stepped or recessed elevations.
  return (c,light,rain,t)=>{
    const m=c.getTransform(), px=m.e+x*m.a,py=m.f+y*m.d;
    if(px+(width+64)*m.a<0||px-(width+64)*m.a>c.canvas.width||
       py+62*m.d<0||py-64*m.d>c.canvas.height)return;
    c.save();
    c.translate(x,y);
    if(light.power>.01){
      c.beginPath();
      for(const [a,b,rise] of tiers){
        const [dx,dy]=castVector(light,2*(h+rise));
        const l=(a-50)*width/50,r=(b-50)*width/50;
        c.moveTo(l,-18);
        c.lineTo(r,-18);
        if(dx>0)c.lineTo(r+dx,dy-18); else c.lineTo(r,0);
        c.lineTo(r+dx,dy);
        c.lineTo(l+dx,dy);
        if(dx<0)c.lineTo(l+dx,dy-18);
        c.lineTo(l,0);
        c.closePath();
      }
      c.globalAlpha=.36*light.power;
      c.fillStyle='#14223e';
      c.fill();
    }
    const contact=c.createLinearGradient(0,-2,0,10);
    contact.addColorStop(0,'#1b153a99');
    contact.addColorStop(1,'#17234500');
    c.globalAlpha=1;
    c.fillStyle=contact;
    c.fillRect(-width*.94,-2,width*1.88,12);
    const dusk=1-Math.min(1,light.elevation*6);
    if(m.a>.23){
      const stretch=Math.min(1.26,(apron-2)/30);
      const spill=c.createRadialGradient(0,4,0,0,4,24);
      spill.addColorStop(0,'#ffb551');spill.addColorStop(1,'#ffcd7000');
      c.globalCompositeOperation='screen';
      c.globalAlpha=.35*dusk;
      c.fillStyle=spill;c.fillRect(-24,0,48,Math.min(28,apron));
      c.globalCompositeOperation='source-over';
      for(let j=0;j<(rain?30:10);j+=2){
        c.globalAlpha=rain ? .58*(1-j/30)**1.15:(.11+.08*dusk)*(1-j/10);
        const shift=Math.sin(j*4+x+t*2.7)*(.3+j*.08);
        c.drawImage(mirror,0,j,width,2,-width+shift,2+j*stretch,width*2,2*stretch+.08);
      }
    }
    c.restore();
  };
}

export function paintStreetOptics(c:C,passes:GroundPass[],solar:number,t:number,weather=currentWeather()){
  const light=skyLight(solar,weather);
  for(const paint of passes)paint(c,light,weather==='rain',t);
}

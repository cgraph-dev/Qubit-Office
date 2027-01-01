import { skyLight } from '../../world/render/skyLight';
import { currentWeather } from '../../world/climate';

type Light = ReturnType<typeof skyLight>;
type C = CanvasRenderingContext2D;
export type GroundPass = (c:C, light:Light, rain:boolean, t:number, view?:DOMMatrix)=>void;

// The mask is the same stepped section used to reveal a followed agent.
// Keep the sun's projected length short enough for the compressed street plan.
export function castVector(light:Pick<Light,'progress'|'elevation'>,height:number){
  const reach=Math.min(56,height*(.18+.34*(1-light.elevation)));
  return [reach*Math.cos(Math.PI*light.progress),reach*(.42+.28*light.elevation)];
}

type ElevationCrop = {
  // Source pixels are independent of plan units and the camera scale.
  left:number; sill:number; width:number; height:number;
  apron:number; deckHalf?:number;
};
type Sprite = HTMLCanvasElement | (()=>HTMLCanvasElement);

// For 4x elevation caches with a centred facade. Only sample above the
// threshold, never the padded margins, projected steps or foreground art.
export function elevationCrop(width:number,origin:number,sill:number,apron:number):ElevationCrop {
  return {left:4*(origin-width/2),sill:4*sill,width:4*width,height:4*Math.min(30,sill),apron};
}

function reflectedFace(sprite:Sprite,width:number,pad:number,source?:ElevationCrop){
  const image=typeof sprite==='function' ? sprite() : sprite;
  const mirror=document.createElement('canvas');
  mirror.width=width;
  mirror.height=30;
  const g=mirror.getContext('2d')!;
  g.translate(0,30);
  g.scale(1,-1);
  if(source)g.drawImage(image,source.left,source.sill-source.height,source.width,source.height,0,0,width,30);
  else g.drawImage(image,pad,image.height-pad-30,width,30,0,0,width,30);
  return mirror;
}

export function streetOptics(x:number,y:number,width:number,h:number,tiers:readonly number[][],
  sprite:Sprite,pad:number,source?:ElevationCrop):GroundPass {
  // Avoid allocating off-screen shop elevations during map construction.
  let mirror:HTMLCanvasElement|undefined;
  const apron=source?.apron??40;
  // Keep the outside corners transparent. A continuous opaque backing
  // would leave a rectangular patch under stepped or recessed elevations.
  return (c,light,rain,t,m=c.getTransform())=>{
    const px=m.e+x*m.a,py=m.f+y*m.d;
    if(px+(width+64)*m.a<0||px-(width+64)*m.a>c.canvas.width||
       py+62*m.d<0||py-64*m.d>c.canvas.height)return;
    c.save();
    c.translate(x,y);
    if(source?.deckHalf!==undefined){
      c.beginPath();
      c.rect(-source.deckHalf,-18,source.deckHalf*2,18+apron);
      c.clip();
    }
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
      mirror??=reflectedFace(sprite,width,pad,source);
      const stretch=Math.min(1.26,(apron-2)/30);
      if(dusk>0){
        const radius=Math.min(24,width*.75,apron-4);
        const spill=c.createRadialGradient(0,4,0,0,4,radius);
        spill.addColorStop(0,'#ffb551');spill.addColorStop(1,'#ffcd7000');
        c.globalCompositeOperation='screen';
        c.globalAlpha=.35*dusk;
        c.fillStyle=spill;c.fillRect(-radius,0,2*radius,radius+4);
        c.globalCompositeOperation='source-over';
      }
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
  const view=c.getTransform();
  for(const paint of passes)paint(c,light,weather==='rain',t,view);
}

// Small open structures need the actual silhouette. A solid tower footprint
// would cast a wall across the opening between posts. Work in world units
// relative to the feet and share the tinted mask between identical stalls.
const masks=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
function shadeOf(image:HTMLCanvasElement){
  let shade=masks.get(image);
  if(!shade){
    shade=document.createElement('canvas');
    shade.width=image.width;
    shade.height=image.height;
    const g=shade.getContext('2d')!;
    g.drawImage(image,0,0);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#14223e';
    g.fillRect(0,0,image.width,image.height);
    masks.set(image,shade);
  }
  return shade;
}

// Project a point at height z to (x + dx*z/h, dy*z/h). The sill remains
// fixed even when the sun crosses the roof at noon.
export function shelterOptics(x:number,y:number,width:number,height:number,apron:number,
  shell:()=>HTMLCanvasElement,below=0):GroundPass {
  return (c,light,rain,t,m=c.getTransform())=>{
    const px=m.e+x*m.a,py=m.f+y*m.d;
    const reach=width/2+56;
    if(px+reach*m.a<0||px-reach*m.a>c.canvas.width||py+40*m.d<0||py-2*m.d>c.canvas.height)return;
    const image=shell();
    const sill=image.height*height/(height+below);
    c.save();
    c.translate(x,y);
    if(light.power>.01){
      const [dx,dy]=castVector(light,height);
      c.save();
      c.transform(1,0,-dx/height,-dy/height,0,0);
      c.globalAlpha=.4*light.power;
      c.drawImage(shadeOf(image),0,0,image.width,sill,-width/2,-height,width,height);
      c.restore();
    }
    // A short second projection anchors just the feet, including at night.
    c.globalAlpha=.28;
    c.drawImage(shadeOf(image),0,sill*.86,image.width,sill*.14,-width/2,-1,width,4);
    if(rain&&m.a>.23){
      const depth=Math.min(apron,height*.45);
      c.scale(1,-1);
      for(let j=0;j<10;j++){
        const phase=j/10;
        c.globalAlpha=.46*(1-phase)**1.4;
        const ripple=Math.sin(x+t*2.7+j*3)*phase*2;
        c.drawImage(image,0,sill*(9-j)/10,image.width,sill/10,
          -width/2+ripple,-(j+1)*depth/10,width,depth/10+.08);
      }
    }
    c.restore();
  };
}

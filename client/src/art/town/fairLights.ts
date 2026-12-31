import { carouselBase, carouselEave, tossBase, fairgroundAt, wheelCars, exposedBulbs, swingDeck, transferLights, wheelCentre } from './rides';

type C=CanvasRenderingContext2D;
const palette=['#ff648a','#68f5ff','#ffd26b','#c694ff'];

// Landscape units, local to the parent fixture. Keep each glow on the
// same side of passing visitors as the hardware that emits it.
export function bulb(c:C,x:number,y:number,i:number,t:number,night=0,size=1){
  if(night<=.01)return;
  c.save();
  c.translate(x,y);
  c.scale(size,size);
  c.globalCompositeOperation='lighter';
  c.globalAlpha*=night*(.72+.28*Math.cos(t*3.6-i*.72));
  const color=palette[i%4];
  for(const [r,tint] of [[4,color+'28'],[2.2,color+'64'],[1,'#fffada']] as const){
    c.fillStyle=tint;
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  }
  c.restore();
}

export function spill(c:C,x:number,y:number,w:number,h:number,color:string,strength:number){
  if(strength<=.01)return;
  c.save();
  c.translate(x,y);c.scale(w,h);
  c.globalCompositeOperation='screen';
  c.globalAlpha*=strength;
  const pool=c.createRadialGradient(0,0,0,0,0,1);
  pool.addColorStop(0,color);pool.addColorStop(1,color+'00');
  c.fillStyle=pool;c.fillRect(-1,-1,2,2);
  c.restore();
}

export const boardingDecks=[
  [181,-72,54,10],[258,-43,46,10],[355,swingDeck.rest-9,30,16],[398,-71,40,17],
] as const;

export const aprons=[
  [208,-61,32,'#ffb04e'],[wheelCentre.x,-34,29,'#57d6ff'],
  [336,-43,18,'#ff648a'],[370,swingDeck.rest,19,'#64ddfc'],[418,-56,24,'#ffc056'],
] as const;

export function fairFloor(c:C,t:number,night:number){
  if(night<=.01)return;
  for(const [x,y,w,color] of aprons)spill(c,x,y,w,10,color,night*.54);
  for(const [x,y,w] of boardingDecks){
    for(const u of [x+1,x+w-1]){
      spill(c,u,y+1,6,9,'#ffb243',night*.56);
      bulb(c,u,y-3,1,t,night,.83);
    }
  }
  transferLights.forEach((x,i)=>{
    spill(c,x,-32,7,5,palette[i%4],night*(.23+.07*Math.sin(t*3-i)));
    bulb(c,x,-30.5,i,t,night,.86);
  });
}

// Disjoint silhouettes for the city tint. Keep the gaps between rides dark.
let mask:Path2D|undefined;
export function fairExposure(c:C,t:number,other?:Path2D){
  const m=c.getTransform();
  if(348*m.a+m.e>c.canvas.width||888*m.a+m.e<0||m.f-60*m.d<0||m.f-240*m.d>c.canvas.height)return other;
  if(!mask){
    const shapes=new Path2D('M354 -95L370 -109L387 -95V-92H354Z');
    const {x,y}=carouselBase,edge=y+carouselEave;
    shapes.moveTo(x-30,edge);
    shapes.lineTo(x,edge-14);shapes.lineTo(x+30,edge);
    shapes.quadraticCurveTo(x,edge+8,x-30,edge);
    shapes.closePath();
    shapes.moveTo(wheelCentre.x+9,wheelCentre.y);
    shapes.arc(wheelCentre.x,wheelCentre.y,9,0,Math.PI*2);
    shapes.roundRect(320,-70,32,16,3);
    shapes.rect(398,-91,33,3);
    shapes.rect(tossBase.x-16,tossBase.y-15,29,15);
    shapes.rect(tossBase.x-6,tossBase.y+2,12,5);
    mask=new Path2D();
    mask.addPath(shapes,{a:2,d:2});
  }
  const combined=new Path2D(mask);
  if(other)combined.addPath(other);
  // Only illuminated fittings interrupt the night tint. A solid disc would
  // light the grass through the spokes. Keep the cutouts disjoint for evenodd.
  const cars=wheelCars(fairgroundAt(t).cabins);
  for(const car of cars){
    combined.rect(2*(wheelCentre.x+car.x-7),2*(wheelCentre.y+car.y-5),28,26);
  }
  for(const light of exposedBulbs(cars)){
    const x=2*(wheelCentre.x+light.x),y=2*(wheelCentre.y+light.y);
    combined.moveTo(x+2,y);
    combined.arc(x,y,2,0,Math.PI*2);
  }
  return combined;
}

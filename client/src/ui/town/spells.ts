import {SEAT_DROP} from '../../art/character/render';
import {reactionFx} from './wetPixels';
import { impactDebris, impacts } from './spellImpact';
import frames from '../../assets/spells/frames.json';
import {contactTime, spellSeconds} from '../../audio/spells';

const bursts = {
  spark:'lightning', stone:'impact', ice:'ice', ember:'explosion', steel:'impact',
  star:'sparkle', void:'lightning', leaf:'heal', feather:'sparkle', petal:'heal',
} as const;

const sheets = new Map<number,HTMLImageElement>();
export function spellSheet(id:number) {
  const spec = frames[id-1];
  if (!spec) return;
  let image = sheets.get(id);
  if (!image) {
    image = new Image();
    image.decoding='async';
    image.src=new URL(`../../assets/spells/${spec.name}.png`,import.meta.url).href;
    // Keep at most three decoded sheets even after browsing the entire bag.
    if (sheets.size>=3) sheets.delete(sheets.keys().next().value!);
    sheets.set(id,image);
  }
  return image;
}

export function paintSpell(c:CanvasRenderingContext2D,id:number,color:string,
  x:number,y:number,age:number,still:boolean,seated=false) {
  const spec=frames[id-1];
  if (!spec || age<0 || age>=spellSeconds) return;
  const image=spellSheet(id);
  const time=still ? contactTime+.08 : age;
  const frame=Math.min(29,Math.floor(30*time/spellSeconds));
  const hit=time-contactTime;
  const fade=Math.min(1,(spellSeconds-time)*5);
  const travel=Math.min(1,time/contactTime);
  // y is the standing torso, 16 px above the feet. Only airborne
  // layers follow a seated torso. Ground cracks, ice and dust stay put.
  const torso=y+(seated?SEAT_DROP:0);
  const tx=x*travel,ty=torso*travel-Math.sin(travel*Math.PI)*(id>=13&&id<=16?0:8);
  c.save();
  c.globalAlpha*=fade;
  // A dye-colored cast leaves the player's hand, then illuminates the ground.
  const radius=hit<0 ? 8+travel*6 : 12+28*Math.exp(-hit*4);
  const light=c.createRadialGradient(tx,ty,0,tx,ty,radius);
  light.addColorStop(0,color+'c0');
  light.addColorStop(1,color+'00');
  c.fillStyle=light;
  c.globalCompositeOperation='lighter';
  c.fillRect(tx-radius,ty-radius,radius*2,radius*2);
  if(hit<0) for(let j=0;j<9;j++){
    const u=Math.max(0,travel-j*.024);
    const altitude=(id>=13&&id<=16?0:8)*Math.sin(u*Math.PI);
    c.fillStyle=j<2?'#ffffff':color;
    c.fillRect(x*u-1,torso*u-altitude-1,3-j*.25,3-j*.25);
  }
  c.globalCompositeOperation='source-over';
  if(hit>=0&&!still){
    c.save();
    // The effect origin is the torso. Ground effects need to land at the feet.
    c.translate(x,y+16);
    impactDebris(c,spec.name,color,hit,id);
    c.restore();
  }
  if(image?.complete&&image.naturalWidth){
    const {w,h,x:ox,y:oy}=spec;
    const blade=id>=5&&id<=8;
    const scale=blade ? .75 : .68;
    const airborne=[1,13,15,18].includes(id);
    const anchorX=blade&&id!==8 ? x*.22 : x;
    const anchorY=blade ? torso*.22+18 : airborne ? torso : y+15;
    c.imageSmoothingEnabled=false;
    c.drawImage(image,(frame%6)*w,Math.floor(frame/6)*h,w,h,
      anchorX-ox*scale,anchorY-oy*scale,w*scale,h*scale);
  }
  // The secondary burst follows the contact, after the primary flash.
  if(!still&&hit>=.09){
    const material=impacts[spec.name as keyof typeof impacts];
    const burst=bursts[material];
    const ground=burst==='ice'||burst==='heal'||burst==='explosion';
    reactionFx(c,burst,x,ground?y+12:torso,hit-.09,spellSeconds-contactTime-.09,1.15);
  }
  c.restore();
}

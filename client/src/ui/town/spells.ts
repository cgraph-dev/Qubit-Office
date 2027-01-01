import frames from '../../assets/spells/frames.json';
import {contactTime, spellSeconds} from '../../audio/spells';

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
  x:number,y:number,age:number,still:boolean) {
  const spec=frames[id-1];
  const image=spellSheet(id);
  if (!spec || age<0 || age>=spellSeconds) return;
  const time=still ? .38 : age;
  const frame=Math.floor(30*time/spellSeconds);
  const hit=time-contactTime;
  const fade=Math.min(1,(spellSeconds-time)*5);
  const travel=Math.min(1,time/contactTime);
  const tx=x*travel,ty=y*travel-Math.sin(travel*Math.PI)*(id>=13&&id<=16?0:8);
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
    c.fillRect(x*u-1,y*u-altitude-1,3-j*.25,3-j*.25);
  }
  c.globalCompositeOperation='source-over';
  // Shallow fissures and ballistic fragments are local VFX only. No collision
  // or world mutation, and no extra terrain buffers left after a cast.
  if(hit>=0&&!still){
    c.save();
    c.translate(x,y);
    for(let i=0;i<12;i++){
      const angle=i*2.4+id;
      const dx=Math.cos(angle),dy=Math.sin(angle)*.42;
      const d=(10+(i*7)%17)*Math.min(1,hit*8);
      if(i%2===0){
        c.strokeStyle='#352341a8';
        c.beginPath();c.moveTo(0,0);c.lineTo(dx*d*.45+2,dy*d*.55-1);c.lineTo(dx*d,dy*d);c.stroke();
      }
      const u=hit/(.36+.07*(i%5));
      if(u>=1)continue;
      const px=dx*d*u,py=dy*d*u;
      c.fillStyle='#241f3650';c.fillRect(px,py,3,1);
      const high=py-4*u*(1-u)*(8+i%4*4);
      c.fillStyle=i%3?'#443650':color;c.fillRect(px,high,3,3);
      c.fillStyle=i%3?color:'#fff1d2';c.fillRect(px,high,2,1);
    }
    c.restore();
  }
  if(image?.complete&&image.naturalWidth){
    const {w,h,x:ox,y:oy}=spec;
    const blade=id>=5&&id<=8;
    const scale=blade ? .75 : .68;
    const airborne=[1,13,15,18].includes(id);
    const anchorX=blade&&id!==8 ? x*.22 : x;
    const anchorY=blade ? y*.22+18 : y+(airborne?0:15);
    c.imageSmoothingEnabled=false;
    c.drawImage(image,(frame%6)*w,Math.floor(frame/6)*h,w,h,
      anchorX-ox*scale,anchorY-oy*scale,w*scale,h*scale);
  }
  c.restore();
}

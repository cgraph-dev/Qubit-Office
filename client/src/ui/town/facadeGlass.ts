import { paintedLights, windowFrame } from './windowFrame';
import { finishes, type Finish } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';

type C = CanvasRenderingContext2D;

// A recessed enamel tile with the same seven-pixel inlay as the rooms.
export function enamel(c:C, style:Finish, x:number, y:number) {
  const [ink, face, gold, light] = finishes[style];
  c.fillStyle=ink;
  c.fillRect(x-6,y-6,12,12);
  c.fillStyle=gold;
  c.fillRect(x-5,y-5,10,10);
  c.fillStyle=face;
  c.fillRect(x-4,y-4,8,8);
  // Bevel and fasteners stay outside the seven-unit enamel field.
  c.fillStyle='#fff9db';
  c.fillRect(x-5,y-5,10,.5);
  c.fillRect(x-5,y-5,.5,10);
  c.fillStyle='#170f3388';
  c.fillRect(x+4,y-4,1,9);
  c.fillRect(x-4,y+4,8,1);
  c.fillStyle=ink;
  for(const u of [-4.5,4.5])for(const v of [-4.5,4.5])c.fillRect(x+u-.25,y+v-.25,.5,.5);
  motif(c,style,x-3.5,y-3.5,light);
}

function sweeping(phase:number){
  const sweep=(phase%8)*.6-1;
  return sweep>=-.5 && sweep<=1.4;
}

// Draw only the inside of a pane. Leave its mullions and sill in front.
export function glazing(c:C,x:number,y:number,w:number,h:number,phase:number,night:number) {
  const sweep = (phase % 8) * 0.6 - 1;
  if (night <= 0 && !sweeping(phase)) return;
  c.save();
  if (night > 0) {
    c.globalAlpha *= night * (.66 + .09 * Math.sin(phase*1.3));
    c.fillStyle='#ffb456';
    c.fillRect(x,y,w,h);
    c.fillStyle='#fff3be';
    c.fillRect(x,y,w,h*.36);
  } else {
    c.beginPath();
    c.rect(x,y,w,h);
    c.clip();
    const u=x+w*sweep;
    c.fillStyle='#e7ffff52';
    c.beginPath();
    c.moveTo(u,y);
    c.lineTo(u+w*.32,y);
    c.lineTo(u-w*.08,y+h);
    c.lineTo(u-w*.4,y+h);
    c.fill();
  }
  c.restore();
}

export function sconce(c:C,x:number,y:number,night:number) {
  c.fillStyle='#231d38';
  c.fillRect(x-2.5,y-4,5,8);
  c.fillStyle='#966041';
  c.fillRect(x-2,y-3.5,4,7);
  c.fillStyle='#38273a';
  c.fillRect(x-2,y-2.6,4,5.2);
  c.fillStyle='#edb36b';
  c.fillRect(x-3,y-3.5,6,1);
  c.fillRect(x-2.5,y+2.5,5,.75);
  c.fillStyle=night>.15?'#ffcd6c':'#d69252';
  c.fillRect(x-1.5,y-2,3,4);
  c.fillStyle=night>.15?'#fffbd9':'#ffe6ae';
  c.fillRect(x-1.25,y-2,1.8,3.55);
  c.fillRect(x-2.7,y-3.5,4,.35);
  c.fillStyle='#613e3f';
  c.fillRect(x-.17,y-2,.34,4);
}

// Small shopfronts have no room sprite. Paint the entire opening on the
// street layer so the moving highlight cannot wash over the joinery.
export function shopWindow(c:C,x:number,y:number,w:number,h:number,phase:number,night:number){
  windowFrame(c,'shop',x,y,w,h,(u,v,width,height)=>{
    c.fillStyle='#325a74';
    c.fillRect(u,v,width,height);
    c.fillStyle='#78b3bf';
    c.fillRect(u,v,width,height*.3);
    c.fillStyle='#aadfe755';
    c.fillRect(u+width*.1,v,width*.12,height);
    glazing(c,u,v,width,height,phase,night);
  });
}

// Keep one continuous sweep across the entire display while shielding its
// bars. Reuse the local mask for all instances of the same shop module.
export function displayGlazing(id:string,w:number,h:number){
  const lights=paintedLights(id,w,h);
  return (c:C,x:number,y:number,phase:number,night:number)=>{
    if(night<=0 && !sweeping(phase))return;
    c.save();
    c.beginPath();
    for(const light of lights)c.rect(x+light.x,y+light.y,light.w,light.h);
    c.clip();
    glazing(c,x,y,w,h,phase,night);
    c.restore();
  };
}

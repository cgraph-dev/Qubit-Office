import { metres, cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { gable, ledge, returns } from '../../art/town/roofForms';
import { tools } from '../../world/render/drawingTools';
import type { Dir, Pose } from '../../art';
import { expanded } from './expansion';
import { streetRoom } from './streetRooms';
import { paintedLights, windowFrame } from './windowFrame';
import { glazing } from './facadeGlass';
import { masonry } from './materials';

type C=CanvasRenderingContext2D;
const ink='#382637', cream='#ffedc5';
const paneWidth=19,paneHeight=17;
const barnLights=paintedLights('farm',paneWidth,paneHeight);
const [,,width,height]=expanded.farm;
export const barn={
  centre:287, sill:119,
  width:metres(3.6)*384/(width*cityScale.plan),
  height:metres(3.1)*224/(height*cityScale.plan*groundPitch),
  glassTop:64, windows:[233,321], lanterns:[229,345],
} as const;

// Recess the service doors into the walls so the leaves never cross the glass.
export function barnWall(c:C){
  const {box}=tools(c);
  const {centre,sill,width,height}=barn;
  const top=sill-height;
  box(222,47,131,72,ink);
  box(224,49,127,68,'#ce4d35');
  for(let x=225;x<350;x+=5){
    box(x,50,1,65,'#82323a');
    box(x+1,50,.6,65,'#e38155');
  }
  returns(c,222,52,131,66,8);
  box(223,98,128,20,'#a97657');
  masonry(c,223,98,128,20,4);
  gable(c,215,3,145,55,'#396899','#192e55','#a23f36',cream,12);
  for(const x of [224,348])box(x,58,3,59,cream);
  const view=streetRoom('farm','window');
  const y=barn.glassTop;
  for(const [i,x] of barn.windows.entries()){
    box(x-2,y-2,23,21,ink);
    box(x-1,y-1,21,19,cream);
    windowFrame(c,'farm',x,y,paneWidth,paneHeight,(u,v,w,h)=>{
      c.drawImage(view,i*view.width/2,0,view.width/2,view.height,u,v,w,h);
    });
    box(x-3,y+18,25,2,'#edc78d');
    for(const u of [x-6,x+21]){
      box(u,y-1,4,19,ink);
      box(u+1,y,2,17,'#29617c');
      for(let j=1;j<17;j+=3)box(u+1,y+j,2,1,'#79bbcd');
    }
    ledge(c,x-5,y-3,29,4,'#285275',cream);
  }
  for(const x of barn.lanterns){
    box(x-3,58,6,9,ink);
    box(x-2,59,4,6,'#ffb453');
    box(x-1,60,2,5,cream);
    box(x-4,57,8,2,'#eab459');
  }
  box(centre-width/2-4,top-5,width+8,height+5,ink);
  box(centre-width/2-3,top-3,width+6,height+3,cream);
  c.drawImage(streetRoom('farm','door'),centre-width/2,top,width,height);
  ledge(c,261,top-5,52,9,'#3e5b64',cream);
  for(let x=265;x<312;x+=7)box(x,top-4,2,1,'#ffcb78');
  for(const x of [262,309]){
    box(x,top,3,height,ink);
    box(x+1,top,1,height,'#ffbb7d');
  }
  box(286,7,2,14,ink);
}

export function feedingAt(t:number){
  const phase=t%12;
  const ease=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
  const travel=ease(Math.min(phase-2,8-phase)/2);
  return {
    open:ease(Math.min(phase-1,9-phase)),
    feet:barn.sill-12+29*travel,
    feeding:phase>=4 && phase<6,
    returning:phase>=6,
  };
}

// The daytime sweep and the late night pass use the very same clear
// rectangles, leaving both sash rails, the centre bar and shutters solid.
export function lightBarnGlass(c:C) {
  c.fillStyle='#ffcd7899';
  for(const x of barn.windows)for(const pane of barnLights)
    c.fillRect(x+pane.x,barn.glassTop+pane.y,pane.w,pane.h);
}

export function feedingRound(c:C,t:number,actor:(x:number,y:number,pose:Pose,dir:Dir,seed:number)=>void){
  const {box,stroke}=tools(c);
  const {centre,sill,width,height}=barn;
  const {open,feet,feeding,returning}=feedingAt(t);
  // Reflect the sky within the upper lights, clear of the meeting rail.
  for(const x of barn.windows)for(const pane of barnLights)
    if(pane.y===barnLights[0].y)
      glazing(c,x+pane.x,barn.glassTop+pane.y,pane.w,pane.h,t+x*.07,0);
  c.save();
  c.translate(centre,sill);
  c.beginPath();
  c.rect(-width/2,-height,width,height+23);
  c.clip();
  if(open>0)actor(0,feet-sill,feeding?'use':open<1?'stand':'walk',returning?'up':'down',276);
  if(open<1)for(const side of [-1,1]){
    c.save();
    c.scale(side*width/40,height/40);
    c.translate(open*20,-40);
    box(0,0,20,40,ink);
    box(1,1,18,38,'#9b3932');
    for(let i=2;i<19;i+=4){
      box(i,1,1,38,'#713030');
      box(i+1,1,.6,38,'#c55d40');
    }
    stroke('M2 4L18 36M2 36L18 4',1.8,cream);
    for(const y of [2,36]){
      box(1,y,18,2,cream);
      box(14,y,6,2,ink);
      box(16,y,1,1,'#ffbc5f');
    }
    box(1,16,3,8,ink);
    box(2,17,1,6,'#ffc471');
    c.restore();
  }
  c.restore();
  if(feeding)for(let i=0;i<8;i++){
    const f=(t*1.6+i/8)%1;
    box(centre+7+f*(16+i),feet-10+f*8-6*Math.sin(f*Math.PI),1.6,1.3,'#ffdf76');
  }
}

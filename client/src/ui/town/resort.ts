import { elevationCrop, streetOptics } from './streetOptics';
import { deckThreshold } from './deckThreshold';
import { windowFrame } from './windowFrame';
import { groundPitch } from '../../art/town/projection';
import { roofFixture, roofGallery, returnWall, streetJoin } from './blockDepth';
import { drawElevation, beginWindows, recessedSash, paintWindows } from './windows';
import { masonry } from './materials';
import { entranceSteps } from '../../art/town/forecourt';
import { streetRoom } from './streetRooms';

import { streetDoor } from './automaticDoor';
import { furnish } from './courtyardFurniture';
import { wovenRunner } from './wovenRunner';
import { shopAxes, shopBenches, deckBenches, beachMats, terrace, terraceLights, swimMarkers, beachTide, wingLights, suiteBays, roofHalf, suiteRise, seafront, shopEntry, deckY, pierX, shopPassages, shoreLoops, shoreY, pierLights, shops, shades, tasselOffset } from './resortLayout';
import { enamel, displayGlazing, sconce } from './facadeGlass';
import type { StreetLayer } from './frontage';
import { finishes } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';
import { mulberry32 } from '../../../../shared/hash';
import { tools } from '../../world/render/drawingTools';
import { bed } from '../../art/town/horticulture';
import { crown, lanternDome, gable, frontLedge, ledge } from '../../art/town/roofForms';
import { groundFinish, lotFloor } from '../../art/town/surfaces';
import { expanded, beachGates } from './expansion';
import { coconut } from './palm';

type C = CanvasRenderingContext2D;
const ink = '#473346',
  linen = '#fff3cd';
const colors = ['#15858d', '#cc5449', '#4673a3', '#e49838'];

// Enamel blades fixed to the shop piers. Keep the hanging hardware
// out of the doorway and off the public passage.
function tradeSign(c:C,x:number,style:number){
  const {box,oval}=tools(c);
  const gold='#efaf57';
  box(x-8,43,20,2,ink);
  for(const d of [-5,5]){
    box(x+d,44,1,6,ink);
    box(x+d,44,1,2,gold);
  }
  oval(x+1,58,10,10,'#19153666');
  oval(x,57,10,10,ink);
  oval(x,57,9,9,gold);
  oval(x,57,8,8,['#145879','#96364a','#343571','#246149','#763944','#225476'][style]);
  c.save();
  c.translate(x,57);
  switch(style){
    case 0:
      c.rotate(.52);
      oval(0,0,2.6,6.6,linen);
      box(-.5,-6,1,12,'#fa7059');
      box(-2,2,4,1,'#fa7059');
      break;
    case 1:
      box(-5,-2,10,7,linen);
      box(-2,-5,4,4,linen);
      box(-1,-4,2,2,ink);
      box(-5,0,10,2,gold);
      break;
    case 2:
      for(let i=0;i<4;i++){c.rotate(Math.PI/2);box(-.75,-6,1.5,6,linen);}
      oval(0,0,3,3,gold);oval(0,0,1.6,1.6,ink);
      break;
    case 3:
      for(let i=0;i<5;i++){c.rotate(Math.PI*.4);oval(0,-3.6,2,2.5,linen);}
      oval(0,0,2,2,gold);
      break;
    case 4:
      oval(4,0,2.5,2.5,linen);oval(4,0,1.5,1.5,ink);
      box(-5,-2,8,5,linen);box(-5,4,10,1,gold);
      for(const d of [-3,0])box(d,-5,1,2,linen);
      break;
    case 5:
      oval(-2,-2,4,4,linen);oval(-2,-2,2,2,ink);
      for(let k=0;k<6;k++)box(k,k,2,2,linen);
      box(2,5,2,2,linen);
  }
  c.restore();
}

const styles=['coast','hearth','crystal','grove','theatre','studio'] as const;

export function parasol(c: C, x: number, y: number, index:number, canopyLimit=Infinity) {
  const dining=index>=24;
  const color=colors[index%4];
  const design=Math.floor(index/4);
  const { box, oval } = tools(c);
  oval(x + 3, y, 17, 6, '#49243936');
  if (dining) {
    for (const dx of [-12, 12]) {
      box(x + dx - 3, y - 3, 6, 7, ink);
      box(x + dx - 2, y - 2, 4, 4, '#edab66');
    }
    oval(x, y, 9, 5, ink);
    oval(x, y - 2, 8, 4, linen);
  } else
    for (const dx of [-8, 8]) {
      box(x + dx - 5, y - 7, 10, 22, ink);
      box(x + dx - 4, y - 8, 8, 21, linen);
      for (let i = 0; i < 4; i++) box(x + dx - 4, y - 2 + i * 4, 8, 2, color);
    }
  if(dining){
    for(const d of [-4,4]){
      oval(x+d,y-2,2.4,1.6,'#a97a42');
      oval(x+d,y-2.5,2,1.3,'#fff6d5');
      oval(x+d,y-3,1,.75,'#ad5041');
    }
  } else for(const dx of [-8,8]){
    box(x+dx-4,y-6,8,7,color);
    motif(c,'coast',x+dx-3.5,y-6,linen);
    box(x+dx-4,y+12,8,1,'#da9a55');
  }
  box(x - 1, y - 16, 2, 16, ink);
  oval(x, y - 13, 14, 7, '#352f4666');
  c.save();
  c.translate(x, y - 16);
  c.scale(1, 0.56);
  // Sail shades, ribbed cabanas, beach umbrellas and cafe canopies.
  const sides=[
    6,5,8,7, 8,10,12,6, 4,4,4,4, 10,12,8,6,
    12,14,10,8, 8,6,10,12, 6,8,10,12,
  ][index];
  const cut=index%4;
  const scallop=[0,2,3,1.5][cut];
  c.scale([1,.88,1,.94][cut],[1,1.08,.88,1.16][cut]);

  // Reserve room for outward scallops and rim studs without scaling
  // the cushions or shifting the seated visitor's anchor.
  const allowance=cut===2?0:scallop;
  const radius=Math.min([16,15,19,16,15,17,14][design],canopyLimit-allowance);
  c.rotate([0,.39,.785,0,.26,0,.52][design]+[0,.12,-.12,.22][cut]);
  for (let i = 0; i < sides; i++) {
    c.beginPath();
    const start=i*2*Math.PI/sides,end=(i+1)*2*Math.PI/sides;
    c.moveTo(0,0);
    c.lineTo(radius*Math.cos(start),radius*Math.sin(start));
    if(scallop){
      const midpoint=(start+end)/2;
      const r=radius+scallop*(cut===2?-2:1);
      c.quadraticCurveTo(r*Math.cos(midpoint),r*Math.sin(midpoint),radius*Math.cos(end),radius*Math.sin(end));
    }else if(design===0||design===2||design===5)c.lineTo(radius*Math.cos(end),radius*Math.sin(end));
    else c.arc(0,0,radius,start,end);
    c.closePath();
    c.fillStyle = i % 2 || design===5 ? color : linen;
    c.fill();
  }
  if(cut===1||cut===3){
    c.fillStyle=ink;
    for(let i=0;i<sides;i++){
      const a=i*2*Math.PI/sides;
      c.beginPath();c.arc((radius-1)*Math.cos(a),(radius-1)*Math.sin(a),1.2,0,Math.PI*2);c.fill();
    }
  }
  if(design===3||design===5||design===6){
    c.strokeStyle=design===3?ink:linen;c.lineWidth=1.6;
    c.beginPath();c.arc(0,0,radius-3,0,Math.PI*2);c.stroke();
  }
  c.restore();
  oval(x, y - 19, 2, 1.5, ink);
  oval(x,y-20,1.5,1.3,'#ffcb71');
  oval(x-.5,y-20.5,.7,.5,linen);
}

// Surf rental, provisions, observatory, nursery, café and visitor desk.
const transomLight=displayGlazing('shop',24,4);
const suiteLight=displayGlazing('shop',26,16);
const serviceHatch=(style:number)=>style===0||style===4;
const shopRooms=['beach','market','tech','garden','cafe','hotel'] as const;
export function pavilion(c: C, x: number, style:number) {
  const [frame,color,brass,glint]=finishes[styles[style]];
  const { box } = tools(c);
  const {half:extent,wingTop,floors}=seafront[style];
  const wall = ['#71bdbd','#e09057','#e0e5d7','#9bab76','#efa269','#c18475'][style];
  // Recessed glass end bays behind the shopfront. The same window mask
  // lights the low rental hall, conservatory and occupied upper floors.
  for(const left of [x-extent,x+50]){
    const span=extent-50;
    box(left,wingTop,span,77-wingTop,frame);
    box(left+1,wingTop+1,span-2,74-wingTop,wall);
    frontLedge(c,left-1,wingTop,span+1,3,frame,brass);
    box(left,72,span,4,frame);
    box(left,72,span,1,brass);
  }
  const wing=streetJoin(x-extent,x+extent,x+extent+3,wingTop,77);
  returnWall(c,x+extent,wingTop,77,wing.run,wing.lift,frame,0);
  const pier=extent-52;
  box(x-extent+1,43,pier-2,29,frame);
  box(x-extent+2,45,pier-4,25,color);
  for(const {side,left,top,width,height} of wingLights(style)){
    recessedSash(c,x+left,top,width,height,side<0,brass);
    frontLedge(c,x+left-1,top+height+1,width+2,1.2,frame,brass);
  }
  box(x-52,37,104,42,ink);
  box(x-51,38,102,39,wall);
  if(style===0 || style===3){
    for(let y=42;y<77;y+=4){
      box(x-51,y,102,1,'#132f5066');
      box(x-51,y+1,102,1,'#fffada77');
    }
  }else masonry(c,x-51,38,102,39,3);
  box(x-51,74,102,3,frame);
  box(x-51,74,102,1,brass);
  const display=streetRoom(shopRooms[style],'window');
  // One uninterrupted interior per wing. Keep the centre for the transom,
  // lanterns and door, and put merchandise only in the west display.
  for(const side of [-1,1]){
    const a=x+side*33;
    const openFront=serviceHatch(style);
    box(a-15,47,30,27,frame);
    box(a-14,48,28,25,openFront?'#965433':brass);
    if(side<0 || openFront)c.drawImage(display,a-13,49,26,22);
    if(side<0 || !openFront){
      windowFrame(c,'shop',a+(side<0?-13:-11),51,24,4,(u,v,w,h)=>{
        box(u,v,w,h,'#4e8ca4');
        box(u,v,w,h*.4,'#a5e5e9');
      });
    }
    box(a-15,71,30,2,frame);
    box(a-15,72,30,1,brass);
    if(side===1){
      if(openFront){
        // Roll-up rental hatch and the cafe's open service counter.
        for(let v=48;v<55;v+=2)box(a-14,v,28,1.5,color);
        box(a-15,66,30,8,'#74394a');
        for(let u=-14;u<14;u+=4)box(a+u,67,3,6,'#da8854');
        ledge(c,a-16,66,32,3,frame,linen);
        for(const d of [-9,-3,6]){
          box(a+d,61,4,4,style===0?'#29bccc':linen);
          box(a+d,60,4,1,brass);
        }
      }else{
        windowFrame(c,'shop',a-13,55,26,16,(u,v,w,h)=>{
          const crop=display.height*6/22;
          c.drawImage(display,0,crop,display.width,display.height-crop,u,v,w,h);
        });
        ledge(c,a-15,72,30,2,frame,brass);
      }
      continue;
    }
    const {oval}=tools(c);
    switch(style){
      case 0:
        for(const d of [-8,0,8]){
          oval(a+d,63,3.5,8,ink);
          oval(a+d,63,2.7,7.5,d===0?linen:'#fa7451');
          box(a+d-.5,56,1,14,'#378798');
          box(a+d-2,64,4,1,brass);
        }
        break;
      case 1:
        for(const y of [62,70]){
          box(a-12,y,24,1,brass);
          for(let j=0;j<5;j++){
            const u=a-11+j*4.7;
            box(u,y-5,3.8,5,colors[(j+y)%4]);
            box(u+.4,y-5,3,1,linen);
            box(u+1,y-3,2,1.5,glint);
          }
        }
        break;
      case 2:
        oval(a,63,8,8,ink);oval(a,63,7,7,brass);oval(a,63,6,6,'#245175');
        for(const d of [-4,0,4])box(a+d,62-d*.5,1,1,linen);
        box(a-1,58,2,10,glint);box(a-5,62,10,2,glint);
        oval(a,63,2,2,brass);
        break;
      case 3:
        bed(c,a-12,71,24,3);
        break;
      case 4:
        box(a-13,66,26,5,'#91513d');box(a-13,66,26,1,brass);
        for(const d of [-8,0,8]){
          oval(a+d+2,64,2,2,brass);
          box(a+d-2,62,4,4,linen);
          box(a+d-2,62,4,1,'#773d2c');
        }
        break;
      case 5:
        box(a-11,56,22,14,frame);box(a-10,57,20,12,'#207379');
        for(let j=0;j<4;j++){
          box(a-8,59+j*2.5,2,1,brass);
          box(a-4,59+j*2.5,7+j*1.6,1,linen);
        }
    }
  }
  for(const [floor,halfWidth] of floors.entries()){
    const left=x-halfWidth, span=halfWidth*2, y=15-floor*29;
    box(left,y,span,30,frame);
    box(left+1,y+1,span-2,27,wall);
    masonry(c,left+1,y+1,span-2,27,4);
    const join=streetJoin(left,left+span,left+span+3,y,y+29);
    returnWall(c,left+span,y,y+29,join.run,join.lift,frame,0);
    const bays=suiteBays(style,floor);
    for(const [i,{centre,width,head,height,shaded}] of bays.entries()){
      const u=x+centre-width/2;
      box(u-2,y+2,width+4,25,frame);
      box(u-1,y+2,width+2,24,color);
      recessedSash(c,u,y+head,width,height,(i+style+floor)%3!==0,brass);
      if(shaded){
        const stripe=(width+4)/6;
        for(let k=0;k<6;k++)box(u-2+k*stripe,y+2,stripe,3,k%2?linen:color);
      }
    }
    if(style!==2){
      for(let d=0;d<span;d+=3)box(left+d,y+21,1,6,frame);
      box(left,y+20,span,1.5,frame);
      box(left,y+20,span,.6,brass);
      for(const [i,{centre,shaded}] of bays.entries()){
        if(!shaded||(floor+i)%2||(!floor&&Math.abs(centre)<14))continue;
        c.save();
        c.translate(x+centre,y+27);
        c.scale(.75,.38);
        bed(c,-10,0,20,i%3);
        c.restore();
      }
    }
    frontLedge(c,left-1,y+28,span+2,2,color,brass);
  }
  c.save();
  c.translate(0,-suiteRise(style));
  const eave=roofHalf(style);
  const left=x-eave;
  if(style===0){
    gable(c,left,11,eave*2,34,'#5794a2','#245461','#cfa356',linen,10);
    // Flush solar glass follows the standing seams on both pitches.
    for(const side of [-1,1]){
      c.save();
      c.translate(x,15);
      c.transform(side,34*.42/eave,0,1,0,0);
      box(9,0,30,10,frame);
      for(let j=0;j<5;j++){
        box(10+j*5.8,1,5.1,8,side<0?'#346289':'#233c60');
        box(10+j*5.8,1,5.1,1,'#9ccde2');
        box(10+j*5.8,4.7,5.1,.55,'#6993aa');
      }
      c.restore();
    }
  }else if(style===3){
    crown(c,left,10,eave*2,34,'#28515e','#ffba51');
    // Narrow copper seams fan out along the front hip.
    for(const k of [-2,-1,1,2]){
      c.beginPath();c.moveTo(x+k*1.6,18);c.lineTo(x+k*eave*.18,43);
      c.strokeStyle=k<0?'#ffe9a380':'#81aeb896';c.lineWidth=.65;c.stroke();
    }
    roofFixture(c,x-4,14,8,6,2,color,brass);
    for(const u of [-2,0,2])box(x+u-.5,9,1,3,linen);
  }else{
    // One occupied roof gallery per block, with a continuous sill.
    const top=style===2?24:style===5?16:21;
    const metal=style===4?'#a84f3a':style===5?'#413858':color;
    const face=roofGallery(c,left+2,top,eave*2-4,44,73,metal,brass,style!==2);
    const bays=style===4?8:6;
    const pitch=(face-4)/bays;
    for(let j=0;j<bays;j++){
      const u=left+4+j*pitch;
      box(u,top+3,pitch-1,39-top,frame);
      // Allow the curved base of the observatory dome to clear the glass.
      const head=top+(style===2?6:5);
      recessedSash(c,u+1,head,pitch-3,40-head,j%3===0,brass);
      if(style===4)box(u,top+2,pitch-1,2,j%2?linen:'#ed8254');
    }
    box(left,42,eave*2,2,frame);
    box(left,42,eave*2,.7,brass);
    const mid=left+2+face/2;
    if(style===2){
      // Both side vents and the lantern share the upper gallery parapet.
      const span=face*.57;
      lanternDome(c,mid,top,span,20,'#b3efe8','#377f93','#234359',linen,8);
      for(const side of [-1,1]){
        const u=mid+side*face*.39-5;
        roofFixture(c,u,top,10,3.8,2,metal,brass);
        for(let j=0;j<4;j++)box(u+1+j*2,top-2.7,1,1.8,frame);
      }
    }
    if(style===1||style===4){
      // A low standing-seam roof behind the front coping. Stop the
      // skylight one full bay short of each paired masonry stack.
      const span=face-4;
      const ridge=top-10;
      box(mid-span/2,ridge,span,10,frame);
      for(let j=0;j<bays;j++){
        const w=span/bays,u=mid-span/2+j*w;
        box(u+.6,ridge+1,w-1.2,8,metal);
        box(u+1,ridge+1,w-2,1,'#ffecaf77');
        box(u+1,ridge+5,w-2,.7,'#431f3d66');
        if(j>1 && j<bays-2){
          box(u+1,ridge+2,w-2,6,frame);
          box(u+2,ridge+2.7,w-4,4.4,'#598ba2');
          box(u+2,ridge+2.7,w-4,1.3,'#b0e3de');
          box(u+w/2-.4,ridge+2,.8,6,frame);
        }
      }
      for(const side of [-1,1]){
        const u=mid+side*span/3-4;
        roofFixture(c,u,top-2,8,9,2,wall,brass);
        for(let j=0;j<2;j++){
          box(u+1,top-8+j*3,6,.6,metal);
          box(u+2+j%2*3,top-7+j*3,.5,2,metal);
        }
        box(u-1,top-11,10,2,frame);box(u,top-11,8,.7,linen);
        box(u-.5,top-3,9,1,brass);
      }
      box(left+1,top-1,face+2,1.5,frame);
      box(left+2,top-.8,face,.5,brass);
    }
    if(style===5){
      const step=face/17;
      for(let k=-3;k<=3;k++){
        const height=11-2*Math.abs(k);
        const u=mid+k*step-step*.45;
        roofFixture(c,u,top,step*.9,height,1.2,metal,brass);
        box(u+1,top-height+1,step*.9-2,height-1,brass);
        box(u+1,top-height+1,.6,height-1,linen);
      }
    }
  }
  c.restore();
  // Window shades sit outside the central door canopy.
  for(const u of [x-49,x+19]){
    if(style===2 || style===5){
      frontLedge(c,u,48,30,2,'#16496d',brass);
      for(let i=0;i<5;i++)box(u+i*6,45,1,3,'#9bdeec');
      continue;
    }
    box(u,46,30,6,'#16244c55');
    box(u,44,30,5,frame);
    for(let i=0;i<6;i++){
      box(u+i*5,44,5,3,i%2?linen:color);
      box(u+i*5,47,5,1,i%2?brass:frame);
    }
  }
  frontLedge(c,x-20,48,40,4,ink,'#faca72');
  for (let i = -20; i < 20; i += 5) box(x + i, 49, 5, 4, i % 2 ? linen : color);
  const {sill,half,height}=shopEntry;
  box(x-12,53,24,sill-53,frame);
  box(x-10,54,20,2,glint);
  for(const d of [-6,0,6])box(x+d,54,1,2,frame);
  streetDoor(c,shopRooms[style],x,sill,half,height,0);
  for(const d of [-52,48,-17,13]){
    box(x+d,46,4,32,frame);
    box(x+d+1,47,2,30,color);
    for(const v of [47,72,75])box(x+d,v,4,1,brass);
  }
  enamel(c,styles[style],x,43);
  tradeSign(c,x-60,style);
  for (const u of [-45, 28]) bed(c, x + u, 84, 17, style%4);
  entranceSteps(c,shopRooms[style],x,sill+6,half+1,2);

}

// Board lengths and joints use one origin across the deck, spurs and pier.
function timber(c:C,x:number,y:number,w:number,h:number){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.fillStyle='#77452e';c.fillRect(x,y,w,h);
  for(let v=Math.floor(y/5)*5;v<y+h;v+=5){
    const shift=v%10?14:0;
    for(let u=Math.floor((x-shift)/28)*28+shift;u<x+w;u+=28){
      c.fillStyle=['#bd7e49','#ca8a53','#cf955d'][Math.abs((u+v)%3)];
      c.fillRect(u,v,27.5,4.45);
      c.fillStyle='#ffdf98';c.fillRect(u,v,27.5,.7);
      c.fillStyle='#6b392d';c.fillRect(u+1,v+2,1,1);c.fillRect(u+25,v+2,1,1);
      c.fillStyle='#8c493448';c.fillRect(u+5,v+2,9+Math.abs(v%9),.65);
    }
  }
  c.restore();
}

// Draw the same continuous contour in the ground cache and in the live
// water pass. Narrow overlapping fillRect strips left seams at low zoom.
function strand(c:C|Path2D,w:number,offset:number){
  for(let u=0;u<=w;u+=2)c.lineTo(u,beachTide(u,w)+offset);
}

// The pier straddles the high-water line. Reuse the dry sand contour
// for the animated wash and reflections rather than a rectangular cutoff.
let surfWater:Path2D|undefined;
function waterBelowStrand(w:number,h:number){
  if(!surfWater){
    const mask=new Path2D();
    strand(mask,w,0);
    mask.lineTo(w,h);mask.lineTo(0,h);mask.closePath();
    surfWater=mask;
  }
  return surfWater;
}

export function resortSurf(c:C,t:number,night:number){
  const [x,y,w,h]=expanded.beach;
  c.save();c.translate(x-w/2,y-h);
  c.globalAlpha*=1-night*.45;
  c.beginPath();c.rect(1,274,w-2,h-284);
  c.rect(pierX-12,274,24,h-284);c.clip('evenodd');
  c.clip(waterBelowStrand(w,h));
  c.lineCap=c.lineJoin='round';
  for(let row=0;row<3;row++){
    c.strokeStyle=['#fffef2db','#c5ffffac','#92fff683'][row];
    c.lineWidth=1.5-row*.25;
    c.beginPath();
    let pen=false;
    for(let u=0;u<=w;u+=2){
      const phase=u*.043+t*1.6+row*.88;
      const wave=Math.sin(phase)+.48*Math.sin(u*.13-t*2+row);
      const v=beachTide(u,w)+3+row*9+wave*3;
      if(row&&Math.cos(phase*1.4)<-.9+row*.35){pen=false;continue}
      if(pen)c.lineTo(u,v);else c.moveTo(u,v);
      pen=true;
    }
    c.stroke();
  }
  for(let u=0;u<w;u+=4){
    const shine=Math.sin(t*2.7+u*.36);
    if(shine>.55){
      c.fillStyle='#ddfffb99';c.fillRect(u,beachTide(u,w)+13+(u*7)%29+shine,3+shine,1);
    }
  }
  // Buoys flank the active swim area. Clip their wakes to the tide,
  // never to an independent rectangle that could spill onto the pier.
  const {oval}=tools(c);
  for(const x of swimMarkers)for(let k=0;k<3;k++){
    const phase=t*2.1+x+k;
    const u=x+Math.sin(phase*.5)*1.3,v=310+22*k+Math.cos(phase);
    oval(u,v+1,5.2,.95,'#0e436997');
    oval(u,v-1,2.7,2.4,'#a84437');
    oval(u,v-2,2.35,1.9,'#ff994a');
    oval(u,v-3,1.45,.65,'#fff2bf');
    c.fillStyle='#fffbda';
    c.fillRect(u-2.6,v-1.6,5.2,.82);
    for(let i=0;i<4;i++){
      c.fillStyle=i%2?'#ffb65c99':'#e5ffff85';
      c.fillRect(u-2+Math.cos(phase+i),v+2+i*1.6,4-i*.64,.68);
    }
  }
  for(const d of [-1,1])for(const post of pierLights){
    for(let i=0;i<14;i++){
      const phase=i*2.7+post+t*2;
      const u=pierX+d*(14+Math.sin(phase)*2);
      c.fillStyle=i%3?'#1b344678':night>.4?'#ffe38acd':'#affffcb0';
      c.fillRect(u-2,post+i*1.45,5+Math.cos(phase)*3,1);
    }
  }
  c.restore();
}

export function resort(c: C) {
  const [x, y, w, h] = expanded.beach;
  c.save();
  c.translate(x - w / 2, y - h);
  const { box, oval } = tools(c);
  const rand = mulberry32(340);
  const floor = (u: number, v: number, a: number, b: number, style: Parameters<typeof groundFinish>[1]) => {
    if(style==='coast')return timber(c,u,v,a,b);
    lotFloor(c,style==='civic'?'promenade':style,u,v,a,b,Math.min(9,a/4,b/4));
  };
  const tide = (i:number) => beachTide(i,w);
  c.save();c.beginPath();c.rect(0,0,w,h-6);c.clip();
  const depth=c.createLinearGradient(0,289,0,h);
  depth.addColorStop(0,'#2cb8c9bc');depth.addColorStop(.58,'#12669372');depth.addColorStop(1,'#0e45597a');
  c.fillStyle=depth;c.fillRect(0,274,w,h-274);
  const sand=c.createLinearGradient(0,102,0,305);
  sand.addColorStop(0,'#dfaa70');sand.addColorStop(.34,'#ffdc9b');sand.addColorStop(1,'#ffe2ac');
  c.beginPath();strand(c,w,0);c.lineTo(w,0);c.lineTo(0,0);c.fillStyle=sand;c.fill();
  c.lineJoin='round';
  for(const [offset,width,color] of [[15,29,'#39ddd955'],[8,16,'#96f4db93'],
      [-10,21,'#efbf80'],[-6,13,'#d79865'],[0,8,'#ffedb9'],[0,3,'#fffde3']] as const){
    c.beginPath();strand(c,w,offset);c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  c.restore();
  // Drifts of scallop shells sit on the dry side of the high water mark.
  const shell=mulberry32(147);
  for(let u=12;u<w;u+=22+shell()*32){
    if(Math.abs(u-w/2)<142||Math.abs(u-pierX)<30)continue;
    for(let n=0;n<6;n++){
      const a=u+shell()*14-7,v=tide(a)-8-shell()*9;
      if(v<shoreY+10)continue;
      oval(a,v+.8,1.9,1,'#a36346a1');oval(a,v,1.6,1,n%3?'#fff5ce':'#ff9877');
      box(a-.5,v-1,.8,1.3,'#e2a568');
    }
  }
  for(let i=0;i<8200;i++){
    const u=rand()*w,v=132+rand()*(tide(u)-136);
    box(u,v,rand()*1.7+.35,.7,i%3?'#fffbd49c':'#a961374d');
    if(i%61===0){
      oval(u,v,1.7,.9,'#a9654777');oval(u,v-.7,1.4,.85,'#fff1c8');
      box(u,v-1,.8,1,'#eb987a');
    }
  }
  floor(0, 0, w, 84, 'grass');
  // One continuous stone apron, joined to every north-south passage.
  floor(0, 70, w, 40, 'civic');
  for(const x of shopPassages){
    const half=x===560?13:10;
    floor(x-half,0,half*2,83,'civic');
  }
  box(0,deckY+21,w,3,'#8c522c4a');
  for(const [u,edge] of shoreLoops){
    box(u+9,141,2,shoreY-141,'#83472b50');
    box(Math.min(u,edge),shoreY+8,Math.abs(edge-u),2,'#83472b50');
  }
  const mats=new Path2D();
  for(const line of beachMats){
    mats.moveTo(line[0],line[1]);
    for(let i=2;i<line.length;i+=2)mats.lineTo(line[i],line[i+1]);
  }
  wovenRunner(c,mats);
  floor(0, deckY-19, w, 40, 'coast');
  for(const [x,edge] of shoreLoops){
    floor(x-9,141,18,shoreY-141,'coast');
    floor(Math.min(x-9,edge),shoreY-8,Math.abs(edge-x)+9,16,'coast');
  }
  for(const [u] of shoreLoops){
    for(const d of [-1,1]){
      const x=u+8*d;
      // Break only the edges reached by each mat.
      const through=u===shoreLoops[1][0]||d===1;
      const spans=through?[[142,210],[222,258]]:[[142,210],[222,shoreY-8]];
      for(const [a,b] of spans){
        box(x-.8,a,1.6,b-a,'#744230');
        box(x-.6,a,.7,b-a,'#ffcb78');
        for(let y=a+2;y<b;y+=15)box(x-.6,y,1.2,1.3,ink);
      }
      deckThreshold(c,x,terrace.aisle,10,true);
    }
    deckThreshold(c,u,141,18);
    deckThreshold(c,u,shoreY-8,18);
  }
  // Keep the city paving continuous. Centre the inset on the painted
  // steps, then meet the snapped walking axis at the timber threshold.
  for(const [i,u] of shops.entries()){
    for(const d of [-1,1]){
      const x=u+d*11;
      for(let j=0;j<3;j++){
        box(x-1,86+j*5,2,4,'#bc9466');
        box(x-.6,86+j*5,.9,3.3,'#fff0bb');
      }
    }
    deckThreshold(c,shopAxes[i],102,20);
  }
  for(const [u,v] of shopBenches){
    oval(u+1,v,9,1.7,'#48353242');
    for(const side of [-1,1])box(u+side*7-1,v-1,2,2,'#856346');
  }
  for(const [u,v] of deckBenches){
    floor(u-11,deckY+21,22,v-deckY-18,'coast');
    box(u-11,v+3,22,1.5,'#855035');
    box(u-11,v+3,22,.55,'#ffce87');
  }
  floor(547, 101, 26, 79, 'civic');
  for (const u of [530, 590]) {
    for (let v = 22; v < 104; v += 24) bed(c, u - 10, v, 20, 2);
  }
  for (const u of [18, 700]) {
    for (let i = 0; i < 4; i++) {
      const left = u + i * 110;
      bed(c, left, 151, 28, i);
      const corner=left+110>w;
      if (i !== 1){
        // Keep the last crown compact, clear of the lamp and boardwalk rail.
        const root=left+(corner?74:78);
        // Lift the last palm bed above the dining terrace planter.
        c.save();
        if(corner)c.translate(0,-8);
        oval(root+6,164,18,3,'#653d3144');
        for(const side of [-1,1]){
          const a=root+side*(corner?8:11);
          oval(a,161,7,3,'#a76946');
          for(let k=-4;k<=4;k++){
            c.beginPath();c.moveTo(a,162);c.lineTo(a+k*1.8,154+Math.abs(k));
            c.lineTo(a+k+2,162);c.fillStyle=k%2?'#437448':'#8cb64e';c.fill();
          }
        }
        coconut(c,root,163,corner?24:38,corner?.45:1,0);
        c.restore();
      }
    }
  }
  // One level platform from the return walk to the new cove gate.
  const {left,right,top,aisle,returnY,passage}=terrace;
  floor(left,top,right-left,returnY-top,'coast');
  for(const v of [aisle,returnY]){
    floor(shoreLoops[1][0]+9,v-5,left-shoreLoops[1][0]-9,v===aisle?10:5,'coast');
  }
  for(const [u,v] of [[left,aisle],[right-2,aisle]])deckThreshold(c,u,v,12,true);
  deckThreshold(c,passage,returnY,12);
  for(const u of [left,right-20]){
    for(const v of [174,232]){
      box(u+3,v,12,2,'#67413966');
      bed(c,u+2,v,12,v===232?2:1);
    }
  }
  for(const [u,v] of terraceLights){
    oval(u+1,v,3,1,'#56353588');
    box(u-1,v-7,2,7,ink);
    box(u-2,v-9,4,5,ink);
    box(u-1,v-8,2,3,'#ffedb7');
    box(u-2.5,v-10,5,1,'#e7af65');

  }
  for(const site of shades) parasol(c,site.x,site.y,site.index);
  floor(24, 175, 84, 86, 'coast');
  for (let i = 0; i < 5; i++) {
    const u = 36 + i * 15;
    oval(u + 2, 221, 6, 33, ink);
    oval(u, 219, 6, 33, colors[i % 4]);
    oval(u, 219, 4, 12, linen);
    oval(u, 219, 3, 9, '#354658');
    box(u - 5, 196, 10, 2, linen);
    if(i===4)for(let y=201;y<238;y+=7)box(u-4,y,8,2,'#1c5a62');
    if(i===3)for(const d of [-1,1])box(u+3*d,202,1,31,linen);
    if(i===2)box(u-1,194,2,49,'#cc5342');
  }
  // Link the outer pier without running planks through the swim court.
  floor(pierX-7, 141, 14, h-141, 'coast');
  deckThreshold(c,pierX,141,14);
  deckThreshold(c,pierX,294,14);
  for(const side of [-1,1]){
    const x=pierX+side*8;
    box(x-1,296,2,76,ink);
    box(x,296,1,76,'#cf874c');
    for(const y of pierLights){
      box(x-2,y-6,4,11,ink);
      box(x-1,y,2,4,'#a66845');
      box(x-3,y-6,6,1,ink);
      box(x-2,y-5,4,1,'#c79855');
      box(x-1,y-4,2,3,linen);
      box(x-2,y,4,1,'#fecb77');
      box(x-2,y+3,4,1,'#e3b182');
    }
  }
  c.restore();
}

// Keep masonry at the same density as the smaller downtown façades.
// The street layer is sorted at the sill, behind anyone on the steps.
function shopSprite(i:number) {
  const tile=document.createElement('canvas');
  tile.width=216*4;
  tile.height=(104+suiteRise(i))*4;
  beginWindows(tile,shopRooms[i]);
  const c=tile.getContext('2d')!;
  c.scale(4,4);
  c.translate(0,suiteRise(i));
  const u=108;
  pavilion(c, u, i);
  for(const d of [-1,1]){
    furnish(c,'plant_tall',u+d*45,96,i%2?'ficus':'palm');

  }
  // Each narrow passage gets one canopy. Only the broad central
  // boulevard and the two outside edges have room for a second row.
  if(i===0 || i===3) coconut(c,u-67,98,19,-1,0);
  coconut(c,u+62,98,i%2 ? 28 : 33,1,0);
  return tile;
}

export function resortLights():StreetLayer[] {
  const [cx,base,w,h]=expanded.beach;
  const layers:StreetLayer[]=[];
  function at(u:number,v:number,paint:(c:C,t:number,n:number,doors:Map<string,number>)=>void,shop?:number){
    const x=(cx-w/2+u)*2,y=(base-h+v)*2;
    const rise=shop===undefined ? 0 : suiteRise(shop);
    const occluder=shop===undefined ? undefined : {
      get source(){ return spriteFor(shop); },
      left:x-216, top:(y-2*(shopEntry.sill+rise))*groundPitch,
      width:432, height:2*(104+rise)*groundPitch,
    };
    // Project the stepped suites and lower wings separately. Palms and
    // furniture extend beyond the masonry on the same cached sheet.
    let groundPass:StreetLayer['groundPass'];
    if(shop!==undefined){
      const {half,floors,wingTop}=seafront[shop];
      const tiers=[[0,100,v-wingTop]];
      for(const [floor,span] of [52,...floors].entries()){
        const edge=50*span/half;
        tiers.push([50-edge,50+edge,v+floor*29]);
      }
      groundPass=streetOptics(x,y,half*2,0,tiers,()=>spriteFor(shop),0,
        elevationCrop(half*2,108,v+rise,36));
    }
    layers.push({x,y,occluder,groundPass,paint(c,t,_doors,night=0){
      c.save();
      c.translate(x,y);
      c.scale(2,2);
      paint(c,t,night,_doors);
      c.restore();
    }});
  }
  const sprites=new Map<number,HTMLCanvasElement>();
  function spriteFor(i:number){
    let sprite=sprites.get(i);
    if(!sprite){
      sprite=shopSprite(i);
      sprites.set(i,sprite);
    }
    return sprite;
  }
  shops.forEach((u,i)=>at(u,shopEntry.sill,(c,t,n,doors)=>{
    const {half,height,sill}=shopEntry;
    const sprite=spriteFor(i);
    const rise=suiteRise(i);
    paintWindows(c,sprite,-108,-sill-rise,216,104+rise,t+u*.06,n);
    drawElevation(c,sprite,-108,-sill-rise,216,104+rise);
    const phase=t+u*.06;
    transomLight(c,-46,51-sill,phase,n);
    if(!serviceHatch(i)){
      transomLight(c,22,51-sill,phase,n);
      suiteLight(c,20,55-sill,phase,n*.55);
    }
    const {x,y}=beachGates[i];
    const open=doors.get('home/'+x+'/'+y);
    if(open)streetDoor(c,shopRooms[i],0,0,half,height,open);
    // The valance starts at the lower hem of the baked striped canopy.
    // Keep its swing above the door opening, even at full extension.
    const [,cloth,brass]=finishes[styles[i]];
    for(let k=0;k<8;k++){
      const drop=.55+.4*Math.sin(t*2.7+u*.07+k*.65);
      c.fillStyle=k%2?linen:cloth;
      c.fillRect(k*5-20,-25,5,drop);
      c.fillStyle=brass;
      c.fillRect(k*5-20,-25+drop-.25,5,.25);
    }
    for(const side of [-1,1])sconce(c,side*shopEntry.lamp,-16,n);
  },i));
  for(const [x,y] of terraceLights)at(x,y,(c,_t,n)=>{
    if(n<=.01)return;
    const glow=c.createRadialGradient(0,-6,0,0,-6,12);
    glow.addColorStop(0,'#fff7bcd9');glow.addColorStop(.33,'#ffc15660');glow.addColorStop(1,'#f49a2700');
    c.save();c.globalAlpha*=n;c.fillStyle=glow;c.fillRect(-12,-18,24,24);c.restore();
  });
  for(const {x,y,index} of shades)at(x,y,(c,t,n)=>{
    for(const d of [-8,8]){
      const tip=tasselOffset(t,index,d);
      c.strokeStyle='#8c543b';
      c.lineWidth=.85;
      c.beginPath();
      c.moveTo(d,-13);
      c.lineTo(tip,-8);
      c.stroke();
      c.fillStyle=n>.2?'#fff5b0':'#ffb549';
      c.fillRect(tip-1,-9,2,2);

    }
  });
  return layers;
}

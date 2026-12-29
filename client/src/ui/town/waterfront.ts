import { bayPalms } from './reservePlan';
import { isLagoonPier, lagoonHalfWidth, lagoonPier, wetPosts, lightDeck } from './geography';
import { windowFrame } from './windowFrame';
import { roofGallery } from './blockDepth';
import { clearOfJoint, freeMarinaEdge } from './pierJoints';
import { riverCurrent, shelfEdges, shelves } from './fireflyRiver';
import { tools } from '../../world/render/drawingTools';
import { streetRoom } from './streetRooms';
import { groundFinish } from '../../art/town/surfaces';
import { displayGlazing, sconce } from './facadeGlass';
import type { StreetLayer } from './frontage';
import { finishes } from '../../world/layout/roomStyle';
import { coconut } from './palm';
import { ledge } from '../../art/town/roofForms';
import { buoys, marker } from './seaLife';
import { harborFleet } from './harborFleet';
import { swimmer } from './summer';
import { ferryDecks, quayWalks, berthSide, freightBays, berthMarkers, quayPassage, quayHeader, quayEnd, cranes, cab, cargoStacks, freightAt, freightEnd, freightHalfWidth, freightLanes, shippingOffice } from './quayPlan';
import { streetDoor } from './automaticDoor';
import { entranceSteps } from '../../art/town/forecourt';
import { masonry } from './materials';
import { receivingBay, transferAt } from './dispatch';
import { asphalt, sidewalkStone } from './streetMaterials';
import { crossing } from './yacht';
import { beachPier, cityHeight, cityWidth } from './geography';
import { streetProp } from './streetProps';
type C = CanvasRenderingContext2D;
const ink = '#192a49',
  pale = '#fff4d1',
  sun = '#ffbe49';
function pen(c: C) {
  return (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
}
const cabLight=displayGlazing('port',cab.width,cab.height);
const quayGlass=displayGlazing('port',14,13);
const dormerGlass=displayGlazing('port',5,9);
const dormerOffsets=[-8,4] as const;
const iceGlass=displayGlazing('port',10,8);

export function tide(c: C, w: number, h: number, t: number) {
  const r = pen(c);
  for (let y = 0; y < h; y += 8) {
    const drift = Math.sin(t * 1.6 + y * 0.15) * 3;
    for (let x = -15 + (y % 16 ? 8 : 0); x < w; x += 16) {
      const a = x + drift,
        b = y + 1.5 * Math.sin(t * 2 + x * 0.14);
      r(a, b, 8, 1, '#93ffed55');
      r(a + 7, b + 1, 3, 1, '#93ffed50');
      r(a + 10, b + 2, 5, 1, '#93ffed45');
      r(a + 3, b + 3, 8, 2, '#04479024');
      if (Math.cos(0.4 * x + y + t * 3) > 0.91) r(a, b, 5, 1.3, '#ecffffbf');
    }
  }
}
const sheds=[freightLanes[0],shippingOffice.x,freightLanes[1]];

const roofTop=(x:number)=>x===72?672:x===240?668:678;
const shedWidth=80, shedTop=654, shedHeight=80;

// Cache the opaque masonry at its own threshold depth, separate from the
// receiving yard. Shutters, glass and flags are drawn in the same pass.
type PaneLight=(c:C,t:number,n:number)=>void;
function shedShell(x:number){
  const image=document.createElement('canvas');
  image.width=shedWidth*3;
  image.height=shedHeight*3;
  const c=image.getContext('2d')!;
  c.scale(3,3);
  c.translate(shedWidth/2-x,-shedTop);
  const lights:PaneLight[]=[];
  paintShed(c,x,lights);
  return {image,lights};
}

function paintShed(c:C,x:number,lights:PaneLight[]){
  const r=pen(c);
  r(x - 36, 683, 72, 48, ink);
  r(x - 35, 685, 70, 44, x===72?'#30747b':x===240?'#aa8054':'#985449');
  masonry(c,x-35,685,70,44,4);
  for (const d of [-1, 1]) {
    const u = x + d * 23;
    const display=streetRoom(x===72?'market':x===148?'port':'police','window');
    windowFrame(c,'port',u-7,704,14,13,(left,top,w,h)=>{
      c.drawImage(display,d<0?0:display.width/2,0,display.width/2,display.height,left,top,w,h);
      r(left,top,w,h,'#81dffa33');
    });
    const [edge,panel,gold,light]=finishes[x===72?'coast':x===148?'hearth':'transit'];
    r(u-8,717,16,6,edge);
    r(u-7,718,14,4,panel);
    r(u-8,717,16,1,gold);
    for(const a of [-6,-1,4]){
      r(u+a,719,2,2,gold);
      r(u+a,719,1,1,light);
    }
    r(u-7,703,14,1,gold);
    r(u-7,723,14,1,'#291c314d');
  }
  if(x===shippingOffice.x) officeEntry(c);
  else {
    r(x-13,703,26,28,ink);
    c.drawImage(streetRoom(x===72?'market':'depot','door'),x-11,704,22,24);
    r(x-11,727,22,3,'#635b63');
    for(const d of [-1,1]){
      for(let j=0;j<4;j++)r(x+d*12-1,719+3*j,2,1.5,sun);
    }
  }
  for (const dx of [-34, 31]) {
    r(x + dx, 693, 3, 37, '#573240');
    r(x + dx, 694, 1, 35, '#e78f64');
    for (let i = 0; i < 6; i++) r(x + dx - 1, 696 + i * 6, 4, 2, '#c99473');
  }

  r(x - 35, 690, 70, 9, '#301e3699');
  const fish=x===72, customs=x===240;
  const top=roofTop(x);
  const finish=fish?'#255464':customs?'#794535':'#623c43';
  const face=roofGallery(c,x-36,top,72,693,731,finish,sun,!customs);
  const count=fish?6:customs?4:8;
  const pitch=(face-4)/count;
  for(let i=0;i<count;i++){
    // The centre four bays are solid masonry behind the stepped gable.
    if(x===shippingOffice.x && i>=2 && i<count-2)continue;
    const left=x-34+i*pitch;
    const shine=displayGlazing('port',pitch-1,687-top);
    lights.push((g,t,n)=>shine(g,left,top+3,t+x*.07,n*.48));
    windowFrame(c,'port',left,top+3,pitch-1,687-top,(u,v,w,h)=>{
      r(u,v,w,h,fish?'#61a9ba':'#48708a');
      r(u,v,w,h*.22,pale);
      r(u,v,w*.18,h,'#adefff44');
    });
  }
  ledge(c,x-36,694,72,3,'#574453','#dfb277');
  if(x===72){
    // Fish hall with a scalloped awning and a raised ice house.
    roofGallery(c,x-19,660,38,672,672,'#2c6e7c','#dcfcfe',true);
    for(let j=0;j<14;j++)r(x-35+j*5,694,5,8+j%2,j%2?'#307586':'#f9efce');
    for(const u of [-12,0,12]){
      windowFrame(c,'port',x+u-5,663,10,8,(a,b,w,h)=>r(a,b,w,h,'#a5e5e9'));
    }
    return;
  }
  if(x===240){
    // A screened loading gallery and suspended cargo scale.
    for(let j=0;j<=count;j++){
      const post=x-35+j*pitch;
      r(post,669,1,22,ink);
      r(post,669,.45,21,sun);
    }
    r(x-17,690,34,11,ink);r(x-16,691,32,8,'#376578');
    for(let j=0;j<7;j++)r(x-13+j*4,692,2,j%3===0?5:3,'#ffdd9e');
    return;
  }
  // Stepped brick gables let the hoist beam project over the loading door.
  const tiers = 7;
  for(let i=0;i<tiers;i++){
    const u=x-17+i*2, y=694-i*4, w=34-i*4;
    r(u+3,y+1,w,5,'#11143355');
    r(u,y-5,w,6,ink);
    r(u+1,y-4,w-2,6,i%2?'#a45040':'#b55e43');
    r(u,y-5,w,1.3,'#f3ce92');
    r(u+2,y-2,w-4,.65,'#663743');
  }
  for(const dx of dormerOffsets){
    windowFrame(c,'port',x+dx,683,5,9,(u,v,w,h)=>{
      c.fillStyle='#376085';
      c.fillRect(u,v,w,h);
      c.fillStyle='#93c4d2';
      c.fillRect(u,v,w,h*.26);
    });
  }
  r(x-1,676,3,9,ink);
  r(x-1,677,2,5,'#d99956');
  r(x-2,682,5,2,ink);
  r(x - 12, 695, 24, 7, ink);
  for (let i = 0; i < 3; i++) r(x - 10 + i * 7, 696, 6, 4, i === 1 ? '#fff5b4' : sun);
}

function pennant(c:C,x:number,t:number){
  const r=pen(c), mast=x-28, base=roofTop(x)-1;
  r(mast,base-17,1.5,17,ink);
  r(mast-.5,base-18,2.5,2,sun);
  r(mast-1,base-1,3.5,1.5,ink);
  for(let i=0;i<12;i++){
    const y=base-15+Math.sin(x/32+t*3-i/3)*i/8;
    r(mast+1+i,y,1.1,7-i*.46,i<3?pale:x===shippingOffice.x?'#e95235':'#327ca3');
  }
}

function cart(c:C,t:number,{x,y,loaded}:{x:number;y:number;loaded:boolean}) {
  const r=pen(c);
  r(x - 6, y, 13, 2, '#20233960');
  r(x - 5, y - 3, 11, 4, ink);
  r(x - 6, y - 5, 13, 4, ink);
  r(x - 5, y - 4, 11, 2, sun);
  r(x + 3, y - 4, 2, 1, Math.sin(t * 5 + x) > 0 ? '#99ffe7' : '#247875');
  if (!loaded) return;
  r(x - 4, y - 11, 9, 7, ink);
  r(x - 3, y - 10, 7, 5, '#ba7953');
  r(x - 3, y - 10, 7, 2, '#ffcb88');
  r(x, y - 10, 1, 5, pale);
}

function loadingBay(c:C,lane:number,t:number){
  const r=pen(c);
  const route = freightAt(lane, t);
  // Translate the whole shutter through the header, never into the cart.
  c.save();
  c.beginPath();
  c.rect(lane-11,704,22,24);
  c.clip();
  c.translate(lane-11,704-24*route.lift);
  const trim=lane===72?'#287381':'#955133';
  for(let i=0;i<6;i++){
    r(0,i*4,22,4,ink);
    r(.5,i*4,21,3.3,i===5?trim:'#728aa0');
    r(.5,i*4,21,.7,'#c7e4eb');
    r(1,i*4+1,20,.5,'#ffffff33');
  }
  for(const u of [2,8.5,15]){
    r(u,8.5,5,2.7,ink);
    r(u+.5,9,4,1.4,'#87cfdb');
  }
  r(8,21,6,1,sun);
  c.restore();
  cart(c,t,route);
}

export function dockLights():StreetLayer[] {
  const layers:StreetLayer[]=sheds.map(x=>{
    const {image,lights}=shedShell(x);
    return {
      x:x*2, y:shippingOffice.sill*2,
      // Include the mast above the shell and the full cart run to the pier.
      extent:{halfWidth:shedWidth,above:2*(shippingOffice.sill-roofTop(x)+19),
        below:2*((x===shippingOffice.x?shippingOffice.step:freightEnd+2)-shippingOffice.sill)},
      paint(c:C,t:number,doors:Map<string,number>,night=0){
        c.save();
        c.scale(2,2);
        c.drawImage(image,x-shedWidth/2,shedTop,shedWidth,shedHeight);
        pennant(c,x,t);
        for(const shine of lights)shine(c,t,night);
        for(const side of [-1,1]){
          const u=x+side*23;
          quayGlass(c,u-7,704,t+u*.14,night);
          c.save();
          c.translate(x+side*14,708);
          c.scale(.55,.85);
          sconce(c,0,0,night);
          c.restore();
        }
        if(x===shippingOffice.x)for(const dx of dormerOffsets)
          dormerGlass(c,x+dx,683,t+x*.14,night);
        if(x===72)for(const d of [-12,0,12])iceGlass(c,x+d-5,663,t+d*.15,night);
        if(x===240){
          c.fillStyle='#fff9b8';
          c.fillRect(x-13+Math.floor(t*2)%7*4,697,2,1);
        }
        const open=doors.get('port') ?? 0;
        if(x===shippingOffice.x){
          const {sill,half,rise}=shippingOffice;
          streetDoor(c,'port',x,sill,half,rise,open,night);
        }else loadingBay(c,x,t);
        c.restore();
      }
    };
  });
  for(const {x,dir} of cranes)layers.push({
    x:x*2,y:(cab.base+cab.top+cab.height)*2,
    paint(c,t,_doors,night=0){
      c.save();
      c.translate(x*2,cab.base*2);
      c.scale(2*dir,2);
      const r=pen(c);
      r(-9,-26,17,14,ink);
      r(-8,-25,15,12,'#dc833d');
      windowFrame(c,'port',cab.left,cab.top,cab.width,cab.height,(u,v,w,h)=>{
        r(u,v,w,h,'#37657a');
        r(u,v,w,h*.4,'#a2deea');
        r(u+w*.15,v,w*.12,h,'#abe8f666');
        r(u+w*.65,v+h*.72,w*.35,h*.28,ink);
      });
      // The projected back edge of the sill must clear the glazing.
      ledge(c,-9,-14,17,2,'#cf6735',sun);
      cabLight(c,cab.left,cab.top,t+x*.07,night);
      c.restore();
    },
  });
  return layers;
}

function officeEntry(c:C) {
  const {x,sill,half,rise,step}=shippingOffice;
  const r=pen(c);
  const [edge,face,gold,light]=finishes.coast;
  const top=sill-rise;
  r(x-half-3,top-4,2*half+6,rise+5,edge);
  for(const d of [-1,1]){
    const u=x+d*(half+1.5);
    r(u-1,top,2,rise,face);
    r(u-.65,top+1,.5,rise-2,gold);
    r(u-1.5,sill-3,3,3,ink);
    r(u-1.5,sill-3,3,.6,light);
  }
  ledge(c,x-half-4,top-5,2*half+8,3,face,gold);
  entranceSteps(c,'port',x,step,half+1);
}

// Tie the private drive into the customs slab after laying the dock floor.
// The cart transfers from the west, leaving the east wheel guide continuous.
function unloadingPad(c:C) {
  const {x,stop,bumper,half}=receivingBay;
  const r=pen(c);
  c.save();
  c.fillStyle=asphalt(c);
  c.fillRect(x-half,stop,2*half,bumper-stop);
  for(const side of [-1,1]){
    const u=x+side*(half-1);
    r(u-.75,stop-6,1.5,bumper-stop+6,ink);
    r(u-.45,stop-6,.9,bumper-stop+6,sun);
    for(const y of [650,656,662])r(u-.75,y,1.5,1.2,pale);
  }
  r(x-half-1,bumper-2,2*half+2,3,ink);
  for(let u=x-half;u<x+half;u+=4)r(u,bumper-1.6,2,1.7,sun);
  for(const u of [x-5,x+2])r(u,bumper-4,3,2,'#191a32');
  // Inset transfer rollers along the warehouse edge.
  r(217,657,50,7,ink);
  for(let u=218;u<267;u+=3){
    r(u,658,2,5,'#566378');
    r(u,658,.7,5,'#adbec0');
  }
  r(217,657,50,.8,'#efbd76');
  r(217,663,50,.8,'#efbd76');
  c.restore();
}

export function dock(c: C) {
  const r = pen(c);
  // The receiving yard opens onto a continuous timber apron. Keep the centre
  // gate and the three finger piers clear for the walking network.
  r(4, 659, 308, 113, '#544959');
  c.fillStyle=groundFinish(c,'transit');
  c.fillRect(5,660,306,96);
  unloadingPad(c);
  c.fillStyle=groundFinish(c,'coast');
  c.fillRect(5,756,306,14);
  const {x:office,step}=shippingOffice;
  c.fillRect(office-10,step,20,756-step);
  for(const d of [-1,1]){
    r(office+d*10,step,1,756-step,ink);
    r(office+d*9,step,1,756-step,'#ffd382');
  }
  for(const x of sheds)r(x-37,691,76,45,'#46304255');
  // The same stone bond runs in from the street. Recessed edge lights and
  // rails stop at the boardwalk, leaving the full centre clear for walkers.
  const {x:gate,half,landing}=quayPassage;
  c.fillStyle=sidewalkStone(c);
  c.fillRect(gate-half,659,2*half,landing-659);
  for(const d of [-1,1]){
    const u=gate+d*(half+1);
    r(u-1,660,2,landing-660,ink);
    r(u-.5,660,1,landing-660,'#d7b87d');
    for(let y=663;y<landing;y+=12){
      r(u-1.5,y-2,3,4,ink);r(u-1,y-1,2,1.5,'#ffde88');
    }
  }
  for(const [a,b] of [[quayPassage.x+half+2,freightLanes[1]-freightHalfWidth-2],
                       [freightLanes[0]+freightHalfWidth+2,office-11]]){
    r(a,757,b-a,2,ink);
    for(let u=a;u<b-2;u+=5)r(u,757,2,1,sun);
  }
  for (const [x,y,i] of cargoStacks) {
    r(x + 2, y + 3, 26, 13, '#442e4077');
    r(x, y, 26, 14, ink);
    r(x + 1, y + 1, 24, 12, ['#c65037', '#177b7d', '#dc8b37', '#37628c'][i]);
    for (let j = 0; j < 8; j++) r(x + 1 + j * 3, y + 1, 1, 11, '#21152f66');
    if(i===1||i===3)for(const d of [4,20])r(x+d,y+1,2,12,'#ffc471');
    if(i===2)for(let k=0;k<4;k++)r(x+3,y+7+k,17-k*2,.65,ink);
    if(i===0){r(x+5,y+7,15,4,ink);r(x+7,y+8,11,2,pale);}
    r(x+(y>745?3:18),y+7,4,3,pale);
    r(x + 1, y + 1, 24, 4, '#ffe9c555');
    r(x + 1, y + 5, 24, 1, ink);
  }
  // Working fingers under the public header. The raised kerb closes
  // the gap to the inner footway without projecting into its openings.
  for(const {lane:x,cartX,stripe,divider} of freightBays){
    pier(c,x,quayHeader,x,quayEnd);
    // Stained timber and inset brass studs separate the porter strip.
    const top=quayHeader-4;
    r(Math.min(stripe,divider)+1,top,Math.abs(stripe-divider)-2,quayEnd-top,'#18374844');
    r(stripe-.75,top,1.5,quayEnd-top,'#462c31');
    for(let y=top;y<quayEnd-2;y+=6)r(stripe-.5,y,1,4,'#ffe095');
    // Keep the entire loaded trolley inside the four pickup marks.
    const centre=cartX+.5;
    for(const d of [-1,1]){
      const u=centre+d*7.5;
      for(const v of [freightEnd-13,freightEnd+4]){
        r(d<0?u-.5:u-4.5,v,5,1.2,pale);
        r(u-.5,v<freightEnd?v:v-4,1,5,pale);
      }
    }
    r(divider-1,quayHeader+6,2,quayEnd-quayHeader,ink);
    // Stop blocks at the end of the loading deck are beyond the
    // maximum cart runout. Leave the public return walk unobstructed.
    r(x-freightHalfWidth,quayEnd,2*freightHalfWidth,4,ink);
    for(let j=-freightHalfWidth;j<freightHalfWidth;j+=4)
      r(x+j,quayEnd+.4,2,2,sun);
    for(let y=quayHeader+7;y<quayEnd+5;y+=5)
      r(divider-.6,y,1.2,3,sun);
  }
  // Mooring barrels, tied rope and a pallet of fish boxes along the wharf.
  for (const [x, y] of [
    [52, 784],
    [131, 816],
    [260, 784],
  ]) {
    const end = x === 52 ? 72 - freightHalfWidth : x === 131 ? 148 : 240 + freightHalfWidth;
    r(Math.min(x - 8, end), y - 6, Math.abs(end - x) + 8, 13, ink);
    for (let i = 0; i < 6; i++)
      r(Math.min(x - 7, end), y - 5 + 2 * i, Math.abs(end - x) + 7, 1.8, i % 2 ? '#ad663c' : '#d18b52');
    r(x - 6, y - 5, 12, 10, ink);
    for (let j = 0; j < 4; j++) r(x - 5, y - 4 + j * 2, 10, 1.6, j % 2 ? '#cc8c53' : '#edad70');
    for (const d of [-1, 1]) {
      r(x + d * 4, y - 4, 1, 8, '#623d37');
      r(x + d * 4, y - 4, 1, 0.8, pale);
    }
    for (const u of [x - 6, x + 1]) {
      r(u, y - 11, 6, 9, ink);
      r(u + 1, y - 10, 4, 7, '#a3623a');
      r(u + 1, y - 10, 4, 2, '#fcc77b');
      r(u + 1, y - 6, 4, 1, ink);
    }
  }
  for (const [x, y] of [
    [72-freightHalfWidth-6, 804],
    [148, 800],
    [240+freightHalfWidth-6, 816],
  ]) {
    c.strokeStyle = '#ffdc96';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(x + 6, y - 16);
    c.quadraticCurveTo(x + (x<72?1:11), y - 9, x + 6, y);
    c.stroke();
  }
  const {stroke}=tools(c);
  // Braced crane legs and elevated operator cabins, mirrored away from the access path.
  for (const {x,dir:d} of cranes) {
    c.save();
    c.translate(x, cab.base);
    c.scale(d, 1);
    // The hoist trolley runs between 10 and 18 units from the column.
    // Keep its end stop outside the neighbouring roof and the pennants.
    r(-7,-27,14,78,ink);
    r(-5,-25,10,74,'#573e43');
    for(let j=0;j<7;j++){
      const y=-14+j*9;
      stroke('M-5 '+y+'l10 9m-10 0l10 -9',1.3,'#d67c32');
      r(-5,y,10,1.3,sun);
    }
    for(const u of [-6,4]){
      r(u,-18,2,68,'#ed933e');
      r(u,-18,.6,68,'#ffe294');
    }
    ledge(c,-8,46,16,4,'#405065',sun);
    r(-10,-36,32,10,ink);
    r(-9,-35,30,7,'#784637');
    for(let i=0;i<5;i++)stroke('M'+(-9+i*6)+' -28l3 -7l3 7',1.3,sun);
    r(-10,-36,32,1.2,'#ffe099');
    r(-10,-28,32,1,sun);
    c.restore();
  }
}
function quayLife(c: C, t: number) {
  for (const x of quayWalks) {
    for(let j=0;j<3;j++){
      const drift=Math.sin(t*2+j+x);
      c.fillStyle=j===0?'#142b4666':'#bdfaff80';
      c.fillRect(x-5+drift*2,quayEnd+11+j*2,9+drift*3,.85);
    }
  }
  // Automated transfer carts leave the pedestrian routes to visiting sessions.
  const r = pen(c);
  cart(c,t,transferAt(t));
  for (const {x,dir:d} of cranes) {
    const cycle = t * 0.62 + d;
    const u = x + d * (14 + 4 * Math.sin(cycle)),
      y = 703 + 10 * Math.cos(cycle * 2);
    r(u - 3, 684, 6, 5, ink);
    r(u - 2, 685, 4, 2, sun);
    r(u - 1, 685, 2, 1, Math.sin(cycle*6)>0?pale:'#dc5743');
    for (const a of [-2, 2]) r(u + a, 688, 0.85, y - 688, ink);
    r(u - 4, y, 8, 4, sun);
    r(u - 1, y + 4, 2, 3, ink);
    r(u - 7, y + 6, 14, 11, ink);
    r(u - 6, y + 7, 12, 9, '#955134');
    r(u - 6, y + 7, 12, 3, '#e4ab62');
    r(u - 3, y + 11, 6, 3, '#ffe4a0');
    r(u - 2, y + 12, 4, 1, '#64434a');
    for (const a of [-5, 3]) r(u + a, y + 7, 1.5, 9, '#ffda82');
  }
  for (let i = 0; i < 4; i++) {
    const x = 155 + Math.cos(t * 0.32 + i * 0.42) * 73 + i * 9;
    const y = 846 + Math.sin(t * 0.72 + i) * 7 + i * 4;
    r(x - 3, y + 6, 7, 1, '#103a5b88');
    r(x - 2, y, 4, 2, pale);
    for (const d of [-1, 1])
      for (let j = 1; j <= 4; j++) r(x + d * j, y - Math.sin(i + t * 6) * j * 0.74, 1.4, 1.5, '#fff7dd');
  }
  for (const [x, y] of [
    ...berthMarkers,
    [522, 674],
    [1778, 663],
    [2154, 755],
  ]) {
    const v = y + Math.sin(x + t * 2);
    r(x - 7, v + 1, 15, 3, '#07265255');
    r(x - 6, v, 12, 2, '#f9ffff');
    r(x - 4, v - 3, 8, 4, '#ae3541');
    r(x - 3, v - 2, 6, 1, pale);
    r(x - 1, v - 7, 2, 5, ink);
    r(x - 1, v - 8, 2, 2, Math.sin(t * 4 + x) > 0 ? sun : pale);
  }
}
function bayLife(c: C, t: number) {
  const view = c.getTransform();
  const r = pen(c);
  const visible = (x: number, y: number, w: number, h: number) =>
    view.e + (x + w) * view.a >= 0 && view.e + (x - w) * view.a < c.canvas.width &&
    view.f + (y + h) * view.d >= 0 && view.f + (y - h) * view.d < c.canvas.height;

  if(visible(412,866,56,110)){
    c.save();
    // Only the water-facing halves of the ripples are visible. Anchor
    // them outside the posts, clear of the rescue rings and walking deck.
    for(const side of [-1,1]){
      const x=lagoonPier[0]+side*(lagoonHalfWidth+3);
      const end=wetPosts[wetPosts.length-1]+10;
      const shade=c.createLinearGradient(x,0,x+side*6,0);
      shade.addColorStop(0,'#11294757');shade.addColorStop(1,'#11294700');
      c.fillStyle=shade;c.fillRect(x,lagoonPier[1]+9,side*6,end-lagoonPier[1]-9);
      for(const y of wetPosts){
        const f=(t*.64+y*.037+side*.17)%1;
        c.beginPath();
        c.ellipse(x,y+f*2,2+6*f,1+2*f,0,side>0?-1.35:1.79,side>0?1.35:4.49);
        c.strokeStyle='rgba(198,255,255,'+(.68*(1-f))+')';c.lineWidth=.85;c.stroke();
      }
    }
    for(let i=0;i<6;i++){
      const drift=Math.sin(t*2.7+i*2.36);
      r(lightDeck.left+2+drift,lightDeck.bottom+4+i*1.6,lightDeck.right-lightDeck.left-4+drift,1,
        i%2?'#1a39546b':'#dfa36655');
    }
    c.restore();
  }

  // The old cays are part of the continuous coast. Keep the animated
  // palms on the dry banks and leave the ferry and launch lanes clear.
  for (const [x, y] of bayPalms) {
    if (!visible(x, y, 62, 70)) continue;
    for (let i = 0; i < 10; i++) {
      const u = x + Math.sin(x + i * 7) * 32;
      const v = y + Math.cos(x + i * 3) * 6;
      if (i % 3 === 0) {
        r(u-4,v,8,2,'#8e744e');
        r(u-3,v-3,6,4,'#596577');
        r(u-2,v-4,4,3,'#b1afb1');
        r(u-2,v-4,3,1,pale);
      } else {
        r(u-3,v,7,2,'#bc914a');
        for (let k=-2;k<=2;k++) {
          const h = 2 + Math.cos(i+k+t*.8);
          r(u+k,v-h,1.3,h+1,'#4e8c42');
          r(u+k,v-h,1.3,1,'#afcc49');
        }
      }
    }
    for (const d of [-1, 1]) {
      coconut(c,x+d*17,y,d<0?34:27,d,t);
    }
  }

  // The jet ski circles west of the swim boundary. Sample previous positions
  // so its wake follows the turn instead of swinging through the rider.
  const path = (s: number) => [589 + 118 * Math.sin(s), 832 + 18 * Math.cos(s)];
  const phase = t * 0.43;
  const [x, y] = path(phase);
  if (visible(x, y, 95, 48)) {
    for (let j = 0; j < 22; j++) {
      const f = j / 22;
      const [a, b] = path(phase - f * 0.46);
      for (const d of [-1, 1]) {
        const v = b + d * (2 + 6 * f) + Math.sin(t * 9 + j);
        r(a - 3, v, 7, 2, '#89ece1');
        r(a - 2, v, 4, 1, j % 3 ? pale : '#51bbce');
      }
    }
    c.save();
    c.translate(x, y + Math.sin(t * 9));
    const facing = Math.cos(phase);
    c.scale(Math.sign(facing || 1) * (0.48 + 0.52 * Math.abs(facing)), 1);
    c.rotate(-.07 + Math.sin(t*7)*.055);
    // Jets fan aft, then collapse into the wake.
    for (let i=0;i<10;i++) {
      const f = (t*2+i*.1)%1;
      r(-12-f*13, -2-18*f*(1-f)+(i%3),2,1.2,i%2?pale:'#80eafa');
    }
    r(-13, 1, 25, 4, '#164663');
    for (let j = 0; j < 5; j++) {
      r(-14 + j, -4 + j, 29 - j * 2, 1, ink);
      r(-13 + j, -4 + j, 27 - j * 2, 1, j === 2 ? pale : '#ec4635');
    }
    r(-11, -7, 13, 4, ink);
    r(4, -10, 3, 6, ink);
    r(6, -7, 7, 4, sun);
    for (let i=0;i<6;i++) {
      r(7+i,-7-i*.5,6,4,ink);
      r(7+i,-7-i*.5,5,2,i%2?sun:'#ffa234');
      r(-6+i*1.7,-3,1,2,pale);
    }
    r(-12,-7,8,1,'#a4dcec');
    r(4,-11,6,2,'#67d9f9');
    r(-6, -14, 7, 8, '#ff782b');
    r(-5, -12, 6, 2, sun);
    r(0, -11, 6, 2, '#efad75');
    r(-4, -20, 7, 7, ink);
    r(-4, -20, 7, 3, pale);
    r(0, -16, 3, 3, '#eab076');
    r(-3,-21,5,1,sun);
    r(-1,-18,5,2,'#3387b6');
    r(2,-18,2,1,pale);
    r(-4,-9,5,2,'#273041');
    r(0,-8,2,4,'#eab076');
    c.restore();
  }

  // Seated on the outside edge of the estate boardwalk, facing the bay.
  if (visible(1725, 867, 38, 42)) {
    c.save();
    const beat = t % 10;
    const pull = Math.max(0, 1 - Math.abs(beat - 7) / 1.2);
    const bob = 883 - 37 * pull + Math.sin(t * 4);
    r(1740, 864, 10, 4, ink);
    r(1740, 865, 3, 10, ink);
    r(1743, 854, 7, 10, '#197587');
    r(1742, 855, 3, 7, '#63c9ba');
    r(1743, 847, 7, 7, '#cb8552');
    r(1743, 845, 7, 4, sun);
    r(1739, 848, 14, 2, '#8a5032');
    c.beginPath();
    c.moveTo(1745, 860);
    c.lineTo(1720 + 5 * pull, 844 - 8 * pull);
    c.lineWidth = 1.6;
    c.strokeStyle = ink;
    c.stroke();
    c.beginPath();
    c.moveTo(1720 + 5 * pull, 844 - 8 * pull);
    c.quadraticCurveTo(1716, 852 - 12 * pull, 1714, bob);
    c.strokeStyle = pale;
    c.lineWidth = 0.7;
    c.stroke();
    r(1712, bob - 2, 4, 4, '#f14d34');
    r(1706, 885, 16, 1, '#86e7e4');
    if (pull > 0.25) {
      r(1711, bob + 3, 6, 9, '#76ebcf');
      r(1712, bob + 4, 2, 2, ink);
      r(1710 + Math.sin(t * 14) * 2, bob + 12, 8, 3, sun);
    }
    c.restore();
  }

  if (!visible(872, beachPier - 22, 144, 32)) return;
  for (const left of [762,918]) for(let j=0;j<5;j++){
    const u = left + j * 14;
    const v = beachPier - 15 + Math.sin(t * 3 + j);
    r(u - 3, v, 6, 2, '#236888');
    r(u - 2, v - 3, 4, 4, j % 2 ? pale : '#fa6432');
  }
  for (const [i, cap] of ['#f35549', '#ffbd35', '#88fcbd'].entries()) {
    const u = [777,809,946][i] + 10 * Math.sin(t * 0.38 + i);
    const v = beachPier - 24 + (i % 2) * 3 + Math.sin(t * 4 + i);
    c.save();
    c.translate(u,v);
    c.scale(.72,.72);
    swimmer(c, 0, 0, t * 5 + i, cap);
    c.restore();
  }
}

const sprayFrames: HTMLCanvasElement[] = [];

export function sea(c: C, t: number) {
  const r = pen(c);
  const view = c.getTransform();
  if (view.f + view.d * 630 < c.canvas.height) {
    bayLife(c, t);
    crossing(c, t);
    quayLife(c, t);
    harborFleet(c, t);
    for (const [x,y] of buoys) marker(c,x,y,t);
  }
  for (let i = 0; i < 15; i++) {
    const x = 532 + Math.cos(i * 2.1) * 12,
      y = 332 + Math.sin(i * 2.1) * 7,
      f = (t * 1.4 + i / 15) % 1;
    r(532 + (x - 532) * f, 326 + (y - 326) * f - 17 * Math.sin(f * Math.PI), 2, 3, '#cdffff');
  }
  if(view.e+130*view.a>=0 && view.e+12*view.a<c.canvas.width &&
     view.f+250*view.d>=0 && view.f+78*view.d<c.canvas.height && view.a>.55) riverCurrent(c,t);
  for (let j = 0; j < 9; j++)
    r(40 + ((j * 7) % 21), 215 + ((j * 9) % 25) + 2 * Math.sin(t * 2 + j), 5, 1, '#96e9f4');
  // The two falling ribbons alone make hundreds of draws per frame. Use
  // their full spray bounds and keep the fountain above on its own clock.
  if (view.e + 124 * view.a < 0 || view.e + 36 * view.a > c.canvas.width ||
      view.f + 96 * view.d < 0 || view.f + 34 * view.d > c.canvas.height) return;
  // At overview the waterfall is only a few dozen pixels. Its falling
  // highlights repeat every 19 steps, but the foam has an independent phase.
  if (view.a <= 1) {
    const frame = Math.floor(t * 25) % 19;
    let tile = sprayFrames[frame];
    if (!tile) {
      tile = document.createElement('canvas');
      tile.width = 88;
      tile.height = 64;
      const g = tile.getContext('2d')!;
      g.translate(-36, -34);
      headrace(g, (frame + .5) / 25);
      sprayFrames[frame] = tile;
    }
    c.drawImage(tile, 36, 34);
  } else headrace(c, t);
  c.save();
  // Stagger the two impacts. Taper the foam as it enters the lower pool.
  for(const [index,shelf] of shelves.entries()){
    const x=shelf.x[18],y=shelf.y+18;
    for(let i=0;i<15;i++){
      const d=i-7;
      const phase=t*4+i*2.7+index*3;
      const u=x+d*1.35+Math.sin(phase)*.7;
      const v=y+Math.sin(phase*.6)*1.1;
      r(u-1,v,2.4,1.6,i%2?'#eeffff':'#9ae6ea');
      const f=(t*1.65+i*.37+index*.5)%1;
      if(i%2)r(u+d*f*.28,v-11*f*(1-f),1,1,'#ddffffbf');
    }
    if(index)for(let j=0;j<3;j++){
      const f=(t*.86+j/3)%1;
      c.beginPath();c.ellipse(x+3*f,y+1+f*5,4+6*f,1+1.6*f,.19,0,Math.PI);
      c.strokeStyle='rgba(190,255,255,'+(.78*(1-f))+')';c.lineWidth=.65;c.stroke();
    }
  }
  c.restore();
}

function headrace(c: C, t: number) {
  const r=pen(c);
  // Paint each scanline once, including the step shared by the two falls.
  for(const [i,{centre:x,y,width:w}] of shelfEdges.entries()){
    r(x-w,y,w*2+1,1,'#197ba3');
    r(x-w+2,y,w*2-3,1,'#39bbd1');
    for(let j=0;j<6;j++){
      const phase=(i-(t*25)%19+j*13+19)%19;
      const u=x+Math.round((j-2.5)*(w-2)/2.8);
      r(u-1,y,2,1,i<2||Math.abs(i-17)<2||phase<4?'#d8fcff':'#76dcee');
    }
  }
}

// Fixed scenery outside the playable city. Paint only on camera changes.
export function outskirts(c: C, left: number, top: number, w: number, h: number) {
  const W = c.canvas.width,
    H = c.canvas.height;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b547d');
  g.addColorStop(0.68, '#0c86ac');
  g.addColorStop(1, '#0a5188');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (left <= 0 && top <= 0) return;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(left, top, w, h);
  c.clip('evenodd');
  tide(c, W, H, 0);
  const k = w / 1200;
  c.translate(left, top);
  c.scale(k, k);
  const tree = (x: number, y: number, d: number) => {
    const seed = Math.round(Math.abs(x + y));
    const p = streetProp(seed % 4 ? 'pine' : 'tree',x,y+300);
    const size = d * 0.84;
    c.drawImage(p.canvas, x - p.ax * size, y - p.ay * size, p.width * size, p.height * size);
  };
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(1200, 0);
      c.scale(-1, 1);
    }
    const ridge = new Path2D(
      'M0 -75H-185L-192 42Q-105 60 -124 182T-67 347Q-33 392 -137 453T-171 655Q-150 710 -70 691L-32 754H0Z',
    );
    for (const [size, col] of [
      [48, '#45b9bc'],
      [32, '#8de1cf'],
      [26, ink],
      [23, '#785858'],
      [15, '#af9871'],
      [9, '#354f38'],
    ] as const) {
      c.lineWidth = size;
      c.strokeStyle = col;
      c.stroke(ridge);
    }
    c.fillStyle = side === 1 ? '#50884c' : '#38734a';
    c.fill(ridge);
    for (let y = -55; y < 745; y += 9)
      for (let x = -189; x < -4; x += 10) {
        const u = x + 6 * Math.sin(x * 5 + y),
          v = y + 5 * Math.sin(x + y * 5);
        if (c.isPointInPath(ridge, left + k * (side === 1 ? 1200 - u : u), top + k * v))
          tree(u, v, 0.7 + Math.sin(x * y + 1) * 0.26);
      }
    c.restore();
  }
  for (let j = 0; j < 12; j++) {
    const x = (j * 361) % 1200,
      y = 826 + ((j * 74) % 280);
    for (const [s, col] of [
      [52, '#2287aa'],
      [46, '#69ccbd'],
      [42, '#e1bc74'],
      [36, '#719348'],
    ] as const) {
      c.beginPath();
      c.ellipse(x, y, s, s * 0.57, 0, 0, 7);
      c.fillStyle = col;
      c.fill();
    }
    for (let v = -25; v <= 25; v += 10) tree(x + v, y + 7 * Math.sin(v), 1);
  }
  c.restore();
}

// One continuous tide below the transparent coast, piers and outdoor actors.
export function ocean() {
  const tiles = Array.from({ length: 16 }, (_, frame) => {
    const tile = document.createElement('canvas');
    // Periodic nodes keep adjoining tiles seamless. Draw each shared edge
    // once, then cache the phase rather than running per-pixel work at zoom.
    tile.width = 192;
    tile.height = 112;
    const g = tile.getContext('2d', { willReadFrequently: true })!;
    const phase = (frame * Math.PI) / 8;
    const tau = 2 * Math.PI;
    function node(i: number, j: number) {
      const u = (i * tau) / 12,
        v = (j * tau) / 14;
      return [
        i * 16 + (j % 2 ? 8 : 0) + 2.5 * Math.sin(phase + 2 * v + 3 * u) + 1.4 * Math.cos(2 * phase + 3 * v),
        j * 8 + 1.65 * Math.cos(phase + u * 5 + v) + Math.sin(2 * phase - v * 2 + u),
      ] as const;
    }
    for (let j = -1; j <= 14; j++)
      for (let i = -1; i <= 12; i++) {
        const [x, y] = node(i, j);
        const flash =
          Math.sin(phase + tau * (i / 12 + (j * 3) / 14)) * Math.cos(phase + tau * ((i * 5) / 12 - j / 14));
        g.fillStyle = flash > 0 ? '#0068a01c' : '#064c8617';
        g.beginPath();
        g.ellipse(x, y, 5 + flash, 3.8, flash * 0.4, 0, tau);
        g.fill();
        g.beginPath();
        const [left, ly] = node(i - Number(j % 2 === 0), j + 1);
        const [right, ry] = node(i + Number(j % 2 !== 0), j + 1);
        g.moveTo(left, ly);
        g.bezierCurveTo(left + 1, ly - 3, x - 4, y, x, y);
        g.bezierCurveTo(x + 4, y, right - 2, ry - 2, right, ry);
        g.strokeStyle = flash > 0.55 ? '#9cf8f442' : '#7ef4ea24';
        g.lineWidth = 1.4 + flash * 0.42;
        g.stroke();
        if (flash > 0.63) {
          g.fillStyle = '#edffffbb';
          g.fillRect(x - 1, y, 4.2, 1.1);
          g.fillRect(x - 3, y + 1, 1.9, 0.8);
        }
      }
    return tile;
  });
  const patterns: CanvasPattern[] = [];
  return (c: C, t: number) => {
    // The solid inner mainland fully hides the animated sea. Keep the
    // river, coast, islands and camera edges on the normal water pass.
    const view = c.getTransform();
    const left = -view.e/view.a, top = -view.f/view.d;
    const right = left+c.canvas.width/view.a, bottom = top+c.canvas.height/view.d;
    if(left>380 && right<2180 && top>40 && bottom<590)return;
    const f = Math.floor(t * 7) % tiles.length;
    const g = c.createLinearGradient(0,-1950,0,cityHeight);
    g.addColorStop(0,'#176896');
    g.addColorStop(.31,'#188fa7');
    g.addColorStop(.66,'#31c8c0');
    g.addColorStop(.91, '#0e99c7');
    g.addColorStop(1, '#095caa');
    c.fillStyle = g;
    const bounds = [
      left, top,
      c.canvas.width / view.a,
      c.canvas.height / view.d,
    ] as const;
    c.fillRect(...bounds);
    c.fillStyle = patterns[f] ??= c.createPattern(tiles[f], 'repeat')!;
    c.fillRect(...bounds);
    // Vector reflections remain crisp at maximum map zoom. The cached tile
    // supplies the base texture while these long glints provide water depth,
    // specular highlights and a readable wind direction.
    c.save();
    c.globalCompositeOperation = 'screen';
    c.lineCap = 'round';
    const seed = Math.floor(t * 11);
    const detail = Math.min(3, Math.max(1, c.getTransform().a / 1.2));
    for (let i = 0; i < Math.floor(96 * detail); i++) {
      const x = ((i * 173 + seed * 9) % (cityWidth + 180)) - 90;
      const y = 650 + ((i * 47 + seed * 3) % Math.max(1, cityHeight - 650));
      if (x + 36 < bounds[0] || x - 2 > bounds[0] + bounds[2] ||
          y + 6 < bounds[1] || y - 6 > bounds[1] + bounds[3]) continue;
      const drift = Math.sin(t * .7 + i) * 5;
      const len = 9 + (i % 5) * 6;
      const g = c.createLinearGradient(x, y, x + len, y);
      g.addColorStop(0, '#dfffff00'); g.addColorStop(.42, i % 4 ? '#b9ffff58' : '#fffbdc78'); g.addColorStop(1, '#dfffff00');
      c.strokeStyle = g; c.lineWidth = i % 7 === 0 ? 2 : 1;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len * .5, y + drift, x + len, y); c.stroke();
      if (i % 9 === 0) {
        c.fillStyle = '#f2ffff9b'; c.beginPath(); c.arc(x + len * .5, y + drift * .5, 1.15, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  };
}

// The lamp posts are upright sprites. Only the horizontal deck is mirrored.
function ferryPier(c: C, deck: typeof ferryDecks[number]) {
  const { x, shore, dir, length, half } = deck;
  c.save();
  c.translate(x, shore);
  c.scale(1, dir);
  const r = pen(c);
  r(-half + 1, 5, half * 2 + 1, length - 3, '#132f4c66');
  r(-half, 3, half * 2, length - 3, ink);
  for (let v = 4; v < length - 1; v += 4) {
    r(1-half, v, half*2-2, 3.8, v%8 ? '#b9794c' : '#cb8d55');
    r(1-half, v, half*2-2, .65, '#f2be81');
    r((v%12)-8, v+2, 6, .5, '#a46042');
    for (const d of [-1,1]) r(d*8-.5, v+1, 1, 1, '#63403b');
  }
  // Flush stone apron and a high-contrast tactile strip at the ramp hinge.
  r(-half, 0, half*2, 4, '#a1846c');
  for (let u = -half; u < half; u += 6) {
    r(u, 0, 5.6, 3.4, '#ead3ad');
    r(u, 0, 5.6, .7, '#fff1cc');
  }
  r(-7, length-3, 14, 3, '#684638');
  for (let u = -6; u <= 6; u += 2) r(u-.65, length-2.5, 1.3, 1.6, sun);
  for (const d of [-1,1]) {
    const edge = d*(half-1);
    r(edge-1, 6, 2, length-12, ink);
    r(edge-.6, 6, 1.2, length-12, '#ffc57c');
    for (const v of [6, length-1]) {
      r(edge-2, v-1, 4, 3, ink);
      r(edge-1, v-.5, 2, 1, pale);
    }
    r(edge-2, length-1, 4, 3, '#192338');
    r(edge-1, length-1, 2, 1, '#8eacc3');
    r(d*8-1, length-1, 2, 1, sun);
  }
  c.restore();
}

export function pier(c: C, x: number, y: number, endX: number, endY: number) {
  const deck = x===endX && ferryDecks.find(d=>d.x===x && d.span[1]===y && d.span[3]===endY);
  if (deck) return ferryPier(c, deck);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(endY - y, endX - x));
  const len = Math.hypot(endX - x, endY - y);
  const r = pen(c);
  const cargo = x === endX && y === quayHeader && freightLanes.some(lane=>lane===x);
  const lagoon=isLagoonPier(x,y,endX,endY);
  const edge = cargo ? freightHalfWidth : lagoon ? lagoonHalfWidth : 6;
  r(-5, -edge, len + 12, edge*2+2, '#142d4688');
  r(-5, -edge, len + 10, edge*2, ink);
  for (let i = -4; i < len + 4; i += 4) {
    r(i, 1-edge, 3.8, edge*2-2, i % 8 ? '#ba7543' : '#c38755');
    r(i, 1-edge, 1, edge*2-2, '#edbb77');
    r(i + 2, 2-edge, 0.7, edge*2-4, '#955834');
  }
  const finger=x===endX && y===quayHeader && endY===quayEnd;
  const water=finger?berthSide(x):0;
  // The produce pier is backed by dry land on its west side.
  const produce=y===beachPier && endY===beachPier;
  const rescueSide=x===endX && x===1008 && endY===beachPier ? 1 : water;
  const ringEdge=produce?-edge:rescueSide?-rescueSide*edge:edge;
  // Rotate into pier coordinates. Across a southbound deck, +k is west.
  if(finger && !cargo)for(const d of [-1,1]){
    if(water && d!==water)continue;
    const k=-d*edge;
    r(12,k-.9,len-24,1.8,ink);
    r(12,k-.55,len-24,1,'#ae653e');
    r(12,k-.55,len-24,.45,'#ffd899');
  }
  if(y===quayEnd && endY===quayEnd){
    // Break the outer guard at each junction, clear of the turning squares.
    const middle=shippingOffice.x-x;
    for(const [a,b] of [[7,middle-7],[middle+7,len-7]]){
      r(a,edge-1,b-a,2.4,ink);
      r(a,edge-.6,b-a,1.3,'#b77142');
      r(a,edge-.6,b-a,.5,'#ffda99');
    }
  }
  if(produce){
    // Leave the full landing clear and tie the rings to the pool side.
    const from=x===736?12:16,to=len-16;
    r(from,-edge-1,to-from,2,ink);
    r(from,-edge-.5,to-from,1,'#ffcb86');
  }
  if(lagoon)for(const k of [-edge,edge]){
    // Stop short of the cross-deck and the flared gravel landing.
    r(9,k-1,len-13,2,ink);
    r(9,k-.7,len-13,1.2,'#ac603b');
    r(9,k-.7,len-13,.45,'#ffd899');
  }
  for (let i = 0; i <= len; i += 16)
    for (const k of [-edge, edge]) {
      // Leave both ends and the transfer points clear of mooring posts.
      if (!clearOfJoint(x+(endX-x)*i/len,y+(endY-y)*i/len)) continue;
      if(x===endX && endY>y && !freeMarinaEdge(x,y+i,-Math.sign(k)))continue;
      if(finger && (i===0 || i===len || (water && Math.sign(k)===water)))continue;
      if(y===quayHeader && y===endY && k<0)continue;
      // The outboard pallet occupies the first cargo post.
      if(cargo && i===16)continue;
      r(i - 2, k - 2, 4.2, 4.2, ink);
      r(i - 1.6, k - 1.6, 3.1, 3.1, '#945535');
      r(i - 1.6, k - 1.6, 3.1, 1.3, '#ffd891');
      if (i % 64 === 32 && k === ringEdge && !(y===quayHeader && y===endY)) {
        const hook=k+(finger || rescueSide ?Math.sign(k)*2:0);
        c.beginPath();
        c.arc(i, hook, 2.8, 0, Math.PI * 2);
        c.strokeStyle = '#e65d42';
        c.lineWidth = 1.6;
        c.stroke();
        for (const d of [-1, 1]) r(i + d * 2.7 - 0.85, hook - 0.9, 1.7, 1.8, pale);
      }
    }
  c.restore();
}

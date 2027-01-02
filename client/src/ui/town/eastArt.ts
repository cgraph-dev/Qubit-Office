import {streetOptics,paintStreetOptics,type GroundPass} from './streetOptics';
import { streetJoin, roofFixture, roofPlane, returnWall } from './blockDepth';
import { tools } from '../../world/render/drawingTools';
import { entranceSteps } from '../../art/town/forecourt';
import { soffit } from '../../art/town/facadeLights';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import {pot} from './roomPlants';
import {bed, seat as cityBench} from '../../art/town/horticulture';
import {lotFloor,groundFinish,registerGround} from '../../art/town/surfaces';
import { streetDoor } from './automaticDoor';
import { coconut } from './palm';
import { gable, frontLedge, ledge, returns } from '../../art/town/roofForms';
import { appearanceFromSeed, paintCharacter, characterSprite, poseFrameDuration } from '../../art';
import { cityScale, facadeDensity } from '../../art/town/cityScale';
import { standApproaches } from '../../art/town/flight';
import { lamp } from './lamplight';
import { signFace } from './signage';
import { drawElevation, beginWindows, recessedSash, paintWindows, type WindowVisit } from './windows';
import { masonry, windowBay } from './materials';
import { displayFront, controlCab, liftWindows, terminalDisplays, facadeRow, hangarBays, guardGallery, guardLane, leafletSites, storefronts, standMarker, workshops, type Workshop, shutterLift, tugPosition, easternPorch, marketRoof, marketScale, serviceBay, camp, apronShuttle, terminalWings, terminalLips, terminalPlaza, terminalHands, terminalEntry, eastLots, yardCart } from './eastLots';

// Orthographic street elevations. Each facade owns its roof plane and threshold.
// Keep moving parts separate so the masonry is rasterized only once.
type C = CanvasRenderingContext2D;
const walls = new Map<string, HTMLCanvasElement>();
const smallWalls = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
const ink = '#15294a';
const ivory = '#fff1cb';

function brushes(c: C) {
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function panel(x: number, y: number, w: number, h: number, color: string, edge = ink) {
    box(x, y, w, h, edge);
    box(x + 1, y + 1, w - 2, h - 2, color);
    if(w>=8 && h>=6){
      box(x+1,y+1,w-2,.7,'#fff4d276');
      box(x+1,y+1,.6,h-2,'#fffad955');
      box(x+w-2.5,y+1,1.5,h-2,'#12234157');
      box(x+1,y+h-2.25,w-2,1.25,'#14204352');
    }
  }
  function shape(color: string, ...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function sign(x: number, y: number, label: string, size: number, color = ivory) {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.save();
    c.font = signFace;
    c.translate(x, y);
    const scale = Math.min(size / 64, size * 2.15 / c.measureText(label).width);
    c.scale(scale, scale);
    c.fillText(label, 0, 0);
    c.restore();
  }
  function glass(x: number, y: number, w: number, h: number, warm = false) {
    windowBay(c, x, y, w, h, warm);
    box(x, y + h + 1, w, 1, '#1b173755');
  }
  function crate(x: number, y: number) {
    panel(x, y, 13, 11, '#aa6a43');
    box(x + 1, y + 1, 11, 2, '#efbc77');
    for (const dx of [2, 10]) box(x + dx, y + 3, 1, 7, '#6e4634');
    box(x + 4, y + 4, 4, 3, ivory);
  }
  return { box, panel, shape, sign, glass, crate };
}

function shutter(c:C,face:string) {
  const {box}=brushes(c);
  box(-14,-28,28,28,'#233344');
  for(let i=0;i<6;i++){
    const y=-28+i*4.6;
    box(-14,y,28,4.2,face);
    box(-14,y,28,.65,'#bbcebf');
    if(i===1)for(let x=-13;x<13;x+=5.3){
      box(x,y+.4,4.7,3.8,ink);
      box(x+.6,y+1,3.5,2.4,'#74adbc');
      box(x+1,y+1,.8,2,ivory);
    }
    for(const x of [-13,12])box(x,y+2,1,1,'#b1bdae');
  }
  box(-4,-4,8,2,'#233344');
  box(-3,-4,6,.7,ivory);
}

function activeWorkshops(c:C,id:'airport'|'base',t:number) {
  const {box}=brushes(c);
  const {width,height}=serviceBay(id);
  for(const bay of workshops[id]){
    const lift=shutterLift(bay,t);
    if(lift===1)continue;
    c.save();
    c.translate(bay.x+bay.width/2,bay.sill);
    c.scale(width/28,height/28);
    c.beginPath();
    c.rect(-14,-28,28,28);
    c.clip();
    const edge=-28*lift;
    box(-14,edge,28,2,'#14142888');
    c.translate(0,edge);
    shutter(c,id==='airport'?'#457388':'#526857');
    c.restore();
  }
}

function serviceDoor(c:C,id:'airport'|'base',bay:Workshop) {
  const {sill:base,label}=bay;
  const cx=bay.x+bay.width/2;
  const {box,panel,sign}=brushes(c);
  const {width,height}=serviceBay(id);
  const frame='#233344', brass='#efbf68';
  const face=id==='airport'?'#457388':'#526857';
  c.save();
  c.translate(cx,base);
  c.scale(width/28,height/28);
  panel(-16,-30,32,30,frame);
  box(-14,-28,28,28,'#171c31');
  box(-12,-25,24,19,'#35435a');
  box(-8,-24,16,1.5,'#ffecac');
  box(-14,-6,28,6,'#626877');
  for(const x of [-12,6]){
    panel(x,-19,6,14,'#566878');
    for(const y of [-17,-12]){
      box(x+1,y,4,3,id==='base'?'#a99d63':'#c78350');
      box(x+1,y,4,.7,'#fbd991');
      box(x,y+3,6,1,ink);
    }
  }
  if(bay.use==='drill'){
    panel(-6,-13,12,10,'#a44536');
    for(const y of [-12,-9,-6])box(-4,y,8,1,'#efa873');
  }else if(bay.use==='front'){
    // Inbound baggage belt with a pair of tagged cases.
    panel(-6,-9,12,6,'#7e9198');
    for(let x=-5;x<6;x+=2)box(x,-8,1,4,'#374055');
    for(const x of [-5,0]){
      panel(x+1,-15,3,3,ink);
      panel(x,-13,5,6,x?'#a55644':'#397c8a');
      box(x+1,-12,1,4,ivory);
    }
  }else if(bay.use==='rear'){
    // Palletised freight held by blue webbing.
    for(const y of [-16,-10]){
      panel(-6,y,12,6,'#bb7946');
      box(-5,y+1,10,1,'#ffd088');
    }
    for(const x of [-4,3])box(x,-15,1,11,'#385679');
    box(-6,-4,12,1.5,'#c7986c');
  }else if(bay.use==='patrol'){
    panel(-6,-17,12,14,'#555f48');
    panel(-5,-16,10,7,'#1c3445');
    for(const x of [-4,1]){
      box(x,-15,3,5,'#89b2bd');
      box(x,-8,3,2,'#ffdea3');
      box(x,-4,3,2,ink);
    }
    box(-5,-5,10,1,'#999d86');
  }else{
    // Parked loader, with its mast contained within the freight bay.
    for(const x of [-6,3])box(x,-7,3,5,ink);
    panel(-5,-17,10,14,'#edac4a');
    panel(-4,-16,8,6,'#508698');
    box(-3,-15,4,1,'#a3d8d9');
    for(const x of [-4,2]){
      box(x,-10,2,7,ink);
      box(x,-4,2,2,'#abb8ba');
    }
  }
  for(const x of [-16,14])for(let i=0;i<3;i++)box(x,-9+i*3,2,1.5,brass);
  ledge(c,-17,-32,34,3,face,brass);
  panel(-7,-39,14,7,frame);
  sign(0,-33,label,5);
  c.restore();
}

function terminal(c: C) {
  const { box, panel, shape, sign, crate } = brushes(c);
  // Long runway and two apron extensions. Keep the existing terminal at
  // its architectural scale with the front steps centred on the street.
  panel(1, 7, 542, 42, '#54596c');
  // Rubber marks in the touchdown zones, recessed lighting strips and
  // paired distance markers. Keep the centreline aligned with flight().
  for (const d of [-1, 1]) {
    c.save();
    c.translate(272, 28);
    c.scale(d, 1);
    for (const y of [-7, 7]) {
      for (let i = 0; i < 34; i++) {
        const x = 68 + ((i * 43) % 115);
        const row = y + ((i * 19) % 9) * 0.62 - 3;
        box(x, row, 12 + (i % 19), 0.65, '#23263928');
      }
    }
    for (const side of [-1, 1]) {
      box(146, side * 11 - 1, 22, 3, '#dbe1db');
      for (const u of [74, 105, 192]) {
        box(u, side * 11, 12, 1, ivory);
        box(u, side * 13, 12, 1, ivory);
      }
    }
    c.restore();
  }
  for (const y of [10, 45]) box(4, y, 536, 1, ivory);
  for (let i = 50; i < 492; i += 18) box(i, 27, 10, 2, ivory);
  for (let i = 0; i < 6; i++) for (const x of [8, 527]) box(x, 14 + i * 5, 9, 3, ivory);
  sign(29, 32, '09', 11);
  sign(513, 32, '27', 11);
  for (const x of [45, 490]) {
    box(x - 9, 48, 19, 26, '#686d79');
    box(x, 48, 1, 26, '#feda70');
  }
  // Hatched exclusion zones and the apron service road.
  for (const x of [6, 448, 503]) {
    box(x, 51, 33, 14, '#728596');
    for (let k = 0; k < 5; k++) {
      const u = x + 1 + k * 5;
      shape('#f9d776', u, 64, u + 2, 64, u + 10, 52, u + 8, 52);
    }
    box(x, 50, 33, 1, '#eaf2dd');
    box(x, 65, 33, 1, '#eaf2dd');
  }
  for (const x of [45, 490]) {
    for (const d of [-1, 1]) {
      shape('#ffcc54', x, 54, x + d * 7, 49, x + d * 9, 49, x, 57);
      for (let i = 0; i < 3; i++) box(x + d * 8, 51 + i * 6, 1.5, 2, '#69f9fb');
    }
    box(x - 8, 60, 17, 1, ivory);
    box(x - 8, 62, 17, 1, ivory);
  }
  // The shuttle bay uses the same service finish as the baggage lane.
  box(58,50,61,16,'#58677b');
  for(const y of [50,65]) box(58,y,61,.7,ivory);
  box(4, 115, 128, 13, '#58677b');
  box(4, 116, 128, 1, ivory);
  for (const x of [174, 326]) {
    box(x, 50, 2, 19, '#e0eddf');
    box(x + 3, 50, 1, 19, '#e06150');
  }
  // Join the stands to the runway before painting the lead-in curves.
  // Leave the terminal roof and service road in front of this pavement.
  box(179,49,264,22,'#697380');
  for(let x=179;x<443;x+=11)box(x,49,.32,22,'#45576a');
  for(const y of [59,69])box(179,y,264,.36,'#45576a');
  box(179,69,264,1,ivory);
  box(243,45,138,4,'#54596c');
  for(const x of [243,380])box(x,45,1,4,'#f8ce68');
  // Three stands face the runway, connected by a striped service lane.
  for (let i = 0; i < 3; i++) {
    const u = 213 + 98 * i;
    box(u - 31, 52, 62, 1, '#e6d695');
    for (const d of [-1, 1]) box(u + 31 * d, 52, 1, 13, '#e6d695');
    box(u - 1, 49, 2, 13, '#e6d695');
    const marker = standMarker(i);
    panel(marker - 6, 55, 12, 8, ink);
    sign(marker, 61, String(i + 1).padStart(2, '0'), 5);
    if (i === 1) {
      // The centre stand is parallel to the terminal. Match flight.ts's two taxi arcs.
      for (const leg of standApproaches()) {
        leg.forEach(({x,offset},j) => {
          if (offset > 18 || j % 4 < 2) box(x, 28 + offset, 1.6, 1, '#facc62');
        });
      }
      continue;
    }
    c.save();
    c.translate(u, 60);
    shape('#53627988', -14, 4, 0, -6, 17, 5, 4, 5, 5, 9, -2, 9, -2, 4);
    const livery = i ? '#1b8090' : '#cf4d40';
    if (i) c.scale(0.82, 0.94);
    // Airliner and a shorter twin-prop, both facing the taxiway.
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      shape('#49607b', 1, -4, 17, 2, 17, 5, 1, 2);
      shape('#e6eef0', 1, -5, 17, 2, 17, 4, 1, 1);
      box(15, 2, 2, 2, d > 0 ? '#13cbbb' : '#e55d56');
      panel(6, -4, 4, 6, livery, '#47566e');
      if (i) box(4, -5, 8, 1, ink);
      box(7, -3, 2, 1, ivory);
      shape('#eeeeea', 0, 5, 7, 7, 7, 9, 0, 8);
      c.restore();
    }
    shape('#3d515e', -3, 3, -3, -7, -1, -11, 1, -11, 3, -7, 3, 3, 1, 10, -1, 10);
    shape('#f6f7ec', -2, 4, -2, -7, -1, -10, 1, -10, 2, -7, 2, 4, 0, 8);
    box(-1.5, -8, 3, 2, '#345775');
    box(-1, 3, 2, 6, livery);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) box(d * 2 - 0.4, -5 + j * 2, 0.8, 1, ink);
    }
    c.restore();
  }
  // All elevations share a floor height, sill and cornice. Keep the
  // loading lane at 115 and the passenger threshold behind the plaza.
  const teal = '#266479', slate = '#1c304e', brass = '#f6c171';
  // Every airport sash is cut once, leaving the room and reflection
  // passes behind the reveal. Horizontal trim uses the projected roof axis.
  function sash(x:number,y:number,width:number,height:number,warm=false){
    recessedSash(c,x,y,width,height,warm,'#c4e3e5',.48,width<8);
  }
  function hall(x:number, top:number, width:number, base:number) {
    panel(x,top,width,base-top,'#e0edf5');
    masonry(c,x+1,top+1,width-2,base-top-2,3);

    panel(x,base-4,width,4,slate);
    // The concourse meets both galleries directly. Only the free
    // ends project into the service gaps beside the hangars.
    const next=x===174?74:x===226?79:undefined;
    const deck=streetJoin(x,x+width,x+width+3,top-7,base,next);
    const {face,run,lift,exposed}=deck;
    if(exposed){
      if(next!==undefined)box(x+face,next-lift,run,lift,slate);
      returnWall(c,x+face,top-7,top-7+exposed,run,lift,slate,14);
    }
    roofPlane(c,x,top-7,deck,slate,brass,true);
    panel(x,top-7,face,8,teal);
    const spans=x===226?[[x+1,244],[300,x+width-1]]:[[x+1,x+face-1]];
    for(const [left,right] of spans){
      const lights=facadeRow(left,right,Math.round((right-left)/6));
      for(const [i,pane] of lights.entries())sash(pane.x,top-5.8,pane.width,4.2,i%5===1);
    }
    frontLedge(c,x,top,width-1.5,1.5,slate,brass);
    for(const u of [x+1,x+width-4]){
      box(u,top,3,base-top-1,teal);
      box(u,top, .7,base-top-1,ivory);
      for(const y of [top+3,base-5])box(u,y,3,1,brass);
    }
    soffit(c,x+1,top+1,width-2);
    box(x-1,top+2,width+2,1,brass);
  }
  function hangar(bay:Workshop) {
    const {x,width,sill:base}=bay;
    const top=base-36;
    hall(x,top,width,base);
    const rows=hangarBays(bay);
    serviceDoor(c,'airport',bay);
    for(const pane of rows.operations)sash(pane.x,top+4.5,pane.width,7);
    frontLedge(c,x+4,top+13,width-8,1.5,teal,brass);
    for(const pane of rows.workshops){
      sash(pane.x,base-15,pane.width,8,true);
      frontLedge(c,pane.x-.5,base-6,pane.width+1,1,slate,brass);
    }
  }
  for(const bay of workshops.airport) hangar(bay);
  for(let x=6;x<128;x+=8)box(x,127,5,1,ivory);
  crate(101,102);
  crate(113,102);
  // Tapered shaft, cantilevered observation gallery and radio deck.
  shape(ink,128,122,135,76,155,76,162,122);
  shape('#e6c79c',130,120,136,77,154,77,160,120);
  shape('#8c665b',151,77,154,77,160,120,154,120);
  // The lift core continues beneath a supported gallery. Keep the
  // observation glass inside the splayed corners of the cab.
  // Splayed concrete legs with a recessed equipment stack and landings.
  for(const side of [-1,1]){
    const a=145+side*7,b=145+side*14;
    shape(ink,a-2,80,a+2,80,b+2,118,b-2,118);
    shape('#eaf3ff',a-1.3,80,a+.3,80,b+.3,117,b-1.3,117);
  }
  panel(140,80,10,40,teal);
  for(const [head,sill] of liftWindows)sash(142,head,6,sill-head);
  for(const y of [92,108]){
    const half=y===92?9:12;
    frontLedge(c,145-half,y,half*2,1.5,slate,brass);
    for(let i=145-half;i<=145+half;i+=3)box(i,y-3,.6,3,ink);
    box(145-half,y-3,half*2,.55,ivory);
  }
  ledge(c,129,116,32,3,slate,brass);
  panel(128,119,34,3,slate);
  panel(140,110,10,12,slate);
  box(141,111,8,2,brass);
  for(const u of [142,145]) {
    box(u,114,2.5,7,teal);
    box(u,114,2.5,3,'#9dddde');
  }
  shape(ink,120,64,170,64,164,81,126,81);
  shape(teal,122,65,168,65,163,78,127,78);
  for(const [i,pane] of controlCab.entries())sash(pane.x,67,pane.width,8.5,i===2);
  frontLedge(c,124,78,42,2,teal,brass);
  for(const x of [128,160])box(x,78.5,2,.75,ivory);
  for(const u of [131,155]) panel(u,81,4,3,slate);
  const cab=streetJoin(119,171,177,62,66);
  returnWall(c,171,62,66,cab.run,cab.lift,ivory,4);
  roofPlane(c,119,62,cab,slate,brass);
  roofFixture(c,136,61,18,6,3,slate,ivory);
  for(let u=138;u<153;u+=2)box(u,56,.8,4,'#7ba6b7');
  box(136,55,18,.8,ivory);
  box(119,62,52,2,slate);
  box(120,63,50,.6,brass);
  for(const u of [122,166]) box(u,63,2,1,ivory);
  box(144,50,1,5,ink);
  for(const u of [126,162]){
    box(u,55,1,7,ink);
    box(u-1,54,3,2,'#ff6957');
  }

  for(const [x,width,count] of terminalWings){
    hall(x,86,width,122);
    const row=facadeRow(x+4,x+width-4,count);
    for(const [j,pane] of row.entries()){
      sash(pane.x,90.5,pane.width,11,j%3===0);
      sash(pane.x,106.5,pane.width,10,j%3===1);
      box(pane.x,117.5,pane.width,.55,teal);
    }
    frontLedge(c,x,104,width-1.5,1.5,slate,brass);
  }
  // The passenger concourse is set back from the two projecting wings.
  const { centre, sill, bays } = terminalPlaza();
  hall(226,81,92,sill-1);
  box(226,sill-1,92,3,'#30293c35');
  for(const {x,width} of terminalDisplays){
    sash(x,85, width,9,true);
    sash(x,98.5,width,10);
    frontLedge(c,x-.5,110,width+1,1,slate,brass);
  }
  for(const x of [231,289]) {
    frontLedge(c,x,96,24,1.5,teal,brass);
    panel(x,112,24,4,slate);
    box(x+2,113,4,1,brass);
    for(let i=0;i<5;i++) box(x+8+i*2.7,113,2,.8,'#78929d');
  }

  // Concentric glazing bars terminate on the same sill as the clock housing.
  const vault = (radius: number, rise: number, color: string) => {
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(centre,80,radius,rise,0,Math.PI,2*Math.PI);
    c.fill();
  };
  vault(28,21,ink);
  vault(27,20,brass);
  vault(26.5,19.5,teal);
  vault(26,18.5,'#72c6cd');
  vault(26,14,'#43849b');
  vault(26,8,'#2d516c');
  for(const radius of [5,14,22,26]){
    c.beginPath();
    c.ellipse(centre,80,radius,18.5,0,Math.PI,2*Math.PI);
    c.strokeStyle=ink;
    c.lineWidth=1.1;
    c.stroke();
    c.strokeStyle=ivory;
    c.lineWidth=.32;
    c.stroke();
  }
  box(244,79,56,3,ink);
  box(245,79,54,.7,brass);
  for(const x of [246,252,258,281,287,293])box(x,80,5,.8,teal);
  for(const x of [256,284]){
    panel(x,82,4,sill-82,teal);
    box(x+1,84,1,sill-85,brass);
  }
  panel(260,82,24,sill-82,teal);
  panel(261,83,22,10,slate);
  shape(ivory,271,84,273,84,274,87,281,90,281,91,273,89,273,91,275,92,269,92,271,91,271,89,263,91,263,90,270,87);
  for(const [radius,color] of [[7,ink],[6.5,brass],[5.8,slate],[5.4,ivory]] as const){
    c.fillStyle=color;
    c.beginPath(); c.arc(centre,75,radius,0,Math.PI*2); c.fill();
  }
  for(let i=0;i<12;i++){
    c.save();
    c.translate(centre,75);
    c.rotate(i*Math.PI/6);
    box(-.18,-5,.36,i%3===0?1:.5,ink);
    c.restore();
  }
  const { canopy, jambs, sidelight } = terminalEntry();
  sash(262,94,20,canopy-96,true);
  for(const u of jambs)sash(u+.4,canopy+3,sidelight-.8,sill-canopy-4);
  frontLedge(c,256,canopy,32,2,slate,brass);
  for(const {seat,lantern,flowers} of bays){
    c.save();
    c.translate(seat,125);
    c.scale(.38,.45);
    cityBench(c,0,0,'transit');
    c.restore();
    box(lantern-1,119,2,5,ink);
    box(lantern-1.5,118,3,3,slate);
    box(lantern-1,118.5,2,2,brass);
    box(lantern-.65,119,1.3,1,ivory);
    box(lantern-1.5,123,3,1,ink);
    c.save();
    c.translate(flowers,124);
    c.scale(.82,.58);
    bed(c,-4,0,8,2);
    c.restore();
  }
  for(const x of [185,333,455,504]){
    c.save();
    c.translate(x+10.5,124);
    c.scale(.7,.54);
    bed(c,-10.5,0,21,2);
    c.restore();
  }
  // Paired approach-light bars and touchdown threshold markers.
  for (const x of [63, 463]) {
    panel(x, 1, 19, 5, '#26304a');
    for (let i = 0; i < 4; i++) box(x + 2 + i * 4, 2, 3, 3, i < 2 ? '#ff6154' : ivory);
  }
  for (const x of [4, 537]) {
    for (let y = 12; y <= 43; y += 4) box(x, y, 2, 2, x === 4 ? '#63ffd1' : '#ff6954');
  }
  // A glazed elevated corridor joins baggage reclaim and departures.
  panel(435, 93, 14, 14, '#215371');
  for (let i = 0; i < 3; i++) box(437 + i * 4, 95, 3, 8, '#95dcde');
  box(435, 104, 14, 2, '#ffc76f');

}

function depot(c: C) {
  const {box,panel,shape,glass}=brushes(c);
  const [centre,sill,half,rise]=eastLots.base.door;
  const lintel=sill-rise-4;
  const slate='#183857', brass='#ffd17c';
  panel(7,43,134,sill-43,'#a4a787');
  masonry(c,8,44,132,sill-45,3);

  const deck=streetJoin(6,142,146,22,sill);
  // Recessed watch gallery along the rear parapet, clear of the flag.
  for(const bay of workshops.base){
    const {left:x,width}=guardGallery(bay);
    const gallery=streetJoin(x,x+width,x+width+4,11,22);
    returnWall(c,x+width,11,22,gallery.run,gallery.lift,brass,11);
    roofPlane(c,x,11,gallery,slate,brass);
    panel(x,11,width,12,slate);
    const pitch=(width-3)/5;
    for(let i=0;i<5;i++){
      recessedSash(c,x+2+i*pitch,13,pitch-1,6.5,i===1,brass,.4);
    }
    frontLedge(c,x,20,width,1,slate,brass);
  }
  panel(6,22,deck.face,23,'#334e50');
  returnWall(c,6+deck.face,22,sill,deck.run,deck.lift,slate,16);
  roofPlane(c,6,22,deck,slate,brass,true);
  for(let y=24;y<44;y+=4) box(7,y,deck.face-2,.7,'#688884');
  for(const x of [6,138]){
    panel(x,44,4,sill-44,slate);
    box(x+1,45,.8,sill-47,'#abc3bb');
    for(let y=49;y<sill-2;y+=9)box(x,y,4,1,brass);
  }
  for(const bay of workshops.base){
    const {transom}=guardGallery(bay);
    panel(transom,25,20,10,slate);
    for(let i=0;i<4;i++){
      recessedSash(c,transom+1.4+i*4.5,26.5,3.7,7,i===2,brass,.35);
    }
    // A flush intake below the transom shares the door centreline.
    panel(transom,35,20,7,slate);
    for(let i=0;i<3;i++){
      box(transom+1,36+i*1.6,18,1.3,'#536878');
      box(transom+1,36+i*1.6,18,.5,'#c6d6d3');
    }
    for(const dx of [1,9.5,18])box(transom+dx,35.8,1,5,slate);
    serviceDoor(c,'base',bay);
  }
  panel(51,36,46,sill-35,'#c6ba91');
  masonry(c,52,38,44,55,3);
  returns(c,51,38,46,57,4);
  // A single glazed dispatch room below the flagstaff.
  panel(51,23,46,16,slate);
  for(let i=0;i<6;i++){
    recessedSash(c,53.5+i*7,25,6,10,i===2,brass,.4);
  }
  ledge(c,49,37,50,3,slate,brass);
  panel(53,40,42,17,slate);
  for(const x of [55,68,81]){
    glass(x,42,12,12);
    box(x,42,12,1,'#a8f4ff');
  }
  for(const x of [51,94]){
    panel(x,40,3,54,slate);
    box(x+.5,41,.75,52,brass);
  }
  ledge(c,51,57,46,3,slate,brass);
  panel(58,59,32,10,slate);
  shape('#ffda82',74,59,75,62,81,62,77,65,78,68,74,66,70,68,71,65,67,62,73,62);
  for(const x of [54,89]){
    panel(x,71,5,24,slate);
    box(x+1,74,3,6,'#ffe297');
    box(x+1,81,3,11,'#627864');
  }
  panel(centre-half-2,lintel,half*2+4,sill-lintel,slate);
  ledge(c,60,lintel+3,28,3,'#516c65',brass);
  box(74,5,2,17,ink);
  box(73,4,4,2,brass);
}

function campCable(i:number) {
  return 37+Math.round(2*Math.sin(i*Math.PI/37));
}

function park(c: C) {
  const { box, panel } = brushes(c);
  panel(1,10,146,112,'#443347');
  c.fillStyle=groundFinish(c,'grass');c.fillRect(2,11,144,110);
  c.fillStyle=groundFinish(c,'coast');c.fillRect(4,12,140,66);
  for(const x of [4,83]){
    panel(x,84,61,28,'#785344');
    c.fillStyle=groundFinish(c,'hearth');c.fillRect(x+1,85,59,26);
    for(const y of [86,109])box(x+1,y,59,.8,'#ffdea2');
  }
  for(let i=0;i<24;i++)panel(2+i*6,7,6,12,'#905539');
  for(const y of [8,17])box(2,y,144,1,'#ffce87');
  // Three light caravans fit the common walk. Keep the public door
  // at full agent scale and register its opening only once in eastArt.
  const [, , half, rise]=eastLots.trailers.door;
  for (const [index,door] of camp.doors.entries()) {
    const x=door-19,stripe=['#ab4750','#237680','#ac6a33'][index];
    box(x,68,41,5,'#27203a61');
    const flank=streetJoin(x,x+37,x+41,41,68);
    returnWall(c,x+37,41,68,4,flank.lift,stripe,27);
    roofPlane(c,x,41,flank,'#a8bccc',ivory);
    panel(x,41,37,27,'#f3dbb7');
    box(x+1,42,35,3,stripe);
    box(x+1,58,35,5,stripe);
    box(x+1,64,35,1,'#ae8662');
    for(const dx of [7,30]){
      for(const [radius,color] of [[4,ink],[2.5,'#7f8e98'],[1,ivory]] as const){
        c.fillStyle=color;
        c.beginPath();c.arc(x+dx,69,radius,0,Math.PI*2);c.fill();
      }
      panel(x+dx-5,65,10,3,'#778694');
    }
    for(const dx of [2,25]){
      panel(x+dx,46,10,11,ink);
      recessedSash(c,x+dx+1,48.5,8,7.5,dx===2,ivory,.45,false);
      ledge(c,x+dx-.5,46,11,2,stripe,ivory);
      for(let j=0;j<4;j++)box(x+dx+j*2.5,46,2.4,1.8,j%2?ivory:stripe);
    }
    const top=camp.sill-rise;
    panel(door-half-1,top-1,half*2+2,rise+1,'#865335');
    // Every caravan has its own readable entrance. The middle door remains
    // the lot's public interaction anchor, but the other homes must not read
    // as window-only shells at street zoom.
    streetDoor(c,'trailers',door,camp.sill,half,rise,0);
    entranceSteps(c,'trailers',door,camp.sill+3,half+1);
    roofFixture(c,x+6,40.5,11,5,2.6,'#3c647e',ivory);
    for(let i=0;i<4;i++)box(x+7+i*2.4,36,.65,3,'#b1daea');
    roofFixture(c,x+21,40.5,8,4,2.6,'#708395',ivory);
    for(let i=0;i<3;i++)box(x+22,37.5+i,6,.5,ink);
    box(x+31,27,1,13.5,ink);
    for(let i=0;i<3;i++)box(x+27+i,28+i*2,9-2*i,.8,ink);
    for(const dx of [2,33])box(x+dx,60,2,1.4,ivory);
  }
  // Stroke the walking network as a single path so seams stop at the edge.
  const path = new Path2D();
  path.moveTo(74,128);
  path.lineTo(74,camp.walk);
  for(const door of camp.doors){
    path.moveTo(74,camp.walk);
    path.lineTo(door,camp.walk);
    path.lineTo(door,72);
  }
  path.moveTo(55,camp.patio);
  path.lineTo(94,camp.patio);
  c.save();
  c.lineJoin='round';
  c.lineCap='butt';
  c.lineWidth=15;
  c.strokeStyle='#93755e';
  c.stroke(path);
  c.lineWidth=13;
  c.strokeStyle=groundFinish(c,'promenade');
  c.stroke(path);
  c.restore();
  for(const x of [11,56,102,137]){
    bed(c,x-4,23,9,x%2);
  }
  for (const x of [8, 139]) {
    panel(x, 65, 3, 26, '#965c39');
    box(x, 65, 3, 2, ivory);
  }
  for(const door of camp.doors) for(let i=0;i<37;i++)
    box(door-19+i,campCable(i),1,1,ink);
  for (const x of [5, 86]) {
    for (let i = 0; i < 10; i++) panel(x + i * 5, 112, 5, 9, '#b77a48');
    box(x, 116, 50, 2, '#764236');
  }
  for(const x of [12,133])pot(c,x,107,17,x===12?'ficus':'monstera');
  // Shallow flower boxes leave the wheels, fire ring and picnic seats visible.
  for(const x of [14,100]){
    c.save();
    c.translate(x,120);
    c.scale(1,.62);
    bed(c,0,0,32,x===14?3:1);
    c.restore();
  }
  for(const x of [53,94]){
    panel(x-2,110,4,10,'#aa6549');
    panel(x-3,106,6,7,'#ffbe57');
    box(x-1,107,2,4,ivory);
    box(x-4,105,8,2,ink);
  }
  const {oval}=tools(c);
  oval(42,100,12,7,'#512f32');
  for(let i=0;i<12;i++){
    const x=42+10*Math.cos(i*Math.PI/6), y=100+6*Math.sin(i*Math.PI/6);
    oval(x,y,3,2.4,ink);
    oval(x,y-.5,2.6,1.8,i%2?'#ab9b88':'#82767c');
    oval(x-.5,y-1,1.4,.5,'#dfc99e');
  }
  for(const y of [87,103]){
    panel(100,y,23,4,'#a46741');
    box(101,y+.7,21,.7,'#ffcf89');
  }
  box(99,93,27,11,'#35243866');
  panel(98,90,27,12,'#784036');
  for(let i=0;i<3;i++){
    const y=91+i*3.5;
    box(99,y,25,3,i===1?'#bd7346':'#d18b53');
    box(99,y,25,.6,'#ffe2a1');
    for(const x of [100,122]) box(x,y+1,1,1,'#774438');
  }
  for(const [x,y] of [[105,92],[116,97]]){
    const color=x===105?ivory:'#bc4538';
    oval(x+2,y,1.6,1.4,color);
    panel(x-2,y-2,4,5,color);
    oval(x,y-2,2,1,ivory);
    oval(x,y-2,1.5,.7,'#53312c');
  }
  panel(18, 87, 9, 7, '#3f90b8');
  box(19, 87, 7, 2, ivory);
}

function perimeter(c:C) {
  const {box,panel}=brushes(c);
  for(const side of [0,1]){
    c.save();
    if(side){c.translate(148,0);c.scale(-1,1);}
    // The barracks enclose the rear. Only fence the open yard below the bays.
    const start = guardLane.sill;
    box(1,start,4,137-start,'#303841');
    box(2,start,1,137-start,'#a8b8a4');
    for(let y=start+2;y<124;y+=14){
      panel(0,y,6,6,'#657978');
      box(1,y+1,4,1,'#eed089');
    }
    box(3,135,55,4,ink);
    box(4,136,54,1,'#acbaad');
    for(let x=5;x<57;x+=3){
      box(x,127,1.8,9,ink);
      box(x,128,.7,7,'#778989');
    }
    for(const y of [127,133]){
      box(3,y,55,1.8,ink);
      box(3,y,55,.6,'#d3b274');
    }
    for(const x of [3,20,38,57]){
      panel(x-2,125,5,14,'#536966');
      box(x-1,126,1,11,'#99aa94');
      panel(x-3,124,7,4,'#a99d76');
    }
    panel(54,121,7,18,'#394950');
    box(55,123,5,4,'#ffe6a4');
    box(56,123,2,4,ivory);
    box(55,130,5,1,'#d7ad60');
    box(56,133,3,2,'#83ffbd');
    c.restore();
  }
}

const recruits = [17,38,63].map(seed=>({
  ...appearanceFromSeed(seed),hairStyle:'buzz',accessory:'cap',accessoryColor:'#536245',
  topStyle:'jacket',top:'#63754e',topAccent:'#efbb58',bottom:'#414e41',
  bottomStyle:'pants',shoes:'#231f31',lanyard:null,facialHair:'none',
} as const));

function drill(c:C,t:number,night:number){
  const {box,panel,shape}=brushes(c);
  const {door:[,,half,rise]}=eastLots.base;
  // HQ sprites use world units. Undo the local drawing scale, including pitch.
  for(const [i,appearance] of recruits.entries()){
    const phase=t%9;
    const pose=phase<5?'walk':phase<7?'raise_hand':'stand';
    const s=characterSprite({appearance,pose,dir:'down',frame:Math.floor(phase*1000/poseFrameDuration(pose))});
    c.save();
    c.translate(36+i*10.4,114);
    c.scale(2*half/cityScale.doorWidth,rise/cityScale.doorHeight);
    c.imageSmoothingEnabled=false;
    box(-8,-1,16,2,'#23223455');
    paintCharacter(c,s,0,0);
    c.restore();
  }

  // Side elevation of the display tank with articulated turret and running gear.
  c.save();
  c.translate(2.5,0);
  c.scale(.86,1);
  box(6,115,27,2,'#26253466');
  shape(ink,6,109,33,109,30,116,9,116);
  box(8,110,23,2,'#696b59');
  for(let x=10;x<31;x+=4){
    panel(x-2,111,4,4,'#88916e');
    box(x-.5,112.5,1,1,ink);
  }
  shape(ink,5,110,8,105,28,105,34,110,34,112,5,112);
  shape('#78874f',7,110,9,106,28,106,32,110);
  box(8,107,20,1,'#bfd38c');
  for(let x=8;x<29;x+=5){
    panel(x,108,5,4,'#506149');
    box(x+1,109,3,.6,'#a3af74');
  }
  box(11,97,.6,9,ink);
  box(13,98,6,3,ink);
  box(14,98,4,1,'#aaba7b');
  shape(ink,9,106,12,100,23,100,26,106);
  shape('#536240',11,105,13,101,22,101,24,105);
  box(13,101,9,1,'#b7c977');
  box(16,102,2,2,ivory);
  c.save();
  c.translate(23,103);
  c.rotate(-.16+.1*Math.sin(t*.8));
  box(0,-1,10,2,ink);
  box(0,-1,9,.7,'#91a36b');
  box(8,-1.5,2,3,ink);
  c.restore();
  c.restore();
  for(const x of [57,91])lamp(c,x,125,11,night);
}

function courtyard(c: C, id: string) {
  const { panel, box, crate } = brushes(c);
  const base = id === 'base',
    w = base ? 148 : 136,
    h = base ? eastLots.base.art[1] : 94;
  if (base) {
    lotFloor(c,districtStyle(id),2,94,w-4,h-95,3);
    lotFloor(c,'promenade',62,95,24,h-96);
    for(const x of [60,86]) box(x,98,2,40,'#d7b569');
  } else {
    const material=districtStyle(id);
    const [rim, enamel, brass]=finishes[material];

    box(w/2-14,h-22,28,21,rim);
    box(w/2-13,h-22,26,21,enamel);
    for(const d of [-1,1]){
      box(w/2+d*11,h-22,.8,21,brass);
      for(let y=h-19;y<h-2;y+=4) box(w/2+d*9,y,1,1,brass);
    }
  }
  if (base) {
    perimeter(c);
    crate(130,110);
  } else {
    // Leave room for the reader between the west railing and leaflet stand.
    for (const [x,span] of [[4,28],[w-38,34]]) {
      panel(x, h - 9, span, 8, '#56535a');
      for (let i = 5; i < span-5; i+=4) box(x+i, h - 8, 1, 6, '#c2b9a2');
      panel(x + 1, h - 12, 4, 12, '#8b8390');
      panel(x + span-5, h - 12, 4, 12, '#8b8390');
    }
    for (let i = 0; i < 6; i++) panel(10 + i * 5, 66, 6, 8, i % 2 ? '#cb555f' : ivory);
    panel(81, 66, 16, 13, '#41647b');
    for (let i = 0; i < 3; i++) box(84, 69 + i * 3, 9 - i * 2, 1, ivory);
  }
}

// A two-pass stencil on the roll-up shutters, below the shop signs.
// Four enamel letters in the middle six awning panels. The lower
// valance belongs to the animated lamp row, not the lettering.
function marketPlate(c:C,x:number){
  const {box}=tools(c);
  box(x-12,49,24,10,ink);
  box(x-11.5,49.5,23,9,'#be6480');
  box(x-11,50,22,8,'#2e2146');
  box(x-11,49.5,22,.5,ivory);
  // V ! C E in a five-column grid, with a narrow exclamation mark.
  const glyphs=[[17,17,17,17,10,10,4],[4,4,4,4,4,0,4],
    [15,16,16,16,16,16,15],[31,16,16,30,16,16,31]];
  for(const [i,rows] of glyphs.entries()){
    const origin=x+[-10,-6,-1,5][i];
    for(const [j,row] of rows.entries()){
      for(let k=0;k<5;k++)if(row&(16>>k))box(origin+k,50.5+j,1,1,j<2?ivory:'#ff9abb');
    }
  }
}

// The shared HQ threshold paints the leaves and steps exactly once.
function porch(c:C,id:'borough'|'redstreet'|'vice'|'island',top:number) {
  const {panel,box,glass}=brushes(c);
  const {left,right,lintel,sill}=easternPorch(id);
  const [rim,face,brass,light]=finishes[districtStyle(id)];
  const width=right-left;
  panel(left,top,width,sill-top,face,rim);
  glass(left+2,top+1,width-4,lintel-top-4,true);
  for(const u of [left,right-2]){
    box(u,lintel,2,sill-lintel,rim);
    box(u+.5,lintel,.7,sill-lintel,brass);
    box(u,sill-3,2,2,light);
  }
  ledge(c,left-1,lintel-1,width+2,2.5,face,brass);
}

function block(c:C,id:'borough'|'redstreet') {
  const {box,panel,shape,sign,glass}=brushes(c);
  const neon=id==='redstreet';
  const [rim,face,brass,light]=finishes[districtStyle(id)];
  const wall=neon?'#a22258':'#c55d38';
  // The stair and balcony bays terminate in one continuous attic storey.
  const deck=streetJoin(6,142,146,10,144);
  panel(6,10,deck.face,30,wall);
  masonry(c,7,11,deck.face-2,28,4);
  returnWall(c,6+deck.face,10,144,deck.run,deck.lift,brass,24);
  roofPlane(c,6,10,deck,rim,brass,!neon);
  if(neon){
    // Fluted theatre parapet with stepped fins above the illuminated sign.
    for(let i=0;i<21;i++){
      const u=7+i*6, step=Math.max(0,4-Math.abs(i-10));
      if(step)roofFixture(c,u,11,5,step*2,2,rim,brass);
      panel(u,11-step*2,5,21+step*2,rim);
      box(u+1,12-step*2,3,18+step*2,'#b74175');
      box(u+1,12-step*2,.8,18+step*2,'#ffb297');
      box(u+1,13-step*2,3,1,light);
    }
    for(const u of [10,105]){
      panel(u,16,30,13,rim);
      facadeRow(u+1,u+29,4).forEach(({x,width},j)=>
        recessedSash(c,x,18,width,9,j===1,brass));
    }
  }else{
    for(const u of [16,104]){
      roofFixture(c,u,9.5,18,5,2.8,rim,brass);
      for(let j=0;j<3;j++)box(u+1,5.5+j,16,.55,'#7896ab');
    }
    const attic=facadeRow(7,6+deck.face-1,12,1.4);
    attic.forEach(({x,width},i)=>{
      panel(x-1,14,width+2,18,rim);
      recessedSash(c,x,15.5,width,15,(i+1)%4===0,brass);
      box(x-1,32,width+2,1.3,face);
    });
    ledge(c,6,11,136,2,face,brass);
  }
  for(const x of [6,100]){
    panel(x,38,42,106,wall);
    masonry(c,x+1,39,40,104,4);
    box(x+40,39,2,104,'#24173045');
    ledge(c,x-1,38,44,4,face,brass);
    for(const y of [48,69,90]){
      if(neon){
        panel(x+3,y-1,36,16,rim);
        for(const u of [x+5,x+23]){
          recessedSash(c,u,y,14,10,(u+y)%3!==0,brass,.75);
        }
      }else{
        panel(x+3,y-1,36,16,'#192f4c');
        facadeRow(x+4,x+38,4).forEach(({x:u,width},i)=>
          recessedSash(c,u,y+.5,width,13,(i+y)%3===1,brass));
      }
      if(neon){
        // Wrapped brass balcony with inset end lights.
        panel(x+3,y-4,36,3,'#67244b');
        for(const u of [x+3,x+37])box(u,y-3,2,2,'#ffb485');
        for(let i=0;i<10;i++)box(x+4+i*3.7,y+11,1,5,rim);
        box(x+3,y+11,36,1.3,brass);
      }else{
        for(let i=0;i<8;i++){
          const u=x+5+i*4;
          shape(i%2?'#f7cd8b':'#287c7e',u+1,y-4,u+5,y-4,u+4,y-1,u,y-1);
          box(u,y-1,4,1,ink);
        }
      }
      box(x+3,y+15,36,1.5,rim);
      box(x+4,y+15,34,.5,brass);
    }
  }
  panel(47,34,54,110,neon?'#541c4f':'#f1ae63');
  masonry(c,48,35,52,108,3);
  returns(c,47,35,54,108,5);
  ledge(c,45,33,58,3,face,brass);
  if(neon){
    panel(51,33,46,73,'#291934','#fa4074');
    for(const u of [54,93])for(let i=0;i<11;i++)box(u,36+6*i,1.3,2,'#ffb888');
    const heart=new Path2D('M0 10C-22 -2 -8 -14 0 -6C8 -14 22 -2 0 10Z');
    for(const y of [46,68,90]){
      c.save();
      c.translate(74,y);
      c.lineWidth=2;
      c.strokeStyle='#ff407e';
      c.stroke(heart);
      c.fillStyle='#a81f68';
      c.fill(heart);
      c.lineWidth=.8;
      c.strokeStyle=ivory;
      c.stroke(heart);
      box(-7,-5,3,1,ivory);
      c.restore();
    }
  }else{
    // Keep windows out of the stair runs. Each flight joins two landings.
    panel(52,33,44,74,'#724342');
    masonry(c,53,34,42,71,3);
    box(53,34,42,71,'#20193252');
    // The bottom of each flight meets a recessed door in the stair core.
    for(const [x,y] of [[79,60],[56,85]]){
      panel(x,y,13,18,'#234463');
      glass(x+2,y+2,9,7,true);
      box(x+2,y+11,9,1,brass);
      box(x+2,y+14,9,2,'#142d42');
      ledge(c,x-1,y-2,15,2,face,brass);
    }
    for(const x of [56,76])glass(x,36,16,14,true);
    for(const y of [53,78,103]){
      panel(51,y,46,4,face);
      box(52,y,44,1,brass);
      if(y===103)break;
      c.save();
      c.translate(74,y);
      if(y===78)c.scale(-1,1);
      for(let i=0;i<11;i++){
        const u=-18+i*3,v=4+i*2;
        box(u,v,7,2,ink);
        box(u,v,6,.8,'#ce9372');
        box(u,v-7,1,7,rim);
      }
      shape(ink,-18,-4,15,17,15,20,-18,-1);
      shape(brass,-18,-4,15,17,15,18,-18,-3);
      for(const u of [-20,18]){
        box(u,4,2,21,rim);
        box(u,4,.65,21,'#dd9b62');
      }
      c.restore();
    }
  }
  ledge(c,5,113,138,4,face,brass);
  porch(c,id,115);
  for(const x of [55,93]){
    panel(x-2,123,5,11,rim);
    box(x-1,124,3,8,light);
    box(x,125,1,5,ivory);
  }
  for(const x of storefronts){
    panel(x,116,39,26,neon?'#381630':'#172e46');
    const display=displayFront(x,neon);
    display.panes.forEach(({x:u,width},j)=>
      recessedSash(c,u,display.top,width,display.height,neon||j===1,brass,.6));
    panel(x+1,116,37,8,neon?'#6f163b':'#233950',rim);
    sign(x+19,122,neon?'18+':x===11?'IRON':'B-07',7,neon?'#ffcd90':'#c0f6ff');
    for(const d of [1,37]){
      box(x+d,117,1,23,brass);
      box(x+d,118,1,4,light);
    }
    // Continue the upper-floor palette down to the actual display glass.
    // Keep the header and the centre doorway outside the canopy.
    if(neon){
      ledge(c,x,125,39,3,'#932454','#ff88a9');
      for(let j=0;j<9;j++)box(x+2+j*4.25,126,1.5,1.25,ivory);
      for(const u of [x+2,x+36])box(u,128,1,11,'#fc5b90');
    }else{
      for(let j=0;j<8;j++){
        const u=x+1+j*4.6;
        shape(j%2?'#f7cd8b':'#287c7e',u+.7,125,u+5.3,125,u+4.6,128,u,128);
        box(u,128,4.6,1.5,j%2?'#ad6338':'#1c4952');
      }
    }
    for(const u of display.posts){
      box(u-.6,display.top-1,1.2,141-display.top,rim);
      box(u-.6,display.top-1,.45,141-display.top,brass);
    }
    ledge(c,x,140,39,2,face,brass);
    box(x,142,39,1,brass);
  }
}

function estate(c: C) {
  const { box, panel, shape, glass } = brushes(c);
  const gold = '#edb954',
    marble = '#f9ebce',
    blue = '#214366';
  // Pool west of the entry walk, fountain garden to the east.
  panel(7, 32, 210, 66, '#c7a275', '#916757');
  lotFloor(c,'civic',8,33,208,64,1);
  // A lapis and brass border follows the courtyard rather than each slab.
  for(const x of [10,212]){
    box(x,35,2,60,blue);
    box(x,35,1,60,gold);
  }
  for(const x of [12,124])box(x,94,88,1,blue);
  panel(17, 63, 54, 29, marble);
  panel(20, 66, 48, 23, '#26b9be', '#166494');
  box(22, 70, 44, 17, '#42d4d7');
  for(let n=0;n<6;n++){
    const u=24+(n*13)%32, v=74+(n*7)%11;
    box(u,v,7,1,'#c7ffff99');
    box(u+5,v-1,4,1,'#98f6ef');
  }
  for (const x of [25, 31]) {
    panel(x, 62, 3, 13, marble);
    box(x, 62, 3, 2, ivory);
  }
  for (const y of [71, 74]) box(27, y, 5, 1, marble);
  for (const x of [73, 80]) {
    panel(x, 79, 6, 11, ivory, '#986644');
    box(x + 1, 81, 4, 6, '#43a3b2');
    box(x + 1, 80, 4, 2, '#fff6dd');
  }
  panel(142, 62, 64, 28, '#588445', '#57704a');
  for (const a of [146, 193])
    for (const b of [64, 78]) {
      panel(a, b, 10, 9, '#3c6437');
      box(a + 1, b + 1, 8, 3, '#a6bf57');
      for (let i = 0; i < 3; i++) box(a + 1 + 3 * i, b + 2 + (i % 2), 2, 2, '#ffb4a1');
    }
  for (const [radius, col] of [
    [17, blue],
    [16, marble],
    [14, '#287d9e'],
    [12, '#43cfc7'],
    [5, marble],
  ] as const) {
    c.beginPath();
    c.ellipse(173, 75, radius, radius * 0.66, 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  box(171, 69, 4, 7, marble);
  box(169, 68, 8, 2, gold);
  box(36, 55, 160, 7, '#25153442');
  for (const x of [18, 206]) {
    shape('#63404552', x - 5, 58, x + 1, 52, x + 14, 58, x + 4, 61);
    panel(x - 7, 54, 14, 6, '#377045');
    box(x - 5, 54, 9, 2, '#98c558');
    for (let i = 0; i < 3; i++) box(x - 5 + i * 4, 56 - (i % 2), 2, 2, '#ff997e');
  }
  // One copper mansard behind the central pediment. Keep the end
  // slopes continuous instead of capping each dormer with another roof.
  shape(ink,29,28,37,8,187,8,195,28);
  shape('#19485d',31,27,38,9,186,9,193,27);
  for(let i=0;i<18;i++){
    const inset=Math.round((17-i)*.37);
    box(32+inset,9+i,160-2*inset,1.1,i<3?'#479a92':i<10?'#277a7c':'#20626c');
  }
  for(let u=39;u<187;u+=6){
    const shift=(u-112)*.07;
    shape('#143951',u,10,u+1,10,u+1+shift,27,u+shift,27);
  }
  box(37,8,150,1,gold);
  for (const x of [33, 137]) {
    panel(x, 27, 54, 32, '#d79865');
    for (const u of [x + 6, x + 32]) {
      panel(u,14,13,12,marble);
      recessedSash(c,u+1.5,16,10,8.5,true,gold,.5);
      ledge(c,u-1,13,15,2,blue,gold);
    }
    box(x, 30, 54, 4, '#381b3166');
    for (let i = 0; i < 3; i++) {
      const a = x + 4 + i * 16;
      recessedSash(c,a+2.75,33,10.5,20,i===1,marble,.7);
      panel(a - 2, 30, 4, 28, marble, '#af835c');
      box(a - 3, 30, 6, 2, ivory);
      box(a - 3, 55, 6, 2, ivory);
    }
    // Azure tile band and scalloped stone reveals above the shaded loggia.
    panel(x - 3, 56, 60, 4, marble);
    panel(x - 2, 26, 58, 5, blue);
    for (let i = 0; i < 14; i++) {
      const left = x - 1 + i * 4;
      box(left, 27, 3, 3, i % 2 ? '#1f9096' : '#315c95');
      box(left + 1, 28, 1, 1, i % 2 ? marble : gold);
    }
    for (let i = 0; i < 3; i++) {
      const a = x + 6 + i * 16;
      for (let j = 0; j < 12; j++) {
        const inset = 1 + Math.pow(Math.abs(j - 5.5) / 5.5, 2) * 7;
        box(a + j, 31, 1.1, inset + 1, '#482b3977');
        box(a + j, 31, 1.1, inset, marble);
      }
    }
  }
  panel(81, 22, 62, 46, '#bb8058');
  for (const x of [88, 130]) glass(x, 31, 6, 8);
  // Fanlight over the double doors.
  for (const [radius, color] of [[13, ink], [12, gold], [11, blue], [10, '#ffa948']] as const) {
    c.beginPath();
    c.arc(112, 40, radius, Math.PI, 2 * Math.PI);
    c.fillStyle = color;
    c.fill();
  }
  for (let i = 1; i < 6; i++) {
    const theta = i * Math.PI / 6;
    const u = 112 + Math.cos(theta) * 11, v = 40 - Math.sin(theta) * 11;
    shape(blue, 111, 40, u - 0.5, v, u + 0.5, v, 113, 40);
  }
  panel(109, 37, 6, 4, ivory, blue);
  porch(c,'island',41);
  panel(80, 20, 64, 6, gold);
  box(81, 23, 62, 2, blue);
  for (let i = 0; i < 15; i++) box(83 + i * 4, 23, 2, 2, marble);
  gable(c, 77, 0, 70, 22, '#33948c', '#214462', marble, gold);
  shape('#805245', 90, 21, 112, 14, 134, 21);
  shape(gold, 104, 16, 109, 18, 112, 14, 115, 18, 120, 16, 118, 20, 106, 20);
  returns(c,81,26,62,41,5);
  ledge(c,78,25,68,3,marble,gold);
  for (const x of [82, 94, 125, 137]) {
    panel(x, 25, 6, 42, marble, '#8c674e');
    box(x + 3, 27, 1, 37, '#d6b283');
    for (const y of [25, 63]) panel(x - 2, y, 10, 5, marble, '#8c674e');
  }
  for (let i = 0; i < 4; i++) {
    box(80 - i * 2, 68 + i * 2, 64 + i * 4, 2, '#94745e');
    box(80 - i * 2, 68 + i * 2, 64 + i * 4, 1, marble);
  }
  for (const x of [91, 133]) {
    panel(x - 3, 42, 6, 9, gold, blue);
    box(x - 1, 43, 2, 6, ivory);
    shape(blue, x - 4, 42, x, 38, x + 4, 42);
    box(x - 1, 51, 2, 2, blue);
  }
  // The garden path crosses behind the front rail, clear of the urns.
  for (let x = 86; x < 142; x += 4) {
    box(x, 88, 3.6, 3, blue);
    box(x + 1, 88.5, 1.5, 1.5, '#72cec8');
  }
  for (const x of [90, 129]) {
    panel(x, 80, 6, 8, '#ce7241');
    for (let i = 0; i < 3; i++) {
      panel(x - 3 + i, 75 - i * 4, 12 - i * 2, 8, '#347450', '#194d41');
      box(x - 1 + i, 76 - i * 4, 6 - i, 2, '#92c451');
    }
  }
  // Oblong driveway remains clear through the wrought iron gate.
  for (const x of [6, 131]) {
    panel(x, 91, 87, 9, blue);
    for (let j = 0; j < 21; j++) box(x + 2 + j * 4, 92, 1, 7, gold);
    for (const a of [x, x + 82]) {
      panel(a - 1, 87, 8, 15, marble);
      panel(a, 83, 6, 6, gold);
      box(a + 1, 84, 3, 3, ivory);
    }
  }
  panel(99, 76, 26, 30, '#be8860', '#855947');
  box(101, 77, 22, 28, '#edc28a');
  for (const y of [81, 87, 93, 99]) box(101, y, 22, 1, '#c79660');
  box(104, 67, 16, 36, '#922951');
  box(107, 67, 10, 36, '#c23a57');
  for (const x of [105, 118]) box(x, 67, 1, 36, gold);
  for (let y = 69; y < 76; y += 2) box(104, y, 16, 1, '#5e193c80');
  for (const y of [81, 90, 99]) {
    shape(gold, 109, y, 112, y - 3, 115, y, 112, y + 3);
    box(111, y - 1, 2, 2, '#922951');
  }
}



// The housing occupies the entire mechanical storey. Keep its axis
// shared with the moving blades, clear of the clerestory and exhaust.
const rotorY=marketRoof.eave-marketRoof.fanHeight/2;
function alley(c: C) {
  const { box, panel, shape, crate } = brushes(c);
  const gold = '#ffbe56';
  panel(4, 26, 128, 62, '#a3684e');
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 13; i++)
      box(5 + 9 * i + (j % 2) * 4, 29 + j * 4, 8, 3, (i * 7 + j) % 5 ? '#c88556' : '#da9c64');
  const {eave,run,fanWidth,fanHeight,fanRun,centers,gallery}=marketRoof;
  const deck=streetJoin(4,132,132+run,eave,88);
  panel(4,eave,deck.face,27-eave,'#603e4e');
  returnWall(c,132,eave,88,deck.run,deck.lift,gold,14,[[14,6],[29,14],[65,14]]);
  roofPlane(c,4,eave,deck,'#794452',gold);
  for(const [left,right] of gallery){
    for(const bay of facadeRow(left,right,6)){
      recessedSash(c,bay.x,14,bay.width,5.5,false,gold,.4);
    }
  }
  frontLedge(c,4,22,128,2,'#884942',gold);
  // Both condensers sit on the roof, with the entire clerestory below.
  for(const x of centers){
    roofFixture(c,x-fanWidth/2,eave,fanWidth,fanHeight,fanRun,'#635975',gold);
    panel(x-4.25,rotorY-4,8.5,8,'#111d36');
    for(const dx of [-8,5]){
      box(x+dx,4,3,6,ink);
      for(let j=0;j<4;j++)box(x+dx,4.2+j*1.5,3,.65,'#abc3c9');
    }
  }
  roofFixture(c,119,eave,6,8,2,'#696a78',ivory);
  for(let i=0;i<3;i++)box(120,5+i*2,4,1,ink);
  for(const x of [9,28,91,110]){
    panel(x-1,28,17,17,'#693e45');
    recessedSash(c,x,29,15,14,x===28,gold);
    frontLedge(c,x-1,44,17,1.2,'#643445',ivory);
  }
  for (let j = 0; j < 21; j++) box(8 + j * 6, 24, 3, 2, j % 2 ? '#267786' : ivory);
  for (const x of [6, 88]) {
    panel(x, 46, 42, 4, '#633758');
    for (let j = 0; j < 5; j++) box(x + 2 + j * 8, 47, 5, 1, '#c06771');
  }
  panel(4, 49, 128, 6, '#254056');
  panel(9, 56, 40, 29, '#253451');
  for (const y of [65, 73]) {
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * 6;
      box(x + 1, y - 2, 2, 2, gold);
      box(x, y, 4, 4, ['#32ceb9', '#ec618d', '#a470c5'][i % 3]);
      box(x, y + 1, 3, 1, ivory);
    }
    box(11, y + 4, 36, 1, '#c0885d');
  }
  for (let i = 0; i < 5; i++) box(10 + i * 9, 61, 1, 17, '#928198');
  panel(8, 78, 42, 7, '#435567');
  porch(c,'vice',58);
  // The rooftop marquee continues down to a recessed, two-tone neon capsule.
  panel(47, 7, 42, 18, '#653c59');
  panel(51, 3, 34, 20, '#a95861');
  panel(55, 1, 26, 6, '#d78064');
  panel(50, 14, 36, 43, '#191735', '#fc5596');
  panel(53, 17, 30, 36, '#30204a', '#793d72');
  c.save();
  c.translate(68, 34);
  c.rotate(0.65);
  for (const [y, color] of [[-13, '#ff477c'], [0, '#13d8be']] as const) {
    box(-6, y < 0 ? -9 : 0, 12, 9, color);
    box(-5, y < 0 ? -11 : 9, 10, 2, color);
    box(-3, y < 0 ? -13 : 11, 6, 2, color);
    box(-4, y + 3, 2, 7, ivory);
  }
  box(-6, -1, 12, 2, ink);
  c.restore();
  panel(87,56,39,30,'#203150');
  for(const {x,width} of facadeRow(88,125,3,1)){
    recessedSash(c,x,65,width,14,false,gold,.7);
  }
  frontLedge(c,87,80.5,39,1.5,'#176373',gold);
  for (const x of [7, 87]) {
    box(x + 1, 55, 43, 9, '#23183366');
    for (let j = 0; j < 10; j++) {
      const u = x + j * 4;
      shape(j % 2 ? '#2a8080' : '#ffe6b4', u + 2, 50, u + 6, 50, u + 4, 58, u, 58);
      box(u, 61, 4, 1, ink);
      box(u, 58, 4, 3, j % 2 ? '#12444a' : '#d69d64');
    }
  }
  marketPlate(c,107);
  crate(107, 81);
  crate(120, 79);

  panel(2, 73, 21, 15, '#31605b');
  panel(1, 72, 23, 4, '#608071');
  for (const x of [5, 11, 17]) box(x, 77, 2, 9, '#27424c');
  for (const x of [31, 36, 90, 95]) box(x, 88 + (x % 3), 4, 2, '#c9b698');
}

function leafletStand(c:C,t:number,site:keyof typeof leafletSites) {
  const {box,panel}=brushes(c);
  const {x,y}=leafletSites[site];
  const [ink,face,brass,light]=finishes[districtStyle(site)];
  box(x-5,y-1,12,2,'#241d3640');
  panel(x-5,y-2,10,2,face);
  for(const d of [-4,3])box(x+d,y-6,1,5,ink);
  panel(x-6,y-13,12,9,face);
  box(x-5,y-12,10,2,brass);
  box(x-5,y-10,10,5,'#183853');
  for(let i=0;i<3;i++){
    const u=x-4+i*3;
    const v=y-8+.45*Math.sin(t*2+i);
    box(u,v,2,3,ivory);
    box(u,v+.5,2,.8,i===1?'#ed7264':'#48bfc3');
  }
  box(x-6,y-5,12,1,light);
}
function motion(c: C, id: string, t: number, night: number, hour: number) {
  const { box, panel, shape } = brushes(c);
  if (id === 'island') {
    for (const x of [18,206]) coconut(c,x,58,33,x===18?1:-1,t);
    for (let i = 0; i < 13; i++) {
      const u = 24 + ((i * 19 + t * 6) % 36);
      box(u, 71 + ((i * 7) % 15) + Math.sin(t * 2 + i), 5, 0.85, '#d9fff2bc');
    }
    // A striped float drifts in the pool, well clear of the ladder.
    const fx = 50 + Math.sin(t * 0.6) * 7, fy = 78 + Math.sin(t * 1.8);
    box(fx - 5, fy + 2, 11, 3, '#16649488');
    for (const side of [-1, 1]) {
      box(fx - 4, fy + side * 3 - 1, 8, 2, ivory);
      box(fx - 1, fy + side * 3 - 1, 3, 2, '#ff614b');
      box(fx - 1 + side * 4, fy - 3, 2, 6, ivory);
      box(fx - 1.5 + side * 4.5, fy - 2, 3, 4, '#ff614b');
      // Thin streams and separate landing ripples at the fountain.
      for (let i = 0; i < 12; i++) {
        const f = (t * 1.35 + i / 12) % 1;
        box(173 + side * f * 11, 68 + 9 * f - 11 * Math.sin(Math.PI * f), 1.4, 2, i % 3 ? '#9eefff' : ivory);
      }
      const ripple = (t * 2 + side * 0.2) % 1;
      box(173 + side * 11 - ripple * 4, 78 + ripple, ripple * 8, 1, '#eaffffbb');
    }
    for (const x of [91, 133]) lamp(c, x, 46, 13, night);
    for (const x of [9, 91, 134, 216]) lamp(c, x, 86, 11, night * 0.8);
    lamp(c, 173, 74, 18, night * 0.9, 'ice');
    const glint = Math.max(0, Math.cos(t * 1.8)) ** 16;
    box(112 - 5 * glint, 10, 10 * glint, 1, ivory);
    box(111.5, 10 - 5 * glint, 1, 10 * glint, ivory);
  } else if (id === 'vice') {
    c.save();
    c.scale(1, marketScale);
    for(const [i,x] of marketRoof.centers.entries()){
      c.save();
      c.translate(x,rotorY);
      const m=c.getTransform();
      // Keep the circular swept area inside the socket at every zoom.
      c.scale(Math.min(1,m.d/m.a),Math.min(1,m.a/m.d));
      c.rotate(t*(3+i));
      for(let blade=0;blade<5;blade++){
        shape('#869ab2',-.5,-.4,-1.2,-2.35,-.65,-3.3,.8,-3.1,.45,-1);
        box(-.6,-3.1,1.2,.48,'#d4ebed');
        c.rotate(Math.PI*2/5);
      }
      box(-.8,-.8,1.6,1.6,ink);
      box(-.45,-.45,.9,.9,ivory);
      c.restore();
    }
    const beat = Math.floor(t * 5);
    for (const x of [7, 87]) {
      for (let j = 0; j < 7; j++) {
        const u = x + j * 6 + 1;
        const lit = (beat + j) % 3 === 0;
        box(u, 59, 2, 2, lit ? ivory : '#fa6391');
        if (lit) lamp(c, u + 1, 60, 7, night, 'rose');
      }
    }
    for (let i = 0; i < 8; i++) {
      const lit = (beat + i) % 4 === 0;
      box(53 + i * 4, 10, 2, 2, lit ? ivory : '#ff9961');
      box(81 - i * 4, 54, 2, 2, lit ? ivory : '#ff9961');
    }
    const pulse = 0.23 + night * 0.42 + Math.sin(t * 3) * 0.13;
    lamp(c, 72, 29, 17, pulse, 'rose');
    lamp(c, 64, 39, 17, pulse, 'ice');
    c.restore();
  } else if (id === 'airport') {
    // Landing sequence runs inward from both thresholds.
    for (const x of [63, 463]) {
      const k = Math.floor(t * 3) % 4;
      box(x + 2 + 4 * (x === 63 ? k : 3 - k), 2, 3, 3, '#fffde8');
    }
    const hands=terminalHands(hour);
    for(const [angle,length,width] of [[hands.long,4.2,.53],[hands.short,2.85,.9]]){
      c.save();
      c.translate(272,75);
      c.rotate(angle);
      box(-width/2,-length,width,length+.45,ink);
      c.restore();
    }
    box(271.6,74.6,.8,.8,'#f6c171');
    // Sequential guide lights stay inside the vault fascia.
    const step=Math.floor(t*1.6)%4;
    if(step<3)for(const x of [246+step*6,293-step*6])box(x,80,5,.8,ivory);
    if(night>0) for(const {lantern} of terminalPlaza().bays)
      lamp(c,lantern,119.5,3,night*.55);
    // The glass pass owns the reflections. Pulse only the tower fixtures.
    for(const u of [126,162]){
      const pulse=Math.max(0,Math.cos(t*3.2))**8;
      if(pulse>0){
        c.save();
        c.globalAlpha*=pulse;
        box(u,54.4,1,1,ivory);
        if(night>0)lamp(c,u+.5,55,3,night*.55);
        c.restore();
      }
    }
    for (let i = 0; i < 35; i++)
      box(16 + i * 15, 8, 2, 2, (i + Math.floor(t * 5)) % 4 ? '#8aeeee' : '#ffff80');
    for (let i = 0; i < 35; i++)
      box(16 + i * 15, 46, 2, 2, (i + Math.floor(t * 5)) % 4 ? '#8aeeee' : '#ffff80');
    if (night > 0) {
      // The chase lights follow the same cadence as the embedded runway strips.
      for (let i = 0; i < 35; i++) {
        const on = (i + Math.floor(t * 5)) % 4 === 0;
        for (const y of [9, 47]) lamp(c, 17 + 15 * i, y, on ? 7 : 4, night * (on ? 0.94 : 0.44), on ? 'amber' : 'ice');
      }
    }
    const shuttle = apronShuttle(t);
    const heading = Math.cos(t * .55) > 0 ? 1 : -1;
    c.save();
    c.translate(shuttle, 52);
    c.scale(heading,1);
    box(-11,11,23,2,'#28395866');
    panel(-11,0,23,11,'#ffd265');
    box(-10,1,20,1,ivory);
    for(let j=0;j<4;j++) box(-9+j*4,3,3,4,'#34597c');
    box(7,3,4,5,'#19374c');
    box(8,3,2,3,'#87cfdb');
    box(-10,8,16,1,ivory);
    for(const d of [-8,5]){
      box(d,9,4,4,ink);
      box(d+1,10,2,2,'#8499aa');
    }
    box(9,8,2,1,ivory);
    box(-10,7,1,2,'#d94a3b');
    c.restore();
    // Sweeping radar arm and a flexible windsock above the observation deck.
    const tip = 144 + Math.sin(t * 2.7) * 11;
    box(144, 51, 1, 6, ink);
    box(144, 51, tip - 144, 2, '#f9fcff');
    box(tip, 50, 2, 2, Math.cos(t * 2.7) > 0 ? '#ff7850' : '#ffc992');
    box(509, 51, 1, 22, ink);
    for (let j = 0; j < 12; j++)
      box(510 + j, 51 + j * 0.25 + Math.sin(t * 3 + j * 0.37), 1, 5 - j * 0.2, j % 6 < 3 ? ivory : '#ed6234');
    // The baggage train backs into the freight hall with the same hitch
    // geometry on both legs. Suitcases sit inside the cart side rails.
    const tug = Math.round(tugPosition(t));
    box(tug - 31, 121, 29, 2, ink);
    for (const dx of [-33, -20]) {
      const x = tug + dx;
      panel(x, 119, 11, 5, '#8eabbc');
      for (let j = 0; j < 2; j++) {
        const u = x + 1 + j * 5;
        box(u + 1, 115 + j, 2, 2, ink);
        box(u, 116 + j, 4, 5, j ? '#d97645' : '#74d5bc');
        box(u, 123, 3, 2, ink);
      }
      box(x + 1, 121, 9, 1, ivory);
    }
    panel(tug - 7, 118, 14, 6, '#fec664');
    panel(tug - 4, 113, 8, 7, '#65b4ce');
    box(tug - 1, 111, 2, 2, t % 1 < 0.45 ? '#ffe678' : '#d75739');
    box(tug + 5, 119, 2, 2, '#fffa8a');
    for (const dx of [-5, 2]) box(tug + dx, 123, 3, 2, ink);
    if (night > 0) {
      c.save();
      c.globalAlpha *= night;
      for (const [u,y] of [[28,94],[75,94],[145,73],[200,97],[346,97],[409,101],[491,97]]) {
        const light = c.createRadialGradient(u, y, 0, u, y, 18);
        light.addColorStop(0, '#ffec9c89');
        light.addColorStop(1, '#ffd45a00');
        box(u - 18, y - 18, 36, 36, light);
      }
      for (const x of [6, 535]) {
        for (let y = 13; y < 44; y += 5) box(x, y, 2, 3, x === 6 ? '#65ffc2' : '#ff7761');
      }
      c.restore();
    }
  } else if (id === 'base') {
    for (let i = 0; i < 26; i++) {
      const y = 6 + (Math.sin(t * 4 - i / 5) * i) / 10;
      box(76 + i, y, 1, 13, '#334f55');
      box(76 + i, y + 5, 1, 3, '#ffd678');
    }
    drill(c,t,night);
    const cart=yardCart(t);
    c.save();
    c.translate(cart,116);
    c.scale(Math.sin(t*1.1)>0?-1:1,1);
    box(-10,-1,20,2,'#26243470');
    shape(ink,-10,-6,-10,-11,0,-11,3,-15,7,-15,10,-8,10,-5);
    panel(-10,-9,20,7,'#8a974f');
    panel(-9,-12,9,6,'#526346');
    for(let i=0;i<3;i++){
      box(-8+i*3,-11,2,4,'#a5ad77');
      box(-8+i*3,-11,2,1,'#e1d590');
    }
    panel(0,-14,8,9,'#667548');
    box(1,-13,5,5,'#345367');box(1,-13,4,1.5,'#acddde');
    shape('#93c4d2',1,-12,4,-12,2,-9,1,-9);
    box(7,-11,1,2,ink);
    box(2,-7,3,1,ivory);
    box(8,-7,2,2,'#ffec9d');
    for(const x of [-6,6]){
      panel(x-2.5,-5,5,5,ink);
      box(x-1.3,-4,2.6,2.6,'#9b9b81');
      box(x,-3,1,1,ink);
    }
    for(const u of [-8,-4,0,4])box(u,-6,3,1,'#c7c080');
    box(0,-14,8,1,'#c5ce8d');
    box(2,-16,2,2,Math.sin(t*7)>0?ivory:'#ff952c');
    c.restore();
  } else if (id === 'trailers') {
    const warmth = c.createRadialGradient(42, 97, 3, 42, 97, 18 + Math.sin(t * 9));
    warmth.addColorStop(0, '#ffaf45ad');
    warmth.addColorStop(1, '#ff883300');
    box(22, 77, 40, 40, warmth);
    for (let i = 0; i < 5; i++) {
      const v = (i / 5 + t * 0.35) % 1;
      box(41 + 5 * v + Math.sin(v * 8), 89 - 13 * v, 2 + v * 3, 2, '#efe2cd68');
      box(105 + Math.cos(v * 6), 89 - 5 * v, 1, 1.4, '#ffffedbb');
    }
    for(const x of [53,94])lamp(c,x,109,10,night*(.9+.1*Math.sin(t*5+x)));
    for (let i = 0; i < 7; i++) {
      const u = (i / 7 + t * 0.85) % 1;
      box(40 + Math.sin(7 * u + i) * 3, 99 - u * 13, 5 - u * 4, 6 - 4 * u, u < 0.46 ? '#fa6431' : '#ffe987');
      box(42 + 4 * Math.sin(i + u * 5), 86 - 9 * u, 1, 1, '#ffcb62');
    }
    for(const door of camp.doors) for(let i=3;i<37;i+=6) {
      const x=door-19+i, y=campCable(i)+1;
      const hue=Math.floor(i/6)%3;
      box(x,y,2,2,['#ff9676',ivory,'#71fced'][hue]);
      lamp(c,x+1,y+1,5,night*(.65+.25*Math.sin(t*2+i)),hue===2?'ice':hue===1?'amber':'rose');
    }
    for (const x of camp.doors) {
      panel(x - 3, 41, 6, 4, '#ffdc9a');
      lamp(c, x, 43, 12, night);
      lamp(c, x, 69, 13, night * 0.5);
    }
  } else if (id === 'borough' || id === 'redstreet') {
    for(const x of [55,93]) lamp(c,x,128,10,night);
    if(id==='redstreet'){
      for(let i=0;i<14;i++) box(9+i*10,110,3,2,(i+Math.floor(t*5))%3===0?ivory:'#ff87c3');
      for(const y of [46,68,90]) lamp(c,74,y,13,night*(.6+.2*Math.sin(t*3+y)),'rose');
    }
  }
}

// Eastern plots include a forecourt in the cached wall image. Project from
// the door sill after drawing the paving, before moving vehicles and people.
const yardLights=new WeakMap<HTMLCanvasElement,GroundPass[]>();
function yardLight(id:string,sprite:HTMLCanvasElement){
  const cached=yardLights.get(sprite);
  if(cached)return cached;
  const {art:[width,height],door:[u,v]}=eastLots[id];
  const span=id==='airport'?92:id==='island'?106:width-8;
  const lower=document.createElement('canvas');
  lower.width=span;lower.height=30;
  lower.getContext('2d')!.drawImage(sprite,(u-span/2)*sprite.width/width,
    (v-30)*sprite.height/height,span*sprite.width/width,30*sprite.height/height,0,0,span,30);
  const passes=[streetOptics(2*u,2*v,span,id==='airport'?40:v,[[3,97,0]],lower,0)];
  yardLights.set(sprite,passes);
  return passes;
}

export function eastArt(c: C, id: string, x: number, y: number, w: number, h: number, t: number, open = 0, night = 0, visitor?: WindowVisit, winter = false, hour = 12) {
  const { art: [width, height], door: doorway } = eastLots[id];
  const density=facadeDensity(w);
  let sprite = walls.get(id);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = Math.ceil(w*density);
    sprite.height = Math.ceil(h*density);
    beginWindows(sprite, id);
    // Request CPU backing for the oversized terminal. WebKit can drop the
    // accelerated wall layer while still painting the live windows beneath it.
    const g = sprite.getContext('2d', {willReadFrequently: id==='airport' || sprite.width > 4096})!;
    g.scale(sprite.width/width, sprite.height/height);
    registerGround(g,[x-w/2,y-h,w,h],width,height);
    g.save();
    if (id === 'base' || id === 'vice') {
      courtyard(g, id);
      if (id === 'vice') g.scale(1,marketScale);
    }
    switch (id) {
      case 'island':
        estate(g);
        break;
      case 'vice':
        alley(g);
        break;
      case 'airport':
        terminal(g);
        break;
      case 'base':
        depot(g);
        break;
      case 'trailers':
        park(g);
        break;
      case 'borough':
      case 'redstreet':
        block(g, id);
        break;
      default:
        return;
    }
    g.restore();
    const [u,v,span,high] = doorway;
    streetDoor(g,id,u,v,span,high,0);
    entranceSteps(g,id,u,v+3,span+1);
    walls.set(id, sprite);
  }
  c.save();
  c.translate(x - w / 2, y - h);
  c.scale(w / width, h / height);
  paintWindows(c, sprite, 0, 0, width, height, t, night, visitor);
  const m=c.getTransform();
  const ratio=Math.max(m.a*width/sprite.width,m.d*height/sprite.height);
  let surface=sprite;
  if(ratio<.3){
    let small=smallWalls.get(sprite);
    if(!small){
      small=document.createElement('canvas');
      small.width=Math.ceil(w); small.height=Math.ceil(h);
      const reduced=small.getContext('2d', {willReadFrequently:true})!;
      reduced.imageSmoothingQuality='high';
      reduced.drawImage(sprite,0,0,small.width,small.height);
      smallWalls.set(sprite,small);
    }
    surface=small;
  }
  c.save();
  drawElevation(c,surface, 0, 0, width, height);
  c.restore();
  c.save();
  c.scale(.5,.5);
  c.beginPath();c.rect(0,2*doorway[1],width*2,36);c.clip();
  paintStreetOptics(c,yardLight(id,sprite),hour,t);
  c.restore();
  if (winter && id === 'airport') {
    // Thin drifts on horizontal roof lips only, away from apron markings.
    for(const [u,v,len] of terminalLips){
      c.fillStyle='#b9daef';
      c.fillRect(u+1,v-1,len-2,1.5);
      c.fillStyle='#f4fdff';
      c.fillRect(u+1,v-1,len-2,.8);
    }
  }
  if(id==='airport'||id==='base') activeWorkshops(c,id,t);
  motion(c, id, t, night, hour);
  if (open > 0) {
    const [u, v, span, high] = doorway;
    c.globalAlpha = 1;
    streetDoor(c,id,u,v,span,high,open);
  }
  c.restore();
  if (id === 'vice' || id === 'redstreet') {
    c.save();
    c.translate(x, y);
    leafletStand(c, t, id);
    c.restore();
  }
}

export const isEast = (id: string) => Object.hasOwn(eastLots, id);

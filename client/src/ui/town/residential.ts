import { lamp } from '../../art/town/lamp';
import { fixture, streetBed, streetBench } from './streetFurniture';
import { streetCover } from './trackedWalker';
import { streetOptics } from './streetOptics';
import { lakeHomes } from './stadiumPlan';
import { valleyHomes } from './valley';
import { summitHomes } from './summitPlan';
import { gatedFront, campusHomes, gardenFence, hedge, grove } from './gardenStreets';
import { hillHomes } from './hillPlan';
import { paintedLights } from './windowFrame';
import { returnWall, streetJoin, roofPlane } from './blockDepth';
import { lotFloor } from '../../art/town/surfaces';
import { TILE } from '../../art/api';
import { tools } from '../../world/render/drawingTools';
import { entranceSteps } from '../../art/town/forecourt';
import { drawElevation, beginWindows, recessedSash, paintWindows } from './windows';
import { soffit } from '../../art/town/facadeLights';
import { cityScale, porchScale } from '../../art/town/cityScale';
import { bed } from '../../art/town/horticulture';
import { closedSwingLight, streetDoor } from './automaticDoor';
import { residentialRoof } from './materials';
import { frontLedge, gable } from '../../art/town/roofForms';
import type { StreetLayer } from './frontage';
import { groundPitch } from '../../art/town/projection';

// Thresholds live on the same four-unit grid as the two district entrances.
// Both districts use the same ground-floor module.
// Two houses face the orchard walk. The others have side gardens
// between their gables and a common path to the avenue crossing.
export const cottages = [
  [496,-28],[552,-28],[564,-96],[608,-28],
  [620,-96],[692,-28],[748,-32],[804,-28],
].map(([x,y])=>({
  x,y,lane:y< -60?-80:-12,
  width: cityScale.cottage,
  district: 'suburb' as const,
}));
const terraces = [
  // The spring stays open on the east. Two short shared lanes on the
  // west take four houses out of the cramped three-across block.
  [1240, 236, 240],
  [1284, 236, 240],
  [1244, 296, 304],
  [1144, 320, 328],
  [1188, 320, 328],
  [1144, 420, 428],
  [1188, 420, 428],
].map(([x, y, lane]) => ({ x, y, lane, width: cityScale.terrace, district: 'homes' as const }));
// Ground depth stays independent of the upper floors. Step the elevations
// down at the spring and the north lane where there is no rear clearance.
export const residences = [...cottages, ...terraces, ...[...hillHomes,...campusHomes,...summitHomes,...valleyHomes,...lakeHomes].map(h=>({...h,width:cityScale.cottage}))].map((house) => ({
  ...house,
  height: cityScale.ridge,
  upper: house.y===420 ? (house.x===1144 ? 25 : 21) : house.y===320 ? 12 : 0,
}));
type House = (typeof residences)[number];
const porchFixtures=[30,65] as const;
const fixtureTop=61,fixtureWidth=5,fixtureHeight=7;
// Project the sprite's 100-unit elevation onto the street-light cache.
// Building art cancels ground pitch on its vertical axis.
export const porchLights=residences.flatMap(({x,y,width,height})=>
  porchFixtures.map(left=>({
    x:x+(left+fixtureWidth/2-50)*width/100,
    y:y+(fixtureTop+fixtureHeight/2-100)*height/(100*groundPitch),
  })));

const spur = ({ x, y, lane }: Pick<House, 'x' | 'y' | 'lane'>) => [x, y, x, lane];
export const cottagePaths = [[492, -12, 808, -12], ...cottages.map(spur)];
export const terracePaths = [
  [1216, 240, 1284, 240],
  // The spring is a planted island inside the east court. Walk around
  // its dry outer bank instead of returning along a single dead end.
  [1216, 304, 1296, 304, 1296, 240, 1284, 240],
  [1120, 328, 1216, 328, 1244, 328, 1244, 304],
  [1120, 428, 1216, 428],
  ...terraces.map(spur),
];

// Keep the pedestrian axes at x=1120/1216/1244 and y=304/328/356 open.
// A break in the long border preserves the sightline to the south row.
export const terraceGardens = [
  [1129, 334, 28, 7],
  [1173, 337, 34, 10],
  [1222, 310, 16, 12],
  [1250, 310, 13, 12],
  [1222, 334, 16, 16],
] as const;

export const terraceTrees = [[1227, 318], [1234, 319], [1254, 318], [1260, 319], [1227, 342], [1234, 346]] as const;

function springGarden(c: CanvasRenderingContext2D) {
  for (const [x, y, w, h] of terraceGardens) {
    if(x>1216){
      lotFloor(c,'grass',x,y,w,h,2);
      gardenFence(c,x+1,x+w-1,y+h);
      hedge(c,x+3,y+h-3,x+w-3,y+h-3);
      continue;
    }
    c.fillStyle = '#97856a';
    c.beginPath();
    c.roundRect(x, y, w, h, 3);
    c.fill();
    c.fillStyle = '#f9e9bd';
    c.beginPath();
    c.roundRect(x, y, w, h - 1, 3);
    c.fill();
    lotFloor(c, 'grass', x + 1, y + 1, w - 2, h - 3, 2);
  }
}

const pairedFronts=[terraces[0],terraces[3],terraces[5]];
const planterOffsets=[-19,9,25,53];

// Keep the same half-scale planter art as the house frontage. Fence
// openings deliberately have no backing pixels across the approach.
export function residentialGardens():StreetLayer[]{
  const layers:StreetLayer[]=[streetBed(1267,293,16,2)];
  function flowers(left:number,y:number,w:number,kind:number){
    layers.push(fixture('bed/'+kind,left*2+w/2,y*2,w/2+2,18,
      c=>bed(c,-w/2,0,w,kind),1));
  }
  for(const [x,y,w,h] of terraceGardens){
    if(x>1216)continue;
    const centre=x+w/2,foot=y+h-2;
    if(w===28)flowers(centre-12,foot,48,2);
    else if(w>28){
      layers.push(streetBench(centre*2,foot*2,'grove',15,1));
      for(const edge of [x+1,x+w-6.5])flowers(edge,foot,11,0);
    }
  }
  for(const {x,y} of pairedFronts){
    for(const dx of planterOffsets)flowers(x+dx,y+3,20,Math.floor((x+dx)/8)%4);
  }
  for(const {x,y,width} of terraces){
    const half=width/2-1;
    layers.push(fixture('terrace-rail',x,y+4,half,7,
      g=>gatedFront(g,-half,half,0,0,TILE/cityScale.plan+2)));
  }
  for(const {x,lane} of cottages){
    for(const side of [-1,1]){
      // The two panels face each other. Include handedness in the
      // sprite key so the cached lantern always sits at the opening.
      const centre=x+side*16.5,foot=lane-7;
      const post=-side*7.5;
      const panel=fixture('cottage-fence/'+side,centre,foot,10,10,g=>{
        gardenFence(g,-7.5,7.5,0);
        g.fillStyle='#353349';g.fillRect(post-1.6,-7.5,3.2,7.5);
        g.fillStyle='#b46942';g.fillRect(post-1,-5,2,4.6);
        g.fillStyle='#efaa66';g.fillRect(post-1,-5,.6,4.6);
        g.fillStyle='#293047';g.fillRect(post-1.9,-9,3.8,4.3);
        g.fillStyle='#ffda85';g.fillRect(post-1.2,-8,2.4,2.5);
        g.fillStyle='#fff5cb';g.fillRect(post-.8,-8,1,2);
        g.fillStyle='#38535b';g.fillRect(post-2.2,-9,4.4,.8);
        g.fillStyle='#c48c52';g.fillRect(post-1.2,-9.6,2.4,.6);
      });
      panel.glow=(c,_t,night)=>lamp(c,2*(centre+post),2*(foot-6.75),14,night*.78);
      layers.push(panel);
    }
  }
  return layers;
}

// Stop timber at the public paving edge. The door route itself continues
// to the lane centre, including the second approach cell at valley homes.
export function porchEnd({x,y,lane}:Pick<House,'x'|'y'|'lane'>){
  if(y>=0)return lane+2;
  const valley=valleyHomes.some(h=>h.x===x && h.y===y);
  return lane-(valley?8.5:7);
}

// The home footprint, front walk and lane share the door's centreline.
// Keep planting flush here. Mailboxes and fences belong to the elevation.
export function residentialGround(c:CanvasRenderingContext2D,north:boolean) {
  const tile=TILE/cityScale.plan;

  c.save();
  // Paired lots share a continuous planted setback and a single front walk.
  // Stop before the eastern spring and before each public crossing.
  if (!north) {
    springGarden(c);
    // Tie the spring and its neighbour into a single gated courtyard.
    lotFloor(c,'grass',1222,248,67,51,4);
    gardenFence(c,1224,1287,251);
    gardenFence(c,1266,1287,298);
    hedge(c,1286,254,1286,291);
    hedge(c,1265,254,1287,254);
    for(const {x,y} of pairedFronts){
      lotFloor(c,'grass',x-20,y-25,84,29,3);
      // Leave the public lane on the same stone bond as the surrounding sidewalk.
      for(const dx of planterOffsets){
        const u=x+dx;
        lotFloor(c,'grass',u,y-1,10,5,1);
      }
    }
  }
  if(north){
    for(const {x,y,lane} of cottages){
      const front=lane-7;
      lotFloor(c,'grass',x-26,y-37,52,front-y+37,3);
      gardenFence(c,x-25,x+25,y-36);
      for(const side of [-1,1]){
        const edge=x+side*24;
        hedge(c,edge,y-32,edge,front-3);
      }
    }
    for(const [left,right] of [[518,530],[574,586],[586,598],[630,644],[661,670],[714,726],[770,782],[826,836]]){
      const upper=left===586;
      grove(c,left,upper?-134:-62,right,upper?-94:-27);
    }
  }
  for(const {x,y,lane,width,height} of residences) {
    if((y<0)!==north || x>3000)continue;
    const inset=width/2+1;
    const bottom=Math.min(lane-tile/2,y+tile);
    const rear=y-height*.68;
    if((north && y< -180 && !valleyHomes.some(h=>h.x===x && h.y===y)) || x===1244)lotFloor(c,'grass',x-inset,rear,2*inset,bottom-rear);
    const end=porchEnd({x,y,lane});
    lotFloor(c,north?'hearth':'promenade',x-tile,y-4,tile*2,end-y+4,3);
    if(north){
      c.fillStyle='#775035';c.fillRect(x-tile,end-1.5,2*tile,1.5);
      c.fillStyle='#edbf86';c.fillRect(x-tile,end-1.5,2*tile,.65);
    }
  }
  c.restore();
}

// Reserve enough space for both the building and a swaying tree crown.
// Project the entire moving crown across the boundary between the two
// terrain caches. A tree rooted south of a garden can still hide its gate.
export function residentialPlot(x:number,bottom:number,width=0,height=0) {
  const left=x-width/2,right=x+width/2,top=bottom-height;
  if(top< -182 && right> -84 && left<858 || right>242 && left<278 && top< -92)return true;
  if(terraceGardens.some(([u,v,w,h])=>right>=u-5 && left<=u+w+5 && bottom>=v-5 && top<=v+h+5))return true;
  if(top<0 && right>=442 && left<=838 && (bottom>=-88 || (right>=532 && left<=652 && bottom>=-144)))return true;
  return bottom>=0 && residences.some(h=>Math.abs(x-h.x)<=(h.width+width)/2+9 &&
    bottom>=h.y-(h.height+h.upper)/groundPitch-6 && top<=h.y+32);
}

const schemes = [
  ['#ffd58d', '#bf5c3c', '#783635', '#337c7c'],
  ['#f7efe0', '#488398', '#31516f', '#b64b4c'],
  ['#a8cdac', '#65527f', '#393657', '#df854f'],
  ['#dc8972', '#394e71', '#222d52', '#177478'],
  ['#c5d6e0', '#478579', '#275764', '#b24b44'],
  ['#ffeeae', '#af5266', '#713754', '#4d668b'],
  ['#bbdfd2', '#bc7142', '#7a433b', '#385573'],
  ['#f5b69d', '#39788f', '#284467', '#793941'],
];
const ink = '#33283e',
  cream = '#fff2ca';
const houseEntry = (house: House) => (100 * cityScale.doorHeight) / (cityScale.plan * house.height);
// Allocate the balcony before the glass. Use the same inset on both
// sides of a pier and keep full-height openings on the unrailed bays.
export function terraceFloor(pitch:number,balcony:boolean){
  const rail=pitch-6;
  const sill=balcony?rail-1.5:pitch-3;
  return {head:3,height:sill-3,rail};
}

// Measured at the cap in elevation coordinates, before the street projection.
export function flueOutlet(house: House, variant: number) {
  if (house.district === 'suburb') return { x: 23.5, y: 5 * .86 };
  if (variant % 3 !== 1) return null;
  return { x: 10.5, y: -100 * house.upper / house.height };
}

const terraceWindows=[9,37,65] as const;
export function dormerStarts(paired:boolean){
  return terraceWindows.filter(x=>!paired||x!==37).map(x=>x+.5);
}

function elevation(house: House, variant: number) {
  const sprite = document.createElement('canvas');
  // Cache a high-resolution elevation. One 100-unit facade spans the
  // same 36 local units as the clickable lot, with the steps at y = 0.
  sprite.width = 240;
  const extension=house.upper*36/house.height;
  sprite.height = Math.ceil(6*(48+extension));
  beginWindows(sprite,house.district);
  const c = sprite.getContext('2d')!;
  c.scale(6, 6);
  c.translate(20, sprite.height/6-8);
  const [wall, sun, shade, door] = schemes[variant % schemes.length];
  const cottage = house.district === 'suburb';
  const { box: r } = tools(c);
  c.save();
  c.scale(0.36, 0.36);
  c.translate(-50, -100);
  // Single-storey cottages with an attic. Reserve a full-height entry
  // even on the narrow terraces instead of miniaturising two stories.
  const entrance = houseEntry(house);
  r(4, 32, 92, 65, ink);
  r(5, 33, 90, 62, wall);
  // Continue the mansard return down to the plinth. The six-unit
  // reveal stays within the sprite margin, leaving the lot unchanged.
  const extra=100*house.upper/house.height;
  const sideTop=cottage?44:46-extra;
  const side=streetJoin(4,96,102,sideTop,97);
  returnWall(c,96,sideTop,97,side.run,side.lift,shade,0);
  if (!cottage) {
    if(extra){
      const floors=house.upper>20?2:1;
      const pitch=extra/floors;
      for(let j=0;j<floors;j++){
        const v=46-(j+1)*pitch;
        r(3,v,94,pitch+2,ink);
        r(5,v,87,pitch,wall);
        r(92,v,4,pitch,shade);
        // Bonded brick reveals and stone piers run between the sash openings.
        for (const x of [5, 33, 61, 89]) {
          r(x,v,3,pitch,shade);
          r(x,v,1,pitch,cream);
          for (let y=v+4; y<v+pitch; y+=5) r(x+1,y,2,.75,'#160d3277');
        }
        for(const x of terraceWindows){
          const balcony=(x===37)!==(variant%2===0);
          const {head,height,rail}=terraceFloor(pitch,balcony);
          r(x-1,v+1,25,pitch-2,shade);
          r(x,v+1,23,1,cream);
          r(x,v+2,1,pitch-4,'#ffecba88');
          r(x+22,v+2,1,pitch-4,'#17244199');
          recessedSash(c,x+1,v+head,21,height,(x+j+variant)%3===0,cream);
          if(balcony){
            for(let k=0;k<6;k++) r(x+1+k*4,v+rail,1,4,ink);
            r(x-1,v+rail,25,1.4,ink);
            r(x-1,v+rail,25,.6,cream);
            frontLedge(c,x-1,v+pitch-2,25,1.8,shade,cream);
          }
        }
        r(4,v+pitch-1,90,1,shade);
      }
    }
    c.save();
    c.translate(0,-extra);
    const cap = variant%3===0 ? '#286979' : variant%3===1 ? '#844143' : '#305482';
    r(2,7,96,39,ink);
    r(4,8,92,34,cap);
    for(let v=11;v<42;v+=5){
      r(4,v,92,1,'#19264299');
      r(4,v+1,92,.65,'#fffada40');
      for(let u=v%2?7:13;u<95;u+=12)r(u,v-3,.6,3,'#15193166');
    }
    const dormers=dormerStarts(variant%3===0);
    // Fold the end flashing onto the side return, above the wall piers.
    for(const u of [4,92]){
      r(u,8,2,34,ink);r(u,9,.7,32,cream);
    }
    for(const u of dormers){
      // Recess the dormer into the slates without running its cap over the sash.
      r(u+1,18,24,24,'#17163285');
      returnWall(c,u+22,16,40,2.4,1.5,shade,0);
      r(u,16,22,25,ink);
      r(u+1,17,20,22,wall);
      recessedSash(c,u+2,20,18,17,variant%3!==0,cream);
      for(const post of [u+.7,u+20.4])r(post,19,.9,19,cream);
      if(variant%3===0){
        gable(c,u-1,9,24,9,cap,shade,wall,cream,4);
      }else frontLedge(c,u-1,15,24,3,shade,cream);
      r(u-1,39,24,2,'#efb162');
    }
    const join=streetJoin(2,98,104,7,46);
    returnWall(c,98,7,46,join.run,join.lift,shade,0);
    roofPlane(c,2,7,join,cap,cream,variant%3===2);
    r(2,7,96,1,cream);
    if(variant%3===1){
      for(const x of [6,85]){
        r(x,0,9,10,ink);
        r(x+1,2,7,6,'#ad543b');
        r(x+1,2,7,1,cream);
        r(x+5,3,2,5,'#672d38');
        r(x+1,5,7,1,'#efa579');
        r(x-1,0,11,2,ink);
        r(x,0,9,.7,cream);
      }
    }
    r(3,41,94,5,ink);
    frontLedge(c,2,43,96,4,cap,cream);
    for(const post of [5,33,61,89]){
      r(post,43,3,2,shade);r(post,43,3,.65,cream);
    }
    c.restore();
  } else {
    c.save();
    c.scale(1, 0.86);
    residentialRoof(c, sun, shade, wall, variant % 4 !== 2, variant);
    c.restore();
    soffit(c,7,43,86);
    // The ridge carries a glazed attic over the entrance. The flue and
    // solar collector stay on the slopes outside the dormer cheeks.
    const broad=variant%3===1;
    const left=broad?34:37, width=100-2*left;
    r(left-2,21,width+7,23,'#171c3a69');
    r(left,17,width,26,ink);
    r(left+2,18,width-4,24,wall);
    if(broad){
      for(const u of [left+3,51])recessedSash(c,u,22,12,16,variant%2===1,cream,.8);
      frontLedge(c,left-2,18,width+4,5,shade,cream);
      for(let j=0;j<4;j++)r(left+j*8,19,4,1.3,sun);
    }else{
      recessedSash(c,left+4,23,width-8,15,variant%2===0,cream,.9);
      gable(c,left-3,6,width+6,15,sun,shade,wall,cream,4);
    }
    frontLedge(c,left-1,40,width+2,3,shade,cream);
    for(const u of [6,72]){
      r(u,42,22,2,ink);
      r(u,42,22,.8,cream);
    }
  }
  // The door opens inside a recessed porch. Side bays are timber on
  // northern cottages and dressed stone over a slate plinth in town.
  const facing=cottage?shade:'#193353';
  const trim=cottage?'#efae64':'#ffdba2';
  r(4,44,92,52,facing);
  r(7,46,86,44,cottage?wall:'#367b98');
  // Texture the exposed surface after the porch backing, before its trim.
  if (cottage) {
    for (let x=9; x<94; x+=5) {
      r(x,46,.9,47,'#633f4a80');
      r(x+1,46,.8,47,'#fffada96');
    }
  } else {
    for (let y=48; y<92; y+=5) {
      r(7,y,86,.8,'#17254080');
      r(7,y+1,86,.65,'#fffada55');
      for (let x=8+(y%2)*6; x<93; x+=12) r(x,y+1,.7,4,'#17254077');
    }
  }
  const bounce = c.createLinearGradient(7, 0, 93, 0);
  bounce.addColorStop(0, '#ffefab26');
  bounce.addColorStop(0.42, '#ffdb9700');
  bounce.addColorStop(1, '#1b123449');
  c.fillStyle = bounce;
  c.fillRect(7, 48, 86, 46);
  r(32,45,36,51,'#141f39');
  r(7,46,86,3,'#101d3855');
  for(const u of [4,91,30,65]){
    r(u,44,5,52,ink);
    r(u+1,45,3,49,trim);
    r(u+3,45,1,49,cottage?'#95583b':'#986247');
    for(const v of [45,88,93])r(u-1,v,7,2,cream);
  }
  for(const u of casements){
    const w=bay.width;
    r(u-1,49,w+2,38,ink);
    r(u,50,w,34,facing);
    recessedSash(c,u+bay.left,bay.top,w,bay.height,(variant+u)%3!==1,trim,.85);
    frontLedge(c,u-1,50,w+2,2,facing,cream);
    frontLedge(c,u-1,79,w+2,2,trim,cream);
    // Keep the flowers below the meeting rail and the sill unobstructed.
    if(cottage || variant%2){
      c.save();
      c.translate(u,94);
      c.scale(1,.68);
      bed(c,0,0,w,variant%4);
      c.restore();
    }else{
      r(u,84,w,9,shade);
      for(let d=1;d<w;d+=4)r(u+d,84,1,9,trim);
      r(u,83,w,2,cream);
    }
  }
  c.save();
  c.translate(50,0);
  c.scale(porchScale(house.width),1);
  c.translate(-50,0);
  const lintel = 96 - entrance;
  r(34, lintel - 3, 32, entrance + 4, ink);
  r(35, lintel - 2, 30, entrance + 2, door);
  streetDoor(c,house.district,50,96,13,entrance,0);
  // Project the porch from the piers, entirely above the live door.
  r(34,lintel-6,32,5,ink);
  for(let j=0;j<5;j++){
    r(36+j*5.7,lintel-5,5,3.8,variant%2?'#f4cb82':'#739fac');
    r(36+j*5.7,lintel-5,1.6,3,'#fffada99');
  }
  frontLedge(c,32,lintel-8,36,5,shade,'#ffdc87');
  for(const u of [34,63]){
    r(u,lintel-6,3,102-lintel,ink);
    r(u+.5,lintel-5,1.5,99-lintel,trim);
    r(u,90,3,2,cream);
  }
  entranceSteps(c,house.district,50,100,15,1.35);
  c.restore();
  for(const x of porchFixtures){
    r(x-1,60,7,11,ink);
    r(x,fixtureTop,fixtureWidth,fixtureHeight,'#ef9846');
    r(x+1,61,3,6,'#fffabc');
    r(x,63,5,.75,'#995332');
    r(x+4,61,1,7,'#994021');
    r(x-1,59,7,2,trim);
    r(x,59,5,.8,cream);
    r(x,68,5,1,trim);
    r(x+1,71,3,1,facing);
  }
  c.restore();
  if (cottage) {
    for (const d of [-1, 1]) {
      const u = d === 1 ? 6 : -17;
      r(u,4,11,1.2,'#26283855');
      for(const row of [1,3]){
        r(u,row,11,1,ink);
        r(u,row,11,.45,'#ba8260');
      }
      for(const offset of [0,5,10]){
        r(u+offset-.4,-.5,1.6,5.5,ink);
        r(u+offset,-.5,.65,5,cream);
        r(u+offset-.55,-1,1.9,.85,'#ffc775');
      }
    }
  }
  // Raised beds and mailboxes sit inside the fence, out of the walking lane.
  if (cottage) {
    c.save();
    c.translate(variant % 2 ? 7 : -17, 4);
    c.scale(0.7, 0.57);
    bed(c, 0, 0, 14, variant % 4);
    c.restore();
    const post = variant % 2 ? -8.7 : 8.7;
    r(post-.6,-1.5,1.3,6,ink);
    r(post-.25,-1,.45,5,'#da9a68');
    r(post-2.25,-3.8,4.5,3.8,ink);
    r(post-1.8,-3.3,3.6,2.7,variant%2?'#256970':'#ac3931');
    r(post-1.4,-2.8,2.8,.65,ink);
    r(post-.8,-1.7,1.6,.6,cream);
    r(post-2.5,-4,5,.65,'#efad62');
    r(post+1.6,-5,1,1.5,'#ffd966');
  }
  return sprite;
}

// Casements flank the full-height entry.
export const casements = [8, 71] as const;
export const bay={left:0,top:53,width:21,height:24};
const lights=paintedLights('homes',bay.width,bay.height);

// Draw behind the cached face. The upper and lower lights share the
// frame grid, even when the sprite is scaled to a fractional screen size.
function homeMotion(c:CanvasRenderingContext2D,i:number,t:number,phase:number){
  const u=casements[(i>>1)%2]+bay.left;
  if(i%2===0){
    const lower=lights[i%3?1:3];
    const head=u+lower.x+(lower.w-5)*(.5+.5*Math.sin(t*.7+i));
    const y=bay.top+lower.y+lower.h-5;
    c.fillStyle=ink;
    c.fillRect(head,y,5,5);
    for(const x of [head,head+3])c.fillRect(x,y-2,2,2);
    if((phase+.3)%1>.05){
      c.fillStyle=cream;
      for(const x of [head+1,head+3])c.fillRect(x,y+1,1,1);
    }
  }else{
    for(const index of [0,2]){
      const light=lights[index];
      const drop=1+(light.h-1.8)*Math.sin(Math.PI*phase)**8;
      const x=u+light.x,y=bay.top+light.y;
      c.fillStyle=schemes[i%schemes.length][3];
      c.fillRect(x,y,light.w,drop);
      c.fillStyle=cream;
      c.fillRect(x,y+drop,light.w,.8);
    }
  }
}

export function residentialLayers(): StreetLayer[] {
  return residences.map((house, i) => {
    const { x, y, width, height } = house;
    const sprite = elevation(house, i);
    const outlet = flueOutlet(house, i);
    const spriteHeight=sprite.height/6;
    // The elevation cache has two units of side bleed and eight units
    // below the threshold. Exclude both from the mirrored street face.
    const groundPass=streetOptics(x*2,y*2,width,height+house.upper,[[4,96,0]],sprite,0,{
      left:2*6,sill:sprite.height-8*6,width:36*6,height:30*36*6/(2*height),
      apron:Math.max(10,Math.min(40,2*(house.lane-y))),
    });
    const cover=streetCover(x*2,y*2,40*width/18,(spriteHeight-8)*height/18,8*height/18,()=>sprite,true);
    // Smoke can rise above the roof but must never hide a walker.
    if(outlet && i%3!==0)cover.extent.above+=28*height/(50*groundPitch);
    return {
      x: x * 2,
      y: y * 2,
      groundPass,
      ...cover,
      paint(c, t, openings, night = 0) {
        c.save();
        c.translate(x * 2, y * 2);
        c.scale(width / 18, height / (18 * groundPitch));
        c.imageSmoothingEnabled = c.getTransform().a < 6;
        paintWindows(c,sprite,-20,8-spriteHeight,40,spriteHeight,t+i,night);
        const phase = (t * 0.19 + i * 0.37) % 1;
        c.save();
        c.scale(.36,.36);
        c.translate(-50,-100);
        homeMotion(c,i,t,phase);
        c.restore();
        drawElevation(c,sprite, -20, 8-spriteHeight, 40, spriteHeight);
        c.scale(0.36, 0.36);
        c.translate(-50, -100);
        const open=openings.get('home/' + x + '/' + y) ?? 0;
        const half=13*porchScale(width),entry=houseEntry(house);
        if(open>0)streetDoor(c,house.district,50,96,half,entry,open,night);
        else if(night>0)closedSwingLight(c,50,96,half,entry,night);
        if (outlet && i % 3 !== 0) {
          for (let k = 0; k < 3; k++) {
            const p = (phase * 2 + k / 3) % 1;
            c.globalAlpha = 0.36 * (1 - p);
            c.fillStyle = '#e5e9f2';
            c.beginPath();
            c.ellipse(outlet.x + p * (10 + 3 * Math.sin(t+i)), outlet.y - 2 - p * 22, 2 + p * 4, 2 + p * 2, 0, 0, 2 * Math.PI);
            c.fill();
          }
        }
        c.restore();
      },
    };
  });
}

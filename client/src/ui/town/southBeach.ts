import {roomSprite} from './roomImpact';
import {marker} from './benchVerge';
import { wovenRunner } from './wovenRunner';
import { sidewalkStone } from './streetMaterials';
import { fishingMats, coveRunner, coveBranch } from './resortAccess';
import { deckThreshold } from './deckThreshold';
import {channelSpan} from './stadiumPlan';
import {deckBounds} from './deckProfile';
import { streetProp } from './streetProps';
import { beachSquads, beachPlayerScale } from './beachSquads';
import { paintCharacter, characterSprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { lamp } from '../../art/town/lamp';
import { volleyball } from './volleyball';
import { mulberry32 } from '../../../../shared/hash';
import { bed } from '../../art/town/horticulture';
import { playerShadows, sportSun } from './sportLighting';
import { cafeAisle, marketLanding, volleyBanks, volleySize, volleySessions } from './southBeachPlan';
import { tools } from '../../world/render/drawingTools';
import { jetty, jettyBoards, jettyPosts, pierLantern } from './gardenWater';
import { coconut } from './palm';
import { parasol } from './resort';
import { gardenFence, grove, hedge } from './gardenStreets';
import { promenadeLights } from './stadiumPlan';
import { duneReturnWalk, outerLamps, parkRoads, crossings, entrySeats, entryLanterns, parkLanterns, duneVerge, duneLoop, duneDeck, duneLanterns, marketExits, promenadeY, promenadeEdge, tideLine, northTide, sandEdge, capeTufts, beachSand, pierEnd, pierTop, lookoutPiles, palmFeet, duneAisles, loungerRows, courtLandings, cafeTables, marketHedges, surfBays, surfLanding, volleyCourts as courts, volleyLayout, rescuePosts, sunbeds, lookout, lookoutSeats, lookoutLamps, duneBeds, duneGrassFits, duneShades, marketPalms, parkGardens, surfWest, surfEast, marketAisle, marketSites, pierAxis, sandGates, waveLine, surfY } from './southBeachPlan';

type C=CanvasRenderingContext2D;
const ink='#26374d', white='#fffae5';

function visible(c:C,top:number){
  const v=c.getTransform();
  return v.a*4100+v.e<c.canvas.width && v.f+v.d*top<c.canvas.height;
}

// Keep the net and court markings in the same scale as the stadium.
function beachCourt(c:C,x:number,y:number){
  const {w,h}=volleySize;
  c.save();
  c.translate(x,y);
  const {oval,box}=tools(c);
  const post=w/2+3;
  const sand=mulberry32(x);
  // The cabinet and live digits share the same projection.
  const {boardX,boardY,originX,originY,scaleX}=volleyLayout;
  const sx=(boardX-originX)*scaleX,sy=boardY-originY;
  oval(sx+2,sy+10,13,2,'#73353442');
  for(const d of [-1,1]){
    box(sx+8*d-1,sy+5,2,5,ink);
    box(sx+8*d-2,sy+9,4,1,'#774233');
  }
  box(sx-13,sy-7,26,14,ink);
  box(sx-12,sy-6,24,12,'#17203a');
  box(sx-13,sy-7,26,1,'#617c89');
  // Raked perimeter, scuffs and fixed tape anchors. Preserve the
  // underlying sand grain through the entire playing surface.
  for(let i=0;i<5;i++){
    c.strokeStyle='#c6824435';c.lineWidth=.65;
    c.strokeRect(-w/2-3-i,-h/2-3-i,w+6+i*2,h+6+i*2);
  }
  box(-w/2,-h/2,w,h,'#db924636');
  for(let i=0;i<95;i++){
    const u=(sand()-.5)*(w-5),v=(sand()-.5)*(h-6);
    oval(u,v,1.5,.7,'#ad61352a');oval(u,v+.6,1,.32,'#fff2bb82');
  }
  c.strokeStyle='#984e3977';c.lineWidth=2;c.strokeRect(-w/2,-h/2+.6,w,h);
  c.strokeStyle=white;c.lineWidth=1.5;c.strokeRect(-w/2,-h/2,w,h);
  for(const d of [-1,1])for(const v of [-1,1]){
    box(d*w/2-1.6,v*h/2-1.6,3.2,3.2,'#b65536');
    box(d*w/2-1,v*h/2-1,2,2,white);
  }
  // Project the mesh onto the sand, anchored to both posts.
  c.save();
  c.transform(1,0,.4,1,0,0);
  for(let i=-post;i<post;i+=3)box(i,2,.6,4,'#65343242');
  for(let i=2;i<=6;i+=2)box(-post,i,post*2,.55,'#65343242');
  for(const d of [-1,1])box(d*post-1,0,2,6,'#65343255');
  c.restore();
  box(-post+2,6,post*2,.8,'#65343255');
  for(let i=-post;i<post;i+=3)box(i,-18,.55,10,'#203f58a6');
  for(let j=-18;j<=-8;j+=2)box(-post,j,2*post,.6,'#203f58a6');
  box(-post,-20,2*post,2,white);
  box(-post,-8,2*post,1,white);
  // The two light racks are extensions of the net standards. Keep
  // wiring and footings inside the sand, clear of the woven runners.
  for(const {x:u,y:v} of volleyBanks){
    const s=Math.sign(u);
    box(u-1,v+2,2,-v-23,ink);
    box(u-.8,v+2,.65,-v-23,'#9dacb4');
    box(u-5,v-3,10,6,ink);
    box(u-5,v-3,10,1,'#7895a5');
    for(let i=-1;i<=1;i++){
      box(u+3*i-1.1,v-1.5,2.2,3.5,'#8dc3cc');
      box(u+3*i-1.1,v-1.5,2.2,2,white);
    }
    oval(u+1,1,4,1.5,'#683b3655');
    box(u-2,-22,4,22,ink);
    box(u-1,-21,2,18,s<0?'#ff8746':'#47cfd4');
    box(u-2,-22,4,3,white);
    for(let j=0;j<4;j++)box(u-s*3,-26+j*2,1,2,j%2?white:'#d9493c');
  }
  c.restore();
}

function rescueChair(c:C,x:number,y:number){
  c.save();c.translate(x,y);
  const {box,oval}=tools(c);
  const red='#d74c40',timber='#dc9456';
  oval(4,0,20,3.8,'#65362f44');
  // Cast the slatted ladder and platform to the same side as the pier.
  c.save();c.transform(1,0,-.52,.38,0,0);
  box(-15,-35,31,12,'#66323a35');
  for(const d of [-1,1])box(d*10-1,-35,2,35,'#54273559');
  for(let i=0;i<5;i++)box(-8,-i*4,16,2,'#69373952');
  c.restore();
  for(const d of [-1,1]){
    box(d*11-1.6,-37,3.2,37,ink);
    box(d*11-1,-36,1.4,35,timber);
    box(d*11-2,-2,4,2,ink);
    box(d*7-1,-18,2,18,'#5e3a32');
  }
  for(let i=0;i<5;i++){
    box(-8,-i*3.5-2,16,2,'#713936');
    box(-8,-i*3.5-2,16,.9,'#ffc980');
  }
  box(-13,-36,26,13,ink);
  for(const u of [-10,-3,4]){
    box(u,-34,6,9,'#336183');
    box(u,-33,6,2,'#78cbcb');
    box(u,-31,2,3,'#a1e2d9');
    box(u,-28,6,2,'#274056');
  }
  box(-16,-26,32,10,ink);box(-15,-25,30,7,red);
  box(-15,-25,30,1,'#ffb070');box(-15,-19,30,1,'#9b3341');
  for(const u of [-13,7])box(u,-22,6,1,white);
  oval(0,-20,6,6,ink);oval(0,-21,5.5,5.5,white);
  for(const d of [-1,1]){
    box(d*4-1,-22,2,2,red);box(-1,d*4-22,2,2,red);
  }
  oval(0,-21,3,3,ink);
  box(-16,-41,32,7,ink);
  for(let i=0;i<5;i++){
    box(-15+i*6,-40,6,4,i%2?white:red);
    box(-15+i*6,-36,6,1.5,i%2?'#e1ae6e':'#99334a');
  }
  box(-15,-40,30,.8,'#ffd991');
  box(14,-31,1.5,9,ink);
  box(13,-32,4,4,ink);box(14,-31,2,2,'#ffe690');
  c.restore();
}

// Everything joins in one stroke before the stone paving is painted.
// Only the two short seat spurs at each umbrella remain bare sand.
function duneAccess(c:C){
  const paths=new Path2D();
  const {oval,box}=tools(c);
  const {x,top,front,half,entry}=duneDeck;
  paths.moveTo(x,entry);paths.lineTo(x,top);
  // The shared fork and the last row of seats are already on the loop.
  const spurs=duneAisles.filter(g=>g.mat).map(({trail})=>
    trail.at(-1)===entry?trail.slice(0,-2):trail);
  const perimeter=[...spurs[0],...duneLoop.slice(2)];
  // The mats end beneath the shared paving pass. The deck covers
  // the first section of the return and leaves a sill at its south edge.
  for(const trail of [perimeter,...spurs.slice(1),duneReturnWalk,coveRunner,coveBranch,...fishingMats]){
    paths.moveTo(trail[0],trail[1]);
    for(let i=2;i<trail.length;i+=2)paths.lineTo(trail[i],trail[i+1]);
  }
  wovenRunner(c,paths);
  // All ten feet are on the inland side of the mat.
  for(const {seats} of duneAisles)for(const [u,v] of seats){
    for(const d of [-1,1])oval(u/2+d,v/2+9+d,1,1.35,'#9b5b3c58');
  }
  box(x-half+2,top+3,half*2,front-top+1,'#68373855');
  box(x-half,top,half*2,front-top+1,ink);
  jettyBoards(c,x,top,front,half*2);
  deckThreshold(c,x,top,12);
  deckThreshold(c,x,front,12);
  for(const d of [-1,1]){
    const edge=x+d*(half-2);
    box(edge-1,top,2,front-top,ink);
    box(edge-.6,top,1,front-top,'#faba74');
    gardenFence(c,Math.min(edge,edge+14*d),Math.max(edge,edge+14*d),front-4);
    bed(c,edge+(d<0?-15:3),front-10,12,d<0?1:2);
  }
  for(const [u,v] of duneLanterns){
    oval(u+1,v,3,1.5,'#60363b55');
    box(u-1.6,v-5,3.2,6,ink);box(u-1,v-4,1.5,4,'#c17e49');
    pierLantern(c,u,v);
  }
}

// Stroke all the mat backings first so the end of a roll never seals
// the next segment. Rounded joins stay within one half-width of the route.
function beachAccess(c:C){
  const {box,oval}=tools(c);
  const runners=new Path2D();
  for(const {lane,bottom} of loungerRows){
    runners.moveTo(lane,pierTop);runners.lineTo(lane,bottom);
    const link=surfBays.find(b=>b.link[0]===lane)?.link;
    if(link)for(let i=2;i<link.length;i+=2)runners.lineTo(link[i],link[i+1]);
  }
  wovenRunner(c,runners);
  for(const {lane,bottom,rows} of loungerRows){
    deckThreshold(c,lane,pierTop,10);
    const link=surfBays.find(b=>b.link[0]===lane)?.link;
    if(!link){
      box(lane-5,bottom-1,10,5,'#336e6d');
      box(lane-5,bottom,10,1,'#ffde92');
      for(let d=-4;d<=4;d+=2)box(lane+d,bottom+2,.85,3,'#ecbc72');
    }
    for(const {feet,end} of rows){
      const direction=Math.sign(end-lane);
      for(let u=lane+direction*8;Math.abs(u-lane)<Math.abs(end-lane);u+=direction*5){
        if(link && feet===bottom && Math.abs(u-lane)<=Math.abs(link[2]-lane)+6)continue;
        const v=feet+Math.sin(u)*1.3;
        oval(u,v,1.5,.75,'#ad623843');oval(u,v+.6,1.2,.35,'#fff5bdaa');
      }
    }
  }
}

function capeGrass(c:C){
  const rand=mulberry32(1028);
  const {oval,box}=tools(c);
  for(const [i,p] of capeTufts.entries()){
    if(i%2 || promenadeLights.some(([u,v])=>Math.abs(p.x-u)<10 && p.y>v-15 && p.y<v+10))continue;
    const x=p.x+rand()*2-1,y=p.y;
    oval(x,y,3,2,'#beaf64');
    oval(x-1,y-1,2.4,1.8,'#9dac5a');
    box(x+rand()*3,y,1.5,.7,'#ffe8ab');
    if(i%8 || p.width<8)continue;
    oval(x,y,3.8,1.2,'#76573666');
    for(let d=-2;d<=2;d++){
      const h=3+rand()*5;
      c.beginPath();c.moveTo(x-1,y);c.lineTo(x+d*2,y-h);c.lineTo(x+1,y);
      c.fillStyle=['#427a50','#98bd55','#dfcf69','#6b9b48','#3c7855'][d+2];c.fill();
    }
  }
}

export function southBeachGround(c:C){
  if(!visible(c,12))return;
  const {box,oval}=tools(c);
  const rand=mulberry32(932);
  c.save();
  // Trace the same shoreline as districtShore, then return under the
  // pavement. Leave the north lookout and its crossing on grass.
  const sand=new Path2D(beachSand);
  const edge=new Path2D(sandEdge);
  const gradient=c.createLinearGradient(0,760,0,1480);
  gradient.addColorStop(0,'#ffdb98');gradient.addColorStop(.24,'#f3d09a');gradient.addColorStop(.75,'#ffe0a2');gradient.addColorStop(1,'#eeb976');
  c.lineJoin='round';
  function band(width:number,color:string){
    const wash=c.createLinearGradient(surfWest,surfY(surfWest),5952,94);
    const clear=color.slice(0,7)+'00';
    wash.addColorStop(0,clear);wash.addColorStop(.045,color);
    // The diagonal wash reaches the cape before its gradient endpoint.
    // Fade the entire stroke (including its round cap) while the bank is
    // still grass, and bring it back as the sandy strip widens.
    wash.addColorStop(.925,color);wash.addColorStop(.966,clear);
    c.lineWidth=width;c.strokeStyle=wash;c.stroke(edge);
  }
  // Close around open water so the shallow-water tint cannot spill onto
  // the planted headland or through the mouth of the dune walk.
  c.save();
  c.clip(new Path2D(sandEdge+' L4300 1800 H6100 V12 Z'));
  band(68,'#45e2d844');band(38,'#9bfff196');
  c.restore();
  c.fillStyle=gradient;c.fill(sand);
  c.save();c.clip(sand);
  band(46,'#dfad70');band(30,'#ce955c');band(18,'#f1c784');
  c.restore();
  band(10,'#fff0c1');band(4,'#ffffeb');
  c.save();c.clip(sand);
  const debris=mulberry32(8127);
  for(let i=18;i<waveLine.length-24;i+=9+Math.floor(debris()*12)){
    const {x,y,nx,ny}=waveLine[i];
    if(x<surfWest || Math.abs(x-pierAxis)<40)continue;
    for(let n=0;n<6;n++){
      const depth=12+debris()*10,along=debris()*26-13;
      const u=x-depth*nx-along*ny,v=y-depth*ny+along*nx;
      oval(u,v+1,1.8,.85,'#90563185');
      oval(u,v,1.5,.9,n%3?'#ffe9b8':'#e98e67');
    }
    if(y<495||y>1060||x<5800)continue;
    const setback=36+debris()*29;
    const u=x-setback*nx,v=y-setback*ny;
    if(!duneGrassFits(u,v))continue;
    oval(u,v+1,12,3,'#b17f4255');
    for(let k=-8;k<=8;k++){
      const h=4+debris()*9;
      c.beginPath();c.moveTo(u+k*.6,v);c.lineTo(u+k*1.6,v-h);c.lineTo(u+k*.6+3,v);
      c.fillStyle=['#427a5e','#8aae57','#d0cd70'][(k+8)%3];c.fill();
    }
  }
  for(let i=0;i<1400;i++){
    box(5650+rand()*310,120+rand()*930,1+rand()*2,.9,i%2?'#aa703543':'#fffad4bd');
  }
  for(let j=0;j<6200;j++)box(surfWest+rand()*(surfEast-surfWest),974+rand()*568,rand()*2+.5,.8,j%3?'#ac623431':'#fffad4ac');
  c.restore();
  capeGrass(c);
  duneAccess(c);
  for(const [x,y,u,v] of duneVerge){
    hedge(c,x,y,u,v);
    gardenFence(c,u-6,u+6,v+5);
  }
  bed(c,5596,991,18,1);
  for(const {x,y,h,lean} of palmFeet)coconut(c,x,y,h,lean,0);
  for(const [i,{x,y}] of duneShades.entries())parasol(c,x,y,3+i*3);
  // The parkway and paths are painted later. Fit the full silhouettes,
  // including their shadows, between the finished paving edges.
  for(const {left,right,rear,front,top,bottom} of parkGardens){
    const step=(right-left)/5;
    hedge(c,left,rear+7,right,rear+7);
    for(let i=0;i<5;i++){
      const x=left+(i+.5)*step;
      bed(c,x-12,front,24,i%4);
    }
    grove(c,left-1,top,right+1,bottom-5);
    gardenFence(c,left,right,bottom);
  }
  // Wrap the parkway ends with planted wings inside the return bends.
  for(const side of [-1,1]){
    const x=pierAxis+side*264;
    grove(c,x-36,816,x+36,866);
    grove(c,x-36,870,x+36,925);
    gardenFence(c,x-34,x+34,930);
  }
  // Shallow hummocks with a windward lip and tufts tucked behind
  // paired slat fences. Keep the planting seed independent of the courts.
  const oats=mulberry32(753);
  for(const [x,y,r] of duneBeds){
    oval(x+3,y+2,r+2,9,'#b0754345');
    oval(x,y,r,9,'#e6b778');
    oval(x-2,y-2,r-3,7,'#ffde99');
    const groups=Math.ceil(r/6);
    for(let i=0;i<groups;i++){
      const u=x+((i+.25+.5*oats())/groups-.5)*(r-6)*2,v=y+oats()*6-4;
      oval(u,v,7,2,'#78573555');
      for(let d=-3;d<=3;d++){
        const h=4+oats()*8;
        c.fillStyle=d%2?'#307767':'#85ad5d';
        c.beginPath();c.moveTo(u-1,v);c.lineTo(u+d*2+2,v-h);c.lineTo(u+2,v);c.fill();
        if(d===1)oval(u+4,v-h,1,1.8,'#ffef9a');
      }
    }
    gardenFence(c,x-r+4,x+r-4,y+7);
  }
  // The gates and stalls fill the entire market frontage. Group palms
  // on the two sandy flanks and leave the walk to the courts open.
  for(const [x,y,h,d] of marketPalms){
    oval(x+6,y,16,4,'#a764435a');
    coconut(c,x,y,h,d,0);
  }
  for(const {x,start,end} of marketHedges){
    hedge(c,x,start,x,end);
    gardenFence(c,x-3,x+3,end+4);
  }
  for(const [i,x] of marketSites.entries()){
    // Match the pier timber. Leave a flush threshold at each end of the aisle.
    box(x-76,1054,155,114,'#763f3859');
    box(x-76,1051,152,115,'#633741');
    box(x-75,1164,150,1,'#954e35');
    for(let j=0;j<28;j++){
      const y=1052+j*4;
      // Extend the same boards across both ramps. A single run keeps
      // the joints and board highlights continuous at fractional zoom.
      const ramp=y>=marketLanding.top && y<marketLanding.bottom;
      const start=ramp?sandGates[i]:x-75,end=ramp?sandGates[i+1]:x+75;
      if(ramp)box(start,y,end-start,4,'#633741');
      box(start,y+.3,end-start,3.7,j%3?'#d6965c':'#e5a56b');
      box(start,y+.3,end-start,.55,'#ffcb87');
      for(let u=x-55+(j%3)*16;u<end-3;u+=48){
        box(u,y+.3,.55,3.7,'#8e4d35');
        for(const d of [-1,1])box(u+d*1.3,y+1,.65,.85,'#643a35');
      }
    }
    for(const side of [-1,1]){
      landingSill(c,x+side*75);
      for(const [a,b] of [[1058,marketLanding.top-2],[marketLanding.bottom+2,1162]]){
        const edge=x+side*75;
        box(edge-1,a,2,b-a,'#754a37');
        for(const y of [a,b]){
          box(edge-2,y-3,4,5,ink);
          box(edge-1.5,y-3,3,2,'#ffdc90');
        }
      }
    }
    // Pair low gardens behind the stalls without covering the bench
    // platforms, the goods or either end of the trading aisle.
    for(const side of [-1,1]){
      const mid=x+side*52;
      hedge(c,mid-15,1044,mid+15,1044);
      gardenFence(c,mid-16,mid+16,1049);
      bed(c,mid-8,1046,16,(i+(side>0?1:0))%3);
    }
    for(const [j,table] of cafeTables[i].entries()){
      parasol(c,table.x,table.y,24+(i+j)%4);
      // Clip-on amber pendants beneath the rim, clear of seated guests.
      for(const d of [-1,1]){
        const u=table.x+d*6,v=table.y-9;
        box(u-.4,v-4,.8,4,ink);
        box(u-1.5,v-1.6,3,3,ink);
        box(u-1,v-1,2,1.8,'#ffdb7c');
      }
    }
    for(const [j,table] of cafeTables[i].entries())bed(c,table.x-8,1164,16,(i+j)%3);
  }
  for(const x of courts)beachCourt(c,x,volleyLayout.y);
  for(const x of rescuePosts)rescueChair(c,x,1244);
  for(const {x,y,canopyLimit} of sunbeds)parasol(c,x,y,Math.floor(rand()*24),canopyLimit);
  c.restore();
}


const pierPosts=jettyPosts(pierTop,lookout.top);
export const beachLanternPosts=pierPosts.filter((_,i)=>i%3===1);

function surfStand(c:C){
  const {box,oval}=tools(c);
  const {rear,front,half,aisle}=surfLanding;
  for(const {side,seat,racks,light} of surfBays){
    const edge=pierAxis+side*half;
    const left=Math.min(edge,pierAxis+side*16);
    box(left+2,rear+3,half-16,front-rear+1,'#763f3859');
    box(left,rear-1,half-16,front-rear+3,ink);
    jettyBoards(c,left+(half-16)/2,rear,front,half-16);
    // Anchor the outside edge and frame the entrance on the seaward side.
    // The rack stands behind the rail, with a continuous aisle in front.
    const inset=side<0?edge:pierAxis+lookout.opening;
    box(inset,front-2,half-lookout.opening,3,ink);
    box(inset,front-2,half-lookout.opening,1,'#ffca83');
    for(let offset=32;offset<half;offset+=24){
      const u=pierAxis+side*offset;
      box(u-1.6,front-4,3.2,6,ink);
      box(u-1,front-3,2,4,'#a85e3e');
      oval(u,front-4,1.8,1,'#ffdf95');
    }
    deckThreshold(c,edge,aisle,12,true);
    // Flush timber threshold between the two piles, in the same plank phase.
    const gate=pierAxis+side*16;
    jettyBoards(c,gate,aisle-4,aisle+8,10);
    deckThreshold(c,gate,aisle+2,12,true);
    oval(seat[0]+1,seat[1]+1,10,2,'#48304161');
    box(light[0]-1.5,light[1]-6,3,7,ink);
    box(light[0]-.8,light[1]-5,1.5,5,'#c27b45');
    pierLantern(c,...light);
    for(const [row,x] of racks.entries()){
      const y=aisle-14;
      oval(x+2,y,21,3,'#502f365e');
      for(const d of [-1,1]){
        box(x+d*20-1.5,y-21,3,22,ink);
        box(x+d*20-1,y-20,1.5,20,'#b66b40');
        box(x+d*20-1.5,y-21,3,2,'#ffe2a0');
      }
      box(x-20,y-19,40,4,'#653735');
      for(let j=0;j<4;j++){
        const u=x+(j-1.5)*9, h=28+(j+row)%3*2;
        const color=['#f25e4b','#f4ac36','#26b7b9','#456eb3'][(j+row+(side<0?2:0))%4];
        oval(u,y-h/2,4.4,h/2,ink);
        oval(u,y-h/2,3.55,h/2-1,color);
        box(u-.4,y-h+2,.8,h-4,white);
        box(u-2.6,y-h+7,5.2,1.3,white);
        box(u-3,y-h+10,6,.7,white);
        box(u-2,y-6,4,3,ink);
        box(u-2.7,y-h+12,.7,5,'#ffffffaa');
      }
      box(x-22,y-11,44,4,ink);box(x-21,y-10,42,2,'#aa6039');
      box(x-21,y-11,42,1,'#ffca73');
      for(const d of [-1,1])box(x+d*20-.5,y-10,1,1,white);
    }
  }
}

// Paint after the paving pass to keep the sill continuous at cache seams.
function landingSill(c:C,x:number){
  const {top,bottom}=marketLanding;
  deckThreshold(c,x,(top+bottom)/2,bottom-top,true);
  // Two sets of brass studs indicate the two through lanes at night.
  for(const y of [marketAisle,cafeAisle])for(const dy of [-3,0,3]){
    marker(c,x,y+dy);
  }
}

function marketRamps(c:C){
  const {box}=tools(c);
  for(const row of marketExits)for(const {x,width,start,end} of row){
    const left=x-width/2;
    box(left+1,start,width,end-start+1,'#68373855');
    box(left,start,width,end-start,ink);
    for(let i=0;i<4;i++){
      const u=left+1+i*3;
      box(u,start,2.7,end-start,i%2?'#c88044':'#e6a363');
      box(u,start,.6,end-start,'#ffde98');
    }
    deckThreshold(c,x,end,width);
    for(const d of [-1,1]){
      const u=x+d*(width/2+1);
      box(u-1.6,start-2,3.2,5,ink);
      box(u-1,start-1.5,2,2,'#ffdf89');
    }
  }
}

// Render after the street surface so paving never cuts through a lamp
// or planter. Benches remain in the actor layer for picking and occupancy.
function marketApproach(c:C){
  const {box,oval}=tools(c);
  c.save();
  // Meet the upper walk on each block without leaving a sliver of grass
  // between the two stone borders. Keep the curb and tactile sills intact.
  c.fillStyle=sidewalkStone(c);
  const start=crossings[0]-14,span=crossings[2]+14-start;
  for(const y of parkRoads)c.fillRect(start,y-34,span,14);
  c.fillRect(start,parkRoads[1]+20,span,15);
  for(const [x,y] of entrySeats){
    box(x-32,y-8,64,13,'#6d403851');
    box(x-32,y-9,64,13,'#593541');
    for(let i=0;i<4;i++){
      const v=y-8+i*2.8;
      box(x-31,v,62,2.6,i%2?'#b67043':'#cd8953');
      box(x-31,v,62,.6,'#ffd991');
      for(const d of [-1,1])box(x+d*18,v+1,1,1,'#654539');
    }
    for(const d of [-1,1])bed(c,x+d*24-6,y+1,12,d<0?2:1);
  }
  // Mark the outside of each trading aisle, leaving the full timber
  // width open to walkers arriving from either beach entrance.
  for(const x of [sandGates[0],sandGates.at(-1)!]){
    const side=Math.sign(x-pierAxis);
    landingSill(c,x-side*15);
    for(const d of [-1,1]){
      const u=x+side*22;
      const v=d<0?marketLanding.top-22:marketLanding.bottom+14;
      gardenFence(c,u-6,u+6,v+3);
      bed(c,u-6,v,12,d<0?1:2);
    }
  }
  for(const [x,y] of [...parkLanterns,...entryLanterns,...outerLamps]){
    oval(x+1,y+1,3,1,'#1c303950');
    box(x-1.6,y-5,3.2,6,ink);
    box(x-.8,y-5,.8,5,'#e1a868');
    pierLantern(c,x,y);
  }
  c.restore();
}

export function southBeachDeck(c:C){
  if(visible(c,740))marketApproach(c);
  if(!visible(c,1160))return;
  marketRamps(c);
  const {box,oval}=tools(c);
  const {top,bottom,half,opening}=lookout;
  const left=pierAxis-half;
  jetty(c,pierAxis,pierTop,top,opening*2,surfLanding.aisle);
  for(const y of beachLanternPosts)for(const d of [-1,1])pierLantern(c,pierAxis+d*opening,y);
  beachAccess(c);
  surfStand(c);
  for(const {x,top:rear,half:radius,lights} of courtLandings){
    const edge=x-radius;
    // The promenade ends just short of the platform. Carry the grain
    // through the gap and recess the light strips into the two side rails.
    const sill=promenadeY+promenadeEdge;
    box(x-9,sill,18,rear-sill+2,ink);
    box(x-8,sill,16,rear-sill+2,'#ca894d');
    box(edge+2,rear+3,radius*2+1,26,'#83472f54');
    box(edge,rear,radius*2,26,ink);
    box(edge+1,rear+24,radius*2-2,1,'#ae5837');
    jettyBoards(c,x,rear,rear+24,radius*2);
    deckThreshold(c,x,sill,18);
    for(const d of [-1,1]){
      const guide=x+d*9;
      box(guide-1,sill,2,8,ink);
      box(guide-.5,sill,1,7,'#6acdc0');
      box(guide-.5,sill,1,2,'#fffada');
    }
    for(const [u,v] of lights){
      box(u-1,rear,2,v-rear,'#6c4137');
      box(u-1,rear,1,v-rear,'#ffcb87');
      oval(u+1,v,3,1.4,'#532c3759');
      box(u-1,v-5,2,5,ink);
      pierLantern(c,u,v);
    }
  }
  // Piles, fascia and their contact shadows sit below the walking surface.
  box(left-1,top+3,half*2+6,bottom-top+6,'#10294169');
  for(const x of lookoutPiles){
    oval(x+1,bottom+8,4,1.5,'#18385391');
    box(x-1.6,bottom,3.2,8,ink);
    box(x-1,bottom+3,1,4,'#97614a');
  }
  box(left-1,top,half*2+2,bottom-top+4,ink);
  box(left,bottom,half*2,2,'#814137');
  jettyBoards(c,pierAxis,top,bottom,half*2+2);
  for(let y=top;y<bottom;y+=4){
    for(let x=left+16+(y%8===2?0:16);x<left+half*2;x+=32){
      box(x,y,.7,3.6,'#733530');
      box(x-1.5,y+1,1,1,'#674334');
      box(x+1.3,y+1,1,1,'#674334');
    }
  }
  for(const y of [pierTop,top])deckThreshold(c,pierAxis,y,2*opening-4);
  // A pair of flush guides marks the central passage to the observation rail.
  for(const d of [-1,1]){
    const x=pierAxis+d*11;
    for(let y=top+6;y<pierEnd-4;y+=8){
      box(x-1,y,2,4,ink);box(x-.5,y+.5,1,2.5,'#a2fff5');
    }
  }
  for(const [x,y] of lookoutSeats)oval(x+1,y+1,9,1.5,'#48273e59');
  // Return the rails into the two jetty uprights, leaving the full mouth open.
  for(const d of [-1,1]){
    const x=pierAxis+d*half;
    box(x-1,top-4,2,bottom-top+4,'#4e3035');
    box(x-.5,top-4,1,bottom-top,'#ffb967');
    for(const y of [top,(top+bottom)/2,bottom]){
      box(x-2,y-6,4,8,ink);
      box(x-1,y-5,1.6,6,'#be6a42');
      oval(x,y-6,2,1.2,'#ffdd8a');
    }
  }
  for(const y of [top,bottom]){
    for(let x=left;x<left+half*2;x+=16){
      if(y===top && Math.abs(x+8-pierAxis)<opening)continue;
      box(x,y,16,1.5,'#42244255');
      for(const h of [2,5]){
        box(x,y-h,16,1.6,'#63313a');
        box(x,y-h,16,.6,'#ffc177');
      }
    }
    for(let x=left+16;x<left+half*2;x+=16){
      if(y===top && Math.abs(x-pierAxis)<opening)continue;
      box(x-1.5,y-6,3,7,ink);
      box(x-1,y-5,1.3,5,'#ce744b');
      oval(x,y-6,1.7,1,'#ffe797');
    }
  }
  for(const [x,y] of lookoutLamps)pierLantern(c,x,y);
}

export function beachLights(c:C,night:number){
  c.save();
  c.scale(2,2);
  if(visible(c,740))for(const [x,y] of [...duneLanterns,...parkLanterns,...entryLanterns,...outerLamps])lamp(c,x,y-6,17,night*.78);
  if(visible(c,1030)){
    for(const x of courts)for(const bank of volleyBanks){
      const u=x+bank.x,v=volleyLayout.y+bank.y;
      lamp(c,u,v,19,night*.78,'ice');
      for(const dx of [-3,0,3])lamp(c,u+dx,v,4,night*.88,'ice');
    }
    for(const centre of marketSites)for(const d of [-1,1])
      for(const y of [marketAisle,cafeAisle])lamp(c,centre+d*75,y,8,night*.55);
    for(const tables of cafeTables)for(const {x,y} of tables){
      for(const d of [-1,1])lamp(c,x+d*6,y-9,9,night*.72);
    }
    for(const row of marketExits)for(const {x,width,start} of row)
      for(const d of [-1,1])lamp(c,x+d*(width/2+1),start-.5,8,night*.6);
    for(const {light:[x,y]} of surfBays)lamp(c,x,y-6,18,night*.78);
    for(const x of rescuePosts)lamp(c,x+15,1214,13,night*.78);
    for(const deck of courtLandings)for(const [x,y] of deck.lights)lamp(c,x,y-6,14,night*.78);
    for(const d of [-1,1])for(let y=lookout.top+6;y<pierEnd-4;y+=8)
      lamp(c,pierAxis+d*11,y+1.5,6,night*.55,'mint');
    for(const [x,y] of lookoutLamps)lamp(c,x,y-6,16,night*.78);
    for(const y of beachLanternPosts)for(const d of [-1,1])lamp(c,pierAxis+d*16,y-6,13,night*.78);
  }
  c.restore();
}

// Paint the spit after the tide. Even at high water the rock tops
// should still occlude the foam. Cache the placements with the sprites.
function makeSpit(){
  const stones=mulberry32(1684);
  return Array.from({length:19},(_,i)=>{
    const a=i*2.4,r=Math.sqrt(i/19);
    const u=surfWest+Math.cos(a)*r*9+(i-9)*1.45;
    const v=surfY(surfWest)+Math.sin(a)*r*9+(i-9)*3.3;
    const rock=streetProp('rock',u,v,i);
    const k=.48+stones()*.58;
    return {rock,k,u,v};
  }).sort((a,b)=>a.v-b.v);
}
let spit:ReturnType<typeof makeSpit>|undefined;

let shelves:{path:Path2D;tint:string}[]|undefined;
function tidalShelves(){
  if(shelves)return shelves;
  const bank=waveLine.filter(p=>p.x<=surfWest+64 && p.fade>0);
  const bands=[[35,'#30cace38'],[21,'#65ead94d'],[11,'#a8ffe86b']] as const;
  shelves=bands.map(([depth,tint])=>{
    const path=new Path2D();
    for(const {x,y,nx,ny,fade} of bank){
      const size=depth*fade*Math.min(1,(surfWest+64-x)/64);
      path.lineTo(x+nx*(2+size),y+ny*(2+size));
    }
    for(let i=bank.length-1;i>=0;i--){
      const {x,y,nx,ny}=bank[i];
      path.lineTo(x+nx*2,y+ny*2);
    }
    path.closePath();
    return {path,tint};
  });
  return shelves;
}

// A section of the same four-unit polyline used for the dry beach.
// Keep shadows, moving water and reflections off both decks and sand.
let pierMask:{sea:Path2D,clear:Path2D}|undefined;
function pierWater(){
  if(pierMask)return pierMask;
  const path=new Path2D();
  for(let x=pierAxis-80;x<=pierAxis+80;x+=4)path.lineTo(x,surfY(x));
  path.lineTo(pierAxis+80,lookout.bottom+48);
  path.lineTo(pierAxis-80,lookout.bottom+48);
  path.closePath();
  const clear=new Path2D();
  clear.rect(pierAxis-80,pierTop,160,lookout.bottom+48-pierTop);
  clear.rect(pierAxis-lookout.opening,pierTop,lookout.opening*2,lookout.top-pierTop);
  clear.rect(pierAxis-lookout.half,lookout.top,lookout.half*2,lookout.bottom-lookout.top+4);
  return pierMask={sea:path,clear};
}

function pileRipples(c:C,t:number,x:number,y:number){
  for(let i=0;i<2;i++){
    const f=(t*.56+x*.053+y*.037+i*.5)%1;
    c.strokeStyle='rgba(185,255,249,'+(.55*(1-f))+')';
    c.lineWidth=.85;
    c.beginPath();
    c.ellipse(x,y+f*2,2+f*6,1+f*2,.04,.18,Math.PI-.18);
    c.stroke();
  }
}

// Render the rocky bank before the walk and its vegetation. The shelf
// tapers at both ends and hands over to the dune wash around the cape.
let northShelves: {path:Path2D;tint:string}[]|undefined;
export function northShallows(c:C){
  northShelves??=([[31,'#28aaa94d'],[19,'#54dfce61'],[11,'#99ffe64d']] as const).map(([depth,tint])=>{
    const path=new Path2D();
    for(const {x,y,nx,ny,fade,step,spread} of northTide){
      const taper=Math.min(fade,-step/54);
      const width=depth*spread*taper*(.83+.12*Math.sin(step*.07)+.05*Math.cos(step*.2));
      path.lineTo(x+nx*width,y+ny*width);
    }
    for(let i=northTide.length-1;i>=0;i--)path.lineTo(northTide[i].x,northTide[i].y);
    path.closePath();
    return {path,tint};
  });
  for(const band of northShelves){c.fillStyle=band.tint;c.fill(band.path)}
}

// Cull by arc ranges, keeping the previous vertex across adjacent
// visible ranges so the crests never break at cache or camera edges.
const waveRanges:{points:typeof tideLine;x0:number;x1:number;y0:number;y1:number}[]=[];
for(let i=0;i<tideLine.length;i+=96){
  const points=tideLine.slice(i,i+96);
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  waveRanges.push({points,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)});
}
export function coastalWaves(c:C,t:number){
  const view=c.getTransform();
  const left=-view.e/view.a-36,right=left+c.canvas.width/view.a+72;
  const top=-view.f/view.d-36,bottom=top+c.canvas.height/view.d+72;
  const visibleRanges=waveRanges.filter(r=>r.x1>=left && r.x0<=right && r.y1>=top && r.y0<=bottom);
  if(!visibleRanges.length)return;
  c.save();
  c.lineCap=c.lineJoin='round';
  // Submerged shelves wrap around the rocky spit. Draw only on the
  // seaward side, leaving the planted bank and boulders untouched.
  if(left<surfWest+100 && right>4340 && top<1320 && bottom>1060){
    for(const {path,tint} of tidalShelves()){
      c.fillStyle=tint;c.fill(path);
    }
  }
  const [bx,by,bw,bh]=deckBounds(channelSpan,5);
  for(let j=0;j<3;j++){
    const color=['#ffffffe0','#dcffffaa','#9afff280'][j];
    c.strokeStyle=color;
    c.lineWidth=1.5+j*.3;c.beginPath();
    let connected=false;
    let previous=-Infinity;
    for(const range of visibleRanges)for(const {x,y,nx,ny,fade,spread,step:i} of range.points){
      if(i!==previous+1)connected=false;
      previous=i;
      if(x<left||x>right||y<top||y>bottom||fade===0){
        connected=false;continue;
      }
      const phase=i*.09-t*.97+j*2;
      const swell=Math.sin(i*.18+t*1.6+j)*2+Math.sin(phase)*3;
      // The north bank has a stone lip. Keep the inner wash outside it
      // and gradually lower the crest onto the sand at the cape.
      const lip=Math.min(1,Math.max(0,-i/40));
      const offset=(i<0?spread:fade)*(4+j*10+swell+lip*(6-j*2-.45*swell));
      const u=x+nx*offset,v=y+ny*offset;
      if((u>=bx && u<=bx+bw && v>=by && v<=by+bh)||
         (i>=0 && Math.abs(u-pierAxis)<20)||Math.cos(phase)+1.2<j*.44+2.2*(1-fade)){
        connected=false;continue;
      }
      if(connected)c.lineTo(u,v);else c.moveTo(u,v);
      connected=true;
    }
    c.stroke();
  }
  c.restore();
}

export function southBeachLife(c:C,t:number,night:number,outdoor?:ReadonlySet<string>,hour=12){
  const sun=sportSun(hour);
  const view=c.getTransform();
  if(!visible(c,0))return;
  if(visible(c,1200)){
    const {box}=tools(c);
    for(const x of rescuePosts){
      if((x+34)*view.a+view.e<0||(x-16)*view.a+view.e>c.canvas.width)continue;
      box(x+15,1206,1,10,ink);
      for(let j=0;j<15;j++){
        const v=1207+Math.round(Math.sin(t*4+x+j*.5)*j/10);
        box(x+16+j,v,1.1,3,'#ffdc63');
        box(x+16+j,v+3,1.1,3,'#bb3642');
      }
    }
  }
  if(visible(c,1200))for(const [i,{x,pace,offset}] of volleySessions.entries()){
    if((x+62)*view.a+view.e<0||(x-62)*view.a+view.e>c.canvas.width)continue;
    const age=t*pace+offset;
    const {y,scaleX,originX,originY}=volleyLayout;
    c.save();c.translate(x,y);
    // Lay two cool pools on the sand before drawing the moving players.
    if(night>.01){
      c.save();
      c.globalCompositeOperation='screen';
      c.globalAlpha=night*.24;
      c.beginPath();c.rect(-volleySize.w/2-5,-volleySize.h/2-5,volleySize.w+10,volleySize.h+10);c.clip();
      c.scale(1,1.6);
      for(const bank of volleyBanks){
        const beam=c.createRadialGradient(bank.x,0,0,bank.x,0,55);
        beam.addColorStop(0,'#e1faff');beam.addColorStop(1,'#7dbbff00');
        c.fillStyle=beam;
        c.fillRect(bank.x-55,-55,110,110);
      }
      c.restore();
    }
    c.scale(scaleX,1);c.translate(-originX,-originY);
    volleyball(c,age,beachPlayerScale,(u,v,pose,dir,_player,lean,groundY,slot)=>{
      const member=beachSquads[i][slot];
      const appearance=outdoor && !outdoor.has(member.id) ? member.reserve : member.look;
      const s=characterSprite({appearance,pose,dir,frame:Math.floor(age*(pose==='walk'||pose==='run'?16:8))});
      c.save();
      c.translate(originX,originY);c.scale(1/scaleX,1);
      const px=(u-originX)*scaleX,py=groundY-originY;
      playerShadows(c,volleyBanks,night,px,py,.54,95,sun);
      c.fillStyle='#65343255';
      c.beginPath();c.ellipse(px+1,py,4,1.5,0,0,Math.PI*2);c.fill();
      c.restore();
      c.save();c.translate(u,v);c.scale(.5/scaleX,.5/groundPitch);c.rotate(lean);

      if(outdoor&&!outdoor.has(member.id))paintCharacter(c,s,0,0);
      else roomSprite(c,member.id,s,0,0);
      c.restore();
    },undefined,undefined,{...volleyLayout,pitch:groundPitch/scaleX});
    c.restore();
  }
  c.save();
  c.lineCap='round';c.lineJoin='round';
  const left=-view.e/view.a-36,right=left+c.canvas.width/view.a+72;
  const top=-view.f/view.d-36,bottom=top+c.canvas.height/view.d+72;
  if(left<surfWest+44 && right>surfWest-44 && top<surfY(surfWest)+62 && bottom>surfY(surfWest)-62){
    spit??=makeSpit();
    for(const {rock,k,u,v} of spit){
      c.drawImage(rock.canvas,u-rock.ax*k,v-rock.ay*k,rock.width*k,rock.height*k);
    }
  }
  if(left>pierAxis+72||right<pierAxis-72||bottom<surfY(pierAxis)-36||top>lookout.bottom+48){
    c.restore();return;
  }
  const mask=pierWater();
  c.clip(mask.sea);c.clip(mask.clear,'evenodd');
  if(left<pierAxis+68 && right>pierAxis-68 && bottom>lookout.top && top<lookout.bottom+36){
    for(const x of lookoutPiles)pileRipples(c,t,x,lookout.bottom+8);
    for(const [x,y] of lookoutLamps){
      const side=Math.sign(x-pierAxis);
      for(let i=0;i<12;i++){
        const phase=t*2.7+i*2.4+x+y;
        const w=5+3*Math.sin(phase);
        const edge=x+side*(4+Math.cos(phase));
        c.fillStyle=night>.4?'#ffcd72':'#a2f5ff';
        c.globalAlpha=(.36+.2*Math.sin(phase))*(1-i/12);
        c.fillRect(edge-(side<0?w:0),y+3+i*2,w,1.2);
      }
    }
    c.globalAlpha=1;
  }
  // Reflections use the same post spacing as beachLights.
  if(left<pierAxis+40&&right>pierAxis-40&&bottom>surfY(pierAxis)){
    for(const d of [-1,1]){
      const x=pierAxis+d*(lookout.opening+2);
      for(const post of pierPosts){
        if(post+2>surfY(x)&&post<lookout.top-5)pileRipples(c,t,x,post+2);
      }
      const start=surfY(x)-24;
      const shadow=c.createLinearGradient(x,0,x+d*7,0);
      shadow.addColorStop(0,'#15365561');shadow.addColorStop(1,'#15365500');
      c.fillStyle=shadow;c.fillRect(x,start,d*7,lookout.top-start);
      for(const y of beachLanternPosts){
        if(y<surfY(x)+4)continue;
        for(let i=0;i<12 && y+i*2+2<lookout.top-7;i++){
          const phase=i*3.1+y+t*3;
          c.globalAlpha=(.28+.18*Math.cos(phase))*(1-i/12);
          c.fillStyle=night>.4?'#ffe286':'#c6fff7';
          const width=6+3*Math.sin(phase);
          const edge=x+d*(2+Math.cos(phase)*1.5);
          c.fillRect(edge-(d<0?width:0),y+i*2,width,1.25);
        }
      }
      c.globalAlpha=1;
    }
  }
  c.restore();
}

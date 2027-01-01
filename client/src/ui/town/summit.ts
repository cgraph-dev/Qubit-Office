import {terrainProbe} from './pathMask';
import { mountainBank, mountainToe } from './northernCoast';
import { deckMask } from './deckProfile';
import { gardenLights } from './valley';
import { bluffLights } from './hillPlan';
import { streamBed } from './glacialFlow';
import { nearParking } from './parkingPlan';
import { canopyClearance, fitsPlant } from './canopyClearance';
import { ridgeLand } from "./headlands";
import { saddleOwner, stemClearance } from './saddleForest';
import { landJoins, saddleTile, type SaddleTree } from './mainland';
import { joinedTrails } from './ridgeTrail';
import { bed } from '../../art/town/horticulture';
import { snowfield } from './biomes';
import { mulberry32 } from '../../../../shared/hash';
import { gardenFence, hedge } from './gardenStreets';
import { groundTiles } from './groundTiles';
import { cascadingWater,channelAt,ledges,paintRavine,plunge } from './summitFalls';
import { highlands,peakProfile } from './highlands';
import { meadowMaterial } from './mapTerrainDetails';
import { bridge } from './reserve';
import { streetProp } from './streetProps';
import { frontage, type StreetLayer } from './frontage';
import { ruinCourt } from './ruinCourt';
import { groundPitch } from '../../art/town/projection';
import { clearsLookouts, portalPines, lodge, terrace, meadowDeck, liftBase, mountainLots, lowerStream, outletBanks, summitBridges,summitHomes,cottageLights,orchards,orchardScale,summitLake,parkingTrails,summitTrails,summitShore } from './summitPlan';

type C=CanvasRenderingContext2D;
const top=-1924;
const density=2;
function village(c:C){
  const first=summitHomes[0],last=summitHomes[summitHomes.length-1];
  const left=first.x-32,right=last.x+32,back=first.y-57,front=first.lane-13;
  // A continuous lawn keeps the next plot from cutting the shared hedge.
  c.fillStyle='#98b959';c.fillRect(left,back,right-left,front-back);
  const grain=mulberry32(186);
  for(let i=0;i<850;i++){
    c.fillStyle=i%3?'#668c4544':'#e6ef9155';
    c.fillRect(left+grain()*(right-left-2),back+grain()*(front-back-1),2,1);
  }
  hedge(c,left,back,right,back);
  for(const {x,y,lane} of summitHomes){
    hedge(c,x-32,back,x-32,front-4);
    gardenFence(c,x-30,x-10,front);
    gardenFence(c,x+10,x+30,front);
    // Stop at the compacted shoulder, with a sill spanning the threshold.
    c.fillStyle='#78513f';c.fillRect(x-9,y,18,lane-y-9);
    for(let v=y;v<lane-9;v+=3){
      c.fillStyle='#d5a362';c.fillRect(x-8,v,16,2.6);
      c.fillStyle='#ffe2a0';c.fillRect(x-8,v,16,.65);
      c.fillStyle='#845037';
      for(const d of [-7,6])c.fillRect(x+d,v+1,1,.8);
    }
  }
  hedge(c,right,back,right,front-4);
  for(const [x,y] of cottageLights){
    c.fillStyle='#293148';c.fillRect(x-1.5,y-10,3,10);
    c.fillRect(x-3,y-11,6,6);c.fillRect(x-4,y-12,8,2);
    c.fillStyle='#f9b753';c.fillRect(x-2,y-10,4,4);
    c.fillStyle='#fff4c2';c.fillRect(x-1,y-10,2,3);
  }
  for(const {left,right,front,roots} of orchards){
    hedge(c,left,front-26,left,front-4);
    hedge(c,right,front-26,right,front-4);
    for(const {x,y,scale} of roots){
      const tree=streetProp('tree',x,y,0,true);
      c.drawImage(tree.canvas,x-tree.ax*scale,y-tree.ay*scale,tree.width*scale,tree.height*scale);
    }
    gardenFence(c,left,right,front);
    for(const d of [23,100])bed(c,left+d,front+4,21,1);
  }
}

const ridges=[
    [1108,-1364,4.7],[772,-1296,3.8],[1420,-1292,3.9],
    [528,-1184,3.3],[948,-1240,3.05],[1292,-1236,2.4],
    [1608,-1152,3.55],[342,-1064,2.3],[708,-1124,3.1],
    [1808,-1048,3.15],[508,-1104,1.8],[1604,-1024,1.85],
    [852,-1076,1.7],[1936,-988,1.55],
  ] as const;

export function* buildSummit(layers: StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=density*2280;tile.height=density*1720;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(density,density);c.translate(0,-top);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(summitShore), lake=new Path2D(outletBanks), river=new Path2D(lowerStream);
  function bands(path:Path2D,colors:[number,string][]){
    for(const [w,color] of colors){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
  }
  meadowMaterial(c,land);
  yield;
  c.save();c.clip(land);
  const grade=c.createLinearGradient(0,-1650,0,-800);
  grade.addColorStop(0,'#426969');grade.addColorStop(.55,'#325840bb');grade.addColorStop(1,'#69953400');
  c.fillStyle=grade;c.fill(land);
  // Snow depth follows the terrain contours across the full slope.
  snowfield(c,top);
  c.restore();
  // The headlands continue this channel to the lower lake.
  c.lineCap='butt';
  for(const [w,color] of [[22,'#142d3c42'],[18,'#466942'],[12,'#d7c281'],[6,'#8de6ca']] as const){
    bands(river,[[48+w,color]]);
    bands(lake,[[w,color]]);
  }
  const deep=c.createRadialGradient(1210,-1060,30,1210,-1060,246);
  deep.addColorStop(0,'#15416c');deep.addColorStop(.52,'#206e95');
  deep.addColorStop(.8,'#31a3ac');deep.addColorStop(1,'#298fa1');
  c.fillStyle=deep;c.fill(lake);
  c.strokeStyle=deep;c.lineWidth=48;c.stroke(river);
  c.save();c.clip(lake);
  for(const [width,alpha] of [[19,'41'],[6,'61']] as const){
    const surf=c.createLinearGradient(0,-946,0,-816);
    surf.addColorStop(0,'#acfbe5'+alpha);
    surf.addColorStop(1,'#acfbe500');
    c.strokeStyle=surf;c.lineWidth=width;c.stroke(lake);
  }
  c.restore();
  streamBed(c);
  c.save();c.clip(land);
  c.lineCap='round';
  const trail=joinedTrails(c,[
    {paths:parkingTrails,scale:.68},
    {paths:[...summitTrails.filter(line=>!parkingTrails.includes(line)),[1960,-640,2112,-720]],scale:1},
  ]);
  c.restore();
  // Only terrain paint is shoreline-clipped. Roots are checked against the
  // full exposed bank so the moving wash cannot cross an upright crown.
  village(c);
  const plantProbe=terrainProbe(c,true);
  const room=canopyClearance(c,[{path:new Path2D(mountainToe+" "+mountainBank),radius:3},{path:deckMask(summitBridges),radius:2,solid:true},{path:trail,radius:11},{path:river,radius:28},
    {path:lake,radius:6,solid:true}],plantProbe);
  const lowerSlope=new Path2D(ridgeLand);
  const clearLowerSlope=canopyClearance(c,[{path:lowerSlope,radius:2,solid:true}],plantProbe);
  function fits(x:number,y:number,k:number,tree:SaddleTree['tree']){
    const rise=tree.ay*k,drop=(tree.height-tree.ay)*k,width=tree.width*k;
    return clearsLookouts(x,y,width/2,rise,drop) &&
      fitsPlant(room,tree,x,y,k) &&
      (y< -620 || fitsPlant(clearLowerSlope,tree,x,y,k));
  }
  const owner=saddleOwner(c,new Path2D(landJoins[0]),saddleTile);
  const saddleTrees:SaddleTree[]=[],foothills:SaddleTree[]=[];
  yield;
  const [lowerX,lowerY]=liftBase(0),[upperX,upperY]=liftBase(1);
  const [ice,iceGate]=mountainLots.cave, [vault,vaultGate]=mountainLots.dungeon;
  const spurs=[
    [ice-32,iceGate-93,1.64],[vault+30,vaultGate-188,1.72],
    [ice+35,iceGate-62,1.25],[vault-24,vaultGate-140,1.37],
    [ice-57,iceGate-37,1.04],[vault+46,vaultGate-111,1.13],
    [ice+68,iceGate-29,.78],[vault-48,vaultGate-96,.88],
  ] as const;
  const faces=[...ridges,...spurs];
  const slopes=faces.map(([cx,base,size])=>({cx,base,size,...peakProfile(cx,base)}));
  // World-space silhouette of the ridge. Reserve the scree at the toe and
  // narrow the exclusion uphill so the forest can occupy the saddles.
  function onRock(x:number,y:number,r:number){
    if(y>=ledges[0].y && y<=plunge.y+r*3){
      const bank=channelAt(y);
      if(Math.abs(x-bank.x)<bank.r+2*r+16)return true;
    }
    return slopes.some(({cx,base,size,crest,height})=>{
      const rise=(base-y)/size;
      if(rise< -13 || rise>height+1)return false;
      const t=Math.max(0,Math.min(1,rise/height));
      return Math.abs(x-cx-size*crest*t)<size*(61*(1-t)+6*Math.sin(Math.PI*t))+r;
    });
  }
  const clearings=Object.values(mountainLots);
  const rand=mulberry32(27651);
  // Long groves follow the contours. The gaps between them stay low
  // so the path, lake terrace and cottage row remain legible.
  const groves=[
    [340,-1220,145,250],[804,-1620,190,154],[1340,-1556,215,110],[1660,-1280,212,214],
    [254,-920,120,168],[406,-856,96,46],[744,-758,93,76],[948,-708,156,62],
    [1116,-697,82,62],[1414,-726,76,98],[1624,-704,86,66],[1830,-674,128,56],
    [394,-594,160,40],[802,-556,116,82],[1120,-552,70,95],
  ];
  // Dense stands broken by meadow contours. Reserve space for the crown
  // as well as the trunk where the path curves behind a tree.
  for(let row=-1845;row< -368;row+=14){
    for(let col=64;col<2200;col+=17){
      const x=col+Math.floor(rand()*11),y=row+Math.floor(rand()*8);
      if(y> -630 && nearParking(x,y,46,54))continue;
      if(clearings.some(([cx,gate,w,h])=>Math.abs(x-cx)<w/2+12 && y>gate-h-8 && y<gate+30))continue;
      // Keep the lift towers clear between the last cottage and the lookout.
      if(y>=upperY-22 && y<=lowerY+28 &&
        Math.abs(x-(lowerX+(upperX-lowerX)*(y-lowerY)/(upperY-lowerY)))<42)continue;
      if(overlooks.some(d=>x>=d.left-18 && x<=d.right+18 && y>=d.back-4 && y<=d.front+28))continue;
      if(Math.hypot((x-lodge.x+50)/137,(y-lodge.y+22)/78)<1)continue;
      if(y> -794 && y< -624 && x>238 && x<654)continue;
      const stand=Math.sin(x/61+y/44)+Math.cos(y/67-x/75)+Math.cos(x/31);
      const grove=groves.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1+.18*stand);
      if(Math.abs(x-1024)<32 && y>=-610)continue;
      if(!grove && stand<(y> -940?-.08:-1.18))continue;
      if(rand()>(grove ? .95:.76))continue;
      const px=x*density,py=(y-top)*density;
      if(!plantProbe(land,px,py,true)||plantProbe(lake,px,py,true))continue;
      // The next ground layer must not slice through an upright crown.
      c.lineWidth=32;
      if(y> -600&&(plantProbe(lowerSlope,px,py,true)||plantProbe(lowerSlope,px,py)))continue;
      c.lineWidth=44;
      if(plantProbe(land,px,py)||plantProbe(lake,px,py)||
        plantProbe(trail,px,py)||plantProbe(trail,px,py-18*density))continue;
      c.lineWidth=94;
      if(plantProbe(river,px,py))continue;
      const high=y< -1040+42*Math.sin(x/58);
      const low=!high && rand()<(grove ? .13:.31);
      const size=low ? .56+.32*rand():.65+.61*rand();
      const kind=low?(rand()<.28?'wildflowers':'bush'):high||stand>1.3||rand()<.34?'pine':'tree';
      // Only free-growing shrubs belong on the slope. The other bush
      // variants are clipped urban hedges and coastal agaves.
      const seed=kind==='bush'?Math.abs(Math.floor(x+y))%2:x+y;
      const tree=streetProp(kind,x,y,seed,true);
      const k=orchardScale(x,y,tree.ax,tree.ay,size);
      if(!k || onRock(x,y,tree.ax*k)||!fits(x,y,k,tree))continue;
      const entry={x,y,k,tree};
      const layer=owner(entry);
      if(layer==='edge')continue;
      if(layer==='saddle'){
        saddleTrees.push(entry);
        continue;
      }
      // Trees rooted below the visible toe belong in front of the rock.
      // Keep the entire crown on the same side of the depth cut as its root.
      if(y> -940 || faces.some(([cx,base,size])=>y>base && Math.abs(x-cx)<size*65+tree.ax*k)){
        foothills.push({tree,x,y,k});
      }else c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
    }
    yield;
  }
  // Back to front. The saddle between the two spurs frames the lake.
  // Reserve the entire waterline including the shallows around both banks.
  c.save();
  const rockMask=new Path2D();
  rockMask.rect(0,top,2280,1720);rockMask.addPath(lake);
  c.clip(rockMask,'evenodd');
  highlands(c,ridges);
  c.restore();
  // Reflect the actual north skyline in thin horizontal bands. Sample only
  // above the waterline and fade the reflection toward the lake outlet.
  // Each self-draw can snapshot the entire 4560×3440 mountain canvas.
  // Read just the reflected ridge once, including a filtering gutter.
  yield;
  const skyline=document.createElement('canvas');
  const bank=-1194, reach=306;
  skyline.width=562*density;
  skyline.height=(reach+8)*density;
  const mirror=skyline.getContext('2d',{willReadFrequently:true})!;
  mirror.drawImage(tile,939*density,(bank-top-reach-1)*density,skyline.width,skyline.height,
    0,0,skyline.width,skyline.height);
  c.save();
  c.clip(lake);
  for(let offset=0;offset<154;offset+=3){
    c.globalAlpha=.31*(1-offset/154);
    const drift=2*Math.sin(offset*.72)+Math.cos(offset*2.7);
    c.drawImage(skyline,density,(reach+1-offset*2)*density,560*density,6*density,
      940+drift,bank+offset,560,3);
  }
  c.restore();
  skyline.width=skyline.height=0;
  // Trace the lake mask itself so each rock meets both dry snow and water.
  const shingle=mulberry32(1948);
  for(let x=1010;x<1420;x+=5+Math.floor(shingle()*17)){
    if(Math.abs(x-plunge.x)<48)continue;
    let y=-1210;
    while(y< -1080&&!c.isPointInPath(lake,x*density,(y-top)*density))y++;
    if(y>=-1080)continue;
    const r=1+shingle()*4;
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle='#12305461';c.fillRect(-.85,.1,2.2,.4);c.fillRect(-.5,.65,1.25,.18);
    c.fillStyle='#354c6c';c.beginPath();c.moveTo(-1,0);c.lineTo(-.45,-.86);
    c.lineTo(.5,-.74);c.lineTo(1,.1);c.closePath();c.fill();
    c.fillStyle='#deefff';c.beginPath();c.moveTo(-.94,-.19);
    c.lineTo(-.45,-.94);c.lineTo(.6,-.7);c.lineTo(-.12,-.46);c.fill();
    c.restore();
  }
  paintRavine(c);
  // Descending spurs overlap the high ridge and terminate behind the
  // facades, leaving the gate paths and offering court unobstructed.
  highlands(c,spurs);
  // Follow the irregular feet of the outcrops instead of drawing one
  // continuous row of snowy trees across the entire range.
  for(const [cx,base,span] of [[424,-1028,156],[706,-1056,172],[1616,-974,114],[1890,-954,128]]){
    for(let j=0;j<36;j++){
      const x=Math.round(cx+(rand()*2-1)*span);
      const y=Math.round(base+14*Math.sin(x/32)+rand()*22);
      if(clearings.some(([a,b,w,h])=>Math.abs(a-x)<w/2+6&&y>b-h))continue;
      c.lineWidth=42;
      if(plantProbe(trail,x*density,(y-top)*density))continue;
      const pine=streetProp('pine',x,y),k=.53+rand()*.65;
      if(onRock(x,y,pine.ax*k)||!fits(x,y,k,pine))continue;
      const entry={tree:pine,x,y,k};
      const layer=owner(entry);
      if(layer==='saddle')saddleTrees.push(entry);
      else if(layer==='summit')foothills.push(entry);
    }
  }
  const foreground=foothills.filter(({tree,x,y,k})=>{
    // A trunk needs soil below the spur, even when the top of the
    // older forest is visible on the far side of the saddle.
    return !spurs.some(([cx,base,size])=>y<=base+10*size&&
      Math.abs(x-cx)<size*58+tree.ax*k&&y>base-size*92);
  });
  // Portal-edge pines share the depth order of the adjacent forest.
  for(const [id,[cx,gate,w]] of Object.entries(mountainLots)){
    for(const {x,y,k} of portalPines(cx,gate-(id==='dungeon'?66:0),w)){
      const tree=streetProp('pine',x,y);
      if(!onRock(x,y,tree.ax*k) && fits(x,y,k,tree))foreground.push({tree,x,y,k});
    }
  }
  // Low planting follows the inside bends and terrace aprons. Each
  // drift has its own seed so moving one bed leaves its neighbours intact.
  const beds=[
    [1024,-850,50,-22],[1090,-834,78,8],[1170,-848,36,23],
    [1382,-862,56,-31],[1448,-891,64,-20],[1532,-730,10,-84],
    [918,-649,92,-8],[1076,-672,78,-22],[1374,-586,90,18],
    [1568,-660,100,9],[1756,-660,72,-12],[723,-820,52,-42],
    [210,-858,52,-32],[272,-914,74,-42],[598,-920,26,-32],
  ];
  const freeStem=stemClearance(foreground);
  for(const [a,b,dx,dy] of beds){
    const sprout=mulberry32(31*a+b);
    const count=Math.ceil(Math.hypot(dx,dy)/7);
    for(let i=0;i<=count;i++){
      const t=i/count;
      const x=Math.round(a+dx*t+sprout()*5);
      const y=Math.round(b+dy*t+6*Math.sin(t*5)+sprout()*7);
      const kind=i%5===2?'pine':i%3?'bush':'wildflowers';
      const tree=streetProp(kind,x,y,i%2,true);
      const k=(kind==='pine'?.52:.74)*(.78+sprout()*.35);
      if(!freeStem(x,y,tree.width*k)||onRock(x,y,tree.ax*k)||!fits(x,y,k,tree))continue;
      if(clearings.some(([cx,gate,w,h])=>Math.abs(x-cx)<w/2+18&&y>gate-h-8&&y<gate+30))continue;
      if(owner({x,y,k,tree})==='summit')foreground.push({x,y,k,tree});
    }
  }
  for(const {tree,x,y,k} of foreground.sort((a,b)=>a.y-b.y || a.x-b.x)){
    c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
  }
  // Root the portals in the snow shelf. The ritual court and its animated
  // stones use the same local gate as visiting agents, below the rock face.
  for(const [id,[x,y,w,h]] of Object.entries(mountainLots)){
    const court=id==='dungeon'?66:0;
    const foot=y-court;
    c.save();
    c.translate(x,foot);
    const shadow=c.createRadialGradient(0,-9,4,0,-9,w*.58);
    shadow.addColorStop(0,'#12162fcc');shadow.addColorStop(1,'#15193000');
    c.save();c.scale(1,.29);c.fillStyle=shadow;c.fillRect(-w,-w,w*2,w*2);c.restore();
    // A broken skirt of scree links the sprite's straight foot to the ground.
    // Leave the central steps and the processional court clear.
    const chips=mulberry32(x);
    for(const side of [-1,1]){
      for(let j=0;j<78;j++){
        const f=chips(),u=side*w*(.18+.32*f),v=-6+chips()*(4+6*f);
        const size=.6+chips()*chips()*5;
        c.fillStyle='#19233977';c.fillRect(u-1,v,size*1.3,size*.48);
        c.fillStyle=court?'#624156':'#59678b';c.fillRect(u,v-size*.46,size,size*.69);
        c.fillStyle=court?'#cb918b':'#cfefff';c.fillRect(u,v-size*.46,size*.72,size*.26);
      }
      for(let j=0;j<6;j++){
        const u=side*(w*.36+j*3+Math.sin(j*3.4)*4),v=-12-j*j*1.6;
        c.fillStyle='#24344c77';
        c.beginPath();c.ellipse(u,v,13,5,0,0,Math.PI*2);c.fill();
        c.fillStyle= court?'#513951':'#536884';
        c.beginPath();c.moveTo(u-10,v);c.lineTo(u-3,v-10);c.lineTo(u+7,v-7);
        c.lineTo(u+10,v);c.closePath();c.fill();
        c.fillStyle=court?'#b98a78':'#d6f1ff';
        c.beginPath();c.moveTo(u-10,v);c.lineTo(u-3,v-10);c.lineTo(u+7,v-7);
        c.lineTo(u-2,v-6);c.fill();
      }
    }
    c.restore();
    if(court)layers.push(ruinCourt(c,x,y));
    layers.push(frontage(id,x,foot,w,Math.round((h-court)*groundPitch)));
  }
  for(const deck of overlooks)timberTerrace(c,deck);
  for(const span of summitBridges)bridge(c,span);
  const draw=yield* groundTiles(tile,density);
  return {saddleTrees,paintSummit(ctx:C){ctx.save();ctx.translate(0,2*top);draw(ctx);ctx.restore()}};
}

const cornices=ridges.filter(([, ,size])=>size>=2.8).map(([x,y,size])=>{
  const {height,crest}=peakProfile(x,y);
  return {x:x+size*crest,y:y-size*height,size};
});

export function lakeLife(c:C,t:number,night:number){
  // Spindrift trails away from high cornices, fading into the lee.
  c.save();
  for(const {x,y,size} of cornices){
    for(let i=0;i<36;i++){
      const f=(t*.22+i*.618)%1;
      c.globalAlpha=(1-night*.65)*.65*Math.sin(Math.PI*f);
      c.fillStyle='#eeffff';
      c.fillRect(x+size*(f*24+i%4),y+size*(i%5-f*6+2*Math.sin(f*5+i)),1+5*f,.9);
    }
  }
  c.restore();
  c.save();
  c.clip(new Path2D(summitLake));
  for(let i=0;i<190;i++){
    const phase=i*7+t*1.6;
    const x=978+(i*137)%481+5*Math.sin(phase),y=-1196+(i*53)%260;
    c.fillStyle='rgba(201,255,247,'+(.34+.29*Math.cos(phase))+')';
    c.fillRect(x,y,3+i%9,1);
  }
  for(let j=0;j<4;j++){
    const f=(t*.35+j/4)%1;
    c.strokeStyle='rgba(198,255,255,'+(.75*(1-f))+')';
    c.lineWidth=1.6;
    c.beginPath();c.ellipse(plunge.x,plunge.y+1,14+64*f,4+24*f,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
  if(night>0){
    const glow=c.createRadialGradient(plunge.x,plunge.y,1,plunge.x,plunge.y,69);
    glow.addColorStop(0,'#80fcffab');glow.addColorStop(1,'#3294ee00');
    c.save();c.globalAlpha=night*(.78+.12*Math.sin(2*t));
    c.fillStyle=glow;c.fillRect(plunge.x-70,plunge.y-70,140,140);c.restore();
  }
  cascadingWater(c,t,night);
  // Light pools are on the ground behind the portal sprites and walkers.
  for(const [id,[x,y,w]] of Object.entries(mountainLots)){
    const ice=id==='cave';
    const foot=y-(ice?0:66);
    c.save();
    c.translate(x,foot);
    c.scale(1,.38);
    const radius=w*(.46+.035*Math.sin(t*2.7));
    const pool=c.createRadialGradient(0,0,0,0,0,radius);
    pool.addColorStop(0,ice?'#86faff':'#ea8aff');
    pool.addColorStop(1,ice?'#328aff00':'#9a24ff00');
    c.globalAlpha=.16+.62*night;
    c.fillStyle=pool;c.fillRect(-radius,-radius,2*radius,2*radius);
    c.restore();
    for(let j=0;j<24;j++){
      const f=(j*.618+t*(.15+.03*(j%3)))%1;
      const u=x+(j%2?1:-1)*(w*.44+Math.sin(t+j*7)*13);
      c.fillStyle=ice?'#b9ffff':'#ffd0fb';
      c.save();c.globalAlpha=Math.sin(f*Math.PI)*(.45+.5*night);
      c.fillRect(u,foot-4-f*48,1+j%2,2);c.restore();
    }
  }
}

const overlooks=[terrace,meadowDeck].map(d=>({...d,lights:[d.left+8,d.right-8]}));
type Overlook=typeof overlooks[number];
function timberTerrace(c:C,deck:Overlook){
  const {left,right,front,back}=deck;
  const width=right-left;
  c.save();
  // Local split-stone piers support the raised cedar deck.
  c.fillStyle='#192e3959';c.fillRect(left+3,front,width,7);
  for(let x=left;x<right;x+=12){
    c.fillStyle='#273449';c.fillRect(x,front-1,12,5);
    c.fillStyle='#778091';c.fillRect(x+1,front,10,3);
  }
  c.fillStyle='#51373b';c.fillRect(left,back,width,front-back);
  for(let x=left+1;x<right;x+=4){
    c.fillStyle=x%12===1?'#bd8452':'#ac7046';
    c.fillRect(x,back,3.7,front-back-1);
    c.fillStyle='#ebba7e';c.fillRect(x,back,.65,front-back-1);
    c.fillStyle='#77492e';c.fillRect(x,back+12+x%23,3.7,.7);
  }
  for(const y of [front-2,back+2]){
    c.fillStyle='#543c3a';c.fillRect(left,y-3,width,4);
    c.fillStyle='#f9c98d';c.fillRect(left,y-3,width,1);
    for(let x=left;x<=right;x+=12){
      c.fillStyle='#3c3440';c.fillRect(x-1.6,y-6,3.2,8);
      c.fillStyle='#be8554';c.fillRect(x-1,y-5,1.5,6);
      c.fillStyle='#ffd38e';c.fillRect(x-2,y-7,4,2);
    }
  }
  // Keep the seated silhouettes clear of the rear planting.
  bed(c,(left+right)/2-11,back+10,22,2);
  for(const x of deck.lights){
    c.fillStyle='#182a3e';c.fillRect(x-1,back-6,2,15);
    c.fillRect(x-3,back-10,6,8);c.fillRect(x-4,back-11,8,2);
    c.fillStyle='#ffd591';c.fillRect(x-2,back-8,4,5);
    c.fillStyle='#fff9ce';c.fillRect(x-1,back-8,1,4);
  }
  c.restore();
}
export function terraceLanterns(c:C,t:number,night:number){
  if(!night)return;
  c.save();
  for(const [x,y] of [...cottageLights,...bluffLights,...gardenLights]){
    const glow=c.createRadialGradient(x,y-8,1,x,y-8,13);
    glow.addColorStop(0,'#ffec92');glow.addColorStop(1,'#ffac4900');
    c.globalAlpha=night*.8;c.fillStyle=glow;c.fillRect(x-13,y-21,26,26);
  }
  for(const deck of overlooks)for(const x of deck.lights){
    const y=deck.back-6;
    const glow=c.createRadialGradient(x,y,1,x,y,17+Math.sin(t*2+x));
    glow.addColorStop(0,'#ffec99');glow.addColorStop(1,'#ff952600');
    c.globalAlpha=night;c.fillStyle=glow;c.fillRect(x-20,y-20,40,40);
  }
  c.restore();
}

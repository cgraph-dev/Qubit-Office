import { snowfield } from './biomes';
import { mulberry32 } from '../../../../shared/hash';
import { gardenFence, hedge } from './gardenStreets';
import { groundTiles } from './groundTiles';
import { highlands } from './highlands';
import { meadowMaterial } from './mapTerrainDetails';
import { bridge } from './reserve';
import { streetProp } from './streetProps';
import { frontage, type StreetLayer } from './frontage';
import { ruinCourt } from './ruinCourt';
import { groundPitch } from '../../art/town/projection';
import { mountainLots, meltwater,summitBridges,summitHomes,summitLake,summitPaths,summitShore } from './summitPlan';

type C=CanvasRenderingContext2D;
const top=-1924;
const density=2;
function village(c:C){
  for(const {x,y,lane} of summitHomes){
    c.fillStyle='#a1bc62';c.fillRect(x-32,y-62,64,76);
    hedge(c,x-32,y-62,x+32,y-62);
    hedge(c,x-32,y-58,x-32,y+10);
    gardenFence(c,x-30,x-10,y+12);
    gardenFence(c,x+10,x+30,y+12);
    c.fillStyle='#c39865';c.fillRect(x-9,y,18,lane-y-8);
    c.fillStyle='#f1d999';
    for(let v=y;v<lane-8;v+=4)c.fillRect(x-8,v,16,3.5);
  }
  hedge(c,640,-770,640,-702);
  // A pair of orchard gardens frame the walk from the southern decks.
  for(const left of [260,492]){
    gardenFence(c,left,left+144,-636);
    hedge(c,left,-665,left,-640);
    hedge(c,left+144,-665,left+144,-640);
    for(let i=0;i<5;i++){
      const x=left+18+i*27;
      const tree=streetProp('tree',x,-648,0,true);
      c.drawImage(tree.canvas,x-tree.ax,-648-tree.ay,tree.width,tree.height);
    }
  }
}

export function* buildSummit(layers: StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=density*2280;tile.height=density*1720;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(density,density);c.translate(0,-top);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(summitShore), lake=new Path2D(summitLake), river=new Path2D(meltwater);
  const trail=new Path2D();
  for(const [x,y,...rest] of summitPaths){
    trail.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)trail.lineTo(rest[i],rest[i+1]);
  }
  // Keep the connection to the saddle free of trees on both tiles.
  trail.moveTo(1960,-640);trail.lineTo(2112,-720);
  function bands(path:Path2D,colors:[number,string][]){
    for(const [w,color] of colors){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
  }
  bands(land,[[70,'#079ca955'],[48,'#45cfca'],[34,'#c1fff4'],[31,'#b48460'],[27,'#fce19f'],[9,'#94a656']]);
  meadowMaterial(c,land);
  yield;
  c.save();c.clip(land);
  const grade=c.createLinearGradient(0,-1650,0,-800);
  grade.addColorStop(0,'#426969');grade.addColorStop(.55,'#325840bb');grade.addColorStop(1,'#69953420');
  c.fillStyle=grade;c.fill(land);
  const shelf=new Path2D('M-60 -1100 Q300 -920 540 -1060 T940 -996 Q1172 -896 1412 -950 C1560 -1000 1744 -740 2300 -884 V-2020 H-60Z');
  bands(shelf,[[22,'#1f393954'],[15,'#504444'],[11,'#886e56'],[7,'#c89e70'],[4,'#aec465']]);
  c.fillStyle='#567c51';c.fill(shelf);
  c.save();c.clip(shelf);snowfield(c);c.restore();
  c.restore();
  // The headlands continue this channel to the lower lake.
  c.lineCap='butt';
  bands(river,[[66,'#466942'],[60,'#d7c281'],[54,'#8de6ca'],[48,'#289baa'],[34,'#2388a5']]);
  const flow=c.createLinearGradient(0,-1000,0,-596);
  flow.addColorStop(0,'#1e648d');flow.addColorStop(.14,'#2388a5');
  flow.addColorStop(.82,'#2388a5');flow.addColorStop(1,'#298fa1');
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);
  bands(lake,[[18,'#3c6950'],[12,'#dbc487'],[8,'#94e6c6']]);
  const deep=c.createRadialGradient(1210,-1060,30,1210,-1060,216);
  deep.addColorStop(0,'#1e648d');deep.addColorStop(.68,'#238eab');deep.addColorStop(1,'#3fbdba');
  c.save();c.beginPath();c.rect(1210,-1000,80,88);c.clip();
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);c.restore();
  c.fillStyle=deep;c.fill(lake);
  c.save();c.clip(land);
  c.lineCap='round';
  bands(trail,[[23,'#514c34'],[20,'#fff1c0'],[17,'#dba961']]);
  village(c);
  yield;
  const clearings=Object.values(mountainLots);
  const rand=mulberry32(27651);
  // Dense stands broken by meadow contours. Reserve space for the crown
  // as well as the trunk where the path curves behind a tree.
  for(let row=-1845;row< -368;row+=11){
    for(let col=64;col<2200;col+=14){
      const x=col+Math.floor(rand()*11),y=row+Math.floor(rand()*8);
      if(clearings.some(([cx,gate,w,h])=>Math.abs(x-cx)<w/2+12 && y>gate-h-8 && y<gate+30))continue;
      // Keep the lift towers clear between the last cottage and the lookout.
      if(y>=-876 && y<=-650 && Math.abs(x-(672-(y+688)*184/164))<26)continue;
      if(y> -794 && y< -624 && x>238 && x<654)continue;
      const stand=Math.sin(x/61+y/44)+Math.cos(y/67-x/75)+Math.cos(x/31);
      if(y> -940 && (stand<.45 || Math.abs(x-1024)<32 && y>=-610))continue;
      if(stand<-.92 || rand()>.86)continue;
      const px=x*density,py=(y-top)*density;
      if(!c.isPointInPath(land,px,py)||c.isPointInPath(lake,px,py))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(land,px,py)||c.isPointInStroke(lake,px,py)||
        c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-18*density))continue;
      c.lineWidth=94;
      if(c.isPointInStroke(river,px,py))continue;
      const k=.74+.58*rand();
      const tree=streetProp(y< -900||stand>1.3||rand()<.26?'pine':'tree',x,y,0,true);
      c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
    }
    if((row+1845)%220===0)yield;
  }
  highlands(c,[[1124,-1380,5],[820,-1276,4.2],[1432,-1272,4.3],
    [536,-1132,4.1],[972,-1212,3.5],[1296,-1216,2.1],[1672,-1080,4.8],
    [716,-1068,3.2],[384,-1056,2],[1828,-964,3.1],[1572,-988,2]]);
  // Stagger the treeline in front of the straight snow aprons.
  for(const [l,r,base] of [[250,550,-1044],[568,870,-1052],[1470,2030,-954]]){
    for(let x=l;x<r;x+=9){
      const y=Math.round(base+9*Math.sin(x/22)+rand()*12);
      const s=streetProp('pine',x,y),k=.65+rand()*.65;
      c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
    }
  }
  // Root the portals in the snow shelf. The ritual court and its animated
  // stones use the same local gate as visiting agents, below the rock face.
  for(const [id,[x,y,w,h]] of Object.entries(mountainLots)){
    const court=id==='dungeon'?66:0;
    const foot=y-court;
    c.save();
    c.translate(x,foot);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const pine=streetProp('pine',x+side*(w/2+j*9),foot-26-j*12);
        const scale=.64+(j%3)*.22;
        c.drawImage(pine.canvas,side*(w/2+j*9)-pine.ax*scale,-26-j*12-pine.ay*scale,pine.width*scale,pine.height*scale);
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
  for(const span of summitBridges)bridge(c,span);
  c.restore();
  const draw=yield* groundTiles(tile,density);
  return (ctx:C)=>{ctx.save();ctx.translate(0,2*top);draw(ctx);ctx.restore()};
}

export function lakeLife(c:C,t:number){
  c.save();c.beginPath();c.ellipse(1212,-1064,204,86,0,0,2*Math.PI);c.clip();
  for(let i=0;i<96;i++){
    const a=i*2.4,r=Math.sqrt(i/96),phase=i*7+t*1.6;
    const x=1212+185*r*Math.cos(a)+4*Math.sin(phase),y=-1064+78*r*Math.sin(a);
    c.fillStyle='rgba(201,255,247,'+(.34+.29*Math.cos(phase))+')';
    c.fillRect(x,y,3+i%9,1);
  }
  c.restore();
}

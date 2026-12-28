import { snowfield } from './biomes';
import { mulberry32 } from '../../../../shared/hash';
import { gardenFence, hedge } from './gardenStreets';
import { groundTiles } from './groundTiles';
import { highlands } from './highlands';
import { meadowMaterial } from './mapTerrainDetails';
import { bridge } from './reserve';
import { streetProp } from './streetProps';
import { meltwater,summitBridges,summitHomes,summitLake,summitPaths,summitShore } from './summitPlan';

type C=CanvasRenderingContext2D;
const top=-2224;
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

export function* buildSummit(){
  const tile=document.createElement('canvas');
  tile.width=density*2280;tile.height=density*2020;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(density,density);c.translate(0,-top);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(summitShore), lake=new Path2D(summitLake), river=new Path2D(meltwater);
  const trail=new Path2D();
  for(const [x,y,...rest] of summitPaths){
    trail.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)trail.lineTo(rest[i],rest[i+1]);
  }
  function bands(path:Path2D,colors:[number,string][]){
    for(const [w,color] of colors){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
  }
  bands(land,[[70,'#079ca955'],[48,'#45cfca'],[34,'#c1fff4'],[31,'#b48460'],[27,'#fce19f'],[9,'#94a656']]);
  meadowMaterial(c,land);
  yield;
  c.save();c.clip(land);
  const grade=c.createLinearGradient(0,-1950,0,-800);
  grade.addColorStop(0,'#426969');grade.addColorStop(.55,'#325840bb');grade.addColorStop(1,'#69953420');
  c.fillStyle=grade;c.fill(land);
  const shelf=new Path2D('M-60 -1400 Q300 -1220 540 -1360 T940 -1296 Q1172 -1196 1412 -1250 C1560 -1300 1744 -1040 2300 -1184 V-2320 H-60Z');
  bands(shelf,[[22,'#1f393954'],[15,'#504444'],[11,'#886e56'],[7,'#c89e70'],[4,'#aec465']]);
  c.fillStyle='#567c51';c.fill(shelf);
  c.save();c.clip(shelf);snowfield(c);c.restore();
  c.restore();
  // The headlands continue this channel to the lower lake.
  c.lineCap='butt';
  bands(river,[[66,'#466942'],[60,'#d7c281'],[54,'#8de6ca'],[48,'#289baa'],[34,'#2388a5']]);
  const flow=c.createLinearGradient(0,-1300,0,-596);
  flow.addColorStop(0,'#1e648d');flow.addColorStop(.14,'#2388a5');
  flow.addColorStop(.82,'#2388a5');flow.addColorStop(1,'#298fa1');
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);
  bands(lake,[[18,'#3c6950'],[12,'#dbc487'],[8,'#94e6c6']]);
  const deep=c.createRadialGradient(1210,-1360,30,1210,-1360,216);
  deep.addColorStop(0,'#1e648d');deep.addColorStop(.68,'#238eab');deep.addColorStop(1,'#3fbdba');
  c.save();c.beginPath();c.rect(1210,-1300,80,88);c.clip();
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);c.restore();
  c.fillStyle=deep;c.fill(lake);
  c.save();c.clip(land);
  c.lineCap='round';
  bands(trail,[[23,'#514c34'],[20,'#fff1c0'],[17,'#dba961']]);
  village(c);
  yield;
  const rand=mulberry32(27651);
  // Dense stands broken by meadow contours. Reserve space for the crown
  // as well as the trunk where the path curves behind a tree.
  for(let row=-2145;row< -368;row+=11){
    for(let col=64;col<2200;col+=14){
      const x=col+Math.floor(rand()*11),y=row+Math.floor(rand()*8);
      // Keep the lift towers clear between the last cottage and the lookout.
      if(y>=-1176 && y<=-650 && Math.abs(x-(672-(y+688)*184/464))<26)continue;
      if(y> -794 && y< -624 && x>238 && x<654)continue;
      const stand=Math.sin(x/61+y/44)+Math.cos(y/67-x/75)+Math.cos(x/31);
      if(stand<-.92 || rand()>.86)continue;
      const px=x*density,py=(y-top)*density;
      if(!c.isPointInPath(land,px,py)||c.isPointInPath(lake,px,py))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(land,px,py)||c.isPointInStroke(lake,px,py)||
        c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-18*density))continue;
      c.lineWidth=94;
      if(c.isPointInStroke(river,px,py))continue;
      const k=.74+.58*rand();
      const tree=streetProp(y< -1200||stand>1.3||rand()<.26?'pine':'tree',x,y,0,true);
      c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
    }
    if((row+2145)%220===0)yield;
  }
  highlands(c,[[1124,-1680,5],[820,-1576,4.2],[1432,-1572,4.3],
    [536,-1432,4.1],[972,-1512,3.5],[1296,-1516,2.1],[1672,-1380,4.8],
    [716,-1368,3.2],[384,-1356,2],[1828,-1264,3.1],[1572,-1288,2]]);
  // Stagger the treeline in front of the straight snow aprons.
  for(const [l,r,base] of [[250,550,-1344],[568,870,-1352],[1470,2030,-1254]]){
    for(let x=l;x<r;x+=9){
      const y=Math.round(base+9*Math.sin(x/22)+rand()*12);
      const s=streetProp('pine',x,y),k=.65+rand()*.65;
      c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
    }
  }
  for(const span of summitBridges)bridge(c,span);
  c.restore();
  const draw=yield* groundTiles(tile,density);
  return (ctx:C)=>{ctx.save();ctx.translate(0,2*top);draw(ctx);ctx.restore()};
}

export function lakeLife(c:C,t:number){
  c.save();c.beginPath();c.ellipse(1212,-1364,204,86,0,0,2*Math.PI);c.clip();
  for(let i=0;i<96;i++){
    const a=i*2.4,r=Math.sqrt(i/96),phase=i*7+t*1.6;
    const x=1212+185*r*Math.cos(a)+4*Math.sin(phase),y=-1364+78*r*Math.sin(a);
    c.fillStyle='rgba(201,255,247,'+(.34+.29*Math.cos(phase))+')';
    c.fillRect(x,y,3+i%9,1);
  }
  c.restore();
}

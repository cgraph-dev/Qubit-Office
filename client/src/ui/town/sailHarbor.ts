import {track} from './streetTrack';
import {trailLantern,floweringBack,marker,seatMarkers,seatScale,seatWalk} from './benchVerge';
import { beaconShoals, clubShoals } from './gardenCoast';
import { canopyClearance, fitsPlant } from './canopyClearance';
import {bed} from '../../art/town/horticulture';
import {mulberry32} from '../../../../shared/hash';
import {gable} from '../../art/town/roofForms';
import {lamp} from '../../art/town/lamp';
import {tools} from '../../world/render/drawingTools';
import {glazing} from './facadeGlass';
import {windowFrame} from './windowFrame';
import {meadowMaterial} from './mapTerrainDetails';
import {joinedTrails,trailPath} from './ridgeTrail';
import {gardenFence, hedge, orchardTree} from './gardenStreets';
import {jetty,pierLantern} from './gardenWater';
import {streetProp} from './streetProps';
import {coconut} from './palm';
import {soundBoat} from './marinaTraffic';
import {vessel,vesselWater,sailings,model} from './harborFleet';
import {landJoins,marinaScale,marinaSeam,southLinks} from './mainland';
import {sidewalkStone} from "./streetMaterials";
import {beaconWalks,capeLights,capeBeds,pierFixtures,beaconCourt,clubBorders,harborPlantBuffer,berths,deckEdge,deckHalf,quayBeds,beaconWings,headlands,harborBays,harborSpurs,harborDecks,harborTrails,harborApproaches,fingerWidth,fingerEnd,fingers} from './soundPlan';
import {groundTiles} from './groundTiles';
import {beacon} from './beacon';
import type {StreetLayer} from './frontage';

type C=CanvasRenderingContext2D;
const ink='#1a2c45',cream='#ffedbe';

// The horizon continues through the whole wing. Paint the moving
// glint inside each opening before the frame and handles are fitted.
function clubGlass(c:C,x:number,y:number,w:number,h:number,t:number,night:number){
  const {box}=tools(c);
  box(x,y,w,h,'#214363');
  box(x,y,w,h*.66,'#437fa0');
  box(x,y,w,h*.32,'#97d2dc');
  box(x,y+h*.54,w,.7,'#c9f8eb');
  for(let i=0;i<3;i++)box(x+w*(.1+.28*i),y+h*(.69+.08*i),w*.2,.6,'#6fb9c8');
  glazing(c,x,y,w,h,t+4-x*.025,night);
}

function club(c:C,t:number,night:number){
  const {box,oval}=tools(c);
  c.save();
  c.translate(3104,1332);
  oval(6,1,80,10,'#16263d54');
  for(const side of [-1,1]){
    const x=side<0?-68:24;
    box(x,-42,44,43,ink);
    box(x+2,-40,40,37,'#ae513c');
    for(let i=0;i<8;i++)box(x+2,-37+4*i,40,1,'#e68954');
    gable(c,x-3,-60,50,21,'#397e83','#204362','#bd6743',cream);
    for(const a of [x+5,x+23])windowFrame(c,'hotel',a,-32,16,22,(u,v,w,h)=>{
      clubGlass(c,u,v,w,h,t,night);
    });
    for(const u of [x+2,x+39])box(u,-38,3,36,cream);
    box(x-1,-9,46,3,ink);
    for(let i=0;i<10;i++)box(x+1+4*i,-8,1,7,cream);
  }
  box(-25,-53,50,55,ink);
  box(-23,-53,46,51,'#e2ab6b');
  box(-23,-48,46,3,'#804032');
  for(const s of [-1,1]){
    const x=s*17-2;
    box(x+4,-44,1.5,42,'#884535');
    box(x-1,-45,6,3,ink);
    box(x-1,-44,6,1,cream);
    box(x-1,-5,6,5,ink);
    box(x-1,-5,6,1,cream);
  }
  box(-1,-93,2,27,ink);
  c.fillStyle='#d9463a';c.beginPath();c.moveTo(1,-93);c.lineTo(15,-89+Math.sin(4*t));c.lineTo(1,-84);c.fill();
  gable(c,-30,-76,60,28,'#35898f','#19516a','#cf7048',cream);
  oval(0,-45,10,10,ink);oval(0,-45,8,8,'#287587');
  box(-.6,-51,1.2,12,cream);box(-5,-48,10,1.5,cream);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(j*s,-40-j*j*.12,1.4,1.6,cream);
    box(s*17-2,-44,4,43,cream);
    box(s*15-2,-21,4,7,ink);box(s*15-1,-20,2,5,'#ffbf57');
    lamp(c,s*15,-18,12,night);
    const x=s<0?-11:0;
    box(x,-26,11,26,ink);
    box(x+1,-25,9,23,'#296476');
    clubGlass(c,x+1.5,-24,8,18,t,night);
    box(x+1,-24,.6,18,'#b4e8e7');
    box(x+1,-5,9,1,'#da9f55');
    box(x+5-3*s,-14,1.6,6,ink);
    box(x+5-3*s,-14,1,5,cream);
  }
  box(-13,-28,26,2,'#814533');
  box(-19,-32,38,5,ink);box(-18,-31,36,2,cream);
  for(let i=0;i<4;i++){box(-14-i,2*i,28+2*i,2,'#674841');box(-14-i,2*i,28+2*i,.8,cream);}
  // The planters sit in front of the veranda and its cast shadow.
  for(const side of [-1,1]){
    const mid=side*46;
    hedge(c,mid-20,5,mid+20,5);
    floweringBack(c,mid,5,20);
    gardenFence(c,mid-21,mid+21,9);
    bed(c,mid-9,10,18,side<0?1:0);
  }
  c.restore();
}


function harborGardens(c:C){
  c.save();
  for(const [x,y,,v] of harborBays){
    for(const [u,v] of seatMarkers(x,y)){
      marker(c,u,v);
    }
    // The two lookout loops narrow behind the bench. Keep flowers
    // inside the paving instead of extending a hedge onto the upper trail.
    if(v-y===24){
      for(const side of [-1,1]){
        const u=x+side*11;
        c.fillStyle='#563d35';c.fillRect(u-1.7,y-1,3.4,3);
        c.fillStyle='#cb7147';c.fillRect(u-1.2,y,2.4,1.4);
        c.fillStyle='#235b43';c.fillRect(u-2,y-3,4,2.5);
        c.fillStyle='#9ec74f';c.fillRect(u-1.6,y-3.5,3.2,1.5);
        c.fillStyle=cream;c.fillRect(u-1.4,y-4,1,1);
        c.fillStyle='#ffae54';c.fillRect(u+.3,y-3,1,1);
      }
    }else if(v<y){
      for(const side of [-1,1]){
        const u=x+side*14;
        hedge(c,u,y-5,u,y+4);
      }
    }else{
      hedge(c,x-9,y-9,x+9,y-9);
      floweringBack(c,x,y-9,9);
      gardenFence(c,x-11,x+11,y-6);
    }
  }
  c.restore();
}

function boardwalk(c:C){
  const [left,y,right]=harborDecks[0];
  const {box}=tools(c);
  const half=deckHalf;
  for(const pier of fingers)jetty(c,pier.x,y+half,fingerEnd,fingerWidth);
  // Keep the edge shadow and handrails out of all four openings.
  box(left,y-half,right-left,2*half,'#5b3733');
  for(let x=left;x<right;x+=4){
    box(x,y-half+1,3.55,2*half-2,x%8?'#bc7747':'#ce8956');
    box(x,y-half+1,.65,2*half-2,'#ffcb87');
    for(const dy of [-8,8])box(x+1,y+dy,1,.7,'#713748');
  }
  function rail(a:number,b:number,v:number){
    const count=Math.ceil((b-a)/16);
    box(a,v,b-a,4,'#102e444a');
    box(a,v-3,b-a,3,'#562f30');
    box(a,v-3,b-a,1,'#ffbf74');
    for(let i=0;i<=count;i++){
      const x=a+(b-a)*i/count;
      box(x-1.6,v-5,3.2,6,'#42303a');
      box(x-1,v-4,1,4,'#b3754d');
      box(x-1.4,v-5,2.8,1.3,'#ffe79d');
    }
  }
  // Stone shoes beneath the two landward ends. Keep the centre of
  // each threshold level and open to the connecting gravel path.
  for(const [x,sign] of [[left,-1],[right,1]]){
    const edge=x+sign*7;
    box(x,y-half,sign*7,half*2,'#483b3f');
    for(let i=0;i<4;i++){
      box(x,y-half+1+5*i,sign*6,4.7,'#c29d79');
      box(x,y-half+1+5*i,sign*6,.8,cream);
    }
    for(const dy of [-half,half]){
      box(edge-2,y+dy-5,5,7,ink);
      box(edge-1,y+dy-4,3,5,'#aa6545');
      box(edge-2,y+dy-5,5,2,cream);
    }
  }
  rail(left,right,y-half);
  let start=left;
  for(const pier of fingers){
    rail(start,pier.left,y+half);
    // Mortise the finger into the main deck. Amber studs and a cross
    // plank stay flush with the walking surface between the rail ends.
    box(pier.left+1,y+half-2,fingerWidth-2,3,'#693934');
    box(pier.left+1,y+half-1.5,fingerWidth-2,1.8,'#e4a95c');
    for(let dx=-6;dx<=6;dx+=3)box(pier.x+dx-.6,y+half-1.5,1.2,1.2,cream);
    for(const d of [-1,1]){
      const x=pier.x+d*(fingerWidth/2-1);
      box(x-1.6,fingerEnd-3,3.2,4,ink);
      box(x-1,fingerEnd-3,2,1.5,'#ffbf74');
    }
    start=pier.right;
  }
  rail(start,right,y+half);
  for(const {x,lamps,side,ringY} of pierFixtures){
    for(const v of lamps)pierLantern(c,x,v);
    // Hang the ring outboard. Its centre stays open onto the water.
    const u=x+side*3;
    box(Math.min(x,u)-1,ringY-5,5,2,ink);
    c.save();
    c.lineCap='butt';
    for(let k=0;k<8;k++){
      c.beginPath();c.arc(u,ringY-2,3.4,k*Math.PI/4,(k+1)*Math.PI/4+.03);
      c.strokeStyle=ink;c.lineWidth=3.4;c.stroke();
      c.strokeStyle=k%2?cream:'#f85c32';c.lineWidth=2.2;c.stroke();
    }
    c.restore();
  }
}

export function* buildSailHarbor(layers:StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=(4380-marinaSeam)*3;tile.height=1632;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(3,3);c.translate(-marinaSeam,-1068);
  c.lineCap=c.lineJoin='round';
  const land=new Path2D(headlands.join(' '));
  meadowMaterial(c,land);
  clubShoals(c,'club');
  beaconShoals(c);
  // The north/south approaches are already part of harborApproaches.
  // Only the link from the garden and the cross-town trail need adding.
  const connectors=southLinks.filter(path=>path[0]!==path[2]);
  const seats=harborBays.map(([x,y])=>seatWalk(x,y));
  const paths=[...harborTrails,...connectors,...seats];
  const trail=trailPath(paths);
  // Preserve the sequence of random samples outside the new walks.
  // Final canopy clearance still uses every painted path and fixture.
  const scatter=trailPath(paths.filter(p=>!beaconWalks.includes(p)));
  joinedTrails(c,[
    {paths:[...harborApproaches,...connectors],scale:marinaScale},
    {paths:harborSpurs,scale:.61},{paths:seats,scale:seatScale},
  ]);
  const room=canopyClearance(c,[
    {path:trail,radius:11},{path:harborPlantBuffer(),radius:1,solid:true},
  ]);
  // Only exposed banks exclude crowns. The inland overlap with the
  // garden is continuous turf, so its hidden edge can support trees.
  const waterfront=canopyClearance(c,[{path:land,radius:5}]);
  const mainland=new Path2D(landJoins[1]);
  const inland=canopyClearance(c,[{path:mainland,radius:5}]);
  const rng=mulberry32(7181);
  for(let y=1132;y<1580;y+=12){
    if(y%48===28)yield;
    for(let x=2900;x<4350;x+=12){
      const a=x+Math.floor(rng()*10),b=y+Math.floor(rng()*10);
      const u=(a-marinaSeam)*3,v=(b-1068)*3;
      if(!c.isPointInPath(land,u,v))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(scatter,u,v)||c.isPointInStroke(scatter,u,v-72))continue;
      if(c.isPointInStroke(land,u,v)){
        if(rng()<.5){
          const height=24+rng()*18,side=rng()>.5?1:-1;
          // Match the leaning fronds and the cast shadow of the 36-unit palm.
          const crown={width:48,height:59,ax:24-5*side,ay:56};
          const sheltered=c.isPointInPath(mainland,u,v)&&fitsPlant(inland,crown,a,b,height/36);
          if(fitsPlant(room,crown,a,b,height/36) &&
            (sheltered||fitsPlant(waterfront,crown,a,b,height/36)))coconut(c,a,b,height,side,0);
        }
        continue;
      }
      if(rng()>.68)continue;
      const s=streetProp(rng()>.8?'pine':'tree',a,b),k=.53+rng()*.52;
      if(!fitsPlant(room,s,a,b,k))continue;
      if(!fitsPlant(waterfront,s,a,b,k) &&
        !(c.isPointInPath(mainland,u,v)&&fitsPlant(inland,s,a,b,k)))continue;
      c.drawImage(s.canvas,a-s.ax*k,b-s.ay*k,s.width*k,s.height*k);
    }
  }
  // Low salt-tolerant planting between the return trail and the
  // lighthouse walk. Keep the exposed seaward side open to the water.
  const windbreak=track('M4088 1508 L4116 1508 Q4140 1508 4180 1472 Q4220 1436 4224 1416');
  for(let i=0;i<windbreak.length;i+=7){
    const {x,y}=windbreak[i];
    const s=streetProp('bush',x,y,i,true);
    const k=.48;
    if(!fitsPlant(room,s,x,y+3,k))continue;
    c.drawImage(s.canvas,x-s.ax*k,y+3-s.ay*k,s.width*k,s.height*k);
  }
  for(const [a,b,y] of capeBeds){
    const mid=(a+b)/2;
    for(const side of [-1,1])orchardTree(c,mid+side*10,y-9,.55,side<0?'#ff8b56':'#ffdd70');
    hedge(c,a,y-3,b,y-3);
    floweringBack(c,mid,y-3,(b-a)/2);
    gardenFence(c,a,b,y);
  }
  for(const [x,y] of capeLights){
    trailLantern(c,x,y,0);
    layers.push({x:2*x,y:2*y,paint(){},glow(ctx,_t,n){
      lamp(ctx,2*x,2*y-13,30,.9*n);
    }});
  }
  for(const [a,b] of [...clubBorders,...beaconCourt]){
    const mid=(a+b)/2;
    hedge(c,a,1252,b,1252);
    gardenFence(c,a,b,1256);
    bed(c,mid-10,1248,20,a<2900||a>4050?1:0);
    for(const x of [a+3,b-3]){
      c.fillStyle=ink;c.fillRect(x-1.5,1242,3,9);
      c.fillStyle='#be8050';c.fillRect(x-.8,1244,1.5,6);
      c.fillStyle=ink;c.fillRect(x-2.5,1238,5,6);
      c.fillStyle=cream;c.fillRect(x-1.6,1239,3.2,3.5);
      layers.push({x:x*2,y:2502,paint(){},glow(ctx,_t,n){
        lamp(ctx,x*2,2482,24,n*.8);
      }});
    }
  }
  // The curved high-water mark retreats towards the centre of the
  // basin. Fit small sheltered gardens inside its narrowest setback.
  for(const x of quayBeds){
    hedge(c,x-56,1169,x-26,1169);
    hedge(c,x+26,1169,x+56,1169);
    bed(c,x-16,1170,32,x<3600?1:0);
    gardenFence(c,x-58,x+58,1175);
  }
  harborGardens(c);
  boardwalk(c);
  // The garden rails stop outside both door approaches and the seat lane.
  for(const [left,right] of [[3026,3084],[3124,3182]]){
    gardenFence(c,left,right,1340);
    hedge(c,left+4,1247,right-4,1247);
  }
  // The paths run under the thresholds. Finish the last few metres in
  // flush stone without running a border across the gravel through-route.
  const stone=sidewalkStone(c);
  for(const [x,y,w,h] of [[3104,1332,36,11],[4032,1473,24,6]]){
    c.fillStyle=stone;c.fillRect(x-w/2,y,w,h);
    for(const side of [-1,1]){
      const u=x+side*w/2;
      c.fillStyle='#775438';c.fillRect(u-1,y,2,h);
      c.fillStyle=cream;c.fillRect(u-.5,y,1,h);
    }
  }
  for(const [left,right] of beaconWings){
    const mid=(left+right)/2;
    hedge(c,left,1420,right,1420);
    bed(c,left,1458,right-left,left<4032?1:0);
    const positions=right-left<30?[0]:[-1,1];
    for(const side of positions){
      const x=mid+side*(right-left)*.25;
      const tree=streetProp('bush',x,1439,side===1?1:0,true);
      const k=Math.min(17/tree.height,(right-left)*.9/positions.length/tree.width);
      c.drawImage(tree.canvas,x-tree.width*k/2,1439-tree.height*k,tree.width*k,tree.height*k);
    }
    hedge(c,left,1470,right,1470);
    gardenFence(c,left-1,right+1,1475);
  }
  for(const x of [3040,3168])coconut(c,x,1270,22,x>3104?1:-1,0);
  for(const x of [3058,3120])bed(c,x,1255,30,1);
  // Paired recessed lamps mark the step without occupying either
  // approach cell. Render the glow at the same origin as the lens.
  for(const [x,y] of [[4020,1476],[4044,1476],[3082,1339],[3126,1339]]){
    c.fillStyle=ink;c.fillRect(x-2,y-1,4,3);
    c.fillStyle=cream;c.fillRect(x-1.5,y-.5,3,1.3);
    layers.push({x:2*x,y:2*y,paint(){},glow(ctx,_t,n){
      lamp(ctx,2*x,2*y,14,n*.8);
    }});
  }
  const tower=beacon(4032,1464,false);
  tower.glow=(ctx,t,n)=>lamp(ctx,8064,2837,36,n*(.7+.3*Math.sin(t*.86)));
  layers.push(tower);
  // Test in the static plan once. On the shallow side of the boardwalk
  // the bank can be closer than the lamp's first reflection.
  for(const x of [3008,3264,3344,3424,3504,3584,3664,3744,3824,3904,4144]){
    const y=x===3008||x===4144?1132:1214;
    const u=x===3008?2998:x===4144?4154:x;
    c.fillStyle=ink;c.fillRect(u-1,y-10,2,11);c.fillRect(u-2.5,y-12,5,5);
    c.fillStyle=cream;c.fillRect(u-1.6,y-11,3.2,3);
    let ripples=0;
    c.lineWidth=20; // Include the sand and shallows in the exclusion.
    for(;ripples<7;ripples++){
      const v=(y-18-2*ripples-1068)*3;
      if([-4,0,6].some(dx=>{
        const px=(u+dx-marinaSeam)*3;
        return c.isPointInPath(land,px,v)||c.isPointInPath(mainland,px,v)||
          c.isPointInStroke(land,px,v)||c.isPointInStroke(mainland,px,v);
      }))break;
    }
    layers.push({x:2*u,y:2*y,paint(){},glow(ctx,t,n){
      lamp(ctx,2*u,2*y-19,32,n);
      ctx.save();ctx.globalAlpha=n*.5;ctx.fillStyle='#ffce79';
      for(let j=0;j<ripples;j++){
        const ripple=Math.sin(3*t+j*1.72+u);
        ctx.fillRect(2*u-5+ripple,2*y-36-j*4,9+4*ripple,1.8);
      }
      ctx.restore();
    }});
  }
  layers.push({x:6208,y:2664,glow(ctx,_t,n){
    for(const side of [-1,1])lamp(ctx,6208+side*30,2628,24,n);
  },paint(c,t,_doors,night=0){
    c.save();c.scale(2,2);club(c,t,night);c.restore();
  }});
  const draw=yield* groundTiles(tile);
  return (ctx:C)=>{ctx.save();ctx.translate(marinaSeam*2,2136);draw(ctx);ctx.restore();};
}

// Measure open water once, including the ten-unit shoreline rim. Keep
// each glint inside the narrowest span of its animated reflection.
let quayWater:readonly [number,number]|undefined;
function openWater(){
  if(quayWater)return quayWater;
  const probe=document.createElement('canvas').getContext('2d')!;
  probe.lineWidth=20;
  const shores=[...headlands,landJoins[1]].map(d=>new Path2D(d));
  function bank(x:number,step:number){
    for(;step*(fingers[step>0?0:fingers.length-1].x-x)>0;x+=step){
      if(shores.every(path=>[deckEdge,deckEdge+6,deckEdge+13].every(y=>
        !probe.isPointInPath(path,x,y)&&!probe.isPointInStroke(path,x,y))))break;
    }
    return x;
  }
  return quayWater=[bank(harborDecks[0][0],1),bank(harborDecks[0][2],-1)];
}

// Each slip keeps its livery through the voyage, including the return turn.
const clubFleet=berths.map(({i,side},index)=>({
  ...sailings[(i+(side>0?1:0))%2?1:6],
  paint:['#d65043','#28a897','#efa338','#245f99','#45a7be','#bf4265','#715199','#eb8b38'][index],
}));

export function sailHarborLife(c:C,t:number,night:number){
  const {box}=tools(c);
  // Broken reflections in the sheltered water between slips. Leave
  // the dock approaches alone where the deck runs over dry ground.
  // Wind ripples spread out from the end piles into the fairway.
  for(const {x} of fingers){
    for(let j=0;j<3;j++){
      const phase=(t*.55+j/3+x*.01)%1;
      c.beginPath();
      c.ellipse(x,fingerEnd+4,8+phase*8,2+phase*6,0,.2,Math.PI-.2);
      c.strokeStyle='rgba(173,249,245,'+(.55*(1-phase)*(1-night*.55))+')';
      c.lineWidth=.8;
      c.stroke();
    }
  }
  const edge=deckEdge;
  const [west,east]=openWater();
  for(let i=0;i<=fingers.length;i++){
    const left=i ? fingers[i-1].right : west;
    const right=i<fingers.length ? fingers[i].left : east;
    box(left,edge,right-left,4,'#12274766');
    for(let x=left+2;x<right-8;x+=5){
      const swell=Math.sin(t*2.4+x*.09),chop=Math.cos(x*3.1-t*1.7);
      box(x,edge+4,5,2+swell+chop,'#12274748');
      if(chop>-.35)box(x+swell,edge+7+swell+chop,4+chop,1,'#c5895577');
      if(swell+chop>.8)box(x,edge+10+2*chop,3+swell,1,'#ffe4b388');
    }
  }
  for(const {x} of fingers){
    for(let j=0;j<16;j++){
      const u=x+52+Math.sin(t*.6+j)*9,v=1250+(j*59)%124;
      box(u,v,4+Math.sin(t+j)*2,1,'#a2f6ec9c');
    }
  }
  // Paint all reflections before any hull. A returning boat can pass
  // several other slips, irrespective of its index in the fleet.
  for(const {x,side,lamps} of pierFixtures){
    const shade=c.createLinearGradient(x,0,x+side*9,0);
    shade.addColorStop(0,'#0b25467a');shade.addColorStop(1,'#0b254600');
    c.fillStyle=shade;c.fillRect(x,edge,side*9,fingerEnd-edge);
    for(const v of lamps){
      lamp(c,x,v-6,16,night,'amber');
      if(night<=0)continue;
      c.save();
      for(let j=0;j<7;j++){
        const drift=Math.sin(t*2.6+x+v+j*1.6);
        c.globalAlpha=night*(1-j/7)*.8;
        box(x+side*(4+drift),v+2+2*j,side*(4+drift),1,'#ffd582');
      }
      c.restore();
    }
  }
  const fleet=berths.map(({i,side},index)=>{
    const boat=soundBoat(index,t);
    const level=boat.y+Math.sin(t*1.6+i+side);
    return {index,boat,level,angle:boat.angle+.028*Math.sin(t+i)};
  });
  for(const {index,boat,level,angle} of fleet){
    const {i,side,x:a,posts,rail:post}=berths[index];
    c.save();
    if(boat.tied)for(const [j,v] of posts.entries()){
      const end=level+(j?1:-1)*15;
      const mid=(a+post)/2;
      c.beginPath();c.moveTo(post,v-4);
      c.quadraticCurveTo(mid,(v+end)/2+4,a,end);
      c.strokeStyle='#263349';c.lineWidth=1.65;c.stroke();
      c.strokeStyle='#ffe2a3';c.lineWidth=.72;c.stroke();
      const f=(t*.63+i*.23+j*.5+side*.14+1)%1;
      c.beginPath();
      c.ellipse(post,v+2,2+6*f,1+2*f,0,side>0?-1.35:1.79,side>0?1.35:4.49);
      c.strokeStyle='rgba(186,255,255,'+(.65*(1-f))+')';c.lineWidth=.9;c.stroke();
    }

    for(let j=1;j<=12;j++){
      const prev=soundBoat(index,t-j*.1);
      const drift=Math.min(1,Math.hypot(prev.x-boat.x,prev.y-boat.y)/j);
      if(!drift)continue;
      c.globalAlpha=drift*(1-j/13);
      const project=model(prev.angle);
      for(const d of [-1,1]){
        const [u,v]=project(prev.reversing?26:-26,d*(6+j*.56));
        box(prev.x+u,prev.y+v,3,1.2,'#b4ffff');
      }
    }
    c.globalAlpha=1;
    c.translate(boat.x,level);
    vesselWater(c,clubFleet[index],angle,t,night,1.13);
    c.restore();
  }
  fleet.sort((a,b)=>a.level-b.level);
  for(const {index,boat,level,angle} of fleet){
    c.save();
    c.translate(boat.x,level);
    c.scale(1.13,1.13);
    vessel(c,clubFleet[index],angle,t,night);
    c.restore();
  }
}

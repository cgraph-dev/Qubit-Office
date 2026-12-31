import { streetCover } from './trackedWalker';
import { shelterOptics } from './streetOptics';
import { marketWalks } from './geography';
import { gatedFront, railing, grove, hedge, gardenFence } from './gardenStreets';
import { pond } from './koiCrossing';
import { greenhouseGates, conservatory, houseLights } from './conservatory';
export { greenhouseGates } from './conservatory';
import { sidewalkStone } from './streetMaterials';
import { coffeeStand, patioTable, koiBridge, koiRail, koi } from './courtDetails';
import { fountain, basin } from './fountain';
import { shopWindow, displayGlazing } from './facadeGlass';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { tools } from '../../world/render/drawingTools';
import { streetBed, streetBench } from './streetFurniture';
import { bed } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { ledge, cupola } from '../../art/town/roofForms';
import { roofFixture, roofPlane, returnWall, streetJoin } from './blockDepth';
import { streetProp } from './streetProps';

// Same four-unit lattice as the station and ferry approaches.
export const greenhouseWalks = greenhouseGates.map(({x,y})=>[x,y,x,504]);
// Two courts share the long promenade. Keep their gates opposite the
// north lanes, with a continuous return walk below the fruit trees.
export const orchardCourts=[
  {left:1304,gate:1368,right:1432},
  {left:1456,gate:1516,right:1580},
];
export const orchardWalks=[
  ...orchardCourts.map(({gate})=>[gate,416,gate,608]),
  [1292,592,1592,592],
];
// Set the loop outside the 20 by 15 fountain bowl. Both ends meet the
// existing east-west promenade. The north leg stays below the cycleway.
export const theatreSeats = [225,352,390] as const;
const fountainWalk = [272,104,272,52,336,52,336,104];
export const squareWalks = [
  fountainWalk,
  [412,144,412,224,356,224],
  [412,224,412,236,356,236],
  [388,224,388,236],
  [200,104,172,104,172,144],
  ...marketWalks,
  [304,144,304,104,200,104,200,144],
  [304,104,420,104,420,144],
  [1444,420,1444,588],
  [1292,504,1592,504],
  ...orchardWalks,
  [184,344,184,360],
  [108,344,108,360,184,360,184,472],
  // Loop around the coffee terrace and meet the southbound harbor walk.
  [108,360,64,360,64,456,184,456],
  [120,460,120,416,124,416,124,456],
  [184,400,236,400],
];

export function publicSquares(c: CanvasRenderingContext2D) {
  const {box,oval}=tools(c);
  const layers:StreetLayer[]=[];
  // Art is in landscape units. The sorted street layer and actors use double units.
  type Bulb = [dx:number,dy:number,radius:number,power:number,hue?:Parameters<typeof lamp>[5]];
  function live(x:number,y:number,bulbs:Bulb[],draw:(g:CanvasRenderingContext2D,t:number,n:number,doors:Map<string,number>)=>void,cover?:Pick<StreetLayer,'extent'|'occluder'>,groundPass?:StreetLayer['groundPass']){
    layers.push({x:x*2,y:y*2,...cover,groundPass,paint(g,t,_doors,n=0){
      g.save();
      g.translate(x*2,y*2);
      g.scale(2,2);
      draw(g,t,n,_doors);
      g.restore();
    },glow(g,t,n){
      for(const [dx,dy,r,power,hue] of bulbs){
        const pulse=.94+.06*Math.sin(t*2+x+dx);
        lamp(g,2*(x+dx),2*(y+dy),2*r,n*power*pulse,hue);
      }
    }});
  }
  // Continue the quay paving all the way to the marina walk. The
  // counters own the timber thresholds, not the public walking aisle.
  c.save();
  c.fillStyle=sidewalkStone(c);
  c.fillRect(750,670,228,102);
  c.restore();
  for(const y of [702,757]){
    box(751,y-4,226,6,'#78443d');
    box(752,y-3,224,4,'#c5814b');
    box(752,y,224,.65,'#ffd899');
    for(let i=1;i<12;i++)box(752+i*224/12,y-3,.6,4,'#885139');
  }
  // Keep the surrounding sidewalk bond continuous between the theatre,
  // woodland and civic avenue. The new paths divide the planted banks.
  const fountainBanks = [[166,96],[346,88]] as const;
  for(const [x,w] of fountainBanks)lotFloor(c,'grass',x,51,w,43,6);
  for(const x of theatreSeats)lotFloor(c,'grass',x-17,114,34,20,4);
  for(const {left,right} of orchardCourts){
    lotFloor(c,'grass',left,428,right-left,66,4);

  }
  c.save();
  c.fillStyle=sidewalkStone(c);
  c.fillRect(73,369,98,78);
  c.restore();
  // Stroke joined walks together so crossing paths never cap each other.
  const walks=new Path2D([...squareWalks,...greenhouseWalks].map(([x,y,...rest])=>'M'+x+' '+y+' L'+rest.join(' ')).join(' '));
  c.save();

  c.lineCap='butt';
  c.lineJoin='round';
  c.lineWidth=19;
  c.strokeStyle=sidewalkStone(c);
  c.stroke(walks);
  c.restore();
  const tree=(x:number,y:number,scale=1)=>{
    const {canvas,width,height,ax,ay}=streetProp('tree',x,y);
    c.drawImage(canvas,x-ax*scale,y-ay*scale,width*scale,height*scale);
  };
  function butterflies(x:number,y:number){
    live(x,y,[[0,-5,10,.56]],(g,t,n)=>{
      const {oval}=tools(g);
      const u=5*Math.cos(t*1.6+x),v=-6+Math.sin(t*2+y)*2;
      const span=.5+Math.abs(Math.sin(t*9))*1.2;
      for(const d of [-1,1])oval(u+d*span,v,span,1.5,n>.5?'#ffed94':'#f38930');
      oval(u,v,.4,1.4,'#532e40');
    });
  }
  // Cache each opaque shell in its own local canvas. A single depth key
  // keeps pedestrians out of the gap between the backing wall and glass.
  type Brush=CanvasRenderingContext2D;
  type Pane=(left:number,top:number,w:number,h:number)=>void;
  function elevation(x:number,y:number,half:number,height:number,bulbs:Bulb[],
    build:(g:Brush,pane:Pane)=>void,
    detail?:(g:Brush,t:number,n:number,doors:Map<string,number>)=>void){
    const image=document.createElement('canvas');
    image.width=half*2*3;
    image.height=(height+6)*3;
    const shell=image.getContext('2d')!;
    shell.scale(3,3);
    shell.translate(half-x,height-y);
    const lights:((g:Brush,t:number,n:number)=>void)[]=[];
    build(shell,(left,top,w,h)=>{
      shopWindow(shell,left,top,w,h,0,0);
      const shine=displayGlazing('shop',w,h);
      lights.push((g,t,n)=>shine(g,left-x,top-y,t+x*.03,n));
    });
    live(x,y,bulbs,(g,t,n,doors)=>{
      g.drawImage(image,-half,-height,half*2,height+6);
      for(const shine of lights)shine(g,t,n);
      detail?.(g,t,n,doors);
    },streetCover(x*2,y*2,4*half,2*height,12,()=>image),
      shelterOptics(x*2,y*2,4*half,2*height,22,()=>image,12));
  }
  // Two equal pairs flank the sign pier. Both the painted frames and
  // the live reflections stop before the emblem and the awning.
  function shop(c:Brush,pane:Pane,
    x:number,eave:number,bottom:number,width:number,frame:string,trim:string){
    const {box}=tools(c);
    const join=streetJoin(x,x+width,x+width+5,eave,bottom);
    returnWall(c,x+width,eave,bottom,join.run,join.lift,trim,16);
    roofPlane(c,x,eave,join,frame,trim,true);
    box(x,eave,width,bottom-eave,'#222238');
    box(x+1,eave+1,width-2,bottom-eave-2,frame);
    box(x,eave,width,1,trim);
    const bay=(width/2-16)/2;
    for(const start of [x+3,x+width/2+12]){
      for(const offset of [0,bay+1])pane(start+offset,eave+2,bay,11);
    }
    for(const u of [x,x+width-2]){
      box(u,eave+1,2,bottom-eave-1,'#272339');
      box(u+.4,eave+2,.65,bottom-eave-4,trim);
    }
    ledge(c,x-1,eave+15,width+2,2,frame,trim);
  }
  lotFloor(c,'grass',194,355,84,38);
  elevation(236,389,42,48,[],(g,pane)=>{
    const {box,oval}=tools(g);
    shop(g,pane,201,348,389,70,'#205264','#ffda91');
    box(203,365,66,22,'#cd8558');
    for(const x of [205,247])pane(x,369,20,10);
    box(228,367,16,22,'#483039');
    box(230,368,12,19,'#136166');
    pane(231,370,10,11);
    box(239,382,2,1,'#ffd57f');
    box(230,384,12,1,'#edc586');
    box(226,388,20,2,'#674650');
    box(226,388,20,.8,'#ffe9b2');
    for(let j=0;j<18;j++){
      box(200+j*4,364,4,5,j%2?'#ffedbc':'#b95467');
      box(200+j*4,368,4,1,j%2?'#dfb387':'#863a47');
    }
    for(let j=0;j<5;j++)oval(236+3*Math.sin(j*1.257),356+3*Math.cos(j*1.257),2,2,'#fff7dd');
    oval(236,356,1.9,1.9,'#ffad38');
  },g=>{
    bed(g,-34,1,26,1);
    bed(g,8,1,26,2);
  });
  butterflies(214,383);
  // A shaded rest area across the footpath from the florist.
  lotFloor(c,'grass',190,409,68,58);
  grove(c,193,410,255,442);
  hedge(c,194,419,194,446);
  hedge(c,254,419,254,446);
  gatedFront(c,192,256,466,224,13);
  layers.push(streetBench(224,459,'hearth'));
  for(const u of [195,242])layers.push(streetBed(u,460,11,1));
  butterflies(247,456);
  // Old campus grounds, a clock pavilion and a stepped reading terrace.
  c.save();
  c.fillStyle=sidewalkStone(c);
  c.fillRect(520,38,82,62);
  c.restore();
  elevation(551,90,35,51,[],(c,pane)=>{
    const {box,oval}=tools(c);
    const pavilion=streetJoin(525,576,583,60,90);
    returnWall(c,576,60,90,pavilion.run,pavilion.lift,'#ddbc79',15);
    roofPlane(c,525,60,pavilion,'#347073','#ffce71',true);
    box(525,60,51,30,'#203044');
    for(const x of [527,560]){
      box(x,62,14,25,'#855036');
      box(x+1,63,12,22,'#1d334c');
      pane(x+1,65,12,20);
    }
    for(const u of [525,540,558,573]){
      box(u,62,3,28,'#222c41');
      box(u+.5,64,1.5,23,'#e1ac68');
      box(u+.5,64,.55,22,'#fff1c1');
      box(u-.5,86,4,3,'#88543b');
    }
    box(542,67,17,23,'#b67d50');
    box(544,70,13,20,'#172a43');
    for(const x of [545,551]){
      pane(x,74,5,12);
      box(x===545?549:551,82,1,2,'#ffce71');
    }
    for(let j=0;j<3;j++)box(541-j,89+j*2,19+2*j,2,j%2?'#9c785e':'#ffe6ad');
    ledge(c,525,62,51,2,'#347073','#ffce71');
    for(const u of [526,561]){
      for(let i=0;i<5;i++)box(u+i*3,63,3,2,i%2?'#ffdfa1':'#4c9990');
    }
    roofFixture(c,537,59,28,4,4,'#31636b','#ffcf71');
    cupola(c,551,55,13,12,'#8bd7c9','#387d7b','#254358','#ffcf71');
    oval(551,65,8,8,'#533143');oval(551,65,7,7,'#ffecbc');
    for(let j=0;j<12;j++)oval(551+6*Math.cos(j*Math.PI/6),65+6*Math.sin(j*Math.PI/6),.5,.5,'#724634');
  },(g,t)=>{
    for(const [u,kind] of [[-26,1],[10,2]]){
      g.save();g.translate(u,5);g.scale(1,.7);bed(g,0,0,16,kind);g.restore();
    }
    g.translate(0,-25);
    for(const [angle,len,weight] of [[t*.105,5,1],[t*.00875+2,3.8,1.5]]){
      g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(angle)*len,-Math.cos(angle)*len);
      g.lineWidth=weight;g.strokeStyle='#352439';g.stroke();
    }
  });
  lotFloor(c,'grass',602,44,74,60);
  gatedFront(c,604,674,103,639,9);
  c.save();
  c.fillStyle=sidewalkStone(c);
  c.beginPath();
  c.roundRect(607,59,65,39,3);
  c.rect(632,96,14,18);
  c.fill();
  c.restore();
  for(const u of [607,647]){
    const roof=streetJoin(u,u+23,u+26,51,63);
    returnWall(c,u+23,51,63,3,roof.lift,'#e7c585',12);
    roofPlane(c,u,51,roof,'#366779','#ffce71',true);
    box(u,51,23,12,'#233243');
    for(let i=0;i<10;i++){
      const high=4+(i*3+u)%5;
      const spine=u+1+i*2.15;
      box(spine,61-high,1.7,high,['#ca6e55','#e7c47b','#8ac3ba'][i%3]);
      box(spine,61-high,.4,high,'#fffada77');
      box(spine+.2,62-high,1.25,.48,'#ffe8ac');
      if(high>5)box(spine+.2,59.8,1.25,.55,'#4c283c');
    }
    ledge(c,u,61,23,2,'#996142','#ffcd88');
  }
  for(const x of [621,657])layers.push(streetBench(x,99,'coast'));
  for(const x of [621,657])live(x,77,[[0,-3,15,.72]],(g,t)=>{
    const {box,oval}=tools(g);
    oval(0,2,7,2,'#39243255');
    box(-1,-1,2,5,'#46364a');
    box(-4,3,8,1,'#58434b');
    oval(0,0,9,3,'#422a39');
    oval(0,-2,9,3,'#b37445');
    oval(0,-3,8,2,'#f7cb87');
    box(-7,-4,4,2,'#fff3c9');box(-7,-4,4,.65,'#af5f48');
    box(3,-4,4,2,'#da9a5d');box(3,-4,4,.65,'#fff3c9');
    box(-2,-6,4,3,'#245260');box(-2,-6,4,1,'#fff3bb');
    for(let i=0;i<3;i++){
      const p=(t*.5+i/3)%1;
      oval(Math.sin(t*2+p*4),-7-p*5,.8+p,.6,'rgba(255,255,255,'+(.8-p*.8)+')');
    }
  });
  // Pocket park. The paved entrance opens onto the southern sidewalk.
  lotFloor(c,'grass',1040,353,68,63);
  c.save();
  c.fillStyle=sidewalkStone(c);
  c.beginPath();
  c.roundRect(1050,387,48,15,3);
  c.rect(1067,398,14,33);
  c.fill();
  c.restore();
  grove(c,1041,354,1107,385);
  hedge(c,1044,364,1044,407);
  hedge(c,1104,364,1104,407);
  gatedFront(c,1041,1107,416,1074,9);
  for(const x of [1058,1090]){

    layers.push(streetBed(x-8,409,16,x===1058?2:1));
    butterflies(x,410);
  }
  layers.push(streetBench(1074,397,'hearth'));
  koiBridge(c);
  const {x:cx,y:cy,rail}=pond;
  for(const d of [-1,1]){
    live(cx,cy+d*21,[[0,0,32,.46,'ice']],(g,t)=>{
      const {oval}=tools(g);
      for(let i=0;i<5;i++){
        const a=i*1.257+t*.38*d;
        const x=Math.sin(a)*36,y=Math.cos(a)*4;
        koi(g,x,y,Math.atan2(-4*d*Math.sin(a),36*d*Math.cos(a)),t*6+i,i%2===1);
        oval(x,y+2,2+.8*Math.cos(a),.3,'#c9ffff99');
      }
      for(let i=0;i<8;i++){
        const p=(t*.35+i*.37)%1;
        g.beginPath();g.ellipse(i*10-35,3*Math.sin(i*9),1+p*4,.5+p*1.6,0,0,Math.PI*2);
        g.strokeStyle='rgba(196,255,255,'+.45*(1-p)+')';g.lineWidth=.4;g.stroke();
      }
    },{extent:{halfWidth:112,above:22,below:22}});
    live(cx,cy+d*rail,[[-72,-10,14,.86],[72,-10,14,.86]],g=>{
      koiRail(g,0);
    },{extent:{halfWidth:156,above:32,below:6}});
  }
  // The glasshouses face the same pedestrian street. Each rear hedge
  // stops before the next lane and each front fence opens at the door.
  for(const {x,y} of greenhouseGates){
    hedge(c,x-23,435,x+23,435);
    for(const side of [-1,1]){
      const left=x+(side<0?-24:10);
      gardenFence(c,left,left+14,y+8);
      layers.push(streetBed(left,y+5,14,side===1?2:3));
    }
  }
  for(const {left,gate,right} of orchardCourts){
    lotFloor(c,'grass',left,516,right-left,66,5);
    c.fillStyle=sidewalkStone(c);
    c.fillRect(gate-7,516,14,66);
    for(const dy of [522,581]){
      for(const side of [-1,1]){
        const post=gate+side*8;
        live(post,dy,[[0,-9,12,.65]],g=>{
          const {box}=tools(g);
          box(-1.5,-10,3,10,'#48333b');
          box(-1,-9,1,8,'#be8151');
          box(-2,-11,4,4,'#352f42');
          box(-1.5,-10,3,2.5,'#ffde87');
          box(-2.5,-11,5,1,'#306660');
        });
      }
    }
    for(const [a,b] of [[left+2,gate-8],[gate+8,right-2]]){
      const x=(a+b)/2;
      gardenFence(c,a,b,522);
      const side=a<gate? a+2:b-2;
      hedge(c,side,529,side,575);
      grove(c,a+4,519,b-4,546);
      for(const d of [-10,10]){
        const u=x+d;
        tree(u,567,.68);
        // Keep the fruit inside each crown, including the outermost branches.
        for(let i=0;i<6;i++){
          const px=u+6*Math.cos(i*2.4),py=550+5*Math.sin(i*2.4);
          oval(px,py,1.35,1.45,d<0?'#ef7443':'#ffda79');
          oval(px-.4,py-.6,.45,.45,'#fff8c5');
        }
      }
      hedge(c,a+4,572,b-4,572);
      gardenFence(c,a,b,581);
      layers.push(streetBed(a+5,579,b-a-10,a<gate?2:1));
      butterflies(x,575);
    }
  }
  for(const house of greenhouseGates){
    const {x,y}=house;
    const address='home/'+x+'/'+y;
    elevation(x,y,28,50,[[-14.5,-20.35,7,.28,'mint'],[14.5,-20.35,7,.28,'mint']],
      g=>conservatory(g,house),(g,t,n,doors)=>{
      houseLights(g,house,t,n,doors.get(address));
    });
  }
  // The low hedge returns along each bank, leaving the basin visible from
  // both directions. Set the trunks back from the walking surface.
  function shrub(x:number,y:number,k:number){
    const s=streetProp('bush',x,y,x+y);
    c.drawImage(s.canvas,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
  }
  for(const [x,w] of fountainBanks){
    grove(c,x,48,x+w,83);
    railing(c,x+1,x+w-1,98);
    for(const fraction of [.17,.5,.83]){
      const u=Math.round(x+w*fraction);

      layers.push(streetBed(u-11,91,22,fraction===.5?1:2));
    }
    butterflies(x+w/2,80);
  }
  for(const x of theatreSeats){
    layers.push(streetBench(x,131));
  }
  // Bollards sit in the planting strip on the promenade side of each turn.
  for(const x of [258,350]){
    live(x,94,[[0,-8,13,.75]],(g)=>{
      const {box}=tools(g);
      box(-2,-1,4,2,'#303342');
      box(-1,-8,2,7,'#2d4253');
      box(-1,-6,.6,5,'#87a5ab');
      box(-2,-10,4,4,'#293048');
      box(-1.5,-9.5,3,2.6,'#ffe7a4');
      box(-2,-10.5,4,.7,'#bb8d58');
    });
  }
  for(const x of [198,250])shrub(x,446,.58);
  basin(c,304,73);
  live(304,73,[[0,-5,20,.75,'ice']],fountain);
  elevation(120,409,43,50,[[-32.5,-15,12,.7],[32.5,-15,12,.7]],(g,pane)=>{
    shop(g,pane,84,365,409,72,'#703845','#ffc47b');
    coffeeStand(g,120,405);
  });
  for(const x of [91,149]){
    elevation(x,429,18,22,[],g=>patioTable(g,x,420),(g,t)=>{
      const {oval}=tools(g);
      for(const u of [-4,4])for(let i=0;i<3;i++){
        const p=(t*.65+i/3+u+40)%1;
        oval(u+Math.sin(p*5+u),-12-7*p,.55+p,.9+p,'rgba(255,255,255,'+(.88*(1-p))+')');
      }
    });
    layers.push(streetBed(x-13,446,26,2));
  }
  return layers;
}

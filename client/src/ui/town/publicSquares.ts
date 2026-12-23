import { pot } from './roomPlants';
import { streetDoor } from './automaticDoor';
import { sidewalkStone } from './streetMaterials';
import { coffeeStand, patioTable, koiBridge, koi, stall } from './courtDetails';
import { fountain, basin } from './fountain';
import { finishes } from '../../world/layout/roomStyle';
import { enamel, glazing } from './facadeGlass';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { tools } from '../../world/render/drawingTools';
import { bed, seat } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { ledge, gable, cupola } from '../../art/town/roofForms';
import { streetProp } from './streetProps';

// Same four-unit lattice as the station and ferry approaches.
export const greenhouseGates = [
  {x:1480,y:484}, {x:1552,y:484}, {x:1336,y:572}, {x:1404,y:572},
];
export const greenhouseWalks = greenhouseGates.map(({x,y}) =>
  y===484 ? [x,y,x,504] : [x,y,x,592,1368,592]);
export const squareWalks = [
  [736,716,992,716,992,744,1008,744],
  [304,144,304,104,200,104,200,144],
  [304,104,420,104,420,144],
  [1444,420,1444,588],
  [1292,504,1592,504],
  [1368,416,1368,608],
  [1516,416,1516,608],
  [108,344,108,360,180,360,180,472],
];

export function publicSquares(c: CanvasRenderingContext2D) {
  const {box,oval}=tools(c);
  const layers:StreetLayer[]=[];
  // Art is in landscape units. The sorted street layer and actors use double units.
  type Bulb = [dx:number,dy:number,radius:number,power:number,hue?:Parameters<typeof lamp>[5]];
  function live(x:number,y:number,bulbs:Bulb[],draw:(g:CanvasRenderingContext2D,t:number,n:number,doors:Map<string,number>)=>void){
    layers.push({x:x*2,y:y*2,paint(g,t,_doors,n=0){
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
  const floor=(x:number,y:number,w:number,h:number,kind:keyof typeof finishes)=>{
    // Flush public surfaces, without a decorative frame across entrances.
    lotFloor(c,kind==='grove'?'grass':kind,x,y,w,h);
  };
  floor(750,670,228,102,'coast');
  floor(170,40,266,96,'civic');
  // Keep the beds off the path edges, even at the orchard's four corners.
  for(const x of [1336,1404,1480,1550])
    for(const y of [484,570])floor(x-26,y-54,52,64,'grove');
  floor(62,370,116,82,'civic');
  // Stroke joined walks together so crossing paths never cap each other.
  const walks=new Path2D([...squareWalks,...greenhouseWalks].map(([x,y,...rest])=>'M'+x+' '+y+' L'+rest.join(' ')).join(' '));
  c.save();
  walks.moveTo(120,460);walks.lineTo(120,414);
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
  // The florist faces the east-west walk. Leave a door-width gap between displays.
  floor(190,350,92,44,'grove');
  box(201,359,70,28,'#413347');
  box(203,360,66,26,'#d68a5c');
  gable(c,198,350,76,15,'#367775','#1e384b','#ebbb6d','#fff3c9');
  for(const [i,x] of [205,247].entries()){
    box(x-1,366,22,16,'#3b3040');
    box(x,367,20,14,'#438195');
    live(x+10,381,[[0,-8,14,.83]],(g,t,n)=>{
      glazing(g,-10,-14,20,10,t+i,n);
      tools(g).box(-.5,-14,1,10,'#543443');
    });
    bed(c,x-3,389,26,i+1);
  }
  box(228,366,16,21,'#483039');box(230,368,12,17,'#136166');
  box(231,369,10,10,'#91d5ce');box(239,380,2,1,'#ffd57f');
  for(let j=0;j<18;j++)box(200+j*4,364,4,4,j%2?'#ffedbc':'#b95467');
  for(let j=0;j<5;j++)oval(236+3*Math.sin(j*1.257),358+3*Math.cos(j*1.257),2,2,'#fff7dd');
  oval(236,358,1.9,1.9,'#ffad38');
  butterflies(214,383);
  // A shaded rest area across the footpath from the florist.
  floor(190,409,68,58,'grove');
  tree(224,440,.76);
  seat(c,224,459,'hearth');
  for(const u of [195,242])bed(c,u,460,11,1);
  butterflies(247,456);
  // Old campus grounds, a clock pavilion and a stepped reading terrace.
  floor(520,38,70,62,'civic');
  for(const x of [530,568])box(x,64,6,25,'#773c37');
  ledge(c,525,66,55,14,'#347073','#ffce71');
  cupola(c,552,54,13,12,'#8bd7c9','#387d7b','#254358','#ffcf71');
  oval(552,65,8,8,'#533143');oval(552,65,7,7,'#ffecbc');
  for(let j=0;j<12;j++)oval(552+6*Math.cos(j*Math.PI/6),65+6*Math.sin(j*Math.PI/6),.5,.5,'#724634');
  live(552,73,[[0,-8,15,.78]],(g,t)=>{
    g.translate(0,-8);
    for(const [angle,len,weight] of [[t*.105,5,1],[t*.00875+2,3.8,1.5]]){
      g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(angle)*len,-Math.cos(angle)*len);
      g.lineWidth=weight;g.strokeStyle='#352439';g.stroke();
    }
  });
  bed(c,526,95,20,1);bed(c,563,95,20,2);
  floor(602,44,74,60,'grove');
  for(const x of [621,657]){seat(c,x,69);seat(c,x,96,'coast');}
  for(const x of [621,657])live(x,84,[[0,-3,15,.72]],(g,t)=>{
    const {box,oval}=tools(g);
    oval(0,0,9,3,'#422a39');
    oval(0,-2,9,3,'#b37445');
    oval(0,-3,8,2,'#f7cb87');
    box(-2,-6,4,3,'#245260');box(-2,-6,4,1,'#fff3bb');
    for(let i=0;i<3;i++){
      const p=(t*.5+i/3)%1;
      oval(Math.sin(t*2+p*4),-7-p*5,.8+p,.6,'rgba(255,255,255,'+(.8-p*.8)+')');
    }
  });
  // Pocket park. The paved entrance opens onto the southern sidewalk.
  floor(1040,353,68,63,'grove');
  lotFloor(c,'civic',1067,392,14,39,3);
  lotFloor(c,'civic',1050,387,48,15,3);
  for(const x of [1058,1090]){
    tree(x,381,.82);
    bed(c,x-9,414,18,x===1058?2:1);
    butterflies(x,410);
  }
  seat(c,1074,397,'hearth');
  koiBridge(c);
  for(const d of [-1,1])live(1163,470+d*13,[[0,0,19,.62,'ice']],(g,t)=>{
    const {oval}=tools(g);
    for(let i=0;i<3;i++){
      const a=i*2.1+t*.7;
      const x=Math.sin(a)*14,y=Math.cos(a)*2;
      koi(g,x,y,Math.atan2(-2*Math.sin(a),14*Math.cos(a)),t*6+i,i===1);
      oval(x+3,y+2,2+.8*Math.cos(a),.35,'#c9ffff');
    }
  });
  // Two rows of fishmongers and produce awnings face the quay arcade.
  for(const [j,x] of [770,808,846,884,922,960].entries()){
    for(const y of [702,757]){
      const dye=stall(c,x,y,j);
      live(x,y,[[-11,-10,12,.87],[11,-10,12,.87]],(g,t)=>{
        const {box}=tools(g);
        for(let i=0;i<6;i++){
          const v=1.5+Math.sin(t*3+i*.7+x+y);
          box(-16+5.33*i,-12,5.4,v,i%2?dye:'#fff2d6');
          box(-16+5.33*i,-12+v,5.4,.6,'#e9ad59');
        }
      });
    }
  }
  // Formal glasshouses open onto a central orchard on the farm bank.
  for(const x of [1336,1404,1480,1550])for(const y of [484,570]){
    if((x<1444)===(y===484)){
      for(const d of [-13,13]){
        tree(x+d,y-3,.86);
        for(let i=0;i<6;i++){
          const a=x+d+8*Math.cos(i*2.4),v=y-25+8*Math.sin(i*2.4);
          oval(a,v,1.8,1.8,d<0?'#ef7443':'#ffda79');
          oval(a-.5,v-.7,.6,.6,'#fff8c5');
        }
      }
      bed(c,x-19,y+6,38,1);
      live(x,y,[[-12,-10,16,.55,'mint'],[12,-10,16,.55,'mint']],(g,t)=>{
        for(const d of [-12,12]){
          const {oval}=tools(g);
          for(let k=0;k<3;k++){
            const phase=(t*.23+k/3+x+d)%1;
            oval(d+Math.sin(phase*7)*4,-21+17*phase,1.1,.65,'#ffeab1');
          }
        }
      });
      continue;
    }
    box(x-23,y-34,46,36,'#294559');
    box(x-21,y-32,42,30,'#7dbfb1');
    ledge(c,x-25,y-24,50,24,'#478690','#f5d992');
    // Ribbed roof lights follow the taper of the glasshouse.
    for(let j=-2;j<=2;j++){
      c.beginPath();
      c.moveTo(x+j*5,y-46);
      c.lineTo(x+j*8,y-25);
      c.lineWidth=1;
      c.strokeStyle='#d5f4dd';
      c.stroke();
    }
    for(const v of [-40,-33,-25]){
      const half=14+(v+40)*.46;
      box(x-half,y+v,half*2,1,'#234859');
      box(x-half,y+v+1,half*2,.7,'#93ccc5');
    }
    for(let i=-16;i<=16;i+=8)box(x+i,y-22,1,20,'#f6ebbc');
    box(x-21,y-14,42,1,'#435e67');
    for(let i=-16;i<16;i+=8){
      box(x+i+1,y-21,7,1,'#c9ffff');
      box(x+i+1,y-13,7,5,'#30666b');
      pot(c,x+i+4,y-5,7,i<0?'fern':'flower',x+i);
    }
    const gate=greenhouseGates.find(p=>Math.abs(p.x-x)<=2 && Math.abs(p.y-y)<=2)!;
    const address='home/'+gate.x+'/'+gate.y;
    live(x,y,[[0,-16,26,.76,'mint']],(g,t,n,doors)=>{
      const open=doors.get(address);
      if(open)streetDoor(g,'garden',0,0,5.5,16,open);
      for(const i of [-16,8])glazing(g,i+1,-20,7,6,t+x+i*.04,n);
    });
    for(const side of [-1,1]){
      bed(c,x+side*14-8,y+1,16,y===484?1:2);
      box(x+side*22-1,y-22,2,23,'#b27a44');
    }
    box(x-6,y-17,12,18,'#352438');
    streetDoor(c,'garden',x,y,5.5,16,0);
    enamel(c,'grove',x,y-32);
  }
  // Theatre promenade with a fountain between the tree crowns.
  for(const x of [224,262,350,393]){
    tree(x,88);
    bed(c,x-14,93,28,2);
    seat(c,x,131);
  }
  basin(c,304,73);
  live(304,73,[[0,-5,20,.75,'ice']],fountain);
  coffeeStand(c,120,405);
  for(const x of [91,149]){
    patioTable(c,x,420);
    bed(c,x-13,446,26,2);
  }
  live(120,420,[[-24,-26,19,.78],[24,-26,19,.78]],(g,t)=>{
    const {oval}=tools(g);
    for(const x of [-33,-25,25,33])for(let i=0;i<3;i++){
      const p=(t*.65+i/3+x+40)%1;
      oval(x+Math.sin(p*5+x),-3-7*p,.55+p,.9+p,'rgba(255,255,255,'+(.88*(1-p))+')');
    }
  });
  return layers;
}

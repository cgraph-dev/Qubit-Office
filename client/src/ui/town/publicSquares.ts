import { lanternGarden, koiBridge, koi, stall } from './courtDetails';
import { finishes } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';
import { enamel, glazing } from './facadeGlass';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { tools, bed, seat } from '../../art/town/horticulture';
import { groundFinish } from '../../art/town/surfaces';
import { ledge, gable, cupola } from '../../art/town/roofForms';
import { streetProp } from './streetProps';

// Same four-unit lattice as the station and ferry approaches.
export const squareWalks = [
  [736,700,992,700,992,744,1008,744],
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
  function live(x:number,y:number,bulbs:Bulb[],draw:(g:CanvasRenderingContext2D,t:number,n:number)=>void){
    layers.push({x:x*2,y:y*2,paint(g,t,_doors,n=0){
      g.save();
      g.translate(x*2,y*2);
      g.scale(2,2);
      draw(g,t,n);
      g.restore();
    },glow(g,t,n){
      for(const [dx,dy,r,power,hue] of bulbs){
        const pulse=.94+.06*Math.sin(t*2+x+dx);
        lamp(g,2*(x+dx),2*(y+dy),2*r,n*power*pulse,hue);
      }
    }});
  }
  const floor=(x:number,y:number,w:number,h:number,kind:keyof typeof finishes)=>{
    const [ink,edge,gold,light]=finishes[kind];
    c.save();
    c.beginPath();
    c.roundRect(x,y,w,h,5);
    c.clip();
    for(const [inset,tone] of [[0,ink],[1,edge],[3,gold],[4,groundFinish(c,kind)]] as const){
      c.fillStyle=tone;
      c.fillRect(x+inset,y+inset,w-inset*2,h-inset*2);
    }
    for(const u of [x+6,x+w-6])for(const v of [y+6,y+h-6]){
      box(u-4,v-4,8,8,edge);
      motif(c,kind,u-3.5,v-3.5,light);
    }
    c.restore();
  };
  floor(750,650,228,108,'coast');
  floor(170,40,266,96,'civic');
  floor(1306,426,274,160,'grove');
  floor(62,370,116,82,'hearth');
  // Stroke joined walks together so crossing paths never cap each other.
  const walks=new Path2D(squareWalks.map(([x,y,...rest])=>'M'+x+' '+y+' L'+rest.join(' ')).join(' '));
  c.save();
  walks.moveTo(120,460);walks.lineTo(120,430);
  c.lineCap=c.lineJoin='round';
  for(const [width,finish] of [[14,'#745643'],[12,'#e1ba82'],[10,groundFinish(c,'civic')]] as const){
    c.lineWidth=width;
    c.strokeStyle=finish;
    c.stroke(walks);
  }
  c.restore();
  const tree=(x:number,y:number)=>{
    const {canvas,width,height,ax,ay}=streetProp('tree',x,y);
    c.drawImage(canvas,x-ax,y-ay,width,height);
  };
  // Station bookstalls and an open-air chess court.
  floor(190,350,92,44,'coast');
  for(const [i,x] of [194,223,252].entries()){
    box(x,366,24,21,'#453244');
    const roof=['#27706e','#85526b','#345583'][i];
    gable(c,x-2,352,28,16,roof,'#2d4056','#f3c774','#fef1d4');
    for(const u of [x,x+22]){
      box(u,368,2,18,'#ae653e');box(u,368,.7,18,'#f8c071');
    }
    for(let k=0;k<8;k++)box(x+k*3,367,3,3,k%2?roof:'#fceebf');
    for(let j=0;j<6;j++)box(x+2+j*3.4,371+(j+i)%3,2.7,8,['#ed8651','#8acbc0','#efc468'][(i+j)%3]);
    box(x+1,382,22,2,'#deac76');
    for(let k=0;k<6;k++)box(x+2+k*3.4,373+(k+i)%3,2.7,.7,'#ffecb3');
    live(x+12,387,[[0,-13,16,.86]],(g,t)=>{
      const {box}=tools(g);
      const turn=Math.cos(t*2+i);
      box(-5,-6,10,3,'#78433a');
      box(-4,-7,8,3,'#ffeabd');
      box(-.5,-7,1,3,'#b39071');
      box(Math.min(0,turn*4),-7.5,Math.abs(turn*4),3,'#fff8dc');
    });
  }
  floor(190,409,68,58,'hearth');
  box(198,412,52,52,'#412938');box(199,413,50,50,'#e7b369');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){

    box(200+6*i,414+6*j,6,6,(i+j)%2?'#435162':'#ffdfaa');
    if(j===0||j===7){
      const u=203+6*i, v=417+6*j, tint=j?'#59d6be':'#ff8059';
      oval(u,v+1,2.4,1.3,'#39243a');box(u-1.6,v-1,3.2,2,tint);
      if(i===0||i===7)box(u-2,v-2,4,1,tint);
      else if(i===3||i===4){box(u-.5,v-3,1,3,tint);box(u-1.5,v-2,3,1,tint);}
      else oval(u+(i%2?.6:-.6),v-1.5,1.4,1.3,tint);
    }
    if(j===1||j===6){
      if((j===1&&i===4)||(j===6&&i===3))continue;
      piece(c,203+6*i,417+6*j,j===1);
    }
  }
  function piece(g:CanvasRenderingContext2D,x:number,y:number,red:boolean){
    const {oval}=tools(g);
    oval(x,y+1,2.5,1.8,'#38243b');
    oval(x,y,2.3,1.8,red?'#c94946':'#238779');
    oval(x,y-1.6,1.6,1.6,red?'#ff9160':'#62dec1');
    oval(x-.4,y-2,.6,.5,'#fff2c9');
  }
  live(224,463,[[-22,-23,23,.64],[22,-23,23,.64]],(g,t)=>{
    const step=(delay:number)=>Math.min(1,Math.max(0,2.5*Math.sin(t*.56-delay)));
    piece(g,3,-40+12*step(0),true);
    piece(g,-3,-10-12*step(.6),false);
  });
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
  // Stone lantern courtyard and arched bridge at the residential spring.
  floor(1038,350,72,68,'crystal');
  lanternGarden(c);
  for(const x of [1052,1092]){
    live(x+3,401,[[0,-29,22,.95],[0,-2,15,.6]],(g,t,n)=>{
      lamp(g,0,-29,9,(1-n)*(.46+.2*Math.sin(2*t+x)));
    });
  }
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
    for(const y of [686,743]){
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
        tree(x+d,y-3);
        for(let i=0;i<6;i++){
          const a=x+d+8*Math.cos(i*2.4),v=y-28+8*Math.sin(i*2.4);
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
      oval(x+i+4,y-10,3,3,'#59a862');
    }
    live(x,y,[[0,-16,26,.76,'mint']],(g,t,n)=>{
      for(const i of [-16,8])glazing(g,i+1,-20,7,6,t+x+i*.04,n);
    });
    for(const side of [-1,1]){
      bed(c,x+side*14-8,y+1,16,y===484?1:2);
      box(x+side*22-1,y-22,2,23,'#b27a44');
    }
    box(x-6,y-17,12,18,'#352438');
    for(const u of [-5,1]){
      box(x+u,y-16,4,15,'#97744c');
      box(x+u,y-15,4,10,'#86cdce');
      box(x+u,y-7,4,1,'#ffecae');
    }
    enamel(c,'grove',x,y-32);
  }
  // Outdoor music shell with fan-shaped seating and a pair of tea gardens.
  for(const x of [224,262,350,393]){
    tree(x,88);
    bed(c,x-14,93,28,2);
    seat(c,x,131);
  }
  for(const x of [120,304]){
    const y=x===120?385:52;
    const [frame,velvet,brass,linen]=finishes.theatre;
    for(let i=0;i<4;i++){
      const rx=20+i*9,ry=13+i*8;
      const seats=4+i*2;
      for(const side of [-1,1])for(let j=0;j<seats;j++){
        const angle=.24+1.18*(j+.5)/seats;
        c.save();
        c.translate(x+side*rx*Math.cos(angle),y+ry*Math.sin(angle));
        c.rotate(-side*Math.atan2(ry*Math.cos(angle),rx*Math.sin(angle)));
        box(-3,-2,6,6,frame);
        box(-2.5,-1.5,5,4,velvet);
        box(-2.5,1.5,5,1,brass);
        box(-2,-1,1,.6,linen);
        c.restore();
      }
    }
    if(x===120){
      for(const u of [75,137])bed(c,u,441,28,2);
    }
    oval(x,y+3,17,8,'#894044');
    oval(x,y+2,16,6,'#ecad60');
    box(x-15,y-4,30,7,'#392b47');
    for(const d of [-16,11]){
      box(x+d,y-5,5,10,'#81223e');
      box(x+d+1,y-5,2,9,'#e14b56');
      box(x+d,y,5,1,'#ffce67');
    }
    live(x,y+7,[[-13,-10,21,.85,'rose'],[13,-10,21,.85,'ice']],(g,t)=>{
      const {box}=tools(g);
      for(let j=-4;j<=4;j++){
        const h=2+3*Math.pow(Math.sin(j*1.35+t*3),2);
        box(j*2.3,-4-h,1.6,h,j%2?'#ffb051':'#68e1de');
      }
    });
    gable(c,x-20,y-12,40,12,'#396281','#222f52','#f6c371','#fff0bc');
    for(const side of [-1,1]){
      const u=x+side*19;
      box(u-2,y,4,9,'#292039');
      for(const v of [2,6])oval(u,y+v,1.4,1.4,'#c6975f');
    }
  }
  return layers;
}

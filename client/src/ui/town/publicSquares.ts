import { tools, bed, seat } from '../../art/town/horticulture';
import { groundFinish } from '../../art/town/surfaces';
import { ledge } from '../../art/town/roofForms';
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
  const {box,oval,stroke}=tools(c);
  const floor=(x:number,y:number,w:number,h:number,kind:Parameters<typeof groundFinish>[1])=>{
    c.fillStyle=groundFinish(c,kind);
    c.fillRect(x,y,w,h);
  };
  floor(748,650,236,108,'coast');
  floor(170,40,266,96,'civic');
  floor(1306,426,274,160,'grove');
  floor(62,370,116,82,'hearth');
  for(const [x,y,a,b,...rest] of squareWalks){
    const line='M'+x+' '+y+' L'+[a,b,...rest].join(' ');
    stroke(line,14,'#916957');
    stroke(line,12,'#f6d69d');
    stroke(line,9,'#ffecbf');
  }
  const tree=(x:number,y:number)=>{
    const {canvas,width,height,ax,ay}=streetProp('tree',x,y);
    c.drawImage(canvas,x-ax,y-ay,width,height);
  };
  // Two rows of fishmongers and produce awnings face the quay arcade.
  for(const [j,x] of [764,804,844,884,924,964].entries()){
    for(const y of [686,743]){
      box(x-16,y-20,32,22,'#4c3345');
      box(x-14,y-19,28,13,'#254356');
      box(x-15,y-4,30,4,'#c37a56');
      const dye=['#c34641','#167873','#ce8545'][(j+(y===743?1:0))%3];
      ledge(c,x-18,y-16,36,13,dye,'#ffe79e');
      for(let i=0;i<6;i++){
        box(x-18+6*i,y-16,6,5,i%2?dye:'#fff2d6');
        oval(x-12+5*i,y-6,2.4,1.8,y===686?'#8be2e9':i%2?'#e98443':'#c6c54f');
      }
    }
  }
  // Formal glasshouses open onto a central orchard on the farm bank.
  for(const x of [1336,1404,1480,1550])for(const y of [484,570]){
    if((x<1444)===(y===484)){
      for(const d of [-12,12])tree(x+d,y);
      bed(c,x-19,y+6,38,1);
      continue;
    }
    box(x-23,y-34,46,36,'#294559');
    box(x-21,y-32,42,30,'#7dbfb1');
    ledge(c,x-25,y-24,50,24,'#478690','#f5d992');
    for(let i=-16;i<=16;i+=8)box(x+i,y-22,1,20,'#f6ebbc');
    bed(c,x-20,y,40,2);
  }
  // Outdoor music shell with fan-shaped seating and a pair of tea gardens.
  for(const x of [224,262,350,393]){
    tree(x,88);
    bed(c,x-14,93,28,2);
    seat(c,x,131);
  }
  for(const x of [120,304]){
    const y=x===120?385:52;
    for(let i=0;i<4;i++){
      c.beginPath();
      c.ellipse(x,y,20+i*9,13+i*8,0,.2,Math.PI-.2);
      c.lineWidth=6;c.strokeStyle='#553748';c.stroke();
      c.lineWidth=4;c.strokeStyle=i%2?'#d78344':'#eab15f';c.stroke();
    }
    oval(x,y+3,17,8,'#894044');
    ledge(c,x-20,y,40,11,'#385276','#f6c371');
  }
}

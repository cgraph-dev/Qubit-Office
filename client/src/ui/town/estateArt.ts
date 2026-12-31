import type { StreetLayer } from './frontage';
import { lamp } from './lamplight';
import { tools } from '../../world/render/drawingTools';
import { silhouette } from '../../art/town/silhouette';

type C=CanvasRenderingContext2D;
const ink='#262039',gold='#d8a85f',light='#fff0ba',stone='#918499';
const tau=2*Math.PI;
function rim(c:C,x:number,y:number,w:number,h:number,color:string,width=1,angle=0){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.stroke();
}
function plinth(c:C,w:number){
  const {box,oval}=tools(c);
  oval(-2,1,w+3,3.8,'#281e3955');
  for(const [inset,y,tint] of [[0,0,stone],[2,-3,'#554864'],[4,-6,gold]] as const){
    const a=w-inset;
    box(-a,y-2,a*2,4,ink);box(1-a,y-2,a*2-2,3,tint);box(1-a,y-2,a*2-3,.9,light);
  }
}

function armillary(c:C,t:number){
  const {oval}=tools(c);
  plinth(c,14);
  silhouette(c,'M-7 -8L-3 -13H3L7 -8Z',stone,ink);
  c.translate(0,-23);
  rim(c,0,0,13,13,ink,3);rim(c,0,0,13,13,gold,1.4);
  for(const angle of [-.68,.68]){
    rim(c,0,0,17,5,ink,2.4,angle);rim(c,0,0,17,5,light,.95,angle);
    const x=Math.cos(angle)*16*Math.cos(t*.56)+Math.sin(angle)*5*Math.sin(t*.56);
    const y=Math.sin(angle)*16*Math.cos(t*.56)-Math.cos(angle)*5*Math.sin(t*.56);
    oval(x,y,2,2,ink);oval(x,y-.3,1.35,1.35,'#9bfcff');
  }
  oval(0,0,6,6,ink);oval(0,0,5,5,'#347889');oval(-.6,-1,4,3.6,'#65dedc');
  oval(-2,-2.5,1.4,1.2,'#eeffff');
  silhouette(c,'M0 -19L2 -15L0 -12L-2 -15Z',light,ink);
}

function vigil(c:C,t:number){
  const {box,oval}=tools(c);
  plinth(c,18);
  for(const i of [-1,1,0]){
    const x=i*12,y=i?-21:-30;
    box(x-5,y,10,-y-5,ink);box(x-4,y,8,-y-7,stone);
    box(x-4,y,2,-y-7,'#c7bac0');box(x-2.6,y+2,5,-y-12,'#423556');
    silhouette(c,`M${x-6} ${y}l6 -6l6 6Z`,'#61537e',ink);
    box(x-6,y,12,1.6,gold);box(x-5,y,9,.6,light);
    const h=3+Math.sin(5*t+i*3);
    oval(x,y+5,1.6,h*.6,'#ff9348');oval(x,y+5.4,.8,h*.42,light);
    box(x-1,y+7,2,-y-16,'#ffe0a2');
  }
}

function dial(c:C,hour:number){
  const {oval}=tools(c);
  oval(-2,1,23,14,'#2b1f3655');oval(0,0,21,14,ink);
  oval(0,-2,20,13,stone);oval(0,-3,19,12,gold);oval(0,-3,17,10,'#413857');
  rim(c,0,-3,14,8,'#ae8664',.6);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    oval(15.6*Math.cos(a),-3+9*Math.sin(a),i%2?.42:.95,i%2?.4:.8,light);
  }
  if(hour>=6&&hour<=18){
    const a=(hour-6)*Math.PI/12;
    c.beginPath();c.moveTo(-2,-2);c.lineTo(14*Math.cos(a),-3-7*Math.sin(a));c.lineTo(3,-2);
    c.fillStyle='#0e1222bc';c.fill();
  }
  silhouette(c,'M-9 -2L3 -16L3 -2Z','#7288a3',light);
  silhouette(c,'M3 -16L6 -3L3 -2Z','#2e3046',gold);
}

function mosaic(c:C,t:number){
  const {box,oval}=tools(c);
  box(-25,-15,50,32,ink);box(-24,-14,48,29,stone);
  for(let i=0;i<4;i++){
    const a=23-i*5,b=14-i*3;
    box(-a,-b,a*2,b*2,gold);box(1-a,1-b,2*a-2,2*b-2,'#373250');
    box(i%2?-6:2,-b,4,2,'#373250');
    for(const side of [-1,1])oval(side*(a-1),b-1,.8,.8,light);
  }
  for(const x of [-21,21])for(const y of [-12,12]){
    oval(x,y,2.5,2.5,ink);oval(x,y,1.4,1.4,'#98dfdc');
  }
  const r=3+.5*Math.sin(t*2);
  c.scale(r,r);silhouette(c,'M0 -1L1.6 0L0 1L-1.6 0Z',light,gold,.3);
}

// Base coordinates are in plan units. Each solid is sorted at its footing,
// leaving the bench bays and both cross aisles available to pedestrians.
export const monuments=[
  {x:2871,y:447,draw:armillary,bulbs:[[0,-23]]},
  {x:2871,y:591,draw:vigil,bulbs:[[-12,-16],[0,-25],[12,-16]]},
  {x:2558,y:666,draw:vigil,bulbs:[[-12,-16],[0,-25],[12,-16]]},
  {x:2871,y:653,draw:mosaic,bulbs:[[0,0]]},
  {x:2558,y:579,draw:dial,bulbs:[]},
];
export function estateArt():StreetLayer[]{
  return monuments.map(({x,y,draw,bulbs})=>({
    x:2*x,y:2*y,extent:{halfWidth:60,above:90,below:40},
    paint(c,t,_doors,_night,_drill,_visitors,_age,_theme,_lift,_bypass,hour){
      c.save();c.translate(x*2,y*2);c.scale(2,2);
      draw(c,draw===dial?hour??12:t);c.restore();
    },
    glow(c,t,n){
      for(const [u,v] of bulbs)lamp(c,2*(x+u),2*(y+v),draw===armillary?30:16,n*(.58+.08*Math.sin(t*5+u)),draw===armillary?'ice':'amber');
    },
  }));
}

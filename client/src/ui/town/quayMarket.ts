import { silhouette } from '../../art/town/silhouette';
import { crown, cupola, gable, ledge } from '../../art/town/roofForms';
import { finishes } from '../../world/layout/roomStyle';
import { pendant } from '../../world/render/architectureDetails';
import { tools } from '../../world/render/drawingTools';
import { pot } from './roomPlants';

type Brush = CanvasRenderingContext2D;
const catchRow = ['mackerel','crab','scallop','salmon','prawn','squid'] as const;
const gardenRow = ['citrus','carrot','grapes','melon','flowers','bread'] as const;
type Goods = typeof catchRow[number] | typeof gardenRow[number];
const colors:Record<Goods,string>={
  mackerel:'#147782',crab:'#bd4148',scallop:'#7c528c',salmon:'#315784',prawn:'#b34d36',squid:'#435090',
  citrus:'#bc6729',carrot:'#40794e',grapes:'#82466e',melon:'#236e65',flowers:'#b13e66',bread:'#824029',
};
export const quayStalls = [
  ...catchRow.map((goods,i)=>({goods,x:770+i*38,y:702,style:'coast' as const})),
  ...gardenRow.map((goods,i)=>({goods,x:770+i*38,y:757,style:goods==='bread'?'hearth' as const:'grove' as const})),
];
type Stall = typeof quayStalls[number];
const ink='#292037',cream='#fff0c1';

// The same silhouettes appear on the hanging trade signs and in the trays.
function product(c:Brush,goods:Goods){
  const {oval,box}=tools(c);
  const shape=(path:string,color:string)=>silhouette(c,path,color,ink,.45);
  switch(goods){
    case 'mackerel':
      shape('M-4 -2L-2 0Q1 -3 4 0Q1 3 -2 0L-4 2Z','#67c8d1');
      box(-1,0,3,.6,cream);oval(2,-.4,.4,.4,ink);break;
    case 'crab':
      shape('M-2 1L-4 -1V-3L-2 -2V-1H2V-2L4 -3V-1L2 1L3 2H-3Z','#fb5742');
      for(const x of [-1,1])oval(x,-1,.5,.5,cream);
      break;
    case 'scallop':
      shape('M-1 2Q-6 -2 -2 -2Q0 -4 2 -2Q6 -2 1 2Z','#ffa5a1');
      silhouette(c,'M-2 -1L0 2L2 -1L0 0Z',cream);break;
    case 'salmon':
      shape('M-3 2Q-4 -3 0 -3Q4 -3 3 2L1 2L0 0L-1 2Z','#ff8664');
      silhouette(c,'M-3 0L0 -2L3 0L0 -1Z',cream);break;
    case 'prawn':
      shape('M-3 2Q-5 -3 1 -3Q5 -2 2 1L4 2H0Q4 -2 -1 -1L-2 2Z','#ffa46f');
      oval(-2,0,.5,.5,ink);break;
    case 'squid':
      shape('M0 -3L3 0L2 1L3 3L0 2L-3 3L-2 1L-3 0Z','#e4caff');
      for(const x of [-1,1])oval(x,.4,.45,.6,ink);
      break;
    case 'citrus':
      oval(0,0,2.6,2.4,'#ff912a');oval(-.9,-1,.8,.6,'#ffe865');
      oval(1,-2,1.4,.65,'#8dcc47');break;
    case 'grapes':
      for(let j=0;j<3;j++)for(let k=0;k<3-j;k++)
        oval(j+2*k-2,1.6*j-1.6,1.2,1.2,(k+j)%2?'#9c69ca':'#693d96');
      oval(1,-2.5,1.5,.7,'#93d25d');break;
    case 'carrot':
      shape('M-3 3L0 -2Q3 -3 3 0Z','#ff862d');
      silhouette(c,'M1 -1L1 -3L3 -2L4 -3L4 -1Z','#8dce44');break;
    case 'melon':
      shape('M-4 -2H4Q0 7 -4 -2Z','#7cc857');
      silhouette(c,'M-3 -2H3Q0 5 -3 -2Z','#fb575b');
      for(const x of [-1,1])oval(x,-1,.25,.4,ink);break;
    case 'flowers':
      for(let i=0;i<5;i++)oval(1.7*Math.cos(i*1.257),1.7*Math.sin(i*1.257),1.3,1.3,'#ff8daa');
      oval(0,0,1.1,1.1,'#ffde69');break;
    case 'bread':
      shape('M-4 1Q-4 -3 0 -3Q4 -3 4 1Q0 3 -4 1Z','#ee9c47');
      for(const x of [-2,0,2])box(x,-2,.7,1.6,cream);
  }
}

// Keep the goods, roof and live valance at one depth. Cache the static
// painting at the same density as the other small waterfront structures.
const stalls=new Map<Goods,HTMLCanvasElement>();
export function drawStall(c:Brush,stall:Stall){
  let image=stalls.get(stall.goods);
  if(!image){
    image=document.createElement('canvas');
    image.width=36*3;
    image.height=40*3;
    const g=image.getContext('2d')!;
    g.scale(3,3);
    g.translate(18,36);
    paintStall(g,stall);
    stalls.set(stall.goods,image);
  }
  c.drawImage(image,-18,-36,36,40);
}

const awning=-18;
function paintStall(c:Brush,{goods,x,style}:Stall){
  const {box,oval}=tools(c);
  const [base,trim,gold]=finishes[style],dye=colors[goods];
  c.save();
  oval(0,0,16,2, '#29163050');
  box(-15,awning-3,30,-awning+3,ink);
  for(let i=-14;i<14;i+=4)box(i,awning,3.5,-awning-5,base);
  for(const u of [-15,13]){
    box(u,awning,2,-awning-1,'#975639');box(u,awning,.6,-awning-1,gold);
  }
  box(-15,-7,30,7,ink);
  box(-15,-7,30,1,gold);
  for(const u of [-9,0,9]){
    box(u-4,-5,8,4,trim);
    box(u-3,-4,6,2,dye);
    box(u-1,-4,2,.7,gold);
    if(goods==='flowers'){
      pot(c,u,-6,8,'flower',x+u);
    }else{
      box(u-4,-9,8,3,style==='coast'?'#b9eff0':'#b47847');
      c.save();c.translate(u,-9);c.rotate(u*.018);product(c,goods);c.restore();
    }
  }
  c.translate(0,awning+2);
  switch(goods){
    case 'scallop': case 'flowers':
      cupola(c,0,0,16,13,'#fff5dc',dye,ink,gold);break;
    case 'crab': case 'grapes': case 'squid':
      crown(c,-17,-14,34,14,dye,gold);break;
    case 'salmon': case 'carrot': case 'melon':
      box(-14,-12,28,12,ink);
      box(-13,-11,26,10,trim);
      ledge(c,-17,0,34,3,dye,gold);
      ledge(c,-11,-12,22,3,trim,gold);break;
    default: gable(c,-17,-14,34,15,dye,base,'#cd814a',cream);
  }
  // The badge ends half a unit above the top of the striped fabric.
  c.translate(0,-7.5);
  oval(0,0,6,5,ink);
  oval(0,0,5.4,4.4,gold);
  oval(0,0,4.8,3.9,base);
  product(c,goods);
  c.restore();
}

export function stallMotion(c:Brush,{x,y,goods,style}:Stall,t:number,night:number){
  const {box}=tools(c);
  const wind=t*2.7+x*.07+y;
  for(let i=0;i<7;i++){
    // A single strip from the fascia to the swinging hem avoids a
    // sampling seam between the cached and animated portions.
    const length=1.6+.65*Math.sin(wind+i*.72);
    box(-16+i*4.5,awning-2,4.6,length+2,i%2?cream:colors[goods]);
    box(-16+i*4.5,awning+length,4.6,.45,'#f3bf6b');
  }
  for(const side of [-1,1]){
    c.save();
    c.translate(side*13,awning);
    c.rotate(.12*Math.sin(wind+side*.4));
    c.scale(.29,.29);
    pendant(c,style,-1,5,night>.2);
    c.restore();
  }
}

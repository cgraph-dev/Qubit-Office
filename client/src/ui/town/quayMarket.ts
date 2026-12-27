import { silhouette } from '../../art/town/silhouette';
import { crown, cupola, gable, ledge } from '../../art/town/roofForms';
import { finishes } from '../../world/layout/roomStyle';
import { pendant } from '../../world/render/architectureDetails';
import { tools } from '../../world/render/drawingTools';
import { returnWall, roofFixture } from './blockDepth';
import { windowFrame } from './windowFrame';
import { displayGlazing } from './facadeGlass';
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
    image.width=36*5;
    image.height=40*5;
    const g=image.getContext('2d')!;
    g.scale(5,5);
    g.translate(18,36);
    paintStall(g,stall);
    stalls.set(stall.goods,image);
  }
  c.drawImage(image,-18,-36,36,40);
}

const awning=-20;
const rearGlass=displayGlazing('shop',8,6);
function paintStall(c:Brush,{goods,x,style}:Stall){
  const {box,oval}=tools(c);
  const [base,trim,gold]=finishes[style],dye=colors[goods];
  const seafood=style==='coast';
  c.save();
  oval(-1,0,16,2.4,'#29163060');
  returnWall(c,14,-23,0,3,1.875,gold,0,[]);
  box(-15,-23,29,23,ink);
  box(-14,-21,27,19,base);
  for(const u of [-12.5,-4,4.5]){
    windowFrame(c,'shop',u,-17.5,8,6,(a,b,w,h)=>{
      box(a,b,w,h,seafood?'#37748c':'#855348');
      box(a,b,w,h*.5,seafood?'#7fcadb':'#ecaa72');
      box(a+.25,b,w*.3,h,'#faefc955');
    });
  }
  for(const u of [-15,12.5]){
    box(u,-21,2.4,20,ink);
    box(u+.45,-20,1.3,18,'#995d42');
    box(u+.45,-20,.45,18,gold);
    box(u,-5,2.4,4,trim);
  }
  // Hardwood case with a cool zinc lip on the fish row, oak on the south row.
  box(-15,-8,30,8,ink);
  for(let i=0;i<10;i++){
    box(-14+i*2.85,-6,2.6,4.6,i%2?trim:base);
    box(-14+i*2.85,-6,.45,4.6,'#ffe7aa5c');
  }
  box(-14,-1.7,28,.65,gold);
  for(const [j,u] of [-9,0,9].entries()){
    box(u-4.1,-10,8.2,4,ink);
    box(u-3.6,-9.6,7.2,3,seafood?'#7cb3c7':'#be7444');
    if(goods==='flowers')pot(c,u,-7,7,'flower',x+u);
    else for(const [dx,dy,k] of [[-1.6,-10,.55],[1.6,-10,.52],[0,-8.5,.7]]){
      c.save();c.translate(u+dx,dy);c.scale(k,k);c.rotate((j-1)*.27+dx*.2);
      product(c,goods);c.restore();
    }
    box(u-3.7,-8,7.4,1.4,seafood?'#c5f2ee':'#ffc786');
    box(u-1.7,-6.5,3.4,2.1,ink);
    box(u-1,-6,2,.65,cream);
    box(u-3.5,-4,7,1,dye);
  }
  c.translate(0,awning+1);
  switch(goods){
    case 'scallop': case 'flowers':
      cupola(c,0,0,15,13,'#fff5dc',dye,ink,gold);break;
    case 'crab': case 'grapes': case 'squid':
      crown(c,-16,-14,32,14,dye,gold);break;
    case 'salmon': case 'carrot': case 'melon':
      roofFixture(c,-15,0,29,10,3,trim,gold);
      roofFixture(c,-10,-10,20,3,3,dye,cream);
      for(const u of [-12,8])for(let i=0;i<3;i++)box(u,-8+i*1.6,4,.8,ink);
      break;
    default: gable(c,-16,-14,32,15,dye,base,'#cd814a',cream);
  }
  ledge(c,-17,0,34,2,trim,gold);
  c.translate(0,-8);
  oval(0,0,6,5,ink);
  oval(0,0,5.4,4.4,gold);
  oval(0,0,4.8,3.9,base);
  product(c,goods);
  c.restore();
}

export function stallMotion(c:Brush,{x,y,goods,style}:Stall,t:number,night:number){
  const {box}=tools(c);
  const wind=t*2.7+x*.07+y;
  for(const u of [-12.5,-4,4.5])rearGlass(c,u,-17.5,t+x*.1,night*.54);
  for(let i=0;i<7;i++){
    const length=1.6+.45*Math.sin(wind+i*.72),u=-16+i*4.5;
    const cloth=i%2?cream:colors[goods];
    box(u,awning-2,4.6,length+2,cloth);
    box(u,awning-.35,4.6,.6,'#31183266');
    box(u+.4,awning+length,3.8,.65,cloth);
    box(u+.4,awning+length+.45,3.8,.35,'#f3bf6b');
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

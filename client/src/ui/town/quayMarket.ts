import { farmStalls } from './reservePlan';
import { groundPitch } from '../../art/town/projection';
import { shelterOptics } from './streetOptics';
import { lamp } from './lamplight';
import { marketAisle, marketSites } from './southBeachPlan';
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
type Goods = typeof catchRow[number] | typeof gardenRow[number] | 'tomato' | 'pear' | 'radish' | 'lemon' | 'aubergine' | 'pepper';
const harvest:Partial<Record<Goods,readonly Goods[]>>={
  citrus:['lemon','citrus','pear'], carrot:['radish','carrot','pepper'],
  grapes:['pear','grapes','aubergine'], melon:['tomato','melon','lemon'],
};
const colors:Record<Goods,string>={
  tomato:'#ca4241',pear:'#a1bc42',radish:'#db4d79',lemon:'#fbce44',aubergine:'#804793',pepper:'#ea522a',
  mackerel:'#147782',crab:'#bd4148',scallop:'#7c528c',salmon:'#315784',prawn:'#b34d36',squid:'#435090',
  citrus:'#bc6729',carrot:'#40794e',grapes:'#82466e',melon:'#236e65',flowers:'#b13e66',bread:'#824029',
};
export const quayStalls = [
  ...catchRow.map((goods,i)=>({goods,x:770+i*38,y:702,style:'coast' as const})),
  ...gardenRow.map((goods,i)=>({goods,x:770+i*38,y:757,style:goods==='bread'?'hearth' as const:'grove' as const})),
];
// Sprite, moving awning, light and DOM tray share a single local transform.
export const beachCounters=marketSites.map((centre,i)=>[-1,0,1].map((offset,j)=>({
  ...quayStalls[3*i+j],x:centre+46*offset,y:marketAisle-16,scale:1.13,
})));
// The sprite, pedestrian mask, pendant lights and interactive trays all
// originate at the centre of the sill. Keep venue-specific pick IDs stable.
export const marketCounters=[
  ...quayStalls.map(s=>({...s,scale:1,market:'quay'})),
  ...beachCounters.flat().map(s=>({...s,market:'beach'})),
  ...farmStalls.map(([x,y],i)=>({...quayStalls[i+6],x,y,scale:1,market:'farm'})),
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
    case 'pear': case 'tomato': case 'lemon': case 'pepper': case 'radish': case 'aubergine': {
      const paths={
        pear:'M-1 -2Q0 -4 1 -2C1 0 4 1 2 3H-2Q-4 1 -1 -2Z',
        tomato:'M0 -2C4 -4 5 3 0 3S-4 -4 0 -2Z',
        lemon:'M-4 1Q-1 -4 4 -1Q2 4 -4 1Z',
        pepper:'M-4 3Q-1 1 0 -2Q4 -4 3 0Q1 3 -4 3Z',
        radish:'M0 3Q-5 -2 0 -2Q5 -2 0 3Z',
        aubergine:'M-3 2Q-4 0 1 -2Q5 -2 2 2Q0 4 -3 2Z',
      };
      shape(paths[goods],colors[goods]);
      const stem=goods==='pepper'||goods==='aubergine'?2:0;
      oval(stem,-2,1.35,.7,'#5a9a44');
      oval(stem-.6,-2.7,.6,.85,'#b1da54');
      oval(stem-1,-.4,.65,.45,'#fff5b4');
      break;
    }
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
function stallImage(stall:Stall){
  let image=stalls.get(stall.goods);
  if(!image){
    image=document.createElement('canvas');
    image.width=36*5;
    image.height=40*5;
    const g=image.getContext('2d', { willReadFrequently: true })!;
    g.scale(5,5);
    g.translate(18,36);
    paintStall(g,stall);
    stalls.set(stall.goods,image);
  }
  return image;
}

export function stallLayer(stall:typeof marketCounters[number]):import('./frontage').StreetLayer {
  const {scale}=stall;
  const x=2*stall.x,y=2*stall.y,s=2*scale;
  return {x,y,extent:{halfWidth:18*s,above:36*s,below:4*s},
    occluder:{
      get source(){return stallImage(stall);},
      left:x-18*s,top:(y-36*s)*groundPitch,width:36*s,height:40*s*groundPitch,
    },
    groundPass:shelterOptics(x,y,36*s,36*s,24,()=>stallImage(stall),4*s),
    paint(c,t,_doors,n=0){
      c.save();
      c.translate(x,y);
      c.scale(s,s);
      c.drawImage(stallImage(stall),-18,-36,36,40);
      stallMotion(c,stall,t,n);
      c.restore();
    },
    glow(c,t,n){
      for(const side of [-1,1]){
        const swing=.12*Math.sin(t*2.7+stall.x*.07+stall.y+side*.4);
        lamp(c,x+s*(side*13-1.6*Math.sin(swing)),y-16.5*s,11*s,n*.72);
      }
    },
  };
}

const awning=-20;
const rearGlass=displayGlazing('shop',8,6);
function paintStall(c:Brush,{goods,x,style}:Stall){
  const {box,oval}=tools(c);
  const [base,trim,gold]=finishes[style],dye=colors[goods];
  const seafood=style==='coast';
  c.save();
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
    const item=trayGoods(goods,j);
    box(u-4.1,-10,8.2,4,ink);
    box(u-3.6,-9.6,7.2,3,seafood?'#7cb3c7':'#be7444');
    if(goods==='flowers')pot(c,u,-7,7,'flower',x+u);
    else for(const [dx,dy,k] of [[-1.6,-10,.55],[1.6,-10,.52],[0,-8.5,.7]]){
      c.save();c.translate(u+dx,dy);c.scale(k,k);c.rotate((j-1)*.27+dx*.2);
      product(c,item);c.restore();
    }
    box(u-3.7,-8,7.4,1.4,seafood?'#c5f2ee':'#ffc786');
    box(u-1.7,-6.5,3.4,2.1,ink);
    box(u-1,-6,2,.65,cream);
    box(u-3.5,-4,7,1,dye);
    for(const side of [-1,1]){
      box(u+side*3.1-.35,-8,.7,1.45,'#87512f');
      box(u+side*3.1-.2,-7.7,.4,.45,cream);
    }
    if(harvest[goods]){
      oval(u,-4.1,2.1,.45,'#130d2566');
      box(u-2,-6.8,4,2.3,'#ffecb3');
      box(u-1.6,-6.4,3.2,1.5,'#173c3f');
      for(let k=0;k<=j;k++)box(u-1.25+k,-6,.6,.85,'#ffe899');
    }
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


export function trayGoods(goods:Stall['goods'],index:number):Goods {
  return harvest[goods]?.[index] ?? goods;
}

// Local, reversible sampling. No currency, agent inventory or simulation state.
export function toggleTray(mask:number,index:number){
  return mask ^ (1 << index);
}

export function mountQuayCounters(world:HTMLElement,width:number,height:number,
  focus?:(x:number,y:number)=>void){
  for(const {x,y,goods,scale,market} of marketCounters){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.counter=market==='quay'?goods:market+'-'+goods;
    button.dataset.market=market;
    const basket=document.createElement('canvas');
    basket.width=240;basket.height=96;
    basket.setAttribute('aria-hidden','true');
    Object.assign(button.style,{
      left:(x-13.5*scale)*200/width+'%',top:(y-14*scale)*200/height+'%',
      width:27*scale*200/width+'%',height:14*scale*200/height+'%',
    });
    let mask=0;
    const names=[0,1,2].map(i=>trayGoods(goods,i));
    const refresh=()=>{
      const picked=names.filter((_,i)=>mask&(1<<i));
      button.title=names.join(' · ')+'  🧺 '+picked.length+'/3';
      button.setAttribute('aria-label',button.title+(mask?' — '+picked.join(', '):''));
      basket.hidden=!mask;
      if(!mask)return;
      const c=basket.getContext('2d')!;
      c.setTransform(8,0,0,8,0,0);
      c.clearRect(0,0,30,12);
      const {box}=tools(c);
      box(1,1,28,10,ink);box(1.5,1.5,27,9,'#28525c');
      for(let i=0;i<3;i++){
        const mid=6+i*9;
        box(mid-4,2,8,6.5,'#14283d');
        if(mask&(1<<i)){
          c.save();c.translate(mid,5.5);c.scale(.87,.87);product(c,names[i]);c.restore();
        }
        box(mid-4,8,8,2,'#ac5934');box(mid-4,8,8,.75,'#ffd289');
        for(const dx of [-3,0,3])box(mid+dx,8.5,.45,1.5,'#f1bc72');
      }
    };
    button.onfocus=()=>{
      if(button.matches(':focus-visible'))focus?.(2*x,2*(y-12*scale));
    };
    button.onclick=e=>{
      const rect=button.getBoundingClientRect();
      const tray=e.detail?Math.max(0,Math.min(2,Math.floor(3*(e.clientX-rect.left)/rect.width))):0;
      mask=e.detail?toggleTray(mask,tray):mask===7?0:mask|(mask+1);
      refresh();
    };
    button.onkeydown=e=>{
      if(e.key==='Escape'&&mask){
        e.preventDefault();
        e.stopPropagation();
        mask=0;
        refresh();
      }
    };
    refresh();
    button.append(basket);
    world.append(button);
  }
}

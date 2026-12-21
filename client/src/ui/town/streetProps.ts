import { regionalTree } from './biomes';
import { silhouette } from '../../art/town/silhouette';
import { bed } from '../../art/town/horticulture';

// Drawing extents and collision clearances use logical units. The cached
// canvases can carry denser artwork without growing into adjacent lanes.
const anchors = {
  tree:[36,48,18,45], pine:[28,48,14,45], lamp:[10,36,5,34],
  bush:[22,16,11,14], flowers:[30,20,15,18], rock:[16,14,8,11], parasol:[32,34,16,29],
} as const;
export type StreetProp = keyof typeof anchors;
const ink='#242437', gold='#ffc56a', light='#fff5cf';
const cache = new Map<string,HTMLCanvasElement>();

export function streetProp(kind:StreetProp,x:number,y:number,seed=0) {
  const [width,height,ax,ay]=anchors[kind];
  if(kind==='tree'||kind==='pine'){
    const canvas=regionalTree({canvas:{width,height},ax,ay},kind==='pine',x,y);
    return {canvas,width,height,ax,ay};
  }
  const variation=Math.abs(Math.floor(seed))%4;
  const key=kind+variation;
  let canvas=cache.get(key);
  if(!canvas){
    canvas=document.createElement('canvas');
    canvas.width=width*4;
    canvas.height=height*4;
    const c=canvas.getContext('2d')!;
    c.scale(4,4);
    c.translate(ax,ay);
    const r=(u:number,v:number,w:number,h:number,color:string)=>{
      c.fillStyle=color;c.fillRect(u,v,w,h);
    };
    c.fillStyle='#1921374c';
    c.beginPath();c.ellipse(0,0,ax*.88,1.6,0,0,Math.PI*2);c.fill();
    if(kind==='lamp'){
      r(-1.35,-23,2.7,23,ink);r(-.65,-22,.65,20,'#899eb1');
      silhouette(c,'M-4 0V-2H-3L-2 -7H2L3 -2H4V0Z','#3f485b',ink);
      silhouette(c,'M-4 -29H4L2 -20H-2Z',gold,ink,1.3);
      silhouette(c,'M-3 -28H-.5V-21H-1.6Z',light);
      silhouette(c,'M-5 -29L0 -33L5 -29Z','#536c82',ink);
      r(-.7,-34,1.4,2,gold);r(-2,-19,4,1,gold);r(-3,-3,6,.7,gold);
    }else if(kind==='parasol'){
      const shade=['#ba4140','#14666c','#414792','#bd601f'][variation];
      r(-1,-18,2,18,'#854237');r(-1,-16,.6,15,'#fcdb8c');
      for(let j=0;j<6;j++){
        const a=-15+j*5;
        silhouette(c,'M0 -27Q'+a+' -23 '+a+' -15q2.5 4 5 0Q'+(a+5)+' -23 0 -27Z',j%2?light:shade,ink,.5);
        r(a+1,-14,3,1,j%2?'#deac76':shade);
      }
      r(-1,-29,2,3,gold);
    }else if(kind==='rock'){
      c.scale(variation%2?-1:1,1);
      silhouette(c,'M-7 -2L-5 -8L1 -10L6 -7L7 -1L0 1Z','#666377',ink);
      silhouette(c,'M-5 -7L0 -9L5 -7L2 -4L-3 -4Z','#c6bdab');
      silhouette(c,'M-6 -2L-4 -6L-2 -3L2 -4L0 -1Z','#a39ca0');
      r(2,-3,4,1,'#697849');r(4,-4,2,1,'#adbd70');
    }else if(kind==='flowers'){
      bed(c,-15,0,30,variation);
    }else{
      const tones=['#95c957','#79b68c','#91ba48','#56b394'];
      silhouette(c,'M-10 -2Q-11 -7 -7 -8Q-6 -13 -2 -11Q2 -15 5 -10Q10 -10 9 -5L10 -2L6 0H-6Z','#205847','#163443',1);
      for(const [u,v] of [[-5,-6],[0,-9],[5,-6],[-1,-4]]){
        c.save();c.translate(u,v);
        silhouette(c,'M-4 1Q-6 -3 -2 -2Q-1 -5 1 -2Q6 -3 4 1L0 3Z','#418858');
        silhouette(c,'M-4 0Q-2 -4 0 -1L1 -3L3 -1L0 1Z',tones[variation]);
        if(variation!==2){
          r(-1,-1,3,1,variation===1?'#f998ab':light);
          r(0,-2,1,3,variation===1?'#ffd3cd':gold);
        }
        c.restore();
      }
    }
    cache.set(key,canvas);
  }
  return {canvas,width,height,ax,ay};
}

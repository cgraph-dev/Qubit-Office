import { tools } from '../../world/render/drawingTools';
import { motif } from '../../world/render/districtArt';
import { finishes } from '../../world/layout/roomStyle';
import { regionalTree } from './biomes';
import { silhouette } from '../../art/town/silhouette';
import { bed } from '../../art/town/horticulture';

// Drawing extents and collision clearances use logical units. The cached
// canvases can carry denser artwork without growing into adjacent lanes.
const anchors = {
  tree:[36,48,18,45], pine:[28,48,14,45], lamp:[10,36,5,34],
  bush:[22,16,11,14], flowers:[30,20,15,18], wildflowers:[26,16,13,14], rock:[16,14,8,11], parasol:[32,34,16,29],
} as const;
export type StreetProp = keyof typeof anchors;
const ink='#242437', gold='#ffc56a', light='#fff5cf';
const cache = new Map<string,HTMLCanvasElement>();

export function streetProp(kind:StreetProp,x:number,y:number,seed=0,irrigated=false) {
  const [width,height,ax,ay]=anchors[kind];
  if(kind==='tree'||kind==='pine'){
    const canvas=regionalTree({canvas:{width,height},ax,ay},kind==='pine',x,y,irrigated);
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
    const { box: r } = tools(c);
    c.fillStyle='#1921374c';
    c.beginPath();c.ellipse(0,0,ax*.88,1.6,0,0,Math.PI*2);c.fill();
    if(kind==='lamp'){
      r(-1.35,-23,2.7,23,ink);r(-.65,-22,.65,20,'#899eb1');
      silhouette(c,'M-4 0V-2H-3L-2 -7H2L3 -2H4V0Z','#3f485b',ink);
      if(variation===1){
        silhouette(c,'M-4 -28L0 -33L4 -28V-22L0 -19L-4 -22Z','#a0effa',ink);
        r(-3,-29,6,1,ink);r(-3,-23,6,1,ink);r(-.6,-30,1,9,light);
      }else if(variation===2){
        r(-5,-28,10,7,ink);r(-4,-27,8,5,light);r(-5,-29,10,2,'#326574');
        for(const x of [-3,0,3])r(x,-27,.6,5,'#b9824b');
      }else if(variation===3){
        silhouette(c,'M-4 -26Q-4 -33 0 -33Q4 -33 4 -26Q4 -21 0 -20Q-4 -21 -4 -26Z','#f9986e',ink);
        for(const y of [-30,-27,-24])r(-3,y,6,.8,light);
        r(-2,-21,4,2,'#764340');
      }else{
      silhouette(c,'M-4 -29H4L2 -20H-2Z',gold,ink,1.3);
      silhouette(c,'M-3 -28H-.5V-21H-1.6Z',light);
      silhouette(c,'M-5 -29L0 -33L5 -29Z','#536c82',ink);
      r(-.7,-34,1.4,2,gold);}
      r(-1.7,-16,3.4,1,gold);
      r(-1.7,-15,3.4,.6,light);
      r(-1,-6,2,2,gold);
      r(-2,-19,4,1,gold);r(-3,-3,6,.7,gold);
    }else if(kind==='parasol'){
      const shade=['#ba4140','#14666c','#414792','#bd601f'][variation];
      r(-1,-18,2,18,'#854237');r(-1,-16,.6,15,'#fcdb8c');
      if(variation===1){
        silhouette(c,'M-14 -14L-9 -24H9L14 -14Z',shade,ink);
        for(let x=-10;x<14;x+=8)r(x,-17,4,3,light);
      }else if(variation===2){
        silhouette(c,'M-15 -16Q0 -37 15 -16L9 -13L2 -16L-6 -13Z',shade,ink);
        silhouette(c,'M-5 -14Q-4 -22 0 -26Q5 -20 7 -14Z',light);
      }else if(variation===3){
        silhouette(c,'M-14 -16L0 -28L14 -16L7 -14L0 -16L-7 -14Z',shade,ink);
        silhouette(c,'M-7 -14L0 -28L0 -16Z',light);
      }else for(let j=0;j<6;j++){
        const a=-15+j*5;
        silhouette(c,'M0 -27Q'+a+' -23 '+a+' -15q2.5 4 5 0Q'+(a+5)+' -23 0 -27Z',j%2?light:shade,ink,.5);
        r(a+1,-14,3,1,j%2?'#deac76':shade);
      }
      r(-1,-29,2,3,gold);
      r(-2,-14,4,1,gold);
      r(-2,-2,4,2,ink);
      c.save();
      c.scale(.72,.72);
      motif(c,'coast',-3.5,-31,light);
      c.restore();
    }else if(kind==='rock'){
      if(variation===2){
        silhouette(c,'M-7 0L-6 -5L-2 -10L1 -10L3 -5L6 -6L7 0Z','#626c7d',ink);
        silhouette(c,'M-6 -5L-2 -10L0 -10L-2 -4Z','#c6bdab');
        r(3,-5,2,1,'#b1ce79');
      }else if(variation===3){
        silhouette(c,'M-7 -1L-6 -6L2 -7L7 -4L6 0Z','#7e6a62',ink);
        silhouette(c,'M-6 -6L2 -7L5 -5L-3 -4Z','#e7c398');
        r(-4,-2,7,.8,'#b3c470');
      }else if(variation===1){
        // A split basalt outcrop with a smaller tide-worn stone.
        silhouette(c,'M-7 -1L-6 -6L-3 -8L0 -7L2 -3L4 -5L7 -4L7 0L-4 1Z','#4a5269',ink);
        silhouette(c,'M-6 -6L-3 -8L0 -7L-2 -4Z','#a7bbbe');
        silhouette(c,'M-6 -6L-2 -4L-3 -1L-7 -1Z','#7c8799');
        silhouette(c,'M1 -1L4 -5L7 -4L5 -2Z','#baa99d');
        r(-1,-3,1,.6,'#ddcc9d');r(4,-1,2,.6,'#a5bb70');
      }else{
      silhouette(c,'M-7 -2L-5 -8L1 -10L6 -7L7 -1L0 1Z','#666377',ink);
      silhouette(c,'M-5 -7L0 -9L5 -7L2 -4L-3 -4Z','#c6bdab');
      silhouette(c,'M-6 -2L-4 -6L-2 -3L2 -4L0 -1Z','#a39ca0');
      r(2,-3,4,1,'#697849');r(4,-4,2,1,'#adbd70');
      }
      silhouette(c,'M-6 -1L-4 -4L-1 -3L1 -1L-1 0Z','#48734d');
      r(-4,-3,1.5,1,'#bbd87c');
      r(-1,-2,1,1,'#87b56a');
    }else if(kind==='wildflowers'){
      // Irregular tussocks share the meadow colours. Keep the stalks and
      // petals inside the same clearance envelope used by the forest.
      const petal=['#fff5cf','#f8baca','#dabaff','#ffd56e'][variation];
      for(const [i,x] of [-7,3,8,-2,-10,5,0].entries()){
        const base=-((i*3+variation)%4);
        const h=3+((i*5+variation*3)%6);
        const lean=(i+variation)%2?1:-1;
        r(x-.5,base-h,1,h+1,'#224c40');
        r(x+Math.min(0,lean),base-h,1.5,1.5,'#488348');
        for(const side of [-1,1]){
          r(x+side*1.25-1,base-1.6,2,1.8,'#34653a');
          r(x+side*1.65-1,base-2.4,1.8,1.3,side===lean?'#8fbd50':'#669947');
        }
        const u=x+lean,v=base-h;
        r(u-1.6,v-.4,3.2,1.8,'#734353');
        r(u-1.8,v-.8,3.6,1.6,petal);
        r(u-.8,v-1.7,1.6,3,petal);
        r(u-.55,v-.5,1.1,1.2,'#ee913e');
        r(u-.6,v-1.6,1,.65,'#fffada');
      }
    }else if(kind==='flowers'){
      bed(c,-15,0,30,variation);
      const [edge,panel,trim,inlay]=finishes.grove;
      r(-4,-6,8,6,edge);
      r(-3.5,-5.5,7,5,trim);
      r(-3,-5,6,4,panel);
      c.save();
      c.scale(.6,.6);
      motif(c,'grove',-3.5,-8.5,inlay);
      c.restore();
    }else{
      const {oval}=tools(c);
      const leaf=(x:number,y:number,angle:number,tone:string)=>{
        c.save();c.translate(x,y);c.rotate(angle);
        silhouette(c,'M0 0Q-1 -3 4 -3Q4 0 0 0Z',tone,'#185343',.35);
        silhouette(c,'M0 0L3 -2L1.5 -.5Z','#f0f7a887');
        c.restore();
      };
      if(variation===0){
        // Low white star jasmine.
        silhouette(c,'M-10 -2Q-10 -7 -6 -6Q-5 -11 0 -9Q6 -11 7 -6Q10 -6 10 -2L5 0H-6Z','#205847',ink);
        for(let i=0;i<5;i++){
          const x=i*3.4-7,y=-3-3*Math.sin(i*.8);
          leaf(x,y,0,'#83ba48');leaf(x,y,2.1,'#58924b');
          for(let k=0;k<5;k++)oval(x+Math.cos(k*1.257),y+Math.sin(k*1.257),.78,.68,light);
          oval(x,y,.55,.55,gold);
        }
      }else if(variation===1){
        // Camellias on three asymmetric tiers.
        silhouette(c,'M-9 -1Q-11 -7 -5 -8Q-4 -14 2 -12Q6 -11 5 -7Q11 -7 9 -2L4 0Z','#214c43',ink);
        for(const [x,y] of [[-5,-5],[0,-9],[5,-4],[0,-3]]){
          leaf(x,y,-.1,'#66a368');leaf(x,y,-1.7,'#91be73');
          oval(x,y,2.25,2,'#ac3859');oval(x-.3,y-.55,1.9,1.4,'#ff93ad');
          oval(x+.2,y,.9,.9,'#dc526a');oval(x-.25,y-.35,.55,.5,'#fff5c3');
        }
      }else if(variation===2){
        // A fan of pointed agave leaves, with the youngest blades upright.
        for(let i=-4;i<=4;i++){
          c.save();c.rotate(i*.325);
          const h=13-Math.abs(i);
          c.scale(1,h/13);
          silhouette(c,'M0 0Q-3 -5 0 -13Q3 -6 0 0Z',i%2?'#318573':'#76b456',ink,.45);
          silhouette(c,'M0 -1L0 -12L1 -6Z','#c6dc80');
          c.restore();
        }
      }else{
        // Berry hedge with a flat clipped crown.
        silhouette(c,'M-10 -1V-7L-8 -9H6L10 -6V-1Z','#215347',ink);
        silhouette(c,'M-10 -7L-8 -9H6L9 -6H-7Z','#93c562');
        for(const x of [-7,-2,3]){
          leaf(x,-3,.1,'#509761');leaf(x+2,-4,-1.8,'#75ae69');
          oval(x,-4,1,1,'#f88741');oval(x+1.5,-3,.9,.9,'#ffbf57');
          r(x-.5,-4.6,.6,.6,light);
        }
      }
    }
    cache.set(key,canvas);
  }
  return {canvas,width,height,ax,ay};
}

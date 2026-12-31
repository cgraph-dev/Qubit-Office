import { streetCover } from './trackedWalker';
import { shelterOptics } from './streetOptics';
import { bed } from '../../art/town/horticulture';
import { gable, cupola } from '../../art/town/roofForms';
import { silhouette } from '../../art/town/silhouette';
import { tools } from '../../world/render/drawingTools';
import { sconce } from './facadeGlass';
import type { StreetLayer } from './frontage';
import { lamp } from './lamplight';

const sites=[
  {kind:'bell',x:2871,base:524,post:17,rise:26,half:23,roof:16},
  {kind:'island',x:3538,base:244,post:20,rise:22,half:29,roof:18},
] as const;
type Site=typeof sites[number];

// Keep open air between the posts. Cache only the fixed joinery, with
// headroom for the lantern dome and side clearance for the post feet.
function pavilionShell({kind,post,rise,half,roof}:Site){
  const width=half*2+4,height=rise+roof+10;
  const canvas=document.createElement('canvas');
  canvas.width=width*3;
  canvas.height=height*3;
  const c=canvas.getContext('2d')!;
  c.scale(3,3);
  c.translate(width/2,height-3);
  const {box}=tools(c);
  const bell=kind==='bell';
  const gold='#efbb74',ink='#302639';
  for(const d of [-1,1]){
    const x=d*post;
    box(x-2.5,-rise,5,rise,ink);
    box(x-2,-rise,3.5,rise-1,bell?'#803743':'#653737');
    box(x-1.6,-rise,1,rise-2,'#de8654');
    box(x-3,-4,6,4,ink);
    box(x-3,-4,6,1,gold);
    box(x-2,-3,4,2,'#8e7770');
    silhouette(c,'M'+x+' '+(-rise+8)+'v-8h'+(-d*8)+'Z','#ab623b',ink,.65);
  }
  box(-post-4,-rise,post*2+8,3,ink);
  box(-post-3,1-rise,post*2+6,.65,gold);
  if(!bell)cupola(c,0,5-rise-roof,11,9,'#8bd7c9','#387d7b','#254358','#ffcf71');
  gable(c,-half,-rise-roof,2*half,roof,bell?'#566285':'#347684','#26324e','#be7752',gold);
  return {canvas,width,height};
}

export function gardenPavilions():StreetLayer[]{
  return sites.map(site=>{
    const {x,base,post,rise,kind}=site;
    const mount=3-rise,lightY=-rise/2;
    const {canvas,width,height}=pavilionShell(site);
    function detail(c:CanvasRenderingContext2D,t:number){
      if(kind==='island'){
        bed(c,-12,3,24,2);
      }else{
        const {box,oval}=tools(c);
        c.translate(0,mount);
        c.rotate(.065*Math.sin(t*1.5));
        silhouette(c,'M-2 -1H2V3Q9 3 9 13L11 17H-11L-9 13Q-9 3 -2 3Z','#c39552','#302639');
        box(-7,9,3,6,'#ffd991');
        box(-9,15,18,1,'#ffcb71');
        oval(0,18,2.5,1.7,'#432d36');
      }
    }
    // A solid rectangle would also reveal people through the open sides.
    // Composite the swinging bell only when a walker touches the pavilion.
    let mask:CanvasRenderingContext2D|undefined;
    const cover=streetCover(2*x,2*base,width*2,(height-3)*2,6,()=>canvas);
    const animatedSource=(t:number)=>{
      if(!mask){
        const image=document.createElement('canvas');
        image.width=canvas.width;
        image.height=canvas.height;
        mask=image.getContext('2d')!;
      }
      mask.clearRect(0,0,canvas.width,canvas.height);
      mask.drawImage(canvas,0,0);
      mask.save();
      mask.scale(3,3);
      mask.translate(width/2,height-3);
      detail(mask,t);
      mask.restore();
      return mask.canvas;
    };
    return {
      x:2*x,y:2*base,
      extent:cover.extent,occluder:{...cover.occluder,animatedSource},
      groundPass:shelterOptics(2*x,2*base,2*width,2*(height-3),kind==='bell'?22:14,()=>canvas,6),
      paint(c,t,_doors,n=0){
        c.save();
        c.translate(2*x,2*base);
        c.scale(2,2);
        c.drawImage(canvas,-width/2,3-height,width,height);
        for(const d of [-1,1])sconce(c,d*post,lightY,n);
        detail(c,t);
        c.restore();
      },
      glow(c,_t,n){
        for(const d of [-1,1])lamp(c,2*(x+d*post),2*(base+lightY),14,n*.48);
      },
    };
  });
}

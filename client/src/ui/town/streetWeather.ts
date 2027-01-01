import {wet} from './wetPixels';

type Point={x:number;y:number};
type C=CanvasRenderingContext2D;

// Reuse the already flattened street paths. Outbound and return lanes often
// share pavement, so reject nearby samples even across path boundaries.
export function rainSites(paths:readonly (readonly Point[])[]){
  const sites:Point[]=[];
  const bins=new Map<number,Point[]>();
  for(const path of paths){
    for(let i=12;i<path.length;i+=34){
      const {x,y}=path[i],key=Math.floor(x/24)+8192*Math.floor(y/24);
      let near=false;
      for(let j=-1;j<=1&&!near;j++)for(let k=-1;k<=1&&!near;k++)
        near=!!bins.get(key+j*8192+k)?.some(p=>(p.x-x)**2+(p.y-y)**2<24**2);
      if(near)continue;
      const p={x,y};
      sites.push(p);
      const cell=bins.get(key);
      if(cell)cell.push(p);else bins.set(key,[p]);
    }
  }
  return sites;
}

export function streetFlurry(c:C,mode:string,x:number,y:number,path:boolean,time:number,night:number){
  const phase=time+Math.abs(x*.079+y*.137)%4;
  const span=path?.46:.64;
  if(mode==='rain'||mode==='snow')wet(c,mode,x,y,phase,span,.52+.45*night);
  else if(mode==='leaves')wet(c,'falling-leaves',x,y,phase,span,.92);
  else if(mode==='fireflies'&&path)wet(c,'fireflies',x,y,phase,.78,.55+.45*night);
}

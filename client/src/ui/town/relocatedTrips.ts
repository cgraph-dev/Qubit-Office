import type { View } from '../cityResume';
import { lots, routeBetween, walking } from './harbor';
import { lakeHomes } from './stadiumPlan';

// Old gate positions are in plan units. Saved walkers and routes use world units.
// Resolve by physical endpoint because earlier saves sometimes named the next leg.
const moved = new Map<string,{x:number;y:number}>();
const renamed = new Map<string,string>();
for(const [site,x,y] of [
  ['cave',1124,108],['dungeon',2748,672],['castle',2748,512],['cemetery',2660,580],
] as const){
  const [a,b]=lots[site];
  moved.set([2*x,2*y].join(),{x:a,y:b});
}
const homes=[...lakeHomes].sort((a,b)=>a.x-b.x);
[4956,5024,5092,5948,6016,6084].forEach((old,i)=>{
  const {x,y}=homes[i];
  moved.set([2*old,1048].join(),{x:2*x,y:2*y});
  renamed.set('home/'+old+'/524','home/'+x+'/'+y);
});

function position(x:number,y:number){
  const gate=moved.get([x,y].join());
  if(gate)return gate;
  // A visitor may be on the front path rather than at its threshold.
  if(y>1048 && y<=1104){
    const home=moved.get([x,1048].join());
    if(home)return {x:home.x,y};
  }
  return {x,y};
}

function migrate<T extends {x:number;y:number;route?:number[]}>(trip:T):T{
  const {x,y,route=[]}=trip;
  const start=position(x,y);
  const end=position(route.at(-2)??x,route.at(-1)??y);
  const unchanged=start.x===x && start.y===y && end.x===(route.at(-2)??x) && end.y===(route.at(-1)??y);
  if(unchanged && route.every((v,i)=>i%2 || walking.walkable(v/8,route[i+1]/8)))return trip;
  const rebuilt=routeBetween(start,end,false,16);
  if(!rebuilt)return {...trip,...end,route:[]};
  return {...trip,...rebuilt.start,route:rebuilt.path};
}

export function relocateView(view:View):View{
  if(view.classic || view.layout===1)return view;
  const player=migrate(view);
  const camera=position(view.cx,view.cy);
  const walkers=view.walkers?.map(w=>{
    const trip=migrate(w);
    return {...trip,outside:renamed.get(w.outside)??w.outside,target:renamed.get(w.target)??w.target,
      recent:Array.isArray(w.recent)?w.recent.map(id=>renamed.get(id)??id):undefined};
  });
  return {...player,layout:1,cx:camera.x,cy:camera.y,walkers};
}

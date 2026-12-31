import { volleyNames } from '../../../../shared/residents';
import { appearanceFromSeed } from '../../art';
import { crew } from './outdoorCrew';
import { volleyLayout, volleySessions } from './southBeachPlan';
import { setAt, volleyActors } from './volleyball';

export const beachPlayerScale=.83;
const colors=[
  ['#ff774f','#42ddfa'], ['#ffda56','#be8bff'],
  ['#48e2aa','#ff749e'], ['#83bcff','#ff9946'],
];
export const beachSquads=volleyNames.map((names,court)=>names.map((name,slot)=>{
  const person=crew.find(p=>p.id==='resident/'+name)!;
  const near=slot===0||slot===3;
  const kit=slot===4?{}:{
    top:colors[court][near?0:1], topAccent:'#fff4d6',bottom:near?'#41305b':'#143a58',
    bottomStyle:'shorts' as const,topStyle:'tshirt' as const,lanyard:null,
  };
  return {id:person.id,look:{...person.appearance,...kit},
    reserve:{...appearanceFromSeed(9100+court*17+slot),...kit}};
}));

export function registerVolleyResidents(time:number,active:ReadonlySet<string>,
  feet:Map<string,{x:number;y:number}>,follow?:string){
  let score;
  const {originX,originY,scaleX,y,fanX}=volleyLayout;
  for(const [court,{x,pace,offset}] of volleySessions.entries()){
    volleyActors(time*pace+offset,beachPlayerScale,fanX,(u,v,_pose,_dir,slot)=>{
      const {id}=beachSquads[court][slot];
      // The hit target follows a jumping player. Only the shadow stays on sand.
      if(!active.has(id))return;
      feet.set(id,{x:2*(x+(u-originX)*scaleX),y:2*(y+v-originY)});
      if(id===follow)score=setAt(time*pace+offset).score.join(' – ');
    });
  }
  return score;
}

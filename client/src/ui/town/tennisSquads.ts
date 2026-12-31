import { tennisNames } from '../../../../shared/residents';
import { appearanceFromSeed } from '../../art';
import { crew } from './outdoorCrew';
import { tennisCentres, tennisGround } from './stadiumPlan';
import { pointText, tennisAt } from './tennisMatch';

const palettes=[['#73ecff','#ffa369'],['#baff88','#ff849e'],['#d7a4ff','#ffdb62']];
export const tennisPairs=tennisNames.map((names,court)=>names.map((name,i)=>{
  const person=crew.find(p=>p.id==='resident/'+name)!;
  const color=palettes[court][i];
  const kit={top:color,topAccent:'#fff7db',bottom:i?'#51274b':'#173663',
    topStyle:'tshirt' as const,bottomStyle:'shorts' as const,lanyard:null};
  return {id:person.id,color,look:{...person.appearance,...kit},
    reserve:{...appearanceFromSeed(3791+court*25+i*11),...kit}};
}));

// Share one snapshot between hit testing and paint, including during a pause.
const snapshots=new Map<number,{time:number;match:ReturnType<typeof tennisAt>}>();
export function courtFrame(court:number,time:number){
  const last=snapshots.get(court);
  if(last?.time===time)return last.match;
  const match=tennisAt(court,time);
  snapshots.set(court,{time,match});
  return match;
}

// Both the board and follow label keep player order through end changes.
export function tennisPoints(match:ReturnType<typeof tennisAt>,i:number){
  return match.breaker?String(match.points[i]):pointText(match.points,i);
}

export function registerTennisResidents(time:number,active:ReadonlySet<string>,
  feet:Map<string,{x:number;y:number}>,follow?:string){
  let score;
  for(const [court,cx] of tennisCentres.entries()){
    const match=courtFrame(court,time);
    for(const [i,p] of match.players.entries()){
      const {id}=tennisPairs[court][i];
      if(!active.has(id))continue;
      feet.set(id,{x:2*(cx+p.x),y:tennisGround.north+tennisGround.south+2*p.y});
      if(id===follow){
        const points=[0,1].map(j=>(match.server===j?'• ':'')+tennisPoints(match,j));
        score=[match.sets.join('–'),match.games.join('–'),points.join(' : ')].join(' · ');
      }
    }
  }
  return score;
}

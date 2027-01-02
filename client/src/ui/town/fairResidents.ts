import { fairNames } from '../../../../shared/residents';
import { contestants, fairPositions, fairSlots, midwayGame } from '../../art/town/rides';
import { crew } from './outdoorCrew';

// The original ride seeds are stable seat identities, independent of z order.
const riders=new Map(fairSlots.map((slot,i)=>[
  slot,crew.find(p=>p.id==='resident/'+fairNames[i])!,
]));

export function fairRider(seed:number,active?:ReadonlySet<string>){
  const person=riders.get(seed);
  return person && (!active||active.has(person.id)) ? person : undefined;
}

export function fairLook(seed:number,active?:ReadonlySet<string>){
  return fairRider(seed,active)?.appearance;
}

export function registerFairResidents(time:number,active:ReadonlySet<string>,
    feet:Map<string,{x:number;y:number}>,following:string){
  let score:string|undefined;
  for(const p of fairPositions(time)){
    const {id}=riders.get(p.seed)!;
    if(!active.has(id))continue;
    feet.set(id,{x:p.x*2,y:p.y*2});
    if(id===following && contestants.includes(p.seed))
      score=midwayGame(time).score.join(' – ');
  }
  return score;
}

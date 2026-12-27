import { quayEntries } from './marinaPlan';
import { residences } from './residential';
import { beachGates, campusFronts } from './expansion';
import { greenhouseGates } from './publicSquares';
import { stairPose, thresholdSeconds } from './gateQueue';
import { openAt } from './automaticDoor';

// Individual street addresses share their district's UI, never its gate.
export const localAddresses = [
  ...quayEntries.map(g=>({...g,district:'marina',dx:0})),
  ...campusFronts.filter(g=>g.room!=='cafe').map(g=>({...g,y:4*Math.ceil(g.y/4),district:'school',dx:0})),
  ...residences.map(g => ({...g,dx:0})),
  ...beachGates.map(g => ({ ...g, district: 'beach' })),
  ...greenhouseGates.map(g => ({ ...g, district: 'garden',dx:0 })),
].map(({x,y,district,dx}) => ({id:'home/'+x+'/'+y, x:x*2, y:y*2, district,dx}));

export const addressLots = Object.fromEntries(localAddresses.map(a => [a.id,[a.x,a.y]]));
export const addressById = new Map(localAddresses.map(a => [a.id,a]));

type Visit = { entered:number; pause:number; route:number[] };

// Position stays on the walk grid. Only the projected sprite climbs the steps.
export function addressPose(id:string, p:Visit, clock:number) {
  if (p.route.length || !addressById.has(id)) return;
  const age=clock-p.entered, left=p.pause-clock;
  const leaving=left<age;
  const progress=Math.min(age,left)/thresholdSeconds;
  const step = stairPose(progress);
  return { ...step, inside:progress>=1, leaving, dx:(addressById.get(id)?.dx ?? 0)*step.rise/6 };
}

export function addressDoor(openings:Map<string,number>, id:string, p:Visit, clock:number) {
  if (p.route.length || !addressById.has(id)) return;
  openAt(openings,id,clock-p.entered);
  openAt(openings,id,clock-p.pause);
}

export function beginAddressVisit(p:Visit & {seed:number; visits:number; outside:string},now:number) {
  p.entered=now;
  p.outside='';
  p.pause=now+5+(p.seed>>>0)%5;
  p.visits++;
}

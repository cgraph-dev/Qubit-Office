import { finalWhistle, lockerAt, practiceStart } from './match';
import { leafletSites } from './eastLots';
import { cityScale } from '../../art/town/cityScale';
import { freightAt, freightLanes, shippingOffice } from './quayPlan';
import { residents, regulars, residentLook, outdoorNames, schoolNames, resortNames } from '../../../../shared/residents';
import type { AgentInfo } from '../../../../shared/types';
import { activityDuration, hasBench, type Activity } from './activities';

// Presentation only. Never submit the cast to the store, reservations or work APIs.
export const indoorSeconds = 27;

export function stopPhase(age: number, yard: number, exit: number, inside = indoorSeconds) {
  if (age < yard) return 'yard';
  if (age < yard + inside) return 'inside';
  return age < yard + inside + exit ? 'leaving' : 'away';
}

export function localProfile(name: string, index: number): AgentInfo {
  return {
    id: 'resident/' + name, name, ...residentLook(index), kind: 'main', status: 'idle',
    roomId: '', sessionId: '', account: '', role: '', recent: [], tasks: [],
    startedAt: 0, lastEventAt: 0, statusSince: 0,
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
  };
}

export function localVisits() {
  const cast = regulars.map(([name, site], i) => {
    const person = localProfile(name, residents.length + i);
    return { site, person };
  });
  const opponents=new Map<string,AgentInfo>();
  const activitySlots=new Set<string>([...schoolNames.court,...schoolNames.football,...resortNames]);
  const outdoor=new Set<string>();
  const players = new Map<string, AgentInfo>();
  const extras = new Map<string, AgentInfo[]>();
  const visible = new Map<string, AgentInfo[]>();
  const games = new Map<string, Activity>();
  function sync(hired: Set<string | undefined>, replay: boolean) {
    outdoor.clear();
    opponents.clear();
    players.clear();
    visible.clear();
    extras.clear();
    games.clear();
    if (replay) return;
    for (const {site, person} of cast) {
      if (hired.has(person.name)) continue;
      if(activitySlots.has(person.name)){opponents.set(person.name,person);continue;}
      if(outdoorNames.some(name=>name===person.name)){outdoor.add(person.id);continue;}
      const target = ['Rhea','Alba','Max','Luna','Nova','Rio','Leo','Skye'].includes(person.name) ? extras : visible;
      if (target === visible) players.set(person.id, person);
      const group = target.get(site) ?? [];
      group.push(person);
      target.set(site, group);
    }
  }
  function stage(site: string, clock: number, live?: Activity) {
    const group = visible.get(site);
    if (live || !group?.length) {
      games.delete(site);
      return live;
    }

    const duration = activityDuration(site);
    // The farm and garden share a gate-to-bench choreography. Put the farm
    // half a visit ahead, including after reloads or a live player's departure.
    // Stagger local kickoffs so half-time never empties both venues.
    const offset = site === 'farm' ? duration / 2 : site === 'football' ? 53 : 0;
    const round = Math.floor((clock + offset) / duration);
    const start = round * duration - offset;
    const previous = games.get(site);
    if (previous?.start === start) return previous;
    const turn = group.length > 2 ? round % group.length : 0;
    const first = group[turn];
    const second = group.length > 1 ? group[(turn+1) % group.length] : undefined;
    const match = { id: first.id, partner: second?.id, start, joined: second && start,
      soloSide: !second && (site === 'farm' || site === 'garden') && round % 2 === 1 ? 1 as const : undefined,
      bench: site === 'farm' ? (3 + round * 3) % 4
        : site === 'garden' || site === 'park' ? round % 4
        : hasBench(site) ? round % 2 : undefined };
    games.set(site, match);
    return match;
  }
  // The renderer and directory share sparse slots. Hiring an outfielder
  // must never move a keeper into that player's position.
  function activitySide(site:string,clock:number,game?:Activity){
    if(site==='beach')return resortNames.map(name=>opponents.get(name));
    if(!game || (site!=='court' && site!=='football'))return [];
    const practice=site==='court' && !game.partner && !game.soloSide;
    if(clock-game.start>=(practice?practiceStart:finalWhistle))return [];
    return schoolNames[site].map(name=>opponents.get(name));
  }
  // The directory must work even when a venue is outside the viewport.
  // Never advertise a benched reserve, a locker-room sprite or a replaced side.
  function activityRoster(clock:number, occupied:(site:string)=>boolean, result:Map<string,string>,live?:ReadonlyMap<string,Activity>){
    result.clear();
    for(const site of ['court','football','pool','beach','pingpong']){
      const visit=live?.get(site);
      if(!visit && occupied(site))continue;
      const game=visit??stage(site,clock);
      for(const player of activitySide(site,clock,game))if(player)result.set(player.id,site);
      if(visit)continue;
      if(!game || ((site==='court'||site==='football') && clock-game.start>=lockerAt))continue;
      result.set(game.id,site);
      if(game.partner)result.set(game.partner,site);
    }
    for(const [site,guests] of extras)for(const guest of guests)result.set(guest.id,site);
  }
  return { cast, outdoor, sync, stage, games, visible, extras, players, activityRoster, activitySide };
}

// Fictional visitors only. The same clock drives approach, speech and exit.
export function visitorScene(site:string,clock:number) {
  if(site==='vice') return Math.floor(clock/14)%2 ? 'vice.return' : 'vice.deal';
  if(site!=='redstreet') return site;
  const scenes=['redstreet.talk','invite','boundaries','support','record','decline','redstreet.meet'];
  return scenes[Math.floor((clock+6)/14)%scenes.length];
}

export function streetShift(site: string, slot: number, clock: number, paired: boolean) {
  if (site === 'port' && slot > 0 && slot <= freightLanes.length) {
    const cart = freightAt(freightLanes[slot - 1], clock);
    return {
      x: (cart.workerX - shippingOffice.x) * 2, y: (cart.y - shippingOffice.gate) * 2,
      dir: cart.loaded ? 'down' as const : 'up' as const,
      pose: cart.moving ? 'walk' as const : 'use' as const,
      held: cart.moving ? 'none' as const : 'box' as const,
    };
  }
  if (site !== 'vice' && site !== 'redstreet') return;
  const phase = (clock + (site === 'vice' ? 0 : 6)) % 14;
  const approach = Math.min(1, phase / 4, (14 - phase) / 4);
  const stand = leafletSites[site];
  const x = stand.x * cityScale.plan;
  const y = (stand.y + 1) * cityScale.plan;
  const speaking = paired && approach === 1;
  if (!slot) return {
    x: x - 22, y, dir: 'right' as const, pose: speaking && phase < 7 ? 'talk' as const : 'read' as const, held: 'papers' as const,
  };
  return {
    x: x + 22 + stand.approach * cityScale.plan * (1 - approach), y, dir: phase > 10 ? 'right' as const : 'left' as const,
    pose: approach < 1 ? 'walk' as const : speaking && phase >= 7 ? 'talk' as const : 'read' as const,
    held: phase > 7 ? 'papers' as const : 'none' as const,
  };
}

import { residents, regulars, residentLook } from '../../../../shared/residents';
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
  const players = new Map<string, AgentInfo>();
  const extras = new Map<string, AgentInfo[]>();
  const visible = new Map<string, AgentInfo[]>();
  const games = new Map<string, Activity>();
  function sync(hired: Set<string | undefined>, replay: boolean) {
    players.clear();
    visible.clear();
    extras.clear();
    games.clear();
    if (replay) return;
    for (const {site, person} of cast) {
      if (hired.has(person.name)) continue;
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
    const offset = site === 'farm' ? duration / 2 : 0;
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
  return { cast, sync, stage, games, visible, extras, players };
}

// Dock hands walk alongside the same two moving carts drawn on the piers.
export function dockCart(lane: number, clock: number) {
  const phase = (clock + (lane === 72 ? 189 : 231)) % 14;
  const fraction = Math.max(0, Math.min(1, (phase - 1) / 5, (13 - phase) / 5));
  return { y: 734 + fraction * 72, loaded: phase < 7, moving: fraction > 0 && fraction < 1 };
}

// Fictional visitors only. The same clock drives approach, speech and exit.
export function visitorScene(site:string,clock:number) {
  if(site==='vice') return Math.floor(clock/14)%2 ? 'vice.return' : 'vice.deal';
  if(site!=='redstreet') return site;
  const scenes=['redstreet.talk','invite','boundaries','support','record','decline','redstreet.meet'];
  return scenes[Math.floor((clock+6)/14)%scenes.length];
}

export function streetShift(site: string, slot: number, clock: number, paired: boolean) {
  if (site === 'port' && slot > 0) {
    const lane = slot === 1 ? 72 : 240;
    const cart = dockCart(lane, clock);
    return {
      x: (lane - 148) * 2 + (slot === 1 ? 15 : -15), y: (cart.y - 760) * 2,
      dir: cart.loaded ? 'down' as const : 'up' as const,
      pose: cart.moving ? 'walk' as const : 'use' as const,
      held: cart.moving ? 'none' as const : 'box' as const,
    };
  }
  if (site !== 'vice' && site !== 'redstreet') return;
  const phase = (clock + (site === 'vice' ? 0 : 6)) % 14;
  const approach = Math.min(1, phase / 4, (14 - phase) / 4);
  const x = site === 'vice' ? -38 : -48;
  const y = site === 'vice' ? -18 : -3;
  const speaking = paired && approach === 1;
  if (!slot) return {
    x: x - 10, y, dir: 'right' as const, pose: speaking && phase < 7 ? 'talk' as const : 'read' as const, held: 'papers' as const,
  };
  return {
    x: x + 12 + 56 * (1 - approach), y, dir: phase > 10 ? 'right' as const : 'left' as const,
    pose: approach < 1 ? 'walk' as const : speaking && phase >= 7 ? 'talk' as const : 'read' as const,
    held: phase > 7 ? 'papers' as const : 'none' as const,
  };
}

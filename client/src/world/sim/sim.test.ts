import { PathFinder } from '../path/astar';
import { dutyLine } from './duties';
import { exhibits as cityExhibits } from '../layout/venue';
import { localProfile } from '../../ui/town/localVisits';

import { ensureFloors } from '../../ui/town/floors';
import { assign, session, type Rooms } from '../../ui/town/desks';
import { hasWorkrooms } from '../../ui/town/venueLife';
import {VenueGathering, exchangeLines} from './venueGathering';
import { projectScene, venueSnapshot } from '../../ui/town/venueSnapshot';
import { visitors as townVisitors } from '../../ui/town/presence';

import { lots, directions } from '../../ui/town/harbor';
import { advanceWalker, zebras } from '../../ui/town/yielding';
import { throughDoor, turnOnSteps, stairPose, thresholdSeconds } from '../../ui/town/gateQueue';
// Integração da simulação sem DOM: snapshots -> personagens andando, sentando, apagando a luz e indo embora.
import { describe, expect, it } from 'vitest';
import type { AppearanceParts } from '../../../../shared/appearance';
import type { AgentInfo, OfficeSnapshot, RoomInfo, ShellJob } from '../../../../shared/types';
import type { Appearance, ArtModule, RoomTheme } from '../../art/api';
import { mulberry32 } from '../../../../shared/hash';
import { DEFAULT_WORLD_OPTIONS } from '../api';
import { MISSING_DEBOUNCE_MS } from '../constants';
import { ENTRANCE_ROW } from '../layout/corridor';
import { streetGeometry } from '../layout/exterior';
import { columnsFor } from '../layout/geometry';
import type { Character } from './character';
import { SHELL_DONE_TOOL, Sim } from './sim';
import { arrivesByCar, CAR_WAIT_MAX_MS, Street } from './street';

const theme: RoomTheme = {
  carpet: '#4f6d8f',
  carpet2: '#486685',
  wall: { base: '#e6e2da', trim: '#9a8f80', pattern: 'plain' },
  accent: '#3f7fd8',
  deskVariant: 'wood',
  chairVariant: 'black',
};

const appearance: Appearance = {
  skin: '#f0c8a0',
  hair: '#3a2a20',
  hairStyle: 'short',
  eyes: '#222',
  top: '#3f7fd8',
  topAccent: '#fff',
  topStyle: 'tshirt',
  bottom: '#333',
  shoes: '#111',
  accessory: 'none',
  accessoryColor: '#000',
  lanyard: null,
  look: 'm',
};

const art = {
  appearanceFromSeed: () => appearance,
  roomTheme: () => theme,
} as unknown as ArtModule;

const T0 = 1_700_000_000_000;

function room(id: string, slot: number): RoomInfo {
  return { id, name: id.replace('/', ''), path: id, slot, seed: slot * 99 + 7, createdAt: T0 };
}

function agent(id: string, roomId: string, status: AgentInfo['status'], extra: Partial<AgentInfo> = {}): AgentInfo {
  return {
    id,
    kind: 'main',
    roomId,
    name: id,
    look: 'f',
    role: 'Agente principal',
    sessionId: `s-${id}`,
    account: '.claude',
    status,
    recent: [],
    tasks: [],
    startedAt: T0,
    lastEventAt: T0,
    statusSince: T0,
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
    seed: id.length * 1234567,
    ...extra,
  };
}

function snap(rooms: RoomInfo[], agents: AgentInfo[], rev = 1): OfficeSnapshot {
  return {
    rev,
    serverTime: T0,
    rooms,
    agents,
    accounts: [{ id: '.claude', short: 'C', name: 'Conta C', color: '#f08a3c', configDir: '~/.claude', sessions: 1, usageStatus: 'ok' }],
    meta: { demo: true, sources: [], startedAt: T0, version: 't' },
  };
}

/** Avança a simulação em passos de 1/30 s. */
function run(sim: Sim, clock: { now: number }, seconds: number, until?: () => boolean): void {
  const steps = Math.round(seconds * 30);
  for (let i = 0; i < steps; i++) {
    clock.now += 1000 / 30;
    sim.update(1 / 30, clock.now);
    if (until?.()) return;
  }
}

function newSim(): Sim {
  return new Sim(art, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm' }));
}

describe('simulação do escritório', () => {
  it('builds a venue project on arrival, seats both guests and dismantles it after the last departure', () => {
    const sim = new Sim(art, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm' }), null,
      { visit: true, venue: true, cars: false });
    const clock = { now: T0 };
    const reception = room('venue/cafe', 0);
    const offices = [reception, room('/client', 1)];
    const visitors = [agent('first', '/client', 'idle'), agent('second', '/client', 'idle')];
    sim.applySnapshot(snap([reception], []), clock.now);
    sim.applySnapshot(snap(offices, visitors, 2), clock.now);
    expect(sim.rooms.get('/client')?.phase).toBe('building');
    const seated = new Set<string>();
    run(sim, clock, 24, () => {
      for (const guest of sim.people()) {
        if (guest.homeSpot && guest.atSpot === guest.homeSpot) seated.add(guest.homeSpot);
      }
      return seated.size === 2;
    });
    expect(sim.rooms.get('/client')?.phase).toBe('ready');
    expect(seated.size).toBe(2);
    sim.applySnapshot(snap(offices, visitors.slice(1), 3), clock.now);
    expect([...sim.people()].map(c => c.id)).toEqual(['second']);
    expect(sim.rooms.get('/client')?.listed).toBe(true);
    sim.applySnapshot(snap([reception], [], 4), clock.now);
    expect([...sim.people()]).toHaveLength(0);
    run(sim, clock, 80, () => !sim.rooms.has('/client'));
    expect([...sim.rooms.keys()]).toEqual(['venue/cafe']);
  });

  it('reclaims a disconnected pair once and gives work priority during the idle grace period', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const people = [agent('a', '/a', 'idle'), agent('b', '/a', 'idle')];
    const ids = new Set(['a','b']);
    sim.applySnapshot(snap([room('/a', 0)], people), T0);
    run(sim, clock, 0.6);
    expect(sim.townVisitors(ids)).toEqual(ids);
    sim.pauseTownVisitors();
    expect([...sim.people()]).toHaveLength(2);
    run(sim, clock, 1);
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'working'), people[1]], 2), clock.now);
    run(sim, clock, 0.6);
    expect(sim.townVisitors(ids)).toEqual(new Set(['b']));
    expect(sim.person('a')?.pose).toBe('type');
    expect(sim.person('b')).toBeUndefined();
    sim.pauseTownVisitors();
    run(sim, clock, 6);
    expect(sim.person('b')).toBeDefined();
  });

  it.each(['working','waiting'] as const)('returns the same visitor to its own desk on %s', status => {
    const sim = newSim();
    const clock = { now: T0 };
    const visitor = { ...agent('v','/a','idle'), model: 'local-canary', sessionId: 'original' };
    const colleague = agent('coworker','/a','working');
    const rooms = [room('/a',0)];
    sim.applySnapshot(snap(rooms,[visitor,colleague]), T0);
    run(sim,clock,0.6);
    const ch = sim.chars.get(visitor.id)!;
    const desk = ch.homeSpot;
    expect(desk).toBeTruthy();
    const ids = new Set([visitor.id]);
    const gate = {gateOpen:true,returning:new Set<string>()};
    run(sim,clock,60,()=>sim.townVisitors(ids,gate).has(visitor.id));
    expect(sim.person(visitor.id)).toBeUndefined();
    sim.applySnapshot(snap(rooms,[{...visitor,status},colleague],2),clock.now);
    expect(sim.townVisitors(ids,gate).size).toBe(0);
    run(sim,clock,60,()=>ch.atSpot===desk && !ch.arriving);
    expect(sim.person(visitor.id)).toBe(ch);
    expect(ch.atSpot).toBe(desk);
    expect(ch.info).toMatchObject({status,sessionId:visitor.sessionId,model:visitor.model,tasks:visitor.tasks});
    expect(sim.chars.get(colleague.id)?.homeSpot).not.toBe(desk);
  });

  it('reserves one place per visitor and releases the desk on return to work', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const people = [agent('a', '/a', 'idle'), agent('b', '/a', 'idle'), agent('c', '/a', 'working'), agent('d', '/a', 'waiting')];
    sim.applySnapshot(snap([room('/a', 0)], people), T0);
    run(sim, clock, 0.6);
    const b = sim.chars.get('b')!;
    b.queue.push({ t: 'act', pose: 'sit', held: 'none', ms: 2000 });
    const ids = new Set(people.map((a) => a.id));
    expect([...sim.townVisitors(ids)]).toEqual(['a']);
    expect([...sim.people()].map(c => c.id)).not.toContain('a');
    expect(sim.social.canJoin(sim.chars.get('a')!, clock.now)).toBe(false);
    run(sim, clock, 0.8);
    expect(sim.person('a')).toBeUndefined();
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'working'), ...people.slice(1)], 2), clock.now);
    run(sim, clock, 0.5);
    expect(sim.person('a')?.pose).toBe('type');
    expect(sim.townVisitors(ids).size).toBe(0);
    run(sim, clock, 2);
    expect(sim.townVisitors(ids).has('b')).toBe(true);
    sim.townVisitors(new Set());
    expect(sim.person('b')).toBe(b);
  });

  it('keeps one visitor through a blocked lift, café walk, double stair redirect and desk return', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'idle')]), T0);
    run(sim, clock, 0.6);
    const ch = sim.chars.get('a')!;
    const desk = ch.homeSpot;
    const ids = new Set([ch.id]);
    const street = { gateOpen: true, returning: new Set<string>() };
    const [left,right] = sim.elevators.map(el => sim.spots.get(el.spotId)!);
    const grid = sim.building.grid;
    grid.set(left.tx,left.ty,0);
    sim.townVisitors(ids,street);
    expect(ch.queue.find(s => s.t === 'elevIn')).toMatchObject({elev:1});
    run(sim,clock,40,() => ch.inTown);
    expect([...sim.townVisitors(ids,street)]).toEqual([ch.id]);
    const [x,y] = lots.tower;
    const walker = { id:ch.id, x,y,route:[] as number[] };
    function walkTo(site: 'cafe' | 'tower') {
      const [u,v] = lots[site];
      walker.route = directions(walker.x,walker.y,u,v);
      let crossing = false, maxStep = 0;
      for (let frame=0; walker.route.length && frame<6000; frame++) {
        const {x,y} = walker;
        advanceWalker(walker,1/30);
        maxStep = Math.max(maxStep,Math.hypot(walker.x-x,walker.y-y));
        crossing ||= zebras.some(z => Math.abs(walker.x/2-z.x)<5 && Math.abs(walker.y/2-z.y)<5);
      }
      expect(maxStep).toBeLessThan(1.31);
      expect(crossing).toBe(true);
      expect([walker.x,walker.y]).toEqual([u,v]);
      expect(sim.person(walker.id)).toBeUndefined();
    }
    walkTo('cafe');
    const steps = {entered:0, pause:30, exitAt:undefined as number | undefined};
    turnOnSteps(steps,.2,false,30);
    expect(stairPose(1-(.2-steps.exitAt!)/thresholdSeconds)).toEqual(stairPose(.5));
    const rise = stairPose(1-(.3-steps.exitAt!)/thresholdSeconds).rise;
    turnOnSteps(steps,.3,true,30);
    expect(stairPose((.3-steps.entered)/thresholdSeconds).rise).toBeCloseTo(rise);
    walkTo('tower');
    grid.set(left.tx,left.ty,1);
    grid.set(right.tx,right.ty,0);
    sim.townVisitors(new Set(),{...street,returning:ids});
    expect(ch.queue[0]).toMatchObject({t:'elevOut',elev:0});
    run(sim,clock,40,() => ch.atSpot===desk && !ch.arriving);
    expect(sim.person(walker.id)).toBe(ch);
    expect(ch.atSpot).toBe(desk);
  });

  it('uses both lifts in parallel but admits only one new session at the street gate', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const ids = new Set(['a', 'b']);
    sim.applySnapshot(snap([room('/a', 0)], [...ids].map(id => agent(id, '/a', 'idle'))), T0);
    run(sim, clock, 0.6);
    const street = { gateOpen: true, returning: new Set<string>() };
    expect(sim.townVisitors(ids, street).size).toBe(0);
    const guests = [...ids].map(id => sim.chars.get(id)!);
    const lifts = guests.flatMap(ch => ch.queue.flatMap(s => s.t === 'elevIn' ? [s.elev] : []));
    expect(new Set(lifts).size).toBe(2);
    const checkedIn = new Map<string, number>();
    const summoned = new Set<string>();
    run(sim, clock, 60, () => {
      for (const [i, ch] of guests.entries()) {
        if (ch.pose === 'use' && ch.held === 'papers') {
          expect([ch.tx, ch.ty, ch.dir]).toEqual([9 + 2 * lifts[i], 6, 'up']);
          checkedIn.set(ch.id, ch.tx);
        }
        if (ch.step?.t === 'elevIn' && sim.elevators[lifts[i]].load > 0) {
          expect(checkedIn.has(ch.id)).toBe(true);
          summoned.add(ch.id);
        }
      }
      return guests.every(ch => ch.inTown);
    });
    expect(new Set(checkedIn.values())).toEqual(new Set([9, 11]));
    expect(summoned).toEqual(ids);
    expect(sim.townVisitors(ids, { ...street, gateOpen: false }).size).toBe(0);
    const first = sim.townVisitors(ids, street);
    expect(first.size).toBe(1);
    expect(sim.townVisitors(ids, { ...street, gateOpen: false })).toEqual(first);
    expect(sim.townVisitors(ids, street)).toEqual(ids);
  });

  it('holds a visitor at the lift until the street clears and returns to the reserved desk', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'idle')]), T0);
    run(sim, clock, 0.6);
    const ch = sim.chars.get('a')!;
    const desk = ch.homeSpot;
    const ids = new Set(['a']);
    const street = { gateOpen: true, returning: new Set<string>() };
    expect(sim.townVisitors(ids, street).size).toBe(0);
    expect(ch.queue.some(s => s.t === 'elevIn' && s.town)).toBe(true);
    run(sim, clock, 40, () => ch.inTown);
    expect(ch.inTown).toBe(true);
    expect(sim.townVisitors(ids, { ...street, gateOpen: false }).size).toBe(0);
    expect(sim.townVisitors(ids, street).has('a')).toBe(true);
    expect(sim.person('a')).toBeUndefined();
    sim.townVisitors(new Set(), { ...street, returning: ids });
    expect(ch.queue[0]?.t).toBe('elevOut');
    run(sim, clock, 40, () => ch.atSpot === desk && !ch.arriving);
    expect(sim.person('a')).toBe(ch);
    expect(ch.atSpot).toBe(desk);
    expect(ch.homeSpot).toBe(desk);
  });

  for (const first of ['street', 'office']) {
    it('returns a recalled traveller once when the ' + first + ' frame runs first', () => {
      const sim = newSim();
      const clock = { now: T0 };
      const street = { gateOpen: true, returning: new Set<string>() };
      sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'idle')]), T0);
      run(sim, clock, 0.6);
      const ch = sim.chars.get('a')!;
      const desk = ch.homeSpot;
      const ids = new Set(['a']);
      sim.townVisitors(ids, street);
      run(sim, clock, 40, () => ch.inTown);
      expect(sim.townVisitors(ids, street).has('a')).toBe(true);
      sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'waiting', { waitingFor: 'review' })], 2), clock.now);
      if (first === 'office') run(sim, clock, 0.1);
      expect(sim.townVisitors(new Set(), street).size).toBe(0);
      sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'working')], 3), clock.now);
      sim.townVisitors(new Set(), street);
      expect([ch.step, ...ch.queue].filter(s => s?.t === 'elevOut')).toHaveLength(1);
      run(sim, clock, 40, () => ch.pose === 'type');
      expect(sim.person('a')).toBe(ch);
      expect(ch.homeSpot).toBe(desk);
      expect(ch.atSpot).toBe(desk);
      expect(ch.pose).toBe('type');
      expect(ch.inside).toBe(false);
      expect(ch.alpha).toBe(1);
    });
  }

  it('recalls a visitor from reception before the lift is summoned', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'idle')]), T0);
    run(sim, clock, 0.6);
    const ch = sim.chars.get('a')!;
    const desk = ch.homeSpot;
    const street = { gateOpen: true, returning: new Set<string>() };
    sim.townVisitors(new Set(['a']), street);
    run(sim, clock, 30, () => ch.pose === 'use' && ch.held === 'papers');
    expect(ch.held).toBe('papers');
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'working')], 2), clock.now);
    sim.townVisitors(new Set(), street);
    run(sim, clock, 40, () => ch.pose === 'type');
    expect(ch.inTown).toBe(false);
    expect(ch.atSpot).toBe(desk);
    expect(ch.pose).toBe('type');
    expect(sim.elevators.every(el => !el.load)).toBe(true);
  });

  it('cancels a pending city walk when work arrives before boarding', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'idle')]), T0);
    run(sim, clock, 0.6);
    const ch = sim.chars.get('a')!;
    const street = { gateOpen: true, returning: new Set<string>() };
    sim.townVisitors(new Set(['a']), street);
    run(sim, clock, 0.1);
    sim.applySnapshot(snap([room('/a', 0)], [agent('a', '/a', 'working')], 2), clock.now);
    sim.townVisitors(new Set(), street);
    run(sim, clock, 40, () => ch.pose === 'type');
    expect(ch.inTown).toBe(false);
    expect(sim.person('a')?.pose).toBe('type');
  });

  it('carga inicial: quem trabalha já está sentado digitando, sala acesa', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working'), agent('bia', '/a', 'waiting', { waitingFor: 'aprovar' })]), clock.now);
    run(sim, clock, 0.5);
    const ana = sim.chars.get('ana')!;
    const bia = sim.chars.get('bia')!;
    expect(ana.atSpot).toBe(ana.homeSpot);
    expect(ana.pose).toBe('type');
    expect(bia.pose).toBe('raise_hand');
    expect(bia.mode).toBe('wait');
    const r = sim.rooms.get('/a')!;
    expect(r.phase).toBe('ready');
    expect(r.lightOn).toBe(true);
  });

  it('chegada: sala nova é construída apagada, o primeiro acende a luz e senta', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working')]), clock.now);
    run(sim, clock, 0.2);
    sim.applySnapshot(snap([room('/a', 0), room('/b', 1)], [agent('ana', '/a', 'working'), agent('caio', '/b', 'working')], 2), clock.now);
    const b = sim.rooms.get('/b')!;
    expect(b.phase).toBe('building');
    expect(b.lightOn).toBe(false);
    const caio = sim.chars.get('caio')!;
    expect(caio.step?.t ?? caio.queue[0]?.t).toBe('elevOut');
    run(sim, clock, 60, () => !!caio.homeSpot && caio.atSpot === caio.homeSpot && !caio.step && !caio.queue.length);
    expect(b.phase).toBe('ready');
    expect(b.lightOn).toBe(true);
    expect(caio.atSpot).toBe(caio.homeSpot);
    run(sim, clock, 0.1);
    expect(caio.pose).toBe('type');
  });

  it('chegada: mudar de status a caminho do interruptor não deixa a sala no escuro', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working')]), clock.now);
    run(sim, clock, 0.2);
    const rooms = [room('/a', 0), room('/b', 1)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('caio', '/b', 'working')], 2), clock.now);
    const b = sim.rooms.get('/b')!;
    const caio = sim.chars.get('caio')!;
    run(sim, clock, 3);
    expect(b.lightOn).toBe(false);
    expect(b.switchClaim).toBe('caio');
    // ainda andando até o interruptor: o status muda duas vezes (o plano é refeito)
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('caio', '/b', 'waiting', { waitingFor: 'aprovar' })], 3), clock.now);
    run(sim, clock, 0.5);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('caio', '/b', 'working')], 4), clock.now);
    run(sim, clock, 60, () => b.lightOn && caio.atSpot === caio.homeSpot && !caio.step && !caio.queue.length);
    expect(b.lightOn).toBe(true);
    expect(caio.atSpot).toBe(caio.homeSpot);
  });

  it('saída: quem acabou de acender a luz e já precisa ir embora apaga de novo ao sair', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working')]), clock.now);
    run(sim, clock, 0.2);
    const rooms = [room('/a', 0), room('/b', 1)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('caio', '/b', 'working')], 2), clock.now);
    const b = sim.rooms.get('/b')!;
    const caio = sim.chars.get('caio')!;
    run(sim, clock, 60, () => caio.step?.t === 'switch');
    expect(caio.step?.t).toBe('switch');
    // a sessão termina bem no meio do clique do interruptor
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working'), agent('caio', '/b', 'offline')], 3), clock.now);
    run(sim, clock, 20, () => caio.leaving && !b.lightOn);
    expect(b.lightOn).toBe(false);
    // ainda a caminho do elevador quando a luz apaga
    expect(sim.chars.has('caio')).toBe(true);
    run(sim, clock, 90, () => !sim.rooms.has('/b'));
    expect(sim.rooms.has('/b')).toBe(false);
  });

  it('saída: o último apaga a luz, vai ao elevador, some e a sala é desmontada', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0), room('/b', 1)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('caio', '/b', 'working'), agent('davi', '/b', 'idle')]), clock.now);
    run(sim, clock, 0.5);
    // sessões da sala /b encerram: caio fica offline, davi some do snapshot
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working'), agent('caio', '/b', 'offline')], 2), clock.now);
    const b = sim.rooms.get('/b')!;
    expect(b.listed).toBe(false);
    expect(sim.chars.get('caio')!.mode).toBe('leave');
    // davi só sai depois do debounce de 3 s
    run(sim, clock, 1);
    expect(sim.chars.get('davi')!.leaving).toBe(false);
    run(sim, clock, 3);
    expect(sim.chars.get('davi')!.leaving).toBe(true);
    // exatamente um deles se encarrega do interruptor
    expect(b.switchClaim).not.toBeNull();
    run(sim, clock, 90, () => !b.lightOn);
    expect(b.lightOn).toBe(false);
    run(sim, clock, 90, () => !sim.chars.has('caio') && !sim.chars.has('davi'));
    expect(sim.chars.has('caio')).toBe(false);
    expect(sim.chars.has('davi')).toBe(false);
    run(sim, clock, 10, () => !sim.rooms.has('/b'));
    expect(sim.rooms.has('/b')).toBe(false);
    // a outra sala continua acesa
    expect(sim.rooms.get('/a')!.lightOn).toBe(true);
  });

  it('dispensar: o personagem sai como quem encerra a sessão, a sala dele some e trazer de volta o traz', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0), room('/b', 1)];
    const agents = [agent('ana', '/a', 'working'), agent('caio', '/b', 'idle'), agent('bia', '/b', 'working')];
    sim.applySnapshot(snap(rooms, agents), clock.now);
    run(sim, clock, 0.5);

    // Só o caio dispensado: a sala /b continua, porque a bia está nela.
    sim.setDismissed(['caio']);
    expect(sim.chars.get('caio')!.mode).toBe('leave');
    expect(sim.rooms.get('/b')!.listed).toBe(true);
    run(sim, clock, 90, () => !sim.chars.has('caio'));
    expect(sim.chars.has('caio')).toBe(false);
    // O snapshot continua trazendo o caio, mas ele não volta enquanto estiver dispensado.
    sim.applySnapshot(snap(rooms, agents, 2), clock.now);
    run(sim, clock, 1);
    expect(sim.chars.has('caio')).toBe(false);

    // Os dois da sala /b dispensados: ela apaga a luz e some, como quando o último sai.
    sim.setDismissed(['caio', 'bia']);
    expect(sim.rooms.get('/b')!.listed).toBe(false);
    run(sim, clock, 120, () => !sim.rooms.has('/b'));
    expect(sim.rooms.has('/b')).toBe(false);
    // A outra sala não muda.
    expect(sim.rooms.get('/a')!.lightOn).toBe(true);
    expect(sim.chars.has('ana')).toBe(true);

    // Trazer de volta: no próximo snapshot os dois entram de novo e a sala volta.
    sim.setDismissed([]);
    run(sim, clock, 1);
    expect(sim.rooms.has('/b')).toBe(true);
    run(sim, clock, 60, () => sim.chars.has('caio') && sim.chars.has('bia'));
    expect(sim.chars.has('caio')).toBe(true);
    expect(sim.chars.has('bia')).toBe(true);
  });

  it('subagente entrega o resultado ao pai e vai embora', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    const main = agent('ana', '/a', 'working');
    sim.applySnapshot(snap(rooms, [main]), clock.now);
    run(sim, clock, 0.2);
    const sub = agent('ana:s1', '/a', 'working', { kind: 'sub', parentId: 'ana', name: 'Beto', title: 'Mapear arquivos' });
    sim.applySnapshot(snap(rooms, [main, sub], 2), clock.now);
    const beto = sim.chars.get('ana:s1')!;
    run(sim, clock, 60, () => beto.atSpot !== null && beto.atSpot === beto.homeSpot && !beto.step && !beto.queue.length);
    expect(beto.homeSpot).not.toBeNull();
    sim.applySnapshot(snap(rooms, [main, { ...sub, status: 'done' }], 3), clock.now);
    expect(beto.mode).toBe('deliver');
    let delivered = false;
    run(sim, clock, 40, () => {
      if (beto.bubbleText?.startsWith('Entregando')) delivered = true;
      return delivered;
    });
    expect(delivered).toBe(true);
    const ana = sim.chars.get('ana')!;
    expect(['check', 'heart']).toContain(ana.icon);
    run(sim, clock, 60, () => !sim.chars.has('ana:s1'));
    expect(sim.chars.has('ana:s1')).toBe(false);
  });

  it('ocioso passeia e volta para a mesa', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'idle', { statusSince: T0 })]), clock.now);
    const ana = sim.chars.get('ana')!;
    ana.nextOutingAt = 1;
    let left = false;
    run(sim, clock, 60, () => {
      if (ana.atSpot !== ana.homeSpot) left = true;
      return left && ana.atSpot === ana.homeSpot;
    });
    expect(left).toBe(true);
    // volta ao trabalho imediatamente quando o status muda
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working')], 2), clock.now);
    run(sim, clock, 60, () => !!ana.homeSpot && ana.atSpot === ana.homeSpot && !ana.step && !ana.queue.length);
    run(sim, clock, 0.1);
    expect(ana.pose).toBe('type');
  });

  it('quem cochila na mesa (ocioso há muito tempo) acorda ao levantar: o "zzz" não vai junto', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'idle', { statusSince: T0 - 3_600_000 })]), clock.now);
    const ana = sim.chars.get('ana')!;
    run(sim, clock, 60, () => ana.atSpot === ana.homeSpot && ana.icon === 'zzz');
    expect(ana.pose).toBe('sleep');
    expect(ana.icon).toBe('zzz');
    // Uma roda (ou qualquer plano) tira do lugar sem mudar o modo: segue "ocioso há muito tempo".
    ana.queue.push({ t: 'exit' }, { t: 'act', pose: 'stand', ms: 4000 });
    run(sim, clock, 1.5);
    expect(ana.pose).toBe('stand');
    expect(ana.icon).toBeNull();
    // A verificação de 1 em 1 s não devolve o "zzz" a quem está de pé.
    run(sim, clock, 1.5);
    expect(ana.icon).toBeNull();
  });

  it('avanço rápido (aba oculta) teletransporta para os destinos', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working')]), clock.now);
    sim.applySnapshot(snap([room('/a', 0), room('/b', 1)], [agent('ana', '/a', 'working'), agent('caio', '/b', 'working')], 2), clock.now);
    clock.now += 20_000;
    sim.fastForward(clock.now);
    const caio = sim.chars.get('caio')!;
    expect(caio.atSpot).toBe(caio.homeSpot);
    expect(caio.alpha).toBe(1);
    expect(sim.rooms.get('/b')!.phase).toBe('ready');
    expect(sim.rooms.get('/b')!.lightOn).toBe(true);
  });

  it('snapshots com falhas não quebram o mundo', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/inexistente', 'working'), agent('bia', '/a', 'working', { parentId: 'ninguem', kind: 'sub' })]), clock.now);
    run(sim, clock, 5);
    expect(sim.chars.size).toBe(2);
    // sala some e volta durante a desmontagem: reconstrói
    sim.applySnapshot(snap([], [], 2), clock.now);
    run(sim, clock, 20);
    sim.applySnapshot(snap([room('/a', 0)], [agent('caio', '/a', 'working')], 3), clock.now);
    run(sim, clock, 5);
    const a = sim.rooms.get('/a');
    expect(a).toBeDefined();
    expect(['building', 'ready']).toContain(a!.phase);
  });

  it('carga inicial: ninguém começa parado em banco de corredor/banheiro e nenhuma sala fica vazia', () => {
    for (const since of [T0, T0 - 5 * 60_000]) {
      const sim = newSim();
      const clock = { now: T0 };
      const agents: AgentInfo[] = [];
      for (let i = 0; i < 12; i++) agents.push(agent(`ocioso-${String.fromCharCode(97 + i)}${'x'.repeat(i)}`, i % 2 ? '/b' : '/a', 'idle', { statusSince: since }));
      sim.applySnapshot(snap([room('/a', 0), room('/b', 1)], agents), clock.now);
      for (const ch of sim.chars.values()) {
        const at = ch.atSpot ? sim.spots.get(ch.atSpot) : undefined;
        expect(at, `${ch.id} sem lugar`).toBeDefined();
        expect(at!.kind).not.toBe('bench');
        // quem acabou de ficar ocioso começa na própria mesa
        if (since === T0) expect(ch.atSpot).toBe(ch.homeSpot);
      }
      for (const id of ['/a', '/b']) expect([...sim.chars.values()].some((c) => c.roomId === id && c.atSpot === c.homeSpot)).toBe(true);
      // e ninguém sai passear nos primeiros segundos
      run(sim, clock, 3);
      if (since === T0) for (const ch of sim.chars.values()) expect(ch.atSpot, ch.id).toBe(ch.homeSpot);
    }
  });

  it('sala lotada: quem sobra trabalha em pé DENTRO da sala (não fica rodando na recepção)', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const agents: AgentInfo[] = [];
    for (let i = 0; i < 26; i++) agents.push(agent(`ag-${i}-${'y'.repeat(i)}`, '/a', 'working'));
    sim.applySnapshot(snap([room('/a', 0)], agents), clock.now);
    run(sim, clock, 25);
    const r = sim.rooms.get('/a')!.layout.rect;
    const inside = (x: number, y: number) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
    const homeless = [...sim.chars.values()].filter((c) => !c.homeSpot);
    expect(homeless.length).toBeGreaterThan(0);
    const tiles = new Set<string>();
    for (const c of homeless) {
      expect(c.standTile, c.id).not.toBeNull();
      expect(inside(c.standTile!.x, c.standTile!.y)).toBe(true);
      expect(inside(c.tx, c.ty), `${c.id} fora da sala em ${c.tx},${c.ty}`).toBe(true);
      const key = `${c.standTile!.x},${c.standTile!.y}`;
      expect(tiles.has(key), `dois no mesmo tile ${key}`).toBe(false);
      tiles.add(key);
    }
    // parados (não andando em círculos) e trabalhando com o notebook
    const before = homeless.map((c) => `${c.tx},${c.ty}`);
    run(sim, clock, 15);
    expect(homeless.map((c) => `${c.tx},${c.ty}`)).toEqual(before);
    expect(homeless.every((c) => c.pose === 'read' && c.held === 'laptop')).toBe(true);
    // vagou um lugar: alguém de pé senta
    const seated = [...sim.chars.values()].find((c) => c.homeSpot && c.atSpot === c.homeSpot)!;
    sim.applySnapshot(snap([room('/a', 0)], agents.filter((a) => a.id !== seated.id), 2), clock.now);
    run(sim, clock, 40, () => homeless.some((c) => !!c.homeSpot && c.atSpot === c.homeSpot));
    expect(homeless.some((c) => !!c.homeSpot && c.atSpot === c.homeSpot)).toBe(true);
  });

  it('delegar: conversa virado para a porta com 💬 (a mão levantada é só para "precisa de você")', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const main = agent('ana', '/a', 'working', { activity: { id: 'a1', kind: 'edit', icon: '✏️', text: 'Editando', at: T0 } });
    sim.applySnapshot(snap([room('/a', 0)], [main]), clock.now);
    run(sim, clock, 0.5);
    sim.applySnapshot(snap([room('/a', 0)], [{ ...main, activity: { id: 'a2', kind: 'delegate', icon: '👥', text: 'Delegando', at: T0 } }], 2), clock.now);
    const ana = sim.chars.get('ana')!;
    expect(ana.icon).toBe('chat');
    const poses = new Set<string>();
    run(sim, clock, 3, () => {
      poses.add(ana.pose);
      return false;
    });
    expect(poses.has('talk')).toBe(true);
    expect(poses.has('raise_hand')).toBe(false);
  });

  it('cada personagem tem ritmo e faixa próprios (quem sai junto não anda sobreposto)', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const agents = ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff'].map((id) => agent(id, '/a', 'working', { seed: id.charCodeAt(0) * 7919 + id.length }));
    sim.applySnapshot(snap([room('/a', 0)], agents), clock.now);
    const chars = [...sim.chars.values()];
    for (const c of chars) {
      expect(c.speedK).toBeGreaterThanOrEqual(0.92);
      expect(c.speedK).toBeLessThanOrEqual(1.08);
      expect(Math.abs(c.lane)).toBeLessThanOrEqual(4);
    }
    expect(new Set(chars.map((c) => c.speedK.toFixed(3))).size).toBeGreaterThan(1);
    expect(new Set(chars.map((c) => c.lane)).size).toBeGreaterThan(1);
  });

  it('personagem editado: seed ou peças novas no snapshot trocam a aparência de quem já está no escritório', () => {
    let calls = 0;
    const spyArt = {
      appearanceFromSeed: (seed: number, opts: { parts?: AppearanceParts } = {}) => {
        calls++;
        return { ...appearance, skin: `#${seed.toString(16).padStart(6, '0')}`, ...opts.parts };
      },
      roomTheme: () => theme,
    } as unknown as ArtModule;
    const sim = new Sim(spyArt, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm' }));
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working', { seed: 1 })]), clock.now);
    run(sim, clock, 0.2);
    expect(sim.chars.get('ana')!.appearance.skin).toBe('#000001');

    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working', { seed: 2, parts: { hairStyle: 'bob' } })], 2), clock.now);
    const ana = sim.chars.get('ana')!;
    expect(ana.appearance.skin).toBe('#000002');
    expect(ana.appearance.hairStyle).toBe('bob');

    const before = calls;
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'idle', { seed: 2, parts: { hairStyle: 'bob' } })], 3), clock.now);
    expect(calls).toBe(before);
  });

  it('personagem editado: só as peças ou só o look mudando (mesma seed) também trocam a aparência', () => {
    let calls = 0;
    const spyArt = {
      appearanceFromSeed: (seed: number, opts: { look?: 'm' | 'f'; parts?: AppearanceParts } = {}) => {
        calls++;
        return { ...appearance, skin: `#${seed.toString(16).padStart(6, '0')}`, look: opts.look ?? appearance.look, ...opts.parts };
      },
      roomTheme: () => theme,
    } as unknown as ArtModule;
    const sim = new Sim(spyArt, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm' }));
    const clock = { now: T0 };
    let rev = 1;
    const apply = (extra: Partial<AgentInfo>): Character => {
      sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working', { seed: 1, look: 'f', ...extra })], rev++), clock.now);
      return sim.chars.get('ana')!;
    };

    expect(apply({}).appearance.hairStyle).toBe('short');

    // mesma seed, peças novas
    expect(apply({ parts: { hairStyle: 'buzz' } }).appearance.hairStyle).toBe('buzz');

    // mesma seed, peças diferentes
    expect(apply({ parts: { hairStyle: 'bob' } }).appearance.hairStyle).toBe('bob');

    // mesma seed, peças removidas: volta ao da fixture
    expect(apply({ parts: undefined }).appearance.hairStyle).toBe('short');

    // mesma seed e mesmas peças, só o look diferente: gera de novo
    apply({ parts: { hairStyle: 'bob' } });
    const before = calls;
    expect(apply({ look: 'm', parts: { hairStyle: 'bob' } }).appearance.look).toBe('m');
    expect(calls).toBe(before + 1);
  });
});

describe('salas sem buracos', () => {
  const inside = (r: { layout: { rect: { x: number; y: number; w: number; h: number } } }, c: { tx: number; ty: number }) =>
    c.tx >= r.layout.rect.x && c.tx < r.layout.rect.x + r.layout.rect.w && c.ty >= r.layout.rect.y && c.ty < r.layout.rect.y + r.layout.rect.h;

  it('carga inicial: as salas ocupam as vagas 0, 1, 2... na ordem do servidor, mesmo com buracos nos slots dele', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/c', 8), room('/a', 0), room('/b', 3)], [agent('ana', '/a', 'working'), agent('bia', '/b', 'working'), agent('caio', '/c', 'working')]), clock.now);
    expect(['/a', '/b', '/c'].map((id) => sim.rooms.get(id)!.slot)).toEqual([0, 1, 2]);
    expect(sim.building.cols).toBe(4);
  });

  it('terminal fechou: a sala mais distante se muda para a vaga, o pessoal vai andando e o prédio encolhe', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0), room('/b', 1), room('/c', 2)];
    const agents = [agent('ana', '/a', 'working'), agent('bia', '/b', 'working'), agent('caio', '/c', 'working'), agent('davi', '/c', 'idle')];
    sim.applySnapshot(snap(rooms, agents), clock.now);
    run(sim, clock, 0.5);
    const c = sim.rooms.get('/c')!;
    const caio = sim.chars.get('caio')!;
    const homeBefore = caio.homeSpot;
    expect(c.slot).toBe(2);
    expect(sim.building.cols).toBe(4);

    // a sessão da sala /b fecha: bia vai embora e a sala é desmontada
    sim.applySnapshot(snap([room('/a', 0), room('/c', 2)], [agents[0], agent('bia', '/b', 'offline'), agents[2], agents[3]], 2), clock.now);
    run(sim, clock, 200, () => !sim.rooms.has('/b'));
    expect(sim.rooms.has('/b')).toBe(false);
    expect(c.slot).toBe(2);

    // a vaga espera um pouco e então a sala /c se muda para ela (reconstruída, apagada)
    run(sim, clock, 3, () => c.slot === 1);
    expect(c.slot).toBe(1);
    expect(c.phase).toBe('building');
    const ghost = [...sim.rooms.values()].find((r) => r.ghost);
    expect(ghost?.slot).toBe(2);
    expect(ghost?.listed).toBe(false);
    // cada um continua com a sua mesa (agora na sala nova) e vai andando até ela, sem teletransporte
    expect(caio.homeSpot).toBe(homeBefore);
    let maxStep = 0;
    let px = caio.x;
    let py = caio.y;
    run(sim, clock, 60, () => {
      maxStep = Math.max(maxStep, Math.hypot(caio.x - px, caio.y - py));
      px = caio.x;
      py = caio.y;
      return !sim.rooms.has(ghost!.id) && caio.atSpot === caio.homeSpot && !caio.step && !caio.queue.length;
    });
    expect(maxStep).toBeLessThan(12);
    expect(caio.atSpot).toBe(caio.homeSpot);
    expect(inside(c, caio)).toBe(true);
    expect(c.phase).toBe('ready');
    expect(c.lightOn).toBe(true);
    // o endereço antigo esvaziou, apagou e foi desmontado; o prédio voltou a ter uma coluna de salas
    expect(sim.rooms.has(ghost!.id)).toBe(false);
    run(sim, clock, 10, () => sim.building.cols === 3);
    expect(sim.building.cols).toBe(3);
    // davi (ocioso, talvez passeando) também tem o lugar dele na sala nova
    expect(c.layout.spots.some((p) => p.id === sim.chars.get('davi')!.homeSpot)).toBe(true);
  });

  it('quem está indo embora não se muda: a vaga fica até a sala dela sumir', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0), room('/b', 1), room('/c', 2)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent('bia', '/b', 'working'), agent('caio', '/c', 'working')]), clock.now);
    run(sim, clock, 0.5);
    const c = sim.rooms.get('/c')!;
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'working'), agent('bia', '/b', 'offline'), agent('caio', '/c', 'offline')], 2), clock.now);
    let moved = false;
    run(sim, clock, 240, () => {
      if (c.slot !== 2 || [...sim.rooms.values()].some((r) => r.ghost)) moved = true;
      return !sim.rooms.has('/b') && !sim.rooms.has('/c');
    });
    expect(moved).toBe(false);
    expect(sim.rooms.has('/c')).toBe(false);
    run(sim, clock, 5, () => sim.building.cols === 3);
    expect(sim.building.cols).toBe(3);
  });

  it('abre e fecha ao acaso (inclusive no meio de uma mudança): ninguém se teletransporta e no fim não sobra buraco', () => {
    let seed = 12345;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
    const sim = newSim();
    const clock = { now: T0 };
    const ids = ['/a', '/b', '/c', '/d', '/e', '/f', '/g'];
    const open = new Map<string, number>();
    ids.slice(0, 5).forEach((id, i) => open.set(id, i));
    let nextSlot = 5;
    let rev = 1;
    const agentsOf = (id: string, status: AgentInfo['status']) => [agent(`${id}-1`, id, status), agent(`${id}-2`, id, status === 'offline' ? 'offline' : 'idle')];
    const closed = new Set<string>();
    const push = () => {
      const rs = [...open].map(([id, slot]) => room(id, slot));
      const as = [...open.keys()].flatMap((id) => agentsOf(id, 'working')).concat([...closed].flatMap((id) => agentsOf(id, 'offline')));
      sim.applySnapshot(snap(rs, as, ++rev), clock.now);
    };
    push();
    let maxStep = 0;
    // por personagem (quem volta com o mesmo id é outro personagem, que sai do elevador)
    const last = new WeakMap<object, { x: number; y: number }>();
    const track = () => {
      for (const ch of sim.chars.values()) {
        const p = last.get(ch);
        if (p && ch.visible && !ch.inside && clock.now >= ch.hiddenUntil) maxStep = Math.max(maxStep, Math.hypot(ch.x - p.x, ch.y - p.y));
        last.set(ch, { x: ch.x, y: ch.y });
      }
      return false;
    };
    for (let round = 0; round < 14; round++) {
      const roll = rnd();
      if (roll < 0.55 && open.size > 1) {
        const id = [...open.keys()][Math.floor(rnd() * open.size)];
        open.delete(id);
        closed.add(id);
      } else {
        const id = ids.find((x) => !open.has(x));
        if (id) {
          open.set(id, nextSlot++);
          closed.delete(id);
        }
      }
      push();
      run(sim, clock, 4 + rnd() * 40, track);
    }
    run(sim, clock, 400, () => {
      track();
      const rs = [...sim.rooms.values()];
      const compact = rs.every((r) => r.slot < rs.length);
      return compact && rs.every((r) => r.listed && r.phase === 'ready' && !r.ghost) && [...sim.chars.values()].every((c) => !c.leaving);
    });
    const slots = [...sim.rooms.values()].map((r) => r.slot).sort((a, b) => a - b);
    expect([...sim.rooms.keys()].sort()).toEqual([...open.keys()].sort());
    expect(slots).toEqual(slots.map((_, i) => i));
    expect([...sim.rooms.values()].some((r) => r.ghost)).toBe(false);
    run(sim, clock, 20, () => sim.building.cols === 2 + Math.ceil(open.size / 2));
    expect(sim.building.cols).toBe(2 + Math.ceil(open.size / 2));
    expect(maxStep).toBeLessThan(12);
  });

  it('sala que abre depois ocupa a primeira vaga livre', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0), room('/c', 2)], [agent('ana', '/a', 'working'), agent('caio', '/c', 'working')]), clock.now);
    expect(sim.rooms.get('/c')!.slot).toBe(1);
    run(sim, clock, 0.5);
    // o servidor manda a sala nova num slot alto; no prédio ela vai para a vaga 2
    sim.applySnapshot(snap([room('/a', 0), room('/c', 2), room('/d', 7)], [agent('ana', '/a', 'working'), agent('caio', '/c', 'working'), agent('duda', '/d', 'working')], 2), clock.now);
    expect(sim.rooms.get('/d')!.slot).toBe(2);
    expect(sim.rooms.get('/d')!.phase).toBe('building');
  });
});

describe('espera de shell', () => {
  const MIN = 60_000;
  const shell = (ageMs: number, extra: Partial<ShellJob> = {}): ShellJob => ({
    id: `b-${ageMs}`,
    label: 'Rodar a suíte completa',
    startedAt: T0 - ageMs,
    background: true,
    kind: 'shell',
    ...extra,
  });
  const done = (id: string, error = false): AgentInfo['activity'] => ({ id, kind: 'run', icon: error ? '❌' : '✅', text: 'Shell concluído', tool: SHELL_DONE_TOOL, error, at: T0 });

  it('status shell: fica na mesa com o balde de pipoca e não sai para passear', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('ana', '/a', 'shell', { shells: [shell(20_000)] })]), clock.now);
    const ana = sim.chars.get('ana')!;
    expect(ana.mode).toBe('shell');
    expect(ana.shellCount).toBe(1);
    expect(ana.shellLabel).toBe('Rodar a suíte completa');
    ana.nextOutingAt = 1;
    run(sim, clock, 60, () => ana.atSpot !== ana.homeSpot);
    expect(ana.atSpot).toBe(ana.homeSpot);
    expect(ana.pose).toBe('wait');
    expect(ana.held).toBe('popcorn');
    expect(ana.shellStage).toBe('popcorn');
  });

  it('a escalada segue a idade do shell mais antigo: giros, teia/bocejo e cochilo', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'shell', { shells: [shell(4 * MIN), shell(30_000)] })]), clock.now);
    const ana = sim.chars.get('ana')!;
    expect(ana.shellCount).toBe(2);
    run(sim, clock, 0.2);
    expect(ana.shellStage).toBe('restless');
    expect(ana.held).toBe('none');
    const home = sim.spots.get(ana.homeSpot)!;
    const dirs = new Set<string>();
    run(sim, clock, 30, () => {
      dirs.add(ana.dir);
      return false;
    });
    // pelo menos um giro completo na cadeira
    expect(dirs.size).toBe(4);
    expect(ana.dir).toBe(home.dir);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'shell', { shells: [shell(12 * MIN + (clock.now - T0))] })], 2), clock.now);
    run(sim, clock, 0.1);
    expect(ana.shellStage).toBe('cobweb');
    let yawned = false;
    run(sim, clock, 40, () => {
      if (ana.chatEmoji === '🥱' && ana.pose === 'sleep') yawned = true;
      return yawned;
    });
    expect(yawned).toBe(true);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'shell', { shells: [shell(26 * MIN + (clock.now - T0))] })], 3), clock.now);
    run(sim, clock, 0.1);
    expect(ana.shellStage).toBe('nap');
    expect(ana.pose).toBe('sleep');
  });

  it('passeando quando o shell começa: volta para a mesa (sai da cabine normalmente)', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'idle')]), clock.now);
    const ana = sim.chars.get('ana')!;
    ana.nextOutingAt = 1;
    run(sim, clock, 60, () => ana.atSpot !== ana.homeSpot && !!ana.step && ana.step.t !== 'exit');
    expect(ana.atSpot === ana.homeSpot).toBe(false);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'shell', { shells: [shell(1000)] })], 2), clock.now);
    expect(ana.mode).toBe('shell');
    let ran = false;
    run(sim, clock, 60, () => {
      if (ana.pose === 'run') ran = true;
      return ana.atSpot === ana.homeSpot && !ana.step && !ana.queue.length;
    });
    expect(ana.atSpot).toBe(ana.homeSpot);
    expect(ran).toBe(false);
    run(sim, clock, 0.1);
    expect(ana.pose).toBe('wait');
  });

  it('comando longo em primeiro plano: digitando nos primeiros 10 s, depois a mesma espera', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    const fg = shell(0, { id: 'toolu_1', background: false });
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working', { shells: [fg] })]), clock.now);
    const ana = sim.chars.get('ana')!;
    run(sim, clock, 5);
    expect(ana.mode).toBe('work');
    expect(ana.pose).toBe('type');
    run(sim, clock, 7);
    expect(ana.mode).toBe('shell');
    expect(ana.pose).toBe('wait');
    expect(ana.atSpot).toBe(ana.homeSpot);
    // o comando terminou (tool_result): volta a digitar
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working', { shells: [] })], 2), clock.now);
    run(sim, clock, 0.2);
    expect(ana.mode).toBe('work');
    expect(ana.pose).toBe('type');
  });

  it('shell concluído: levanta, comemora com ⭐ e confete e volta a trabalhar', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    const base = agent('ana', '/a', 'shell', { shells: [shell(2 * MIN)], activity: { id: 'a0', kind: 'run', icon: '💻', text: 'Rodando', at: T0 } });
    sim.applySnapshot(snap(rooms, [base]), clock.now);
    run(sim, clock, 0.5);
    const ana = sim.chars.get('ana')!;
    // a notificação chega e o agente já volta a trabalhar no mesmo snapshot
    sim.applySnapshot(snap(rooms, [{ ...base, status: 'working', shells: [], activity: done('a1') }], 2), clock.now);
    expect(ana.icon).toBe('star');
    expect(sim.effects.some((e) => e.kind === 'confetti' && e.charId === 'ana')).toBe(true);
    const poses = new Set<string>();
    run(sim, clock, 3, () => {
      poses.add(ana.pose);
      return false;
    });
    expect(poses.has('stretch')).toBe(true);
    run(sim, clock, 5, () => ana.atSpot === ana.homeSpot && ana.pose === 'type');
    expect(ana.atSpot).toBe(ana.homeSpot);
    expect(ana.mode).toBe('work');
    expect(ana.pose).toBe('type');
  });

  it('fim de shell antigo não comemora na carga; um novo atrás de outra atividade comemora', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    const old = done('old')!;
    const base = agent('ana', '/a', 'working', { recent: [old], activity: { id: 'a0', kind: 'edit', icon: '✏️', text: 'Editando', at: T0 } });
    sim.applySnapshot(snap(rooms, [base]), clock.now);
    run(sim, clock, 0.5);
    const ana = sim.chars.get('ana')!;
    expect(ana.icon).toBeNull();
    expect(sim.effects.length).toBe(0);
    const fresh = { ...done('new')!, at: T0 + 400 };
    const later = { id: 'a2', kind: 'read' as const, icon: '📖', text: 'Lendo a saída', at: T0 + 450 };
    sim.applySnapshot(snap(rooms, [{ ...base, recent: [old, fresh, later], activity: later }], 2), clock.now);
    expect(ana.icon).toBe('star');
    expect(sim.effects.length).toBe(1);
    // o mesmo snapshot de novo não comemora outra vez
    sim.applySnapshot(snap(rooms, [{ ...base, recent: [old, fresh, later], activity: later }], 3), clock.now);
    expect(sim.effects.length).toBe(1);
  });

  it('shell falhou: nuvenzinha de chuva, cabeça baixa por ~4 s, sem confete', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const rooms = [room('/a', 0)];
    const base = agent('ana', '/a', 'shell', { shells: [shell(2 * MIN), shell(MIN)], activity: { id: 'a0', kind: 'run', icon: '💻', text: 'Rodando', at: T0 } });
    sim.applySnapshot(snap(rooms, [base]), clock.now);
    run(sim, clock, 0.5);
    const ana = sim.chars.get('ana')!;
    sim.effects.length = 0;
    // um dos dois falhou; o outro continua rodando
    sim.applySnapshot(snap(rooms, [{ ...base, shells: [shell(MIN)], activity: done('a1', true) }], 2), clock.now);
    expect(ana.icon).toBe('storm');
    expect(sim.effects.length).toBe(0);
    run(sim, clock, 1);
    expect(ana.pose).toBe('sleep');
    expect(ana.atSpot).toBe(ana.homeSpot);
    run(sim, clock, 4);
    expect(ana.icon).toBeNull();
    expect(ana.mode).toBe('shell');
    expect(ana.shellCount).toBe(1);
    expect(ana.pose).toBe('wait');
  });
});

describe('chegada de carro', () => {
  const ids = (want: boolean, n: number, tag = 'c') => {
    const out: string[] = [];
    for (let i = 0; out.length < n; i++) if (arrivesByCar(`${tag}${i}`) === want) out.push(`${tag}${i}`);
    return out;
  };
  const carSim = () => new Sim(art, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm' }), null, { cars: true, street: new Street(mulberry32(5), false) });
  const rooms = [room('/a', 0)];
  const stepOf = (c: Character) => c.step?.t ?? c.queue[0]?.t;
  const seated = (c: Character) => !!c.homeSpot && c.atSpot === c.homeSpot && !c.step && !c.queue.length;
  /** ana carrega o prédio; depois `others` chegam num snapshot novo (nunca na carga inicial). */
  function start(others: AgentInfo[]) {
    const sim = carSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working')]), clock.now);
    run(sim, clock, 0.2);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), ...others], 2), clock.now);
    return { sim, clock };
  }

  it('principal com id de carro: passo car, abre a porta de vidro, não usa elevador e senta', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([agent(id, '/a', 'working')]);
    const ch = sim.chars.get(id)!;
    expect(stepOf(ch)).toBe('car');
    let door = 0;
    let elev = 0;
    run(sim, clock, 120, () => {
      door = Math.max(door, sim.entrance.door);
      for (const e of sim.elevators) elev = Math.max(elev, e.door);
      return seated(ch);
    });
    expect(seated(ch)).toBe(true);
    expect(door).toBeGreaterThanOrEqual(3);
    expect(elev).toBe(0);
  });

  it('com a chegada de carro desligada, principal com id de carro sai do elevador', () => {
    const [id] = ids(true, 1);
    const sim = new Sim(art, () => ({ ...DEFAULT_WORLD_OPTIONS, liveliness: 'calm', carArrivals: false }), null, { cars: true, street: new Street(mulberry32(5), false) });
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working')]), T0);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent(id, '/a', 'working')], 2), T0 + 200);
    expect(stepOf(sim.chars.get(id)!)).toBe('elevOut');
  });

  it('subagente com id de carro sai do elevador; a carga inicial nunca tem carro', () => {
    const [id] = ids(true, 1);
    const { sim } = start([agent(id, '/a', 'working', { kind: 'sub', parentId: 'ana' })]);
    expect(stepOf(sim.chars.get(id)!)).toBe('elevOut');
    const first = carSim();
    first.applySnapshot(snap(rooms, [agent(id, '/a', 'working')]), T0);
    const c = first.chars.get(id)!;
    expect([c.step?.t, ...c.queue.map((s) => s.t)]).not.toContain('car');
  });

  it('determinismo: dt = 1/60 e dt = 4 s entregam os mesmos ids de carro e todos sentam', () => {
    const list = [...ids(true, 3), ...ids(false, 2, 'e')];
    const play = (dt: number) => {
      const { sim, clock } = start(list.map((id) => agent(id, '/a', 'working')));
      const byCar = new Set<string>();
      for (let t = 0; t < 300; t += dt) {
        clock.now += dt * 1000;
        sim.update(dt, clock.now);
        for (const id of list) {
          const c = sim.chars.get(id);
          if (c?.step?.t === 'car' && c.step.phase >= 2) byCar.add(id);
        }
        if (list.every((id) => seated(sim.chars.get(id)!))) break;
      }
      return { byCar: [...byCar].sort(), all: list.every((id) => seated(sim.chars.get(id)!)) };
    };
    const fine = play(1 / 60);
    const coarse = play(4);
    expect(fine.all).toBe(true);
    expect(coarse.all).toBe(true);
    expect(fine.byCar).toEqual([...ids(true, 3)].sort());
    expect(coarse.byCar).toEqual(fine.byCar);
  });

  it('a sessão acaba dentro do carro: some sem aparecer e o carro não para', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([agent(id, '/a', 'working')]);
    const ch = sim.chars.get(id)!;
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working')], 3), clock.now);
    let alpha = 0;
    let stopped = false;
    run(sim, clock, 20, () => {
      alpha = Math.max(alpha, ch.alpha);
      stopped ||= sim.street.cars.some((c) => c.phase === 'stopped');
      return !sim.chars.has(id);
    });
    expect(sim.chars.has(id)).toBe(false);
    expect(clock.now - T0).toBeGreaterThanOrEqual(MISSING_DEBOUNCE_MS);
    expect(alpha).toBe(0);
    expect(stopped).toBe(false);
  });

  it('faixa travada: passa de CAR_WAIT_MAX_MS e chega pelo elevador', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([]);
    const g = streetGeometry(columnsFor([]));
    expect(sim.street.spawn('sedan', 1, { x: g.x0 + 20, stopped: true })).toBe(true);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent(id, '/a', 'working')], 3), clock.now);
    const ch = sim.chars.get(id)!;
    const t0 = clock.now;
    expect(stepOf(ch)).toBe('car');
    run(sim, clock, 60, () => stepOf(ch) === 'elevOut');
    expect(clock.now - t0).toBeGreaterThanOrEqual(CAR_WAIT_MAX_MS);
    run(sim, clock, 120, () => seated(ch));
    expect(seated(ch)).toBe(true);
    expect(sim.entrance.door).toBe(0);
  });

  it('mudança de status durante a espera e depois faixa travada: o agente chega visível pelo elevador', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([]);
    const g = streetGeometry(columnsFor([]));
    expect(sim.street.spawn('sedan', 1, { x: g.x0 + 20, stopped: true })).toBe(true);
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent(id, '/a', 'working')], 3), clock.now);
    const ch = sim.chars.get(id)!;
    run(sim, clock, 5);
    expect(stepOf(ch)).toBe('car');
    sim.applySnapshot(snap(rooms, [agent('ana', '/a', 'working'), agent(id, '/a', 'waiting')], 4), clock.now);
    run(sim, clock, 60, () => stepOf(ch) === 'elevOut');
    expect(stepOf(ch)).toBe('elevOut');
    run(sim, clock, 30);
    expect(ch.inside).toBe(false);
    expect(ch.alpha).toBe(1);
  });

  it('fastForward com o agente ainda no carro e saindo: some sem aparecer no corredor', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([agent(id, '/a', 'working')]);
    const ch = sim.chars.get(id)!;
    run(sim, clock, 0.1);
    expect(ch.step?.t === 'car' && ch.step.phase).toBe(0);
    ch.mode = 'leave';
    sim.fastForward(clock.now);
    expect(sim.chars.has(id)).toBe(false);
  });

  it('fastForward na fase 2: no tile (1, ENTRANCE_ROW), fora do carro e porta solta', () => {
    const [id] = ids(true, 1);
    const { sim, clock } = start([agent(id, '/a', 'working')]);
    const ch = sim.chars.get(id)!;
    run(sim, clock, 120, () => ch.step?.t === 'car' && ch.step.phase === 2);
    expect(ch.step?.t === 'car' && ch.step.phase).toBe(2);
    sim.fastForward(clock.now);
    expect(ch.inside).toBe(false);
    expect(ch.alpha).toBe(1);
    expect(sim.entrance.door).toBe(0);
    expect(['merge', undefined]).toContain(sim.street.arrival(id)?.phase);
    // o passo car termina em (1, ENTRANCE_ROW) e o resto do plano segue dali até a mesa
    expect(ENTRANCE_ROW).toBeGreaterThan(0);
    expect(ch.atSpot).toBe(ch.homeSpot);
  });
});

describe('street to venue and back', () => {
  for (const site of Object.keys(lots).filter(hasWorkrooms)) {
    it(site + ' joins the street to reception and the reserved upper or project room', () => {
      const [x,y] = lots[site], [hx, hy] = lots.tower;
      expect(directions(hx,hy,x,y).slice(-2)).toEqual([x,y]);
      expect(directions(x,y,hx,hy).slice(-2)).toEqual([hx,hy]);
      const clock = { now: T0 };
      const a = agent('arriving', '/a', 'idle', { provider: 'qubit' });
      const b = agent('already-here', '/a', 'idle');
      const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null,
        { visit: true, venue: true, site: { place:site, label:site, workplace:true }, cars: false, enteringVenue: id => id === a.id });
      const rooms: Rooms = new Map();
      const floors = ensureFloors(rooms, site);
      const target = floors.at(-1)!;
      assign(rooms, target.key, 0, session(a));
      const street = { inside: site, entered: 0, pause: 27 };
      const project = room('/a', 0);
      const base = snap([project], [a,b]);
      const update = (a: AgentInfo) => sim.applySnapshot(venueSnapshot(base, site, site,
        townVisitors([a,b], new Set([a.id,b.id]), new Set()), rooms), clock.now);
      expect(throughDoor(street, site, thresholdSeconds - .01)).toBe(false);
      expect(throughDoor(street, site, thresholdSeconds)).toBe(true);
      update(a);
      const actor = sim.chars.get(a.id)!;
      expect(actor.arriving).toBe(true);
      expect(sim.chars.get(b.id)?.arriving).toBe(false);
      expect(actor.roomId).toBe('venue/' + site + (floors.length > 1 ? '/' + target.key : ''));
      const seated = () => !!actor.homeSpot && actor.atSpot === actor.homeSpot;
      run(sim, clock, 24, seated);
      expect(seated()).toBe(true);
      expect(sim.spots.reservedBy(a.id)).toContain(actor.homeSpot);
      // Switch to the source project without rebuilding the character.
      assign(rooms, target.key, 0, '');
      update(a);
      expect(sim.chars.get(a.id)).toBe(actor);
      expect(actor.roomId).toBe('/a');
      run(sim, clock, 24, seated);
      expect(seated()).toBe(true);
      update({ ...a, status: 'working' });
      expect(sim.chars.has(a.id)).toBe(false);
      expect(sim.spots.reservedBy(a.id)).toEqual([]);
      expect(sim.chars.has(b.id)).toBe(true);
      // A second visit is interrupted while crossing the corridor.
      assign(rooms, target.key, 0, session(a));
      update(a);
      const returning = sim.chars.get(a.id)!;
      run(sim, clock, 4, () => returning.step?.t === 'go');
      expect(returning.step?.t).toBe('go');
      expect(sim.spots.reservedBy(a.id)).toContain(returning.homeSpot);
      update({ ...a, status: 'waiting' });
      expect(sim.chars.has(a.id)).toBe(false);
      expect(sim.spots.reservedBy(a.id)).toEqual([]);
      expect(rooms.get(target.key)?.desks[0]).toBe(session(a));
      expect(base.agents[0].roomId).toBe('/a');
      expect(base.agents[0].status).toBe('idle');
    });
  }

  for (const place of Object.keys(lots).filter(p => p !== 'tower' && !hasWorkrooms(p))) {
    it(place + ' seats arrivals without desks and releases every reservation when work starts', () => {
      const site = { place, label: place, workplace: false };
      const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null,
        { visit: true, venue: true, site, cars: false, enteringVenue: () => true });
      const clock = { now: T0 };
      const guest = agent('arriving', '/a', 'idle');
      const base = snap([room('/a', 0)], [guest]);
      const arrive = (a: AgentInfo) => sim.applySnapshot(venueSnapshot(base, place, place,
        townVisitors([a], new Set([a.id]), new Set()), new Map()), clock.now);
      arrive(guest);
      const actor = sim.chars.get(guest.id)!;
      const seated = () => !!actor.homeSpot && actor.atSpot === actor.homeSpot;
      run(sim, clock, 30, seated);
      expect(seated()).toBe(true);
      expect(sim.spots.get(actor.homeSpot)?.kind).toBe('stool');
      arrive({ ...guest, status: 'working' });
      expect(sim.chars.has(guest.id)).toBe(false);
      expect(sim.spots.reservedBy(guest.id)).toEqual([]);
    });
  }

  it('walks to the cinema screening without a click and gives up both seats on recall', () => {
    const site = { place: 'cinema', label: 'Cinema', workplace: true };
    const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit: true, venue: true, site, cars: false });
    const clock = { now: T0 };
    const guest = agent('moviegoer', '/team', 'idle');
    const base = snap([room('/team', 0)], [guest]);
    sim.applySnapshot(venueSnapshot(base, site.place, site.label, [guest], new Map()), clock.now);
    const viewer = sim.chars.get(guest.id)!;
    const watching = () => viewer.held === 'popcorn' && sim.spots.get(viewer.atSpot)?.areaId === 'venue/cinema';
    run(sim, clock, 420, watching);
    expect(watching()).toBe(true);
    expect(sim.spots.reservedBy(guest.id)).toContain(viewer.homeSpot);
    sim.applySnapshot(venueSnapshot(base, site.place, site.label, [], new Map()), clock.now);
    expect(sim.spots.reservedBy(guest.id)).toEqual([]);
  });

  it.each(['court', 'football', 'pingpong', 'park'])('visits the %s activity area on foot and releases it on recall', (place) => {
    const site = { place, label: place, workplace: false };
    const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit: true, venue: true, site, cars: false });
    const clock = { now: T0 };
    const guest = agent('runner', '/team', 'idle');
    const base = snap([room('/team', 0)], [guest]);
    sim.applySnapshot(venueSnapshot(base, place, place, [guest], new Map()), clock.now);
    const visitor = sim.chars.get(guest.id)!;
    const arrived = () => !!sim.spots.get(visitor.atSpot)?.group?.startsWith('practice:');
    run(sim, clock, 900, arrived);
    expect(arrived()).toBe(true);
    expect(visitor.seated).toBe(false);
    sim.applySnapshot(venueSnapshot(base, place, place, [], new Map()), clock.now);
    expect(sim.spots.reservedBy(guest.id)).toEqual([]);
  });

  it('plays the park keyboard autonomously and releases it on recall', () => {
    const site = { place: 'park', label: 'Park', workplace: false };
    const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit: true, venue: true, site, cars: false });
    const clock = { now: T0 };
    const guest = agent('pianist', '/team', 'idle');
    const base = snap([room('/team', 0)], [guest]);
    sim.applySnapshot(venueSnapshot(base, 'park', 'Park', [guest], new Map()), clock.now);
    const player = sim.chars.get(guest.id)!;
    const playing = () => player.pose === 'type' && sim.spots.get(player.atSpot)?.group === 'visit:pavilion';
    run(sim, clock, 3600, playing);
    expect(playing()).toBe(true);
    expect(player.seated).toBe(true);
    run(sim, clock, 52);
    expect(playing()).toBe(true);
    sim.applySnapshot(venueSnapshot(base, 'park', 'Park', [], new Map()), clock.now);
    expect(sim.spots.reservedBy(guest.id)).toEqual([]);
  });

  it('walks to an airport department without a click and gives up both seats on recall', () => {
    const site = { place: 'airport', label: 'Airport', workplace: true };
    const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit: true, venue: true, site, cars: false });
    const clock = { now: T0 };
    const guest = agent('moviegoer', '/team', 'idle');
    const base = snap([room('/team', 0)], [guest]);
    sim.applySnapshot(venueSnapshot(base, site.place, site.label, [guest], new Map()), clock.now);
    const viewer = sim.chars.get(guest.id)!;
    const watching = () => viewer.held === 'phone' && !!sim.spots.get(viewer.atSpot)?.group?.startsWith('visit:');
    run(sim, clock, 900, watching);
    expect(watching()).toBe(true);
    expect(sim.spots.reservedBy(guest.id)).toContain(viewer.homeSpot);
    sim.applySnapshot(venueSnapshot(base, site.place, site.label, [], new Map()), clock.now);
    expect(sim.spots.reservedBy(guest.id)).toEqual([]);
  });

  it('releases the lift immediately on replacement and disconnect', () => {
    const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit:true, venue:true, enteringVenue: () => true });
    const clock = { now: T0 };
    const a = agent('same', '/a', 'idle');
    const rooms = [room('/a', 0)];
    sim.applySnapshot(snap(rooms,[a]),clock.now);
    const old = sim.chars.get(a.id);
    run(sim,clock,.15);
    expect(sim.elevators.some(e => e.load)).toBe(true);
    sim.applySnapshot(snap(rooms,[{ ...a, sessionId:'next' }]),clock.now);
    expect(sim.chars.get(a.id)).not.toBe(old);
    expect(sim.elevators.every(e => !e.load)).toBe(true);
    run(sim,clock,1);
    sim.applySnapshot(snap(rooms,[]),clock.now);
    expect(sim.elevators.every(e => !e.load)).toBe(true);
    expect(sim.chars.size).toBe(0);
  });
});

it('lights HQ until the last occupant leaves, even when idle or a switch action is late', () => {
  const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, { visit:true, cars:false });
  const clock = { now:T0 };
  const rooms = [room('/lights',0)];
  sim.applySnapshot(snap(rooms, [agent('worker','/lights','idle')]),clock.now);
  run(sim,clock,4);
  const target = sim.rooms.get('/lights')!;
  const guest = sim.setVisitor(agent('guest','/lights','idle'), clock.now)!;
  run(sim,clock,4);
  guest.queue.length = 0;
  const enter = () => {
    guest.placeAtTile(target.layout.rect.x + 3, target.layout.rect.y + 5);
    run(sim,clock,0.5);
    expect(target.light(clock.now)).toBe(1);
  };
  const leave = () => {
    const hall = sim.building.corridor.rect;
    guest.placeAtTile(hall.x+3,hall.y+1);
    run(sim,clock,0.5);
  };
  const worker = sim.chars.get('worker')!;
  worker.queue.length = 0;
  worker.step = null;
  worker.thinkAt = Infinity;
  worker.placeAtTile(target.layout.rect.x + 4, target.layout.rect.y + 5);
  target.setLight(false,clock.now-2000);
  enter();
  leave();
  expect(target.light(clock.now)).toBe(1);
  const hall = sim.building.corridor.rect;
  worker.placeAtTile(hall.x+5,hall.y+1);
  target.setLight(true,clock.now);
  run(sim,clock,0.5);
  expect(target.light(clock.now)).toBe(0);
  enter();
  leave();
  expect(target.light(clock.now)).toBe(0);
});

it('local venue staff can leave their stations and perform a shift at every destination', () => {
  const missing:string[]=[];
  for(const place of Object.keys(cityExhibits) as (keyof typeof cityExhibits)[]){
    const clock={now:T0};
    const sim=new Sim(art,()=>DEFAULT_WORLD_OPTIONS,null,{
      visit:true,venue:true,cars:false,site:{place,label:place,workplace:hasWorkrooms(place)}
    });
    const hosts=['Mika','Sol','Nora'].map((name,i)=>({...localProfile(name,400+i),
      roomId:'venue/'+place,id:'venue-host/'+place+'/'+i}));
    const local=venueSnapshot(snap([],[]),place,place,[],new Map());
    local.agents.push(...hosts);
    sim.applySnapshot(local,T0);
    const working=()=>hosts.some(h=>sim.chars.get(h.id)?.bubbleText===dutyLine(place,h.id));
    run(sim,clock,40,working);
    if(!working())missing.push(place);
  }
  expect(missing).toEqual([]);
});

it.each(['zoo', 'hotel'])('keeps %s lit for staff after a visitor leaves, then dims the empty room', place => {
  const sim = new Sim(art, () => DEFAULT_WORLD_OPTIONS, null, {
    visit:true, venue:true, cars:false, site:{place,label:place,workplace:hasWorkrooms(place)}
  });
  const clock = {now:T0};
  const local = venueSnapshot(snap([],[]), place, place, [], new Map());
  const id = 'venue/'+place;
  local.agents.push({...localProfile('Nora',402),id:'venue-host/'+place+'/0',roomId:id});
  sim.applySnapshot(local,T0);
  run(sim,clock,1);
  const target=sim.rooms.get(id)!;
  const guest=sim.setVisitor(agent('guest',id,'idle'),clock.now)!;
  const hall=sim.building.corridor.rect;
  guest.queue.length=0;
  guest.placeAtTile(target.layout.rect.x+3,target.layout.rect.y+5);
  run(sim,clock,.5);
  guest.placeAtTile(hall.x+3,hall.y+1);
  target.setLight(false,clock.now-2000);
  run(sim,clock,.5);
  expect(target.light(clock.now)).toBe(1);
  sim.applySnapshot({...local,agents:[],rev:2},clock.now);
  run(sim,clock,2);
  expect(target.light(clock.now)).toBe(0);
});

it('routes from reception into every public and service room and back in all venue layouts', () => {
  const failures:string[]=[];
  for(const place of Object.keys(cityExhibits)){
    const clock={now:T0};
    const sim=new Sim(art,()=>DEFAULT_WORLD_OPTIONS,null,{
      visit:true,venue:true,cars:false,site:{place,label:place,workplace:hasWorkrooms(place)}
    });
    const rooms:Rooms=new Map();
    ensureFloors(rooms,place);
    sim.applySnapshot(venueSnapshot(snap([],[]),place,place,[],rooms),T0);
    run(sim,clock,5);
    const {core,grid}=sim.building;
    const lift=core.flatMap(a=>a.spots).find(s=>s.kind==='elevator')!;
    const path=new PathFinder(grid);
    for(const area of [...core,...Array.from(sim.rooms.values(),r=>r.layout)]){
      const {x,y,w,h}=area.rect;
      let reached=false;
      for(let j=y+2;j<y+h-2&&!reached;j++)
        for(let i=x+2;i<x+w-2&&!reached;i++)
          reached=grid.walkable(i,j)&&path.find(lift.tx,lift.ty,i,j,[])&&path.find(i,j,lift.tx,lift.ty,[]);
      if(!reached)failures.push(place+'/'+area.id);
    }
  }
  expect(failures).toEqual([]);
});

describe('room and worker lifecycle across partial provider updates', () => {
  it('keeps nine workers in their project when room metadata arrives late', () => {
    const sim = newSim();
    const clock = { now: T0 };
    const people = Array.from({length: 9}, (_, i) => agent('staff-' + i, '/late', 'working'));
    const first = snap([], people);
    sim.applySnapshot(first, clock.now);
    run(sim, clock, 20);
    const provisional = sim.rooms.get('/late')!;
    expect(first.rooms).toHaveLength(0);
    expect(provisional.phase).toBe('ready');
    expect(sim.occupants(provisional)).toBe(9);
    const positions = () => [...sim.chars.values()].map(c => c.atSpot ?? JSON.stringify(c.standTile));
    const before = positions();
    expect(new Set(before).size).toBe(9);
    expect(before).not.toContain('null');
    sim.applySnapshot(snap([{...room('/late', 0), name: 'Late arrivals'}], people, 2), clock.now);
    expect(sim.rooms.get('/late')).toBe(provisional);
    expect(provisional.info.name).toBe('Late arrivals');
    expect(positions()).toEqual(before);
  });

  for (const skip of [false, true]) it('recovers a reassignment during departure, skipping time = ' + skip, () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.applySnapshot(snap([room('/a', 0)], [agent('amy', '/a', 'working')]), clock.now);
    sim.applySnapshot(snap([], [], 2), clock.now);
    run(sim, clock, 30, () => !!sim.chars.get('amy')?.leaving);
    expect(sim.chars.get('amy')?.leaving).toBe(true);
    sim.applySnapshot(snap([], [agent('amy', '/b', 'working')], 3), clock.now);
    if (skip) sim.fastForward(clock.now += 10000);
    run(sim, clock, 65);
    const worker = sim.chars.get('amy')!;
    expect(worker.roomId).toBe('/b');
    expect(worker.homeSpot).toBeTruthy();
    expect(worker.atSpot).toBe(worker.homeSpot);
    expect(sim.rooms.has('/a')).toBe(false);
    expect(sim.chars.size).toBe(1);
  });

  it('does not recover a withdrawn assignment or a hidden project', () => {
    const sim = newSim();
    const clock = { now: T0 };
    sim.hiddenRooms.add('/private');
    sim.applySnapshot(snap([], [agent('x','/private','working'), agent('y','/inactive','offline')]), clock.now);
    expect(sim.rooms.size).toBe(0);
  });
});

it('lights a room only for people visible on its floor', () => {
  const sim = newSim();
  sim.applySnapshot(snap([room('/a', 0)], [agent('worker', '/a', 'working')]), T0);
  const c = sim.chars.get('worker')!;
  const rect = sim.rooms.get('/a')!.layout.rect;
  Object.assign(c, {tx:rect.x+4,ty:rect.y+5,inside:false,alpha:1,hiddenUntil:0});
  expect(sim.someoneIn(rect)).toBe(true);
  for (const patch of [{inside:true},{alpha:0},{hiddenUntil:T0+500},{gone:true},{inTown:true}]) {
    Object.assign(c,{inside:false,alpha:1,hiddenUntil:0,gone:false},patch);
    expect(sim.someoneIn(rect)).toBe(false);
  }
});

it.each(Object.keys(cityExhibits))('waits for two physical arrivals in every %s wing and a newly built scene',place=>{
  const clock={now:T0};
  const sim=new Sim(art,()=>DEFAULT_WORLD_OPTIONS,null,{
    visit:true,venue:true,cars:false,site:{place,label:place,workplace:hasWorkrooms(place)}
  });
  const people=['A','B'].map((name,i)=>({...localProfile(name,300+i),roomId:'venue/'+place}));
  const ids=people.map(a=>a.id);
  const local=venueSnapshot(snap([],people),place,place,people,new Map());
  sim.applySnapshot(local,T0);
  run(sim,clock,1);
  projectScene(local,place,'test','Test',ids);
  sim.applySnapshot({...local,rev:2},clock.now);
  const scene=local.rooms.at(-1)!;
  expect(scene.id).toMatch(/scene\/test$/);
  for(const id of [scene.id,...sim.building.core.map(area=>area.id),...local.rooms.slice(0,-1).map(r=>r.id)]){
    const area=[...sim.building.core,...sim.building.rooms].find(a=>a.id===id)!;
    const pair=sim.venueGathering=new VenueGathering(id,ids,exchangeLines(place,area,1));
    let finished=false;
    const heard=new Set<string>();
    run(sim,clock,65,()=>{
      finished=pair.tick(sim);
      if(pair.ready){
        for(const who of ids){
          const ch=sim.chars.get(who)!;
          if(ch.bubbleUntil>sim.now)heard.add(who);
          if(ch.atSpot!==pair.mark(who)||sim.spots.get(ch.atSpot)?.areaId!==id)throw Error('Missing actor in '+id);
        }
      }
      return finished;
    });
    expect(finished,id+' '+ids.map(i=>[sim.chars.get(i)?.tx,sim.chars.get(i)?.ty,sim.chars.get(i)?.step?.t,pair.mark(i)])).toBe(true);
    expect(heard.size).toBe(2);
    pair.release(sim);
    sim.venueGathering=undefined;
  }
});

it.each(['work','departure'])('cancels a venue exchange on %s and frees both places',reason=>{
  const site={place:'bank',label:'Bank',workplace:true};
  const sim=new Sim(art,()=>DEFAULT_WORLD_OPTIONS,null,{visit:true,venue:true,cars:false,site});
  const clock={now:T0};
  const agents=['A','B'].map((name,i)=>({...localProfile(name,300+i),roomId:'venue/bank'}));
  const local=venueSnapshot(snap([],agents),'bank','Bank',agents,new Map());
  sim.applySnapshot(local,T0);
  const target=sim.building.core[0];
  const pair=sim.venueGathering=new VenueGathering(target.id,agents.map(a=>a.id),['First','Second']);
  run(sim,clock,35,()=>{pair.tick(sim);return pair.ready;});
  expect(pair.ready).toBe(true);
  const marks=agents.map(a=>pair.mark(a.id)!);
  const changed=reason==='work'?local.agents.map((a,i)=>i?{...a,status:'working' as const}:a):local.agents.slice(0,1);
  sim.applySnapshot({...local,rev:2,agents:changed},clock.now);
  pair.tick(sim);
  expect(pair.ready).toBe(false);
  for(const id of marks)expect(sim.spots.ownerOf(id)).toBeUndefined();
});

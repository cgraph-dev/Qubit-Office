import { leafletSites } from './eastLots';
import { dispatchResidents, residentTrip } from './residentTrips';
import { activityDuration } from './activities';
import { stopPhase, localVisits, streetShift, visitorScene } from './localVisits';
import { expect, it } from 'vitest';
import { recruits, residents } from '../../../../shared/residents';
import * as bay from './harbor';
import * as classic from './streets';
import { connectedWalk } from './journeys';

it('gives each destination a distinct recruit with a walkable round trip in both cities', () => {
  expect(new Set(residents.map(([name]) => name.toLowerCase())).size).toBe(residents.length);
  for (const { lots, directions } of [bay, classic]) {
    expect(residents.map(([, start]) => start).sort()).toEqual(Object.keys(lots).sort());
    for (const [name, start, end] of residents) {
      const [x, y] = lots[start];
      const [tx, ty] = lots[end];
      expect(connectedWalk(directions, x, y, tx, ty)?.length, name).toBeGreaterThan(0);
      expect(connectedWalk(directions, tx, ty, x, y)?.length, name).toBeGreaterThan(0);
    }
  }
});


it('keeps regulars out of live matches, replay and the cast after hiring', () => {
  expect(new Set(recruits.map(([name]) => name.toLowerCase())).size).toBe(195);
  const local = localVisits();
  local.sync(new Set(), false);
  expect(local.outdoor.size).toBe(101);
  expect(local.players.get('resident/Pia')).toBe(local.visible.get('court')![0]);
  expect(local.players.has('resident/Rhea')).toBe(false);
  const basketball = local.stage('court', 4);
  expect(basketball?.partner).toBe('resident/Kai');
  const live = {id: 'qubit:demo:10', start: 5};
  expect(local.stage('court', 5, live)).toBe(live);
  expect(local.games.has('court')).toBe(false);
  local.sync(new Set(['Pia','Bruno']), false);
  expect(local.outdoor.has('resident/Bruno')).toBe(false);
  expect(local.players.has('resident/Pia')).toBe(false);
  expect(local.stage('court', 6)?.id).toBe('resident/Kai');
  local.sync(new Set(), true);
  expect(local.stage('court', 7)).toBeUndefined();
  expect(local.visible.size).toBe(0);
  expect(local.players.size).toBe(0);
  expect(local.outdoor.size).toBe(0);
});

it('keeps the dock crews apart and times the leaflet handoff at the street stand', () => {
  expect(streetShift('port', 1, 2, true)?.x).toBeLessThan(0);
  expect(streetShift('port', 2, 2, true)?.x).toBeGreaterThan(0);
  for (const site of ['vice','redstreet']) {
    const t = site === 'vice' ? 5 : 13;
    expect(streetShift(site, 0, t, true)?.pose).toBe('talk');
    expect(streetShift(site, 1, t+3, true)?.pose).toBe('talk');
    expect(streetShift(site, 1, t + 3, true)?.held).toBe('papers');
    expect(streetShift(site, 0, t, false)?.pose).toBe('read');
  }
});

it('rotates sports partners and never puts a sunbather in a vacant volleyball slot', () => {
  const local = localVisits();
  local.sync(new Set(['Tara']),false);
  for (const sport of ['football','court']) {
    const first = local.stage(sport,0);
    expect(local.stage(sport, first!.start+activityDuration(sport)-1)).toEqual(first);
    const second = local.stage(sport,first!.start+activityDuration(sport));
    expect(first?.partner).toBe(second?.id);
    expect(second?.partner).not.toBe(first?.id);
  }
  expect(local.stage('beach',1)?.partner).toBeUndefined();
  expect(local.extras.get('beach')).toHaveLength(3);
});

it('keeps indoor guests off the street until the return walk begins', () => {
  expect([0, 8.99, 9, 35.99, 36, 38].map(age => stopPhase(age, 9, 2)))
    .toEqual(['yard','yard','inside','inside','leaving','away']);
  expect(stopPhase(36, 9, 0)).toBe('away');
});

it('alternates visitor lines while the pair is together and reserves a full park set', () => {
  const scenes = new Set<string>();
  for (let n = 0; n < 6; n++) {
    const t = 14 * n + 13;
    scenes.add(visitorScene('redstreet',t));
    expect(visitorScene('redstreet',t+3)).toBe(visitorScene('redstreet',t));
    for (const slot of [0,1]) {
      expect(streetShift('redstreet',slot,t,true)?.pose === 'talk').toBe(slot === 0);
      expect(streetShift('redstreet',slot,t+3,true)?.pose === 'talk').toBe(slot === 1);
    }
  }
  expect(scenes.size).toBe(6);
  expect(activityDuration('park')).toBe(72);
});


it('keeps every gate exclusive on a fully occupied map while varying destinations', () => {
  for (const {lots, directions} of [bay,classic]) {
    const people = Object.keys(lots).map((target, i) => ({
      target, recent:[target], person:{x:lots[target][0],y:lots[target][1],visits:1,seed:123+i,pause:0,inside:target,outside:target,route:[] as number[]},
    }));
    for (let i=0; i<4; i++) {
      dispatchResidents(people,lots,directions,10,new Set());
      expect(new Set(people.map(p=>p.target)).size).toBe(people.length);
      for (const {person:p,target} of people) {
        expect(p.route.slice(-2)).toEqual(lots[target].slice(0,2));
        p.route = [];
        [p.x,p.y] = lots[target];
        p.visits++;
      }
    }
    expect(people.filter(p=>new Set(p.recent).size >= 4).length).toBeGreaterThan(40);
    dispatchResidents(people.slice(0,2),lots,directions,10,new Set());
    expect(people[0].target).not.toBe(people[1].target);
  }
});
it('skips claimed, busy and recent stops when a fresh gate is free', () => {
  const lots = {a:[1,1], b:[2,2], c:[3,3], d:[4,4]};
  expect(residentTrip(lots, (_x,_y,x,y)=>[x,y],0,0,1,1,['a'],new Set(['b']),new Set(['c']))?.site).toBe('d');
});

it('assigns unique opening destinations including visitors starting inside', () => {
  for (const {lots, directions} of [bay,classic]) {
    const inside = new Set<string>(lots === bay.lots ? ['cinema','market','station','theatre'] : []);
    const claimed = new Set(inside);
    residents.forEach(([,from,to],i) => {
      if (inside.has(from)) return;
      const [x,y] = lots[from];
      const trip = residentTrip(lots,directions,x,y,8713+i*257,0,[from],claimed,new Set(),to);
      expect(trip, from).toBeDefined();
      claimed.add(trip!.site);
    });
    expect(claimed.size).toBe(residents.length);
  }
});

it('keeps neighbouring farm and garden breaks apart and visits every bench', () => {
  const local = localVisits();
  local.sync(new Set(), false);
  const farm = new Set<number>(), garden = new Set<number>();
  for (let tick = 0; tick < 48 * 30; tick++) {
    const clock = tick / 30;
    const a = local.stage('farm', clock)!;
    const b = local.stage('garden', clock)!;
    farm.add(a.bench!);
    garden.add(b.bench!);
    expect(Math.abs(a.start - b.start)).toBe(6);
    expect(clock - a.start >= 6).not.toBe(clock - b.start >= 6);
  }
  for (const site of ['farm', 'garden']) {
    expect(local.stage(site, 0)?.soloSide).toBeUndefined();
    expect(local.stage(site, 12)?.soloSide).toBe(1);
  }
  expect(farm.size).toBe(4);
  expect(garden.size).toBe(4);
  const live = { id: 'real', start: 48 };
  expect(local.stage('farm', 49, live)).toBe(live);
  expect(local.stage('farm', 50)?.start).toBe(42);
});

it('leaves promptly for a long vacant stop while respecting occupied gates', () => {
  const lots = {home:[0,0], near:[8,8], distant:[3000,120], booked:[4000,160]};
  const vacant = new Map([['booked',1],['distant',2]]);
  const local = {target:'home',recent:['home'],person:{
    x:0,y:0,visits:2,seed:1,pause:100,inside:'',outside:'',route:[] as number[],
  }};
  dispatchResidents([local],lots,(_x,_y,x,y)=>[x,y],100,new Set(['booked']),12,undefined,vacant);
  expect(local.target).toBe('distant');
  expect(local.person.route).toEqual(lots.distant);
  expect([...vacant]).toEqual([['near',100]]);
});

it('keeps both porters on timber and their loads clear of shutters and stacks', async () => {
  const { freightAt, freightLanes, freightHalfWidth, cargoStacks } = await import('./quayPlan');
  for (const [i,lane] of freightLanes.entries()) {
    let closed = false, open = false;
    for (let frame=0; frame<=840; frame++) {
      const t=frame/60;
      const cart=freightAt(lane,t);
      const worker=streetShift('port',i+1,t,true)!;
      expect((worker.x+bay.lots.port[0])/2).toBe(cart.workerX);
      expect((worker.y+bay.lots.port[1])/2).toBeCloseTo(cart.y);
      expect(Math.abs(cart.workerX-lane)+5).toBeLessThan(freightHalfWidth);
      expect(Math.abs(cart.x-lane)+7).toBeLessThan(freightHalfWidth);
      expect(Math.abs(cart.workerX-cart.x)).toBeGreaterThanOrEqual(12);
      if (cart.y-11 <= 729) expect(cart.lift).toBe(1);
      closed ||= cart.lift===0;
      open ||= cart.lift===1;
      for (const [x] of cargoStacks) {
        expect(cart.x+7<x || cart.x-6>x+26).toBe(true);
        expect(cart.workerX+5<x || cart.workerX-5>x+26).toBe(true);
      }
    }
    expect(open && closed).toBe(true);
    expect(freightAt(lane,14)).toEqual(freightAt(lane,0));
  }
});

it('stages the leaflet exchange on either side of the case in world units', () => {
  for(const site of ['redstreet','vice'] as const){
    const stand=leafletSites[site];
    for(let i=0;i<56;i++){
      const left=streetShift(site,0,i/4,true)!;
      const right=streetShift(site,1,i/4,true)!;
      expect(left.x).toBeLessThan((stand.x-6)*2);
      expect(right.x).toBeGreaterThan((stand.x+6)*2);
      expect(right.x).toBeLessThan(-12);
      expect(left.y).toBe(right.y);
      expect(left.y).toBe((stand.y+1)*2);
    }
  }
  expect(leafletSites.redstreet.y-13).toBeGreaterThan(0);
});

it('stays active at one school venue while the other takes a break',()=>{
  const roster=localVisits();
  roster.sync(new Set(),false);
  for(let t=0;t<500;t++){
    const ages=['football','court'].map(site=>t-roster.stage(site,t)!.start);
    expect(ages[0]).not.toBe(ages[1]);
    expect(Math.min(...ages)).toBeLessThan(144);
  }
  const live={id:'visiting',start:501};
  expect(roster.stage('football',501,live)).toBe(live);
});

it('keeps the ski target on its moving saddle through both turns and the fisher on the pier',async()=>{
  const {waterCrew,skiPose,crew,fishingSpot}=await import('./outdoorCrew');
  let previous=waterCrew(0)[0];
  for(let i=1;i<=480;i++){
    const t=i/30;
    const [rider,fisher]=waterCrew(t);
    const pose=skiPose(t);
    expect(rider).toEqual({id:crew[6].id,x:pose.riderX*2,y:pose.riderY*2});
    expect(fisher).toEqual({id:crew[7].id,x:2*fishingSpot.x,y:2*fishingSpot.y});
    expect(Math.hypot(previous.x-rider.x,previous.y-rider.y)).toBeLessThan(2);
    previous=rider;
  }
});

it('matches track profiles through turns, hiring and replay',async()=>{
  const {trackResidents}=await import('./stadiumGame');
  const {arena}=await import('./nationalStadium');
  const {stadiumScale}=await import('./stadiumPlan');
  const finish=2*arena.x+arena.straight*stadiumScale;
  const {trackNames}=await import('../../../../shared/residents');
  const local=localVisits();
  local.sync(new Set(),false);
  const runners=trackResidents(0,local.outdoor);
  expect(runners.map(r=>r.id).sort()).toEqual(trackNames.map(n=>'resident/'+n).sort());
  const previous=new Map(runners.map(r=>[r.id,r]));
  for(let tick=1;tick<=1800;tick++){
    for(const r of trackResidents(tick/10,local.outdoor)){
      const p=previous.get(r.id)!;
      expect(r.index===p.index && r.appearance===p.appearance).toBe(true);
      expect(Math.hypot(p.x-r.x,p.y-r.y)).toBeLessThan(5.2);
      expect(r.lap-p.lap).toBe(Number(r.x>=finish && p.x<finish && r.y>2*arena.y));
      previous.set(r.id,r);
    }
  }
  expect([...previous.values()].every(r=>r.lap>=3)).toBe(true);
  local.sync(new Set([trackNames[0]]),false);
  expect(trackResidents(30,local.outdoor).map(r=>r.id).sort()).toEqual(trackNames.slice(1).map(n=>'resident/'+n).sort());
  local.sync(new Set(),true);
  expect(trackResidents(30,local.outdoor)).toHaveLength(0);
});

it('keeps both football squads searchable during substitutions, training and paired games',async()=>{
  const {footballNames}=await import('../../../../shared/residents');
  const {stadiumGame,stadiumLineup,exhibitionAt}=await import('./stadiumGame');
  const {arena}=await import('./nationalStadium');
  const {stadiumScale}=await import('./stadiumPlan');
  const local=localVisits(),game=stadiumGame();
  local.sync(new Set(),false);
  const expected=footballNames.flat().map(n=>'resident/'+n).sort();
  const verify=(t:number)=>{
    const frame=game.seats.size?game.current(t):exhibitionAt(t);
    const lineup=stadiumLineup(frame,game.seats,local.outdoor);
    const players=lineup.filter(p=>p.localId);
    expect(players.map(p=>p.localId).sort()).toEqual(expected);
    expect(new Set(players.map(p=>p.shirt)).size).toBe(22);
    for(const p of players.filter(p=>p.warming)){
      const dx=Math.abs(p.x-2*arena.x);
      expect(dx).toBeGreaterThan(arena.length*stadiumScale+20);
      expect(Math.hypot(dx-arena.straight*stadiumScale,p.y-2*arena.y)).toBeLessThan(arena.radius*2*stadiumScale-16);
    }
    return players.filter(p=>p.warming).length;
  };
  expect(verify(0)).toBe(0);
  game.join('first',2);
  expect(verify(3)).toBe(22);
  expect(verify(16)).toBe(19);
  game.join('second',20);
  expect(verify(35)).toBe(2);
  game.leave('first',40);
  expect(verify(55)).toBe(19);
  game.leave('second',60);
  expect(verify(65)).toBe(0);
  local.sync(new Set(['Lara','Glen']),false);
  const replaced=stadiumLineup(exhibitionAt(77),game.seats,local.outdoor);
  expect(replaced).toHaveLength(22);
  expect(replaced.filter(p=>!p.localId)).toHaveLength(2);
  local.sync(new Set(),true);
  expect(stadiumLineup(exhibitionAt(82),game.seats,local.outdoor).some(p=>p.localId)).toBe(false);
});

it('registers offscreen football positions even if the stadium paint pass is culled',async()=>{
  const {stadiumGame,exhibitionAt}=await import('./stadiumGame');
  const feet=new Map();
  const c={getTransform:()=>({a:1,d:1,e:0,f:0}),canvas:{width:200,height:200}};
  stadiumGame().paint(c as CanvasRenderingContext2D,45,new Map(),feet,1);
  expect(feet.size).toBe(22);
  expect(feet.get('resident/Lara')).toMatchObject(exhibitionAt(45).players[0]);
  expect(feet.get('resident/Glen')).toMatchObject(exhibitionAt(45).keepers[1]);
});

it('tracks both teams and the sideline visitor per beach match without duplicate resort guests',async()=>{
  const {beachSquads,registerVolleyResidents}=await import('./beachSquads');
  const {volleyLayout,volleySessions}=await import('./southBeachPlan');
  const local=localVisits();
  local.sync(new Set(),false);
  const feet=new Map<string,{x:number;y:number}>();
  expect(beachSquads).toHaveLength(volleySessions.length);
  for(const squad of beachSquads){
    expect(squad).toHaveLength(5);
    expect(squad[0].look.top).toBe(squad[3].look.top);
    expect(squad[1].look.top).toBe(squad[2].look.top);
    expect(squad[0].look.top).not.toBe(squad[1].look.top);
    for(const {id} of squad)expect(local.players.has(id)).toBe(false);
  }
  for(const t of [0,.5,1,2.4,4,5,6,149.99,150,630]){
    feet.clear();
    registerVolleyResidents(t,local.outdoor,feet);
    expect(feet.size).toBe(20);
    for(const [i,squad] of beachSquads.entries()){
      for(const {id} of squad){
        const {x,y}=feet.get(id)!;
        expect(Math.abs(x/2-volleySessions[i].x)).toBeLessThan(50);
        expect(Math.abs(y/2-volleyLayout.y)).toBeLessThan(70);
      }
    }
  }
  const last=feet.get('resident/Soren');
  feet.clear();
  local.sync(new Set(['Isla','Cass']),false);
  registerVolleyResidents(630,local.outdoor,feet);
  expect(feet.size).toBe(18);
  expect(feet.get('resident/Soren')).toEqual(last);
  expect(feet.has('resident/Isla')).toBe(false);
  expect(feet.has('resident/Cass')).toBe(false);
  feet.clear();
  local.sync(new Set(),true);
  registerVolleyResidents(630,local.outdoor,feet);
  expect(feet.size).toBe(0);
});

it('keeps tennis profiles on the same player through changes of ends, hires and replay',async()=>{
  const {registerTennisResidents,tennisPairs}=await import('./tennisSquads');
  const {tennisAt,playSet}=await import('./tennisMatch');
  const {tennisCentres,tennisGround}=await import('./stadiumPlan');
  const local=localVisits();
  local.sync(new Set(),false);
  const feet=new Map<string,{x:number;y:number}>();
  const change=playSet(0).strokes.find(s=>s.before[0][1]>0)!;
  for(const time of [0,change.start-5,change.start,change.end,900]){
    feet.clear();
    const label=registerTennisResidents(time,local.outdoor,feet,'resident/Demi');
    expect(label).toContain(tennisAt(0,time).games.join('–'));
    expect(feet.size).toBe(6);
    for(const [court,pair] of tennisPairs.entries()){
      const match=tennisAt(court,time);
      for(const [i,{id,color,look,reserve}] of pair.entries()){
        expect(look.top).toBe(color);
        expect(reserve.top).toBe(color);
        expect(feet.get(id)).toEqual({x:2*(tennisCentres[court]+match.players[i].x),
          y:tennisGround.north+tennisGround.south+2*match.players[i].y});
      }
    }
  }
  const partner=feet.get('resident/Rui');
  feet.clear();
  local.sync(new Set(['Demi']),false);
  expect(registerTennisResidents(900,local.outdoor,feet,'resident/Demi')).toBeUndefined();
  expect(feet.size).toBe(5);
  expect(feet.get('resident/Rui')).toEqual(partner);
  local.sync(new Set(),true);
  feet.clear();
  registerTennisResidents(900,local.outdoor,feet);
  expect(feet.size).toBe(0);
});

it('offers only the active school teams and pool visitors in Follow',()=>{
  const roster=localVisits();
  const choices=new Map<string,string>();
  roster.sync(new Set(),false);
  roster.activityRoster(0,()=>false,choices);
  expect(choices.size).toBe(27);
  for(const name of ['Nia','Selma','Rio','Leo','Skye','Luna','Nova'])
    expect(choices.get('resident/'+name)).toBe('pool');
  expect(choices.has('resident/Belle')).toBe(false);
  roster.activityRoster(146,()=>false,choices);
  expect(choices.has('resident/Pia')).toBe(true);
  roster.activityRoster(152,()=>false,choices);
  expect(choices.has('resident/Pia')).toBe(false);
  roster.activityRoster(159,site=>site==='football'||site==='pool',choices);
  expect(choices.has('resident/Belle')).toBe(true);
  expect(choices.has('resident/Nia')).toBe(false);
  expect(choices.has('resident/Rio')).toBe(true);
  expect([...choices.values()]).not.toContain('football');
  roster.sync(new Set(['Pia','Leo','Nia']),false);
  roster.activityRoster(0,()=>false,choices);
  expect(choices.size).toBe(25);
  roster.sync(new Set(),true);
  roster.activityRoster(0,()=>false,choices);
  expect(choices.size).toBe(0);
});

it('keeps school rivals and keepers in fixed slots when a visitor replaces the home side',()=>{
  const roster=localVisits(),choices=new Map<string,string>();
  const live=new Map([['football',{id:'guest',start:10}]]);
  roster.sync(new Set(),false);
  roster.activityRoster(12,()=>true,choices,live);
  const squad=()=>roster.activitySide('football',12,live.get('football')).map(p=>p?.name);
  expect(squad()).toEqual(['Rina','Erik','Lars','Esra']);
  expect([...choices.values()].filter(s=>s==='football')).toHaveLength(4);
  expect(choices.has('resident/Jo')).toBe(false);
  roster.sync(new Set(['Rina','Esra']),false);
  expect(squad()).toEqual([undefined,'Erik','Lars',undefined]);
  roster.activityRoster(12,()=>true,choices,live);
  expect(choices.has('resident/Lars')).toBe(true);
  expect(choices.has('resident/Esra')).toBe(false);
  roster.activityRoster(154,()=>true,choices,live);
  expect([...choices.values()]).not.toContain('football');
  roster.sync(new Set(),true);
  roster.activityRoster(12,()=>true,choices,live);
  expect(choices.size).toBe(0);
});

it('withdraws basketball opponents exactly when solo practice or a bench break starts',()=>{
  const roster=localVisits();
  roster.sync(new Set(),false);
  const solo={id:'guest',start:10},pair={...solo,partner:'guest2'};
  expect(roster.activitySide('court',144.99,solo).map(p=>p?.name)).toEqual(['Aiko','Dean']);
  expect(roster.activitySide('court',145,solo)).toEqual([]);
  expect(roster.activitySide('court',145,pair)).toHaveLength(2);
  expect(roster.activitySide('court',154,pair)).toEqual([]);
  expect(roster.visible.get('court')?.map(p=>p.name)).toEqual(['Pia','Kai','Belle']);
});

it('keeps resort doubles, spectators and table players separate from the bar visitors',()=>{
  const local=localVisits(),choices=new Map<string,string>();
  local.sync(new Set(),false);
  for(const time of [0,149,150,162,173,174]){
    local.activityRoster(time,()=>false,choices);
    expect([...choices.values()].filter(s=>s==='beach')).toHaveLength(8);
    expect(choices.get('resident/Bea')).toBe('pingpong');
    expect(choices.get('resident/Sam')).toBe('pingpong');
    expect(local.activitySide('beach',time).map(a=>a?.name)).toEqual(['Orla','Cruz','Nami']);
  }
  local.sync(new Set(['Cruz','Tara','Sam']),false);
  local.activityRoster(162,()=>false,choices,new Map([['beach',{id:'guest',start:0}]]));
  expect(choices.has('resident/Marc')).toBe(false);
  expect(choices.has('resident/Sam')).toBe(false);
  expect(local.activitySide('beach',162).map(a=>a?.name)).toEqual(['Orla',undefined,'Nami']);
});

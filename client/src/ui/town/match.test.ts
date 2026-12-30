import { describe, expect, it } from 'vitest';
import { activityDuration, releaseVisitor, type Activity } from './activities';
import { possessions, basketAttempt, matchSeed, keeperAt, breakAt, courtLine, finalWhistle, lockerAt, matchAt, period, possessionSeconds } from './match';

describe.each(['court', 'football'])('%s visitor match', (site) => {
  const football = site === 'football';
  const duration=possessionSeconds(football);
  const beat=duration/period;

  it('passes, shoots and hands possession across both ends', () => {
    for (const {start,end,contact,team,retained,lane} of possessions(football,0)) {
      const passer=team*2;
      const buildup=contact-.85*beat-start;
      const at=(phase:number)=>matchAt(start+phase*buildup/2.6,football,0);
      expect(at(.5).owner).toBe(passer);
      expect(at(1.4)).toMatchObject({phase:'pass',owner:-1});
      if(lane.intercept){
        expect(at(2)).toMatchObject({phase:'counter',owner:lane.guard});
        expect(matchAt(end,football,0).owner).toBe(lane.guard);
        continue;
      }
      expect(at(2).owner).toBe(passer+1);
      expect(matchAt(contact-.45*beat,football,0)).toMatchObject({phase:'shot',owner:-1});
      const impact=matchAt(contact,football,0);
      expect(impact.bx).toBeCloseTo(impact.rimX);
      expect(impact.by).toBeCloseTo(impact.rimY);
      expect(impact.rimY < 152).toBe(team === 0);
      expect(matchAt(contact + .45*beat, football, 0).phase).toBe(impact.scored ? 'score' : 'rebound');
      expect(matchAt(end, football, 0).owner).toBe(retained?passer:2-passer);
    }
  });
  it('scores once on contact, including when a hidden court is reopened', () => {
    expect(finalWhistle).toBe(144);
    for (const round of [0, 1, 2]) {
      const score = [0, 0];
      for (const {contact,lane} of possessions(football,round)) {
        const play = matchAt(contact + .05*beat, football, round);
        expect(matchAt(contact-.01*beat,football,round).score).toEqual(score);
        if(lane.intercept)expect(play).toMatchObject({phase:'counter',points:0,scored:false});
        else if(football)expect(play.points).toBe(1);
        else expect([2,3]).toContain(play.points);
        if (play.scored) score[play.team] += play.points;
        expect(play.score).toEqual(score);
      }
      expect(matchAt(finalWhistle, football, round).score).toEqual(score);
      expect(matchAt(lockerAt, football, round, 2.375, 0.86).score).toEqual(score);
      expect(matchAt(0, football, round).score).toEqual([0, 0]);
    }
  });
  it('keeps projected ball movement continuous across possession changes', () => {
    for (const size of [1, 304 / 128]) {
      let max = 0;
      let previous = matchAt(0, football, 1, size, 0.86);
      for (let f = 1; f <= finalWhistle * 60; f++) {
        const frame = matchAt(f / 60, football, 1, size, 0.86);
        max = Math.max(max, Math.hypot(previous.bx - frame.bx, previous.by - frame.by));
        previous = frame;
      }
      expect(max).toBeLessThan(10);
    }
  });
  it('keeps the original match clock after recall and leaves time for a shared break', () => {
    const match: Activity = { start: 5, id: 'left', partner: 'right', bench: 2 };
    const playing = new Map([[site, match]]);
    releaseVisitor(playing, 'left');
    expect(playing.get(site)).toMatchObject({ id: 'right', soloSide: 1, start: 5, bench: 2 });
    expect(breakAt(site)).toBe(finalWhistle);
    expect(courtLine(site, finalWhistle)).toBe('courtBreak');
    expect(lockerAt - finalWhistle).toBe(6);
    expect(activityDuration(site) - lockerAt).toBe(8);
  });
});

it('never passes to a vacant side when one player leaves', () => {
  for (const present of [[true, true], [true, false], [false, true]] as const) {
    for (let i = 0; i < 4; i++) {
      const play = matchAt(i * period + 1, false, 0, 1, 1, present);
      for (const slot of [play.passer, play.shooter, play.receiver]) expect(present[slot]).toBe(true);
    }
  }
});

it('varies passes and shots without leaving the court or moving possession at the whistle', () => {
  for (const football of [true, false]) {
    const plays = new Set<string>();
    for (let round = 0; round < 3; round++) {
      const sample = (t: number) => matchAt(t, football, round, 2.375, .86);
      const pass = sample(1.375*possessionSeconds(football)/period);
      plays.add(pass.play);
      if (pass.play === 'bounce') expect(pass.ground - pass.by).toBeCloseTo(4);
      if (pass.play === 'cross' || pass.play === 'lob') expect(pass.ground - pass.by).toBeGreaterThan(30);
      let last = sample(0);
      for (let frame = 1; frame <= finalWhistle * 60; frame++) {
        const next = sample(frame / 60);
        if (next.by < 7 || Math.hypot(last.bx - next.bx, last.by - next.by) >= 10)
          throw Error('Discontinuous ' + next.play + ' at frame ' + frame);
        last = next;
      }
    }
    expect(plays.size).toBe(3);
  }
});

it('keeps the far side and raised defenders inside the street viewport through every possession', () => {
  for (const football of [false, true]) {
    const size = 304 / (football ? 152 : 128);
    let margin = Infinity;
    for (let frame = 0; frame < finalWhistle * 30; frame++) {
      const match = matchAt(frame / 30, football, 1, size, .86);
      match.players.forEach(({ y }, i) => {
        const lift = i === match.shooter ? match.jump : i === match.defender && !football ? 13 * match.contest : 0;
        margin = Math.min(margin, Math.round(y - lift) - 31 * size / .86);
      });
    }
    expect(margin).toBeGreaterThanOrEqual(0);
  }
});


it('runs a six-second wing attack independently of the basketball fast break',()=>{
  expect(possessionSeconds(true)).toBe(6);
  expect(possessionSeconds(false)).toBe(4.5);
  expect(matchAt(3,false,0).phase).toBe('shot');
  expect(matchAt(3,true,0).phase).toBe('catch');
  expect(matchAt(5,false,0).team).not.toBe(matchAt(5,true,0).team);
  for(const time of [1,2.4,3.8,5.1,8.2,12.5]){
    const hoops=matchAt(time,false,1),pitch=matchAt(time,true,1);
    expect(pitch.players.every((p,i)=>Math.hypot(p.x-hoops.players[i].x,p.y-hoops.players[i].y)>2)).toBe(true);
  }
});

it('meets saved football shots at the glove and clears the keeper on goals',()=>{
  const ends=new Set<number>();
  for(const {contact,end,lane} of possessions(true,0)){
    if(lane.intercept)continue;
    const play=matchAt(contact,true,0);
    const keeper=keeperAt(play,play.team);
    expect(keeperAt(play,1-play.team).dive).toBe(0);
    expect(keeper.dive).toBeCloseTo(1);
    if(play.scored){
      expect(Math.abs(play.bx-keeper.gloveX)).toBeGreaterThan(7);
    }else{
      ends.add(play.team);
      expect(play.bx).toBeCloseTo(keeper.gloveX);
      expect(play.by).toBeCloseTo(keeper.gloveY);
    }
    expect(keeperAt(matchAt(end-.01,true,0),play.team).dive).toBe(0);
  }
  expect(ends.size).toBe(2);
});

it('collects a missed basket in the air before landing and starting a fast break',()=>{
  const ends=new Set<number>();
  for(const {contact,end,recovery,lane} of possessions(false,0)){
    if(lane.intercept)continue;
    const pick=matchAt(contact+(recovery?.seconds??.72),false,0);
    if(pick.scored){
      expect(pick.reboundLift).toBe(0);
      continue;
    }
    ends.add(pick.team);
    expect(pick.owner).toBe(pick.receiver);
    expect(pick.reboundLift).toBeGreaterThan(11);
    expect(pick.players[pick.receiver].y-pick.by).toBeGreaterThan(32);
    expect(matchAt(end,false,0).owner).toBe(pick.outlet);
  }
  expect(ends.size).toBe(2);
});

it('resolves range, release angle and defensive pressure against the hoop opening',()=>{
  expect(basketAttempt(192,75,0,0,.5)).toMatchObject({scored:true,points:2});
  expect(basketAttempt(192,75,0,1,.5).scored).toBe(false);
  expect(basketAttempt(192,155,0,0,.5)).toMatchObject({scored:false,points:3});
  expect(basketAttempt(192,155,1,1,0)).toMatchObject({scored:true,points:3});
});

it('varies openings by fixture and reconstructs scores after seeking and eviction',()=>{
  for(const football of [true,false]){
    const endings=new Set<string>(),openings=new Set<boolean>();
    const first=matchAt(91,football,0);
    for(let i=0;i<32;i++){
      const seed=matchSeed({start:158*i});
      const {score}=matchAt(finalWhistle,football,seed);
      endings.add(score.join('/'));
      openings.add(matchAt(0,football,seed).scored);
      expect(matchAt(144,football,seed,2.1,.7).score).toEqual(score);
    }
    expect(openings.size).toBe(2);
    expect(endings.size).toBeGreaterThan(8);
    expect(matchAt(91,football,0)).toEqual(first);
  }
});

it('credits the exact world-clock contact frame once at either end',()=>{
  for(const football of [true,false]){
    for(const start of [158,263.17,183006.26]){
      const seed=matchSeed({start});
      for(const {contact,lane} of possessions(football,seed)){
        if(lane.intercept)continue;
        const world=start+contact;
        const frame=(offset:number)=>matchAt(world+offset-start,football,seed);
        const hit=frame(0);
        const team=hit.team;
        expect(hit.phase).toBe(hit.scored?'score':'rebound');
        expect(hit.score[team]-frame(-.001).score[team]).toBe(hit.scored?hit.points:0);
        expect(frame(.001).score).toEqual(hit.score);
      }
    }
  }
});

it('varies tempo, follows loose balls and restarts at the opposite end after every score',()=>{
  for(const football of [true,false]){
    const retakes=new Set<number>();let restarts=0;
    for(let seed=0;seed<12;seed++){
      const plays=possessions(football,seed);
      expect(plays[0].start).toBe(0);
      expect(plays.at(-1)!.end).toBe(finalWhistle);
      expect(new Set(plays.map(p=>p.end-p.start)).size).toBeGreaterThan(5);
      if(!football)expect(plays.some(p=>p.start===135)).toBe(true);
      for(const [i,p] of plays.slice(1).entries()){
        const prev=plays[i];
        expect(p.start).toBe(prev.end);
        if(prev.scored){
          restarts++;
          expect(p.team).not.toBe(prev.team);
        }
        if(prev.retained){
          retakes.add(p.team);
          expect(p.team).toBe(prev.team);
          expect(p.secondChance).toBe(true);
          expect(p.variant).toBe(0);
        }
        const left=matchAt(p.start-.00001,football,seed);
        const right=matchAt(p.start,football,seed);
        expect(Math.hypot(left.bx-right.bx,left.by-right.by)).toBeLessThan(.02);
        for(const [slot,player] of left.players.entries()){
          const next=right.players[slot];
          expect(Math.hypot(next.x-player.x,next.y-player.y)).toBeLessThan(.02);
        }
      }
    }
    expect(retakes.size).toBe(2);
    expect(restarts).toBeGreaterThan(0);
  }
});

it('keeps the deflection free until contact, then follows the recovering player',()=>{
  for(const football of [true,false]){
    const winners=new Set<number>();
    for(let seed=0;seed<8;seed++){
      for(const {recovery,contact,end} of possessions(football,seed)){
        if(!recovery)continue;
        const {pickup,runners,seconds}=recovery;
        const time=contact+seconds;
        winners.add(pickup.slot);
        expect(pickup.arrival).toBe(Math.min(...runners.map(r=>r.arrival)));
        expect(pickup.arrival).toBeLessThanOrEqual(seconds);
        expect(time).toBeLessThan(end);
        for(let t=contact;t<end;t+=1/60){
          const {players}=matchAt(t,football,seed);
          const a=players[pickup.slot];
            for(const [slot,b] of players.entries()){
            if(slot===pickup.slot)continue;
            if(Math.abs(a.x-b.x)<16 && Math.abs(a.y-b.y)<22)
            throw new Error(`Overlapping collector at ${t} in fixture ${seed}, football=${football}`);
          }
        }
        const before=matchAt(time-.00001,football,seed);
        const hit=matchAt(time,football,seed);
        expect(before.owner).toBe(-1);
        expect(hit.owner).toBe(pickup.slot);
        expect(hit.players.every((player,i)=>i===hit.owner ||
          Math.abs(player.x-pickup.feet.x)>=16 || Math.abs(player.y-pickup.feet.y)>=22)).toBe(true);
        expect(hit.players[hit.owner].x).toBeCloseTo(pickup.feet.x);
        expect(hit.players[hit.owner].y).toBeCloseTo(pickup.feet.y);
        expect(Math.hypot(before.bx-hit.bx,before.by-hit.by)).toBeLessThan(.02);
        expect(hit.bx).toBeCloseTo(pickup.feet.x+(pickup.slot%2?-8:8));
        expect(hit.ground).toBeCloseTo(pickup.feet.y);
        const landing=matchAt((time+end)/2,football,seed);
        if(pickup.slot%2){
          expect(landing.outletPass).toBe(true);
          expect(landing.owner).toBe(-1);
          expect(hit.outlet).toBe(pickup.slot-1);
        }else{
          expect(landing.bx).toBeCloseTo(landing.players[hit.owner].x+8);
          expect(hit.outlet).toBe(hit.owner);
        }
        expect(matchAt(end,football,seed).owner).toBe(hit.outlet);
      }
    }
    expect(winners.size).toBe(4);
  }
});

it('intercepts reachable low passes without a phantom shot, dive or change of score',()=>{
  for(const football of [true,false]){
    const winners=new Set<number>();
    for(let seed=0;seed<20;seed++){
      for(const {start,end,lane,scored,recovery,variant,team} of possessions(football,seed)){
        if(!lane.intercept)continue;
        expect(variant).toBe(0);
        expect(scored).toBe(false);
        expect(recovery).toBeUndefined();
        const cut=start+lane.cutTime;
        const before=matchAt(cut-.00001,football,seed);
        const touch=matchAt(cut,football,seed);
        winners.add(touch.owner);
        expect(before.owner).toBe(-1);
        expect(touch.phase).toBe('counter');
        expect(touch.owner).toBe(2-team*2);
        expect(Math.hypot(before.bx-touch.bx,before.by-touch.by)).toBeLessThan(.02);
        expect(touch.bx).toBeCloseTo(touch.players[touch.owner].x+8);
        const after=matchAt(end-.8,football,seed);
        expect(after.score).toEqual(before.score);
        expect(after.owner).toBe(touch.owner);
        expect(keeperAt(after,team).dive).toBe(0);
        expect(matchAt(end,football,seed).owner).toBe(touch.owner);
      }
    }
    expect(winners.size).toBe(2);
  }
});

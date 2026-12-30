import { describe, expect, it } from 'vitest';
import { activityDuration, releaseVisitor, type Activity } from './activities';
import { keeperAt, breakAt, courtLine, finalWhistle, lockerAt, matchAt, period, possessionSeconds } from './match';

describe.each(['court', 'football'])('%s visitor match', (site) => {
  const football = site === 'football';
  const duration=possessionSeconds(football);
  const beat=duration/period;
  const unit = football ? 1 : 2;
  it('passes, shoots and hands possession across both ends', () => {
    for (let n = 0; n < 4; n++) {
      const start = n * duration;
      const passer = (n % 2) * 2;
      expect(matchAt(start + 0.5*beat, football, 0).owner).toBe(passer);
      expect(matchAt(start + 1.4*beat, football, 0)).toMatchObject({ phase: 'pass', owner: -1 });
      expect(matchAt(start + 2*beat, football, 0).owner).toBe(passer + 1);
      expect(matchAt(start + 3*beat, football, 0)).toMatchObject({ phase: 'shot', owner: -1 });
      const impact = matchAt(start + 3.45*beat, football, 0);
      expect(impact.bx).toBeCloseTo(impact.rimX);
      expect(impact.by).toBeCloseTo(impact.rimY);
      expect(impact.rimY < 152).toBe(n % 2 === 0);
      expect(matchAt(start + 3.9*beat, football, 0).phase).toBe(n === 0 || n === 3 ? 'rebound' : 'score');
      expect(matchAt(start + duration, football, 0).owner).toBe(2 - passer);
    }
  });
  it('scores once on contact, including when a hidden court is reopened', () => {
    expect(matchAt(duration + 3.44*beat, football, 0).score).toEqual([0, 0]);
    expect(matchAt(duration + 3.46*beat, football, 0).score).toEqual([0, unit]);
    expect(finalWhistle).toBe(144);
    for (const round of [0, 1, 2]) {
      const score = [0, 0];
      for (let i = 0; i < finalWhistle/duration; i++) {
        const play = matchAt(i * duration + 3.5*beat, football, round);
        if (play.scored) score[play.team] += unit;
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
  for(let turn=0;turn<24;turn++){
    const play=matchAt(turn*6+4.6,true,0);
    const keeper=keeperAt(play,play.team);
    expect(keeperAt(play,1-play.team).dive).toBe(0);
    expect(keeper.dive).toBeCloseTo(1);
    if(play.scored){
      expect(Math.abs(play.bx-keeper.gloveX)).toBeGreaterThan(30);
    }else{
      ends.add(play.team);
      expect(play.bx).toBeCloseTo(keeper.gloveX);
      expect(play.by).toBeCloseTo(keeper.gloveY);
    }
    expect(keeperAt(matchAt(turn*6+5.99,true,0),play.team).dive).toBe(0);
  }
  expect(ends.size).toBe(2);
});

it('collects a missed basket in the air before landing and starting a fast break',()=>{
  for(const start of [0,3*period]){
    const pick=matchAt(start+4.17,false,0);
    expect(pick.scored).toBe(false);
    expect(pick.owner).toBe(pick.receiver);
    expect(pick.reboundLift).toBeGreaterThan(11);
    expect(pick.players[pick.receiver].y-pick.by).toBeGreaterThan(32);
    expect(matchAt(start+period,false,0).owner).toBe(pick.receiver);
  }
  expect(matchAt(period+4.17,false,0).reboundLift).toBe(0);
});

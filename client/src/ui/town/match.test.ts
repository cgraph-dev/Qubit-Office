import { describe, expect, it } from 'vitest';
import { activityDuration, releaseVisitor, type Activity } from './activities';
import { breakAt, courtLine, finalWhistle, lockerAt, matchAt, period } from './match';

describe.each(['court', 'football'])('%s visitor match', (site) => {
  const football = site === 'football';
  const unit = football ? 1 : 2;
  it('passes, shoots and hands possession across both ends', () => {
    for (let n = 0; n < 4; n++) {
      const start = n * period;
      const passer = (n % 2) * 2;
      expect(matchAt(start + 0.5, football, 0).owner).toBe(passer);
      expect(matchAt(start + 1.4, football, 0)).toMatchObject({ phase: 'pass', owner: -1 });
      expect(matchAt(start + 2, football, 0).owner).toBe(passer + 1);
      expect(matchAt(start + 3, football, 0)).toMatchObject({ phase: 'shot', owner: -1 });
      const impact = matchAt(start + 3.45, football, 0);
      expect(impact.bx).toBeCloseTo(impact.rimX);
      expect(impact.by).toBeCloseTo(impact.rimY);
      expect(impact.rimY < 152).toBe(n % 2 === 0);
      expect(matchAt(start + 3.9, football, 0).phase).toBe(n === 0 || n === 3 ? 'rebound' : 'score');
      expect(matchAt(start + period, football, 0).owner).toBe(2 - passer);
    }
  });
  it('scores once on contact, including when a hidden court is reopened', () => {
    expect(matchAt(period + 3.44, football, 0).score).toEqual([0, 0]);
    expect(matchAt(period + 3.46, football, 0).score).toEqual([0, unit]);
    expect(finalWhistle).toBe(144);
    for (const round of [0, 1, 2]) {
      const score = [0, 0];
      for (let i = 0; i < 32; i++) {
        const play = matchAt(i * period + 3.5, football, round);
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
      const pass = sample(1.375);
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

import { expect, it } from 'vitest';
import { lines, playSet, pointText, tennisAt } from './tennisMatch';

it('plays three independent advantage sets, alternating servers and replaying first faults',()=>{
  const sets=[0,1,2].map(court=>playSet(court));
  expect(new Set(sets.map(s=>s.duration)).size).toBe(3);
  for(const [court,{strokes,games}] of sets.entries()){
    expect(Math.max(...games)).toBeGreaterThanOrEqual(6);
    expect(Math.abs(games[0]-games[1])).toBeGreaterThanOrEqual(2);
    expect(strokes.some(s=>!s.serve && s.reason==='return')).toBe(true);
    for(const [i,s] of strokes.entries()){
      const next=strokes[i+1];
      expect(s.server).toBe((court+s.games[0]+s.games[1])%2);
      if(s.serve)expect(s.from[0]*s.bounce[0]).toBeLessThan(0);
      if(s.reason==='fault'){
        expect(next.serve).toBe(2);
        expect(next.points).toEqual(s.points);
      }
      if(s.reason==='return'){
        expect(Math.abs(s.bounce[0])).toBeLessThanOrEqual(lines.singles);
        expect(Math.abs(s.bounce[1])).toBeLessThanOrEqual(s.serve?lines.service:lines.h);
        expect(next.hitter).toBe(1-s.hitter);
        expect(next.from).toEqual(s.to);
        expect(next.before).toEqual(s.after);
        expect(next.start).toBe(s.end);
      }
    }
  }
});
it('shows deuce and advantage and lands the ball on the called spot',()=>{
  expect(pointText([5,5],1)).toBe('40');
  expect(pointText([5,6],1)).toBe('AD');
  const s=playSet(0).strokes[0];
  const frame=tennisAt(0,s.start+s.timeToBounce);
  expect(frame.z).toBeCloseTo(0);
  expect(frame.x).toBeCloseTo(s.bounce[0]);
  expect(frame.y).toBeCloseTo(s.bounce[1]);
});

it('changes server for the next fixture and supports seeking during a rally',()=>{
  const first=playSet(0);
  const mid=tennisAt(0,15);
  expect(tennisAt(0,first.duration+.1).server).toBe(1);
  expect(tennisAt(0,15)).toEqual(mid);
  expect(tennisAt(0,first.duration-.5).games).toEqual(first.games);
});

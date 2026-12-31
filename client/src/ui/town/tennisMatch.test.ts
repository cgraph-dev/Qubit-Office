import { expect, it } from 'vitest';
import { lines, fixture, playSet, pointText, tennisAt } from './tennisMatch';

it('plays three independent sets, alternating servers and replaying first faults',()=>{
  const sets=[0,1,2].map(court=>playSet(court));
  expect(new Set(sets.map(s=>s.duration)).size).toBe(3);
  for(const [court,{strokes,games}] of sets.entries()){
    expect(Math.max(...games)).toBeGreaterThanOrEqual(6);
    expect(Math.abs(games[0]-games[1])>=2||Math.max(...games)===7).toBe(true);
    expect(strokes.some(s=>!s.serve && s.reason==='return')).toBe(true);
    for(const [i,s] of strokes.entries()){
      const next=strokes[i+1];
      const breaker=s.games[0]===6&&s.games[1]===6;
      const rotation=breaker?Math.ceil((s.points[0]+s.points[1])/2):0;
      expect(s.server).toBe((court+s.games[0]+s.games[1]+rotation)%2);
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

it('carries service and set wins into the next set and supports seeking during a rally',()=>{
  const first=playSet(0);
  const mid=tennisAt(0,15);
  const second=tennisAt(0,first.duration+.1);
  expect(second.server).toBe(first.nextServer);
  expect(second.sets[0]+second.sets[1]).toBe(1);
  expect(tennisAt(0,15)).toEqual(mid);
  expect(tennisAt(0,first.duration-.5).games).toEqual(first.games);
});

it('finishes at two sets and alternates service through tiebreaks',()=>{
  let tiebreaks=0;
  for(let court=0;court<3;court++)for(let round=0;round<3;round++){
    const wins=[0,0];
    const sets=fixture(court,round);
    for(const [index,set] of sets.entries()){
      expect(Math.max(...wins)).toBeLessThan(2);
      wins[set.games[0]>set.games[1]?0:1]++;
      if(index)expect(set.strokes[0].server).toBe(sets[index-1].nextServer);
      const breaker=set.strokes.filter(s=>s.games[0]+s.games[1]===12);
      if(!breaker.length)continue;
      tiebreaks++;
      for(const s of breaker){
        const n=s.points[0]+s.points[1];
        expect(s.server).toBe((breaker[0].server+Math.ceil(n/2))%2);
        expect(Math.sign(s.before[0][1])).toBe(Math.sign(breaker[0].before[0][1])*(-1)**Math.floor(n/6));
      }
      expect(Math.min(...set.games)).toBe(6);
      expect(Math.max(...set.games)).toBe(7);
    }
    expect(Math.max(...wins)).toBe(2);
  }
  expect(tiebreaks).toBeGreaterThan(0);
});

it('passes outside opposite net posts and keeps the ball off court during the break',()=>{
  const change=playSet(0).strokes.find(s=>s.games[0]+s.games[1]===1)!;
  const frame=tennisAt(0,change.start-9+4.5/1.18);
  expect(frame.visible).toBe(false);
  expect(frame.players.map(p=>p.x)).toEqual([-39,39]);
  for(const p of frame.players){
    expect(p.walking).toBe(true);
    expect(p.y).toBeCloseTo(0);
  }
});

it('swings on contact and brings both competitors into view at the net after match point',()=>{
  let end=0;
  const sets=fixture(0);
  const rally=sets[0].strokes.find(s=>!s.serve)!;
  const hit=tennisAt(0,rally.start);
  expect(hit.players[rally.hitter].swing).toBe(true);
  for(const [i,set] of sets.entries()){
    if(i)end+=sets[i-1].strokes.at(-1)!.after[0][1]*set.strokes[0].before[0][1]<0?8:2;
    end+=set.duration;
  }
  const finish=tennisAt(0,end+2.4);
  expect(Math.max(...finish.sets)).toBe(2);
  expect(finish.visible).toBe(false);
  expect(finish.players.map(p=>p.x)).toEqual([-3.5,3.5]);
  expect(finish.players[0].y*finish.players[1].y).toBeLessThan(0);
});

it('pins bounce ripples to the call and keeps each trail on its own flight',()=>{
  const shot=playSet(0).strokes[0];
  expect(tennisAt(0,shot.start-.04).trail).toEqual([]);
  const time=shot.start+shot.timeToBounce+.04;
  const match=tennisAt(0,time);
  expect(match.landing).toEqual(shot.bounce);
  for(const [i,[x,y]] of match.trail.entries()){
    const earlier=tennisAt(0,time-.02*(i+1));
    expect(x).toBeCloseTo(earlier.x);
    expect(y).toBeCloseTo(earlier.y-earlier.z);
  }
});

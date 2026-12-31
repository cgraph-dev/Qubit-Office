import {expect,it} from 'vitest';
import {swimAt,heatDuration} from './swimHeat';
import {localVisits} from './localVisits';

it('runs continuous lengths with a wall turn and finishes before the next heat',()=>{
  const winners=new Set<number>();
  for(let n=0;n<20;n++){
    const times=[0,1].map(i=>swimAt(0,i===0?0:1,n).finish);
    winners.add(times[0]<times[1]?0:1);
    for(const lane of [0,1] as const){
      const initial=swimAt(0,lane,n);
      expect(initial.x).toBe(44);
      expect(initial.finish).toBeLessThan(heatDuration);
      expect(swimAt(initial.split+.25,lane,n).turning).toBe(true);
      expect(swimAt(initial.split,lane,n).x).toBeCloseTo(340);
      expect(swimAt(initial.finish,lane,n).x).toBeCloseTo(44);
      let before=initial.x;
      for(let tick=1;tick<=heatDuration*30;tick++){
        const s=swimAt(tick/30,lane,n);
        if(Math.abs(s.x-before)>1.4||(s.x-before)*s.dir<-.00001)throw Error('Discontinuous stroke');
        before=s.x;
      }
    }
  }
  expect(winners.size).toBe(2);
});

it('gives the pool to live visitors and respects replay and hiring',()=>{
  const roster=localVisits();
  roster.sync(new Set(),false);
  expect(roster.stage('pool',20)?.id).toBe('resident/Nia');
  const visit={id:'guest',start:24};
  expect(roster.stage('pool',24,visit)).toBe(visit);
  roster.sync(new Set(['Nia']),false);
  expect(roster.stage('pool',26)?.id).toBe('resident/Selma');
  roster.sync(new Set(['Nia','Selma']),false);
  expect(roster.stage('pool',26)).toBeUndefined();
  roster.sync(new Set(),true);
  expect(roster.stage('pool',28)).toBeUndefined();
});

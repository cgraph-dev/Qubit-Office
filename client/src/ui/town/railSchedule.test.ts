import { expect, it } from 'vitest';
import { stationWarning, trainAt, railClosurePlanner, railLines, railReroute, railStopClosed } from './railSchedule';

it('publishes rail stop closures atomically', () => {
  const planner = railClosurePlanner();
  const apply = planner([{ x: railLines[0].stops[0][0], y: railLines[0].stops[0][1] }]);
  expect(apply).toEqual(expect.any(Function));
  apply!();
  expect(railStopClosed(railLines[0].code, railLines[0].stops[0][2])).toBe(true);
  expect(railStopClosed(railLines[0].code, railLines[0].stops[1][2])).toBe(false);
  planner([])!();
  expect(railStopClosed(railLines[0].code, railLines[0].stops[0][2])).toBe(false);
});

it('bypasses a closed platform while retaining the line identity', () => {
  railClosurePlanner()([{ x: railLines[0].stops[0][0], y: railLines[0].stops[0][1] }])!();
  expect(railReroute(0)).toMatchObject({ code: 'T1', bypassed: 1, alternateTrack: true });
  expect(railReroute(0).stops).toHaveLength(1);
  expect(railReroute(0).path).toEqual([[108, 292], [180, 324], [256, 324], [256, 292]]);
  railClosurePlanner()([])!();
});

it('keeps every line connected through its alternate track when either platform closes', () => {
  for (let line = 0; line < railLines.length; line++) {
    for (const [x, y] of railLines[line].stops) {
      railClosurePlanner()([{ x, y }])!();
      const reroute = railReroute(line);
      expect(reroute.alternateTrack).toBe(true);
      expect(reroute.path.length).toBeGreaterThan(2);
      expect(reroute.path.some(([px, py]) => py !== railLines[line].stops[0][1])).toBe(true);
    }
  }
  railClosurePlanner()([])!();
});

it('allows time to walk the combined crossing even across the T1 loop boundary',()=>{
  let openings=0;
  for(let frame=0;frame<36*24;frame++){
    if(stationWarning(frame/24))continue;
    openings++;
    for(let i=0;i<=65;i++){
      const {index,dir}=trainAt(0,(frame+i)/24);
      const distance=dir*(98-index);
      if(distance>=-57 && distance<=23)throw Error('train conflict at '+frame+' + '+i);
    }
  }
  expect(openings).toBeGreaterThan(24*6);
});

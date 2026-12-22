import { expect, it } from 'vitest';
import { railClosurePlanner, railLines, railReroute, railStopClosed } from './railSchedule';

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
  expect(railReroute(0)).toMatchObject({ code: 'T1', bypassed: 1 });
  expect(railReroute(0).stops).toHaveLength(1);
  railClosurePlanner()([])!();
});

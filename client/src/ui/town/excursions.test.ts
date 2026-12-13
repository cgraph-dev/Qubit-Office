import { expect, it } from 'vitest';
import {
  approach,
  approachTime,
  localVisit,
  outdoorDuration,
  excursion,
  frontageStop,
  hasExcursion,
} from './excursions';
import { lots, network } from './harbor';
import { outdoors } from './outdoors';

it('gives every harbor destination an outdoor routine or a staffed sports or park scene', () => {
  const dedicated = new Set<string>([...outdoors, 'court', 'football', 'pingpong']);
  for (const [id, [x, y, w, h]] of Object.entries(lots)) {
    expect(hasExcursion(id), id).toBe(!dedicated.has(id));
    if (dedicated.has(id)) continue;
    expect(excursion(id, 4, 5)?.pose, id).not.toBe('walk');
    const end = excursion(id, 9, 0);
    expect(end, id).toMatchObject({ x: 0, y: 0 });
    const dx = frontageStop(id);
    if (dx) {
      expect(excursion(id, 4, 5)?.x, id).toBe(dx);
      for (let d = 0; d <= Math.abs(dx); d += 8)
        expect(network.walkable((x + Math.sign(dx) * d) / 8, y / 8), id).toBe(true);
    }
    for (let i = 0; i <= 90; i++) {
      const pt = excursion(id, i / 10, 9 - i / 10)!;
      expect(Math.abs(pt.x) <= w / 2 && pt.y <= 0 && pt.y >= -h, id).toBe(true);
    }
  }
});
it('walks both ways between the public gate and the recessed building entrance', () => {
  for (const id of ['base', 'island', 'trailers', 'vice', 'cemetery', 'port']) {
    const duration = approachTime(id);
    const [, , w, h] = lots[id];
    expect(approach(id, 0)).toMatchObject({ x: 0, y: 0 });
    const door = approach(id, duration)!;
    const enter = localVisit(id, outdoorDuration(id))!;
    expect(enter.x, id).toBeCloseTo(door.x);
    expect(enter.y, id).toBeCloseTo(door.y);
    let prev = localVisit(id, 0)!;
    for (let i = 1; i <= 100; i++) {
      const now = localVisit(id, (i / 100) * outdoorDuration(id))!;
      expect(Math.hypot(now.x - prev.x, now.y - prev.y), id).toBeLessThan(6);
      prev = now;
    }
    expect(approach(id, duration)!.y).toBeLessThan(-30);
    for (let i = 0; i <= 50; i++) {
      const time = (i / 50) * duration;
      const a = approach(id, time)!,
        b = approach(id, duration - time, true)!;
      expect(a.x, id).toBeCloseTo(b.x);
      expect(a.y, id).toBeCloseTo(b.y);
      expect(Math.abs(a.x) <= w / 2 && a.y <= 0 && a.y >= -h, id).toBe(true);
    }
  }
});

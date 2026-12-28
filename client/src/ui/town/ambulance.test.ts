import { ambulanceExit } from './geography';
import { expect, it } from 'vitest';
import { ambulanceAt } from './ambulance';
import { benches, lots } from './harbor';
import { setback } from '../../art/town/forecourt';

it('backs into a separate bay, opens the hatch and returns empty after the handoff', () => {
  expect(ambulanceAt(0).x).toBeLessThan(ambulanceAt(3).x);
  expect(ambulanceAt(4)).toMatchObject({ hatch: 1, moving: false, loaded: true });
  expect(ambulanceAt(5)).toMatchObject({ visible: 1, loaded: true });
  expect(ambulanceAt(9)).toMatchObject({ cartX: 0, cartY: 0, door: 1, loaded: true });
  expect(ambulanceAt(10)).toMatchObject({ cartX: 0, cartY: 0, door: 1, loaded: false });
  expect(ambulanceAt(14)).toMatchObject({ visible: 1, loaded: false });
  expect(ambulanceAt(15).cartX).toBe(ambulanceAt(15).x + 12);
  expect(ambulanceAt(18)).toMatchObject({ hatch: 0, moving: true, visible: 0 });
  expect(ambulanceAt(24)).toEqual(ambulanceAt(0));
});

it('keeps the hull clear of the main entrance and both public walks throughout the drill', () => {
  const [x, y] = lots.hospital;
  const base = y / 2 - setback('hospital');
  for (let frame = 0; frame < 24 * 20; frame++) {
    const p = ambulanceAt(frame / 20);
    if (p.hatch || p.visible) expect(p.moving).toBe(false);
    if (p.visible) expect(p.hatch).toBe(1);
    expect(x / 2 + p.x - 12).toBeGreaterThan(760 + 4);
    expect(p.x + 12).toBeLessThan(-10);
    expect(base + p.y + 5).toBeLessThan(284 - 4);
    expect(base + p.y - 5).toBeGreaterThan(base);
  }
});

it('joins the ambulance bay to the avenue clear of seating on the public walk',()=>{
  const [x,y]=lots.hospital;
  const exit=ambulanceExit;
  const parked=ambulanceAt(0);
  expect(Math.abs(x/2+parked.x-exit.x)).toBeLessThan(exit.width/2);
  expect(Math.abs(y/2-setback('hospital')+parked.y-exit.bay)).toBeLessThan(5);
  for(const [u,v] of benches){
    if(v/2>=exit.bay && v/2<=exit.avenue)
      expect(Math.abs(u/2-exit.x)).toBeGreaterThan(exit.width/2+8);
  }
});

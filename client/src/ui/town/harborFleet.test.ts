import { expect, it } from 'vitest';
import { cabinGrid, model } from './harborFleet';

it.each([8,12,15,20,34])('keeps projected cabin frames inside the %i unit wall', span => {
  const bays = cabinGrid(span);
  expect(bays[0].left).toBeCloseTo(1.4);
  const last = bays[bays.length-1];
  expect(last.left + last.width).toBeCloseTo(span-1.4);
  for (const [i, bay] of bays.entries()) {
    expect(bay.width).toBeGreaterThan(2);
    if (i) expect(bay.left - bays[i-1].left - bays[i-1].width).toBeCloseTo(.8);
    for (let step=0; step<32; step++) {
      const at = model(step * Math.PI / 16);
      for (const side of [true,false]) {
        const point = (u:number) => side ? at(u,6,16) : at(15,u,16);
        const start = point(0), finish = point(span);
        for (const edge of [bay.left, bay.left + bay.width]) {
          for (const axis of [0,1]) {
            expect(start[axis]+(finish[axis]-start[axis])*edge/span).toBeCloseTo(point(edge)[axis]);
          }
        }
      }
    }
  }
});

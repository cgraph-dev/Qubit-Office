import { expect, it } from 'vitest';
import { mapResolution } from './mapResolution';

it('reduces pixel work under sustained load and restores gradually', () => {
  const view = mapResolution();
  let time = 1000;
  view.sample(time, false);
  function run(count: number, ms: number) {
    for (let i=0; i<count; i++) view.sample(time += ms, false);
  }
  run(60,25);
  expect(view.scale).toBe(.875);
  run(180,25);
  expect(view.scale).toBe(.75);
  run(180,17);
  expect(view.scale).toBe(.75);
  run(90,17);
  expect(view.scale).toBe(.875);
  run(270,17);
  expect(view.scale).toBe(1);
  run(120,25);
  expect(view.sample(time+300,true)).toBe(true);
  expect(view.scale).toBe(1);
});

it('ignores a pause and an isolated hitch', () => {
  const view = mapResolution();
  for(let i=0;i<180;i++) view.sample(i*17+(i>30?100:0)+(i>100?5000:0),false);
  expect(view.scale).toBe(1);
});

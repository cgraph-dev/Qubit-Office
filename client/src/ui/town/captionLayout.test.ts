import { expect, it } from 'vitest';
import { layoutCaptions } from './captionLayout';

const name = {x: 40, y: 80, text: 'Aya', width: 40, speaking: true, alpha: 1};

it.each([.5, 1, 1.25])('clears a later walker and its pin at %sx', unit => {
  const person = {left: 100+55*unit, right: 100+74*unit, top: 20+60*unit, bottom: 20+100*unit};
  const [label] = layoutCaptions([name], [person], 100, 20, unit);
  expect(label.y).toBe(32);
  expect(20 + (label.y+15)*unit).toBeLessThan(person.top);
});

it('limits stacks at entrances and ignores hidden speakers', () => {
  const labels = layoutCaptions([{...name, alpha: 0}, ...Array(6).fill(name)], [], 0, 0, 1);
  expect(labels.map(l => l.y)).toEqual([80,64,48,32]);
  expect(labels[0].alpha).toBe(1);
});

it('suppresses a caption trapped between the viewport and a sign', () => {
  expect(layoutCaptions([name], [{left: 0, right: 50, top: 5, bottom: 50}], 0, -70, 1)).toEqual([]);
});

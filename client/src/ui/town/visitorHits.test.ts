import { expect, it, vi } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import { session } from './desks';
import { visitorHits } from './visitorHits';

function setup() {
  const canvas = {
    width: 384, height: 224, style: {},
    getBoundingClientRect: () => ({ left: -100, top: 50, width: 768, height: 448 }),
  } as unknown as HTMLCanvasElement;
  const inspect = vi.fn();
  const hits = visitorHits(canvas, inspect);
  const a = { id: 'one', sessionId: 'original' } as AgentInfo;
  const b = { ...a, sessionId: 'replacement' };
  const point = { clientX: 100, clientY: 210, pointerId: 7, isPrimary: true, button: 0 } as PointerEvent;
  return { canvas, inspect, hits, a, b, point };
}

it('opens only the front visitor on a zoomed, scrolled stage', () => {
  const { canvas, inspect, hits, a, b, point } = setup();
  hits.mark(a, 100, 70);
  hits.mark(b, 100, 75);
  canvas.onpointerdown!(point);
  hits.frame();
  hits.mark(b, 101, 75);
  canvas.onpointerup!(point);
  expect(inspect).toHaveBeenCalledExactlyOnceWith(session(b));
});

it('cancels replacement sessions, departures, room changes, right clicks and drags', () => {
  const { canvas, inspect, hits, a, b, point } = setup();
  for (const action of ['replace', 'leave', 'reset', 'right', 'drag']) {
    hits.frame();
    hits.mark(a, 100, 70);
    canvas.onpointerdown!({ ...point, button: action === 'right' ? 2 : 0 } as PointerEvent);
    if (action === 'reset') hits.reset();
    if (action === 'drag') canvas.onpointermove!({ ...point, clientX: 125 } as PointerEvent);
    hits.frame();
    if (action !== 'leave') hits.mark(action === 'replace' ? b : a, 100, 70);
    canvas.onpointerup!(point);
  }
  expect(inspect).not.toHaveBeenCalled();
});

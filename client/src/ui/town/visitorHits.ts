import type { AgentInfo } from '../../../../shared/types';
import { session } from './desks';

// Use the same coordinates and draw order as the scene. The scroll container
// moves the canvas rectangle, so no additional pan offset is needed.
export function visitorHits(canvas: HTMLCanvasElement, inspect: (token: string) => void) {
  const targets: { token: string; x: number; y: number }[] = [];
  let down: { token: string; pointer: number; x: number; y: number } | undefined;
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (Math.abs(t.x - x) <= 11 && y >= t.y - 2 && y <= t.y + 30) return t.token;
    }
  }
  canvas.onpointerdown = e => {
    const token = e.isPrimary && e.button === 0 && hit(e);
    down = token ? { token, pointer: e.pointerId, x: e.clientX, y: e.clientY } : undefined;
  };
  canvas.onpointermove = e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down = undefined;
    canvas.style.cursor = hit(e) ? 'pointer' : '';
  };
  canvas.onpointerleave = canvas.onpointercancel = () => { down = undefined; canvas.style.cursor = ''; };
  canvas.onpointerup = e => {
    const start = down;
    down = undefined;
    if (start && start.pointer === e.pointerId && Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 8 &&
        hit(e) === start.token) inspect(start.token);
  };
  return {
    frame() { targets.length = 0; },
    reset() { targets.length = 0; down = undefined; canvas.style.cursor = ''; },
    mark(agent: AgentInfo, x: number, y: number) { targets.push({ token: session(agent), x, y }); },
  };
}

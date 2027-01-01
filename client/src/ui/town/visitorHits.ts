import { castScale, occupiedStages } from '../../world/render/stageSpace';
import type { AgentInfo } from '../../../../shared/types';
import { session } from './desks';

// Use the same coordinates and draw order as the scene. The scroll container
// moves the canvas rectangle, so no additional pan offset is needed.
export function visitorHits(canvas: HTMLCanvasElement, inspect: (token: string) => void, walk?: (x: number, y: number) => void) {
  const targets: { token: string; x: number; y: number }[] = [];
  let down: { token: string; pointer: number; x: number; y: number } | undefined;
  function contains(t: { x: number; y: number }, x: number, y: number) {
    const size = castScale(canvas);
    return Math.abs(t.x - x) <= 11 * size.x && y >= t.y - 2 && y <= t.y + 30 * size.y;
  }
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (contains(t, x, y)) return t.token;
    }
  }
  canvas.onpointerdown = e => {
    const token = e.isPrimary && e.button === 0 && (hit(e) ?? (walk && "ground"));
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
        (hit(e) ?? "ground") === start.token) {
      if (start.token !== "ground") return inspect(start.token);
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) walk?.((e.clientX-rect.left)*canvas.width/rect.width, (e.clientY-rect.top)*canvas.height/rect.height);
    }
  };
  return {
    feet(){ return targets.map(({x,y})=>({x,y:y+30*castScale(canvas).y})); },
    inspectAt(x:number,y:number){
      const t=targets.slice().reverse().find(t=>contains(t, x, y));
      if(t)inspect(t.token);
      return !!t;
    },
    frame() { targets.length = 0; occupiedStages.delete(canvas); },
    reset() { targets.length = 0; occupiedStages.delete(canvas); down = undefined; canvas.style.cursor = ''; },
    mark(agent: AgentInfo, x: number, y: number) { occupiedStages.add(canvas); targets.push({ token: session(agent), x, y }); },
  };
}

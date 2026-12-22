import type { StreetPoint } from './diversions';

type Mode = 'air' | 'sea';
type Route = readonly StreetPoint[];

const routes: Record<Mode, readonly Route[]> = {
  air: [
    [{ x: 3200, y: 120 }, { x: 3500, y: 120 }, { x: 3900, y: 160 }],
    [{ x: 3200, y: 180 }, { x: 3500, y: 180 }, { x: 3900, y: 220 }],
  ],
  sea: [
    [{ x: 400, y: 780 }, { x: 900, y: 820 }, { x: 1500, y: 840 }],
    [{ x: 400, y: 820 }, { x: 900, y: 860 }, { x: 1500, y: 880 }],
  ],
};

const blocked = (route: Route, closures: readonly StreetPoint[]) =>
  route.some(point => closures.some(close => Math.hypot(point.x - close.x, point.y - close.y) < 24));

export function nonStreetControl() {
  let active: Record<Mode, Route> = { air: routes.air[0], sea: routes.sea[0] };
  function planClosures(closures: readonly StreetPoint[]) {
    const next = {} as Record<Mode, Route>;
    for (const mode of ['air', 'sea'] as const) {
      const candidate = routes[mode].find(route => !blocked(route, closures));
      if (!candidate) return;
      next[mode] = candidate;
    }
    return () => { active = next; };
  }
  return { planClosures, route(mode: Mode) { return active[mode]; } };
}

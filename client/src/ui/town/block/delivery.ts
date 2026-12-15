import { actor, door, feet, step, walk, T, type Actor, type Point } from './world';
import { roadVehicle } from '../vehicles';

const bay = 424;
const curb = { x: 28, y: 19 };
const crossings = [10, 21, 33];
const onRoad = (p: Point) => p.y >= 20 && p.y < 24;
const stopLine = (col: number) => (col + 3) * T + 32;
const tailClear = (col: number) => col * T - 32;

// One local courier. The van reserves only the crossing it has already entered.
// A pedestrian who started a step onto the road always gets to finish crossing.
export function delivery() {
  let x = 760, pause = 0, braking = false;
  let phase: 'approach' | 'unload' | 'carry' | 'receipt' | 'return' | 'leave' = 'approach';
  const courier = actor('street', curb.x, curb.y);
  function blocked(next: Point) {
    return onRoad(next) && crossings.some(col => next.x >= col && next.x < col + 3 &&
      x < stopLine(col) && x > tailClear(col));
  }
  function advance(dt: number, walkers: Actor[]) {
    braking = true;
    if (phase === 'carry' || phase === 'return') {
      step(courier, dt);
      if (!courier.goal) {
        phase = phase === 'carry' ? 'receipt' : 'leave';
        pause = 1.4;
      }
      return;
    }
    pause -= dt;
    if (pause > 0) return;
    if (phase === 'unload' || phase === 'receipt') {
      phase = phase === 'unload' ? 'carry' : 'return';
      walk(courier, 'street', phase === 'carry' ? door.street : curb);
      return;
    }
    const next = Math.max(phase === 'approach' ? bay : -40, x - 76 * dt);
    for (const col of crossings) {
      if (x < stopLine(col) || next >= stopLine(col)) continue;
      const occupied = (p: Point) => onRoad(p) && p.x >= col && p.x < col + 3;
      if (walkers.some(a => a.scene === 'street' &&
        (occupied(a.at) || (a.progress > 0 && a.path[0] && occupied(a.path[0]))))) {
        x = stopLine(col);
        return;
      }
    }
    x = next;
    braking = false;
    if (x === bay && phase === 'approach') {
      phase = 'unload';
      braking = true;
      pause = 0.8;
    } else if (x <= -40) {
      x = 760;
      phase = 'approach';
      pause = 12;
    }
  }
  function paint(c: CanvasRenderingContext2D) {
    const u = Math.max(0, 1 - Math.abs(x - bay) / 68);
    const angle = Math.PI + Math.sign(x - bay) * 0.7 * u * (1 - u);
    c.fillStyle = '#f7d893';
    for (const side of [-1, 1]) {
      c.fillRect(bay + side * 33, 321, 2, 20);
      c.fillRect(bay + side * 33 - (side > 0 ? 8 : 0), 341, 10, 2);
    }
    c.save();
    c.translate(Math.round(x), Math.round(339 - 9 * u * u * (3 - 2 * u)));
    c.scale(2, 2);
    roadVehicle(c, 3, angle, 760 - x, braking, false, Math.sign(angle - Math.PI));
    c.restore();
  }
  function parcel(c: CanvasRenderingContext2D) {
    const p = feet(courier);
    if (phase === 'carry' || phase === 'unload') {
      const y = phase === 'carry' ? p.y - 13 : Math.round(p.y - 13 + pause * 17);
      c.fillStyle = '#603e36';
      c.fillRect(p.x - 6, y, 12, 10);
      c.fillStyle = '#de9452';
      c.fillRect(p.x - 5, y + 1, 10, 8);
      c.fillStyle = '#ffdf95';
      c.fillRect(p.x - 1, y + 1, 3, 8);
    } else if (phase === 'receipt') {
      c.fillStyle = '#193b44';
      c.fillRect(p.x - 9, p.y - 46, 18, 15);
      c.fillStyle = '#72f7ad';
      for (let i = 0; i < 10; i++) c.fillRect(p.x - 6 + i, p.y - 36 - Math.abs(i - 3), 3, 3);
    }
  }
  return { advance, blocked, paint, parcel, courier,
    get x() { return x; }, get phase() { return phase; },
    get outside() { return phase !== 'approach' && phase !== 'leave'; } };
}

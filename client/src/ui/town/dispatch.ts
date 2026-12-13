import { bays, parkedDepth, serviceLots, type ServiceSite as Site } from './serviceDoors';
import { groundPitch } from './projection';
import { roadVehicle } from './vehicles';
import {
  appearanceFromSeed,
  characterSprite,
  poseFrameDuration,
  type Dir,
  type HeldItem,
  type Pose,
} from '../../art';

type C = CanvasRenderingContext2D;
type Point = readonly [number, number];
function parked(id: Site): Point {
  const [x, y] = serviceLots[id];
  return [x + bays[id].offset, y - parkedDepth];
}
// Harbor units. Leave the right-hand shutter, turn on the apron and
// join the service lane. Only the fire run uses the public avenue.
const drives: Record<Site, Point[]> = {
  fire: [
    parked('fire'),
    [1262, 724],
    [1263, 726],
    [1266, 727],
    [1272, 727],
    [1280, 727],
    [1289, 722],
    [1295, 712],
    [1295, 619],
    [1293, 612],
    [1287, 606],
    [1278, 604],
    [1242, 604],
    [1220, 605],
  ],
  depot: [
    parked('depot'),
    [222, 633],
    [224, 635],
    [229, 636],
    [265, 636],
    [271, 637],
    [275, 641],
    [275, 654],
  ],
};
const link: Point[] = [
  [275, 641],
  [275, 510],
];
const routes = { fire: [...drives.fire, [1174, 605] as Point], depot: drives.depot };
const roadLines = [...Object.values(drives), link];
export function accessLanes() {
  const path = new Path2D();
  for (const [first, ...rest] of roadLines) {
    path.moveTo(...first);
    for (const pt of rest) path.lineTo(...pt);
  }
  return path;
}
export function serviceRoads(c: C, path: Path2D) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  for (const [width, color] of [
    [19, '#524956'],
    [17, '#d1b798'],
    [15, '#484757'],
    [0.7, '#f3d288'],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    if (width < 1) c.setLineDash([4, 4]);
    c.stroke(path);
  }
  c.fillStyle = '#484757';
  c.fillRect(268, 509, 14, 10);
  c.fillRect(1219, 598, 20, 14);
  c.fillStyle = '#fff0d4';
  for (const [x, y] of [
    [222, 624],
    [275, 532],
    [275, 624],
    [1295, 606],
  ]) {
    for (let i = 0; i < 6; i++) c.fillRect(x - 7 + i * 2.5, y - 3, 1.3, 6);
  }
  c.restore();
}
// Wait at the kerb if a service vehicle will reach the crossing before
// a walker can clear it. Never freeze a pedestrian already on the stripes.
const crossings: [Site, number, number][] = [
  ['depot', 222, 624],
  ['depot', 275, 624],
  ['fire', 1184, 605],
];
export function serviceTraffic(t: number) {
  const closed = crossings.filter(([site, x, y]) => {
    for (const lead of [0, 0.5, 1, 1.5]) {
      const car = dispatchAt(site, t + lead);
      if ((car.progress > 0 || car.lift > 0) && Math.hypot(car.x - x, car.y - y) < 14) return true;
    }
    return false;
  });
  return (p: { x: number; y: number; route: number[] }) =>
    closed.some(([id, x, y]) => {
      const horizontal = id === 'depot';
      const offset = horizontal ? p.x / 2 - x : p.y / 2 - y;
      const target = horizontal ? p.route[0] / 2 - x : p.route[1] / 2 - y;
      const lateral = horizontal ? p.y / 2 - y : p.x / 2 - x;
      return Math.abs(lateral) < 3 && Math.abs(offset) >= 10 && Math.abs(target) < 10;
    });
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const travel = { fire: 10, depot: 5 };
const dwell = 6;
const lengths = (id: Site) =>
  routes[id].slice(1).map(([x, y], i) => Math.hypot(x - routes[id][i][0], y - routes[id][i][1]));
const segments = { fire: lengths('fire'), depot: lengths('depot') };
function onDrive(id: Site, distance: number): Point {
  const path = routes[id],
    lengths = segments[id];
  let i = 0;
  while (i < lengths.length - 1 && distance > lengths[i]) distance -= lengths[i++];
  const [x, y] = path[i],
    f = clamp(distance / lengths[i]);
  return [x + f * (path[i + 1][0] - x), y + f * (path[i + 1][1] - y)];
}
export function dispatchAt(id: Site, t: number) {
  const run = travel[id],
    end = 2 + 2 * run + dwell;
  const phase = t % (end + 4);
  const out = phase - 1,
    back = phase - 1 - run - dwell;
  const progress = clamp(Math.min(out, run - back) / run);
  const length = segments[id].reduce((a, b) => a + b, 0);
  const left = progress * length;
  // Close behind the departing truck, then open a second ahead of its return.
  const clearance = 2 * parkedDepth + 6;
  const lift = clamp(Math.min(phase, end - phase, 1 + ((clearance - left) * run) / length));
  // Steer along the chord through the axle positions instead of snapping
  // the full body to the next segment at each vertex.
  const [x, y] = onDrive(id, left);
  const [rx, ry] = onDrive(id, left - 5);
  const [fx, fy] = onDrive(id, left + 5);
  // Keep the rear corners tracking straight until they pass the jambs.
  const turn = clamp((left - 2 * parkedDepth + 1) / 5);
  const heading = Math.PI / 2 + turn * (Math.atan2(fy - ry, fx - rx) - Math.PI / 2);
  return {
    x,
    y,
    lift,
    progress,
    angle: heading + (id === 'fire' ? Math.PI * clamp((back + 1) * 1.5) : 0),
    stop: out - run,
    returning: back > 0,
  };
}

export function worker(
  c: C,
  t: number,
  seed: number,
  x: number,
  y: number,
  dir: Dir,
  pose: Pose,
  held: HeldItem = 'none',
) {
  const s = characterSprite({
    appearance: appearanceFromSeed(seed),
    dir,
    pose,
    held,
    seated: false,
    frame: Math.floor((t * 1000) / poseFrameDuration(pose)),
  });
  c.save();
  c.translate(x, y);
  c.fillStyle = '#27223860';
  c.fillRect(-4, -1, 8, 2);
  c.scale(0.5, 0.5 / groundPitch);
  c.imageSmoothingEnabled = false;
  c.drawImage(s.canvas, -s.ax, -s.ay);
  c.restore();
}

function response(c: C, t: number, stop: number) {
  // A smoking motor at the curb. The crew stays on scene until the
  // smoke clears, then rolls up the line and returns to the station.
  if (stop < -10 || stop > dwell) return;
  c.save();
  c.translate(1148 - Math.max(0, stop - 4) ** 2 * 28, 596);
  c.globalAlpha = clamp(Math.min(stop + 10, dwell - stop));
  roadVehicle(c, 2, Math.PI, 0, true);
  const heat = 1 - clamp((stop - 1) / 3);
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.8 + i / 7) % 1;
    c.fillStyle = i % 2 ? '#3933479c' : '#73677f99';
    c.beginPath();
    c.arc(-6 + u * 5, -6 - u * 18, (2 + u * 3) * heat, 0, Math.PI * 2);
    c.fill();
  }
  if (stop >= 0 && stop < 4) {
    const f = clamp(Math.min(stop, 4 - stop));
    worker(c, t, 114, 26 - f * 11, 8 - f * 7, 'left', f < 1 ? 'walk' : 'use');
    if (f === 1)
      for (let i = 0; i < 12; i++) {
        const u = ((i + t * 8) % 12) / 12;
        c.fillStyle = i % 2 ? '#a1ebff' : '#e4faff';
        c.fillRect(13 - u * 19, -6 - 7 * Math.sin(Math.PI * u), 1.6, 1);
      }
  }
  c.restore();
}
export function dispatch(c: C, t: number, foreground: boolean) {
  c.save();
  c.scale(2, 2);
  for (const id of ['fire', 'depot'] as const) {
    const { x, y, lift, angle, progress, stop, returning } = dispatchAt(id, t);
    if (id === 'fire' && !foreground) response(c, t, stop);
    // Keep the avenue behind the firehouse roof. The driveway is open
    // beside the facade, so switch layers there before reaching the door.
    if ((id === 'depot' || y > 664) !== foreground) continue;
    if (!lift && !progress) continue;
    c.save();
    // The street has a foreshortened Y axis. Project the moving sill back
    // onto that axis so the vehicle never paints over the closed curtain.
    const bay = bays[id];
    if (!progress) {
      const [cx, base] = serviceLots[id];
      c.beginPath();
      c.rect(
        cx + bay.offset - bay.width / 2,
        base - (bay.height * lift) / groundPitch,
        bay.width,
        (bay.height * lift) / groundPitch,
      );
      c.clip();
    }
    c.translate(x, y);
    roadVehicle(c, bay.vehicle, angle, progress * 110, progress === 1 || returning);
    if (id === 'fire') {
      c.fillStyle = Math.sin(t * 17) > 0 ? '#90e3ff' : '#fff79c';
      c.fillRect(-2, -9, 4, 2);
    }
    c.restore();
  }
  c.restore();
}

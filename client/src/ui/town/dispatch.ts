import { entersStationCrossing, stationWarning } from './railSchedule';
import { lamp } from './lamplight';
import { asphalt } from './streetMaterials';
import { streetRoute, type StreetPoint } from './diversions';
import { bays, parkedDepth, serviceLots, type ServiceSite as Site } from './serviceDoors';
import { groundPitch } from '../../art/town/projection';
import { roadVehicle } from './vehicles';
type C = CanvasRenderingContext2D;
type Point = readonly [number, number];
function parked(id: Site): Point {
  const [x, y] = serviceLots[id];
  return [x + bays[id].offset, y - parkedDepth];
}
// Harbor units. Leave the right-hand shutter, turn on the apron and
// join the service lane. Only the fire run uses the public avenue.
export const garageCrossingY=544;
export const receivingBay = {x:275, stop:654, gate:643, bumper:664, half:8} as const;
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
    [receivingBay.x, 641],
    [receivingBay.x, receivingBay.stop],
  ],
};
const link: Point[] = [
  [275, 641],
  [275, 510],
];

// Restricted spur off the waterfront collector. The public forecourt
// stays on the far side of the fence, with no through traffic.
const secureDrive: Point[] = [[1016,605],[1004,606],[996,611],[990,620],[990,686]];
// Only depot traffic can enter this apron. Both branches share the gate,
// crossing and loading stop, so the dock crane keeps its existing schedule.
const apron: Point[] = [[222,633],[222,641],[225,646],[231,649],[249,649],
  [255,647],[261,639],[265,636]];
const roadLines = [...Object.values(drives), link, secureDrive.slice(3), apron];
export const cargoBarriers = [{x:241,y:636},{x:241,y:649}] as const;
export function cargoControl(){
  let current = false, requested:number|null=null, cycle=-1;
  function advance(t:number){
    const next=Math.floor(t/servicePeriod.depot);
    if(next!==cycle || t%servicePeriod.depot>=cargo.end || t%servicePeriod.depot<1){
      current=requested===0;
      cycle=next;
    }
    return current;
  }
  function toggle(p:StreetPoint,t:number){
    if(p.x<228||p.x>255||p.y<629||p.y>656)return false;
    const branch=p.y<642.5?0:1;
    requested=requested===branch?null:branch;
    advance(t);
    return true;
  }
  // Cargo uses the same atomic closure transaction as public traffic. Its
  // private apron has two controlled fingers, so a public barrier crossing
  // that envelope is rejected instead of leaving a truck without a route.
  function planClosures(closed: readonly StreetPoint[]) {
    if (closed.some(p => p.x >= 220 && p.x <= 286 && p.y >= 620 && p.y <= 662)) return;
    return () => undefined;
  }
  return {advance,toggle,planClosures,get barrier(){
    return requested===null?undefined:cargoBarriers[requested];
  },get pending(){return requested!==null && current===(requested===1);}};
}
function lanePath(lines: readonly Point[][]) {
  const path = new Path2D();
  for (const [first, ...rest] of lines) {
    path.moveTo(...first);
    for (const pt of rest) path.lineTo(...pt);
  }
  return path;
}
export function depotLanes() {
  return lanePath([drives.depot,link,apron]);
}
export function accessLanes() {
  return lanePath(roadLines);
}

// The two cargo routes share an asphalt yard. Mark their straight runs
// once, leaving the gate sweep and pedestrian crossings free of dashes.
export const apronGuides = [
  [[275, garageCrossingY+9],[275, 616]],
  [[233, 636],[255, 636]],
  [[233, 649],[249, 649]],
] satisfies Point[][];
export function depotMarkings(c:C) {
  c.save();
  c.lineCap='butt';
  c.strokeStyle='#f3d288';
  c.lineWidth=.7;
  c.setLineDash([4,4]);
  c.stroke(lanePath(apronGuides));
  c.setLineDash([]);
  c.fillStyle='#ffecc2';
  for(const [x,y] of [[222,624],[275,garageCrossingY],[275,624]]){
    for(let i=0;i<6;i++)c.fillRect(x-7+i*2.5,y-3,1.3,6);
  }
  for(const side of [-1,1]){
    for(let y=garageCrossingY+10;y<615;y+=8){
      c.fillRect(275+side*6.5-.6,y,1.2,1.5);
    }
  }
  for(const [x,y] of [[222,629],[275,garageCrossingY+5],[275,619]]){
    c.fillRect(x-6,y,12,.9);
  }
  // Painted separator tapers before the common turn into customs.
  c.beginPath();
  c.moveTo(228,642.5);
  c.lineTo(234,640);
  c.lineTo(250,640);
  c.lineTo(256,642.5);
  c.lineTo(250,645);
  c.lineTo(234,645);
  c.closePath();
  c.clip();
  c.fillStyle='#333248';
  c.fillRect(228,640,28,5);
  c.fillStyle='#f6c577';
  c.fillRect(228,640,28,.8);
  c.fillRect(228,644.2,28,.8);
  c.strokeStyle='#e7b765';
  c.setLineDash([]);
  c.lineWidth=1.2;
  c.beginPath();
  for(let u=224;u<258;u+=4){
    c.moveTo(u,645);
    c.lineTo(u+4,640);
  }
  c.stroke();
  c.restore();
}
export function serviceRoads(c: C) {
  const path=lanePath([drives.fire,secureDrive.slice(3)]);
  const pavement = asphalt(c);
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  for (const [width, color] of [
    [19, '#524956'],
    [17, '#d1b798'],
    [15, pavement],
    [0.7, '#f3d288'],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    if (width < 1) {
      c.setLineDash([4, 4]);
      c.stroke(path);
      c.setLineDash([]);
    } else c.stroke(path);
  }

  c.fillStyle = pavement;
  c.fillRect(982, 610, 16, 14);
  c.fillRect(976, 667, 28, 34);
  c.fillStyle='#ffda89';
  for(const x of [983,996]) c.fillRect(x,670,1,29);
  c.fillRect(983,698,14,1);
  c.fillStyle='#b9ac9c';
  c.fillRect(976,701,28,4);
  for(let i=0;i<5;i++){
    c.fillStyle='#25243d';
    c.fillRect(980+i*4,701,4,2);
    c.fillStyle='#ffc24e';
    c.fillRect(980+i*4,701,2,2);
  }
  for (const x of [979,1000]) {
    c.fillStyle='#25243d';
    c.fillRect(x,642,2,25);
    for(let y=642;y<667;y+=10) {
      c.fillRect(x-1,y-2,4,4);
      c.fillStyle='#cca366';
      c.fillRect(x-1,y-2,4,1);
      c.fillStyle='#25243d';
    }
  }
  c.fillStyle=pavement;
  c.fillRect(268, 509, 14, 10);
  c.fillRect(1219, 598, 20, 14);
  // Recessed channels and reflective kerb studs leave the zebras clear.
  for (const [x,start,end] of [[990,628,666],[1295,630,710]]) {
    for (const d of [-1,1]) {
      const u=x+d*6.5;
      c.fillStyle='#25263c';
      c.fillRect(u-.65,start,1.3,end-start);
      for(let y=start;y<end-2;y+=8) {
        c.fillStyle='#9e8d81';
        c.fillRect(u-.5,y,1,6);
        c.fillStyle=x===1295?'#ff8570':'#ffe19b';
        c.fillRect(u-.7,y,1.4,1.6);
      }
    }
  }
  for(const [x,y] of [[990,638],[990,658]]) {
    c.fillStyle='#ffe2a1';
    c.fillRect(x-6,y,12,1);
    for(let i=0;i<6;i++) c.fillRect(x-6+i*2,y+1.6,1,1);
  }
  c.fillStyle = '#fff0d4';
  for (const [x, y] of [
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
  ['fire', 1216, 535],
  ['fire', 1100, 605],
];
export function serviceTraffic(t: number, incident: Incident | null = inspection(t), bypass=false) {
  const railClosed=stationWarning(t);
  // Each pair of crossings shares a vehicle. Sample its approach once.
  const closed: typeof crossings = [];
  for (const site of ['fire', 'depot'] as const) {
    for (const lead of [0, 0.5, 1, 1.5]) {
      const car = dispatchAt(site, t + lead, incident,bypass);
      if (!car.progress && !car.lift) continue;
      for (const crossing of crossings) {
        const [id, x, y] = crossing;
        if (site === id && Math.hypot(car.x - x, car.y - y) < 14 && !closed.includes(crossing))
          closed.push(crossing);
      }
    }
  }
  return (p: { x: number; y: number; route: number[] }) =>
    (railClosed && entersStationCrossing(p)) ||
    closed.some(([id, x, y]) => {
      const horizontal = id === 'depot';
      const offset = horizontal ? p.x / 2 - x : p.y / 2 - y;
      const target = horizontal ? p.route[0] / 2 - x : p.route[1] / 2 - y;
      const lateral = horizontal ? p.y / 2 - y : p.x / 2 - x;
      return Math.abs(lateral) < 3 && Math.abs(offset) >= 10 && Math.abs(target) < 10;
    });
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const dwell = 6;
function trip(path: Point[], run: number, call: Call | 'cargo') {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  const end = 2 + 2 * run + dwell;
  return { path, lengths, run, end, cycle: end + 4, call, length: lengths.reduce((a, b) => a + b, 0) };
}
// Stage the engine beyond each zebra crossing. Allow a full body length
// between the firefighter and the truck's turnaround at the end of the call.
// Pull off the avenue, clear of the northbound turn and the prison crossing.
export const motorShoulder = { x: 1168, y: 574 };
const motor = trip([...drives.fire, [1165, 605]], 10, 'motor');
const hydrant = trip([...drives.fire, [1078, 605]], 14, 'hydrant');
const prison = trip([...drives.fire, ...secureDrive], 23, 'prison');
// Avoid the waterfront queue when a vehicle is already on the prison
// approach. Join the same secure gate on the far side of the crossing.
const prisonRelief = trip([
  ...drives.fire.slice(0,-2), [1270,602],[1263,596],[1260,585],
  [1260,552],[1255,541],[1245,535],[1050,535],[1036,541],
  [1018,560],[998,582],[990,597],[990,686],
], 29, 'prison');
const cargo = trip(drives.depot, 5, 'cargo');
const cargoBypass = trip([parked('depot'), ...apron,...drives.depot.slice(5)],cargo.run,'cargo');
export const servicePeriod = { fire: motor.cycle + hydrant.cycle, depot: cargo.cycle };
function onDrive(route: ReturnType<typeof trip>, distance: number): Point {
  const { path, lengths } = route;
  if (distance >= route.length) return path[path.length - 1];
  let i = 0;
  while (i < lengths.length - 1 && distance > lengths[i]) distance -= lengths[i++];
  const [x, y] = path[i],
    f = clamp(distance / lengths[i]);
  return [x + f * (path[i + 1][0] - x), y + f * (path[i + 1][1] - y)];
}
type Call = 'motor' | 'hydrant' | 'prison';
type Incident = { call: Call; start: number; relief?: boolean; alternate?: ReturnType<typeof trip> };
type Position = { x: number; y: number };
const runs = { motor, hydrant, prison };
const responseRoute = (incident:Incident) => incident.alternate ?? (incident.call === 'prison' && incident.relief ? prisonRelief : runs[incident.call]);

// The geometry sampler needs a reproducible sweep of both driveways.
// The live map always passes its own active incident, or null while idle.
function inspection(t: number): Incident {
  const phase = t % servicePeriod.fire;
  return phase < motor.cycle
    ? { call: 'motor', start: t - phase }
    : { call: 'hydrant', start: t - phase + motor.cycle };
}

// One engine per map. Keep both sites eligible independently, coalesce
// duplicate reports, and serve the oldest waiting incident after restocking.
export function fireControl(random = Math.random) {
  const pending = new Set<Call>();
  let active: Incident | null = null;
  let alternatives=new Map<Call, ReturnType<typeof trip>>();
  function planClosures(closed:StreetPoint[]){
    const next=new Map<Call, ReturnType<typeof trip>>();
    for(const call of Object.keys(runs) as Call[]){
      const dest=call==='prison'?1016:call==='motor'?1165:1078;
      if(!closed.some(p=>p.x>=dest-18 && p.x<=1280 && Math.abs(p.y-605)<18))continue;
      const path=streetRoute({x:1256,y:585},{x:dest,y:605},closed);
      if(!path)return;
      const via:Point[]=[...drives.fire.slice(0,-2),[1270,602],[1263,596]];
      for(let i=0;i<path.length;i+=5)via.push([path[i].x,path[i].y]);
      via.push([dest,605]);
      if(call==='prison')via.push(...secureDrive.slice(1));
      next.set(call,trip(via,Math.ceil(trip(via,1,call).length/18),call));
    }
    return ()=>{alternatives=next;};
  }
  let previous = 0;
  let sampled = 0;
  function report(call: Call) {
    if (active?.call !== call) pending.add(call);
  }
  function advance(t: number, walkers: readonly Position[], vehicles: readonly Position[]) {
    const dt = t - previous;
    previous = t;
    if (active) {
      // Hold the truck short of the stripes for a walker who entered
      // before the curb closed. The same delayed clock drives both layers.
      const car = dispatchAt('fire', t, active);
      if (car.progress > 0 && car.progress < 1 && crossings.some(([site, x, y]) =>
        site === 'fire' && Math.abs(car.y - y) < 10 &&
        (car.x - x) * (car.returning ? -1 : 1) > 0 && Math.abs(car.x - x) < 20 &&
        walkers.some(p => Math.abs(p.x / 2 - x) < 4 && Math.abs(p.y / 2 - y) < 10)
      )) active = { ...active, start: active.start + dt };
      if (t - active.start >= responseRoute(active).cycle) active = null;
    }
    // Local simulated reports. Passing traffic and witnesses increase the
    // chance of a report. Sample once per city second, never per repaint.
    if (Math.floor(t) > sampled) {
      sampled = Math.floor(t);
      const near = (x: number) => (p: Position) =>
        Math.abs(p.x / 2 - x) < 55 && Math.abs(p.y / 2 - 605) < 35;
      if (random() < (vehicles.some(near(motorShoulder.x)) ? 0.06 : 0.012)) report('motor');
      if (random() < (walkers.some(near(1052)) ? 0.06 : 0.012)) report(sampled % 3 === 0 ? 'prison' : 'hydrant');
    }
    if (!active && pending.size) {
      const call = pending.values().next().value!;
      pending.delete(call);
      const blocked = call === 'prison' && vehicles.some(p =>
        p.x >= 2010 && p.x <= 2440 && Math.abs(p.y - 1210) <= 24);
      active = alternatives.has(call)?{call,start:t,alternate:alternatives.get(call)}:blocked ? {call,start:t,relief:true} : {call,start:t};
    }
    return active;
  }
  return { planClosures, report, advance, get closeWaterfront() { return active !== null && !active.relief; } };
}

export function dispatchAt(id: Site, t: number, incident: Incident | null = inspection(t), bypass=false) {
  const route = id === 'depot' ? (bypass?cargoBypass:cargo) : incident ? responseRoute(incident) : motor;
  const { run, length, end, call } = route;
  const phase = id === 'depot' ? t % cargo.cycle : incident ? t - incident.start : 0;
  const out = phase - 1,
    back = phase - 1 - run - dwell;
  const progress = clamp(Math.min(out, run - back) / run);
  const left = progress * length;
  // Close behind the departing truck, then open a second ahead of its return.
  const clearance = 2 * parkedDepth + 6;
  const lift = clamp(Math.min(phase, end - phase, 1 + ((clearance - left) * run) / length));
  // Steer along the chord through the axle positions instead of snapping
  // the full body to the next segment at each vertex.
  const [x, y] = onDrive(route, left);
  const [rx, ry] = onDrive(route, left - 5);
  const [fx, fy] = onDrive(route, left + 5);
  // Keep the rear corners tracking straight until they pass the jambs.
  const turn = clamp((left - 2 * parkedDepth + 1) / 5);
  const heading = Math.PI / 2 + turn * (Math.atan2(fy - ry, fx - rx) - Math.PI / 2);
  return {
    x,
    y,
    lift,
    progress,
    angle: heading + (id === 'fire' ? Math.PI * clamp((back + 1) * 1.5) : 0),
    call,
    stop: out - run,
    returning: back > 0,
  };
}

function response(c: C, t: number, stop: number, leak: boolean) {
  const [hx, hy] = hydrant.path[hydrant.path.length - 1];
  c.save();
  c.translate(hx - 26, hy - 15);
  c.fillStyle = '#472b43';
  c.fillRect(-3, -8, 6, 9);
  c.fillStyle = '#e74837';
  c.fillRect(-2, -9, 4, 9);
  c.fillRect(-4, -6, 8, 2);
  c.fillStyle = '#ffcb68';
  c.fillRect(-2, -8, 4, 1);
  c.restore();
  const route = leak ? hydrant : motor;
  if (stop < -route.run || stop > dwell) return;
  const [x, y] = route.path[route.path.length - 1];
  c.save();
  c.translate(leak ? x - 26 : motorShoulder.x, leak ? y - 15 : motorShoulder.y);
  c.globalAlpha = clamp(Math.min(stop + route.run, dwell - stop));
  if (leak) {
    // The fountain dwindles as the crew closes the valve. Keep the service
    // worker visible all the way from the engine to the hydrant and back.
    const pressure = 1 - clamp((stop - 1) / 2);
    c.fillStyle = '#55b6cf80';
    c.beginPath();
    c.ellipse(0, 0, 8 + pressure * 5, 3, 0, 0, 2 * Math.PI);
    c.fill();
    for (let i = 0; i < 24 * pressure; i++) {
      const u = (t * 1.75 + i / 24) % 1;
      c.fillStyle = i % 2 ? '#94dafc' : '#f1fffe';
      c.fillRect((i % 3 ? 1 : -1) * u * 13, -9 * (1 - u) - pressure * 62 * u * (1 - u), 1.4, 2);
    }
    c.restore();
    return;
  }
  // Fade the recovered car at the curb before the next crosswalk.
  // Stay parked through the fade so the car never slides into the turn.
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
    if (f === 1)
      for (let i = 0; i < 12; i++) {
        const u = ((i + t * 8) % 12) / 12;
        c.fillStyle = i % 2 ? '#a1ebff' : '#e4faff';
        c.fillRect(x - motorShoulder.x - 3 * u, (y - motorShoulder.y) * (1 - u) - 6 - 7 * Math.sin(Math.PI * u), 1.6, 1);
      }
  }
  c.restore();
}
export function serviceGate(id: Site, t: number, incident: Incident | null,bypass=false) {
  const x = id === 'fire' ? 990 : receivingBay.x;
  const y = id === 'fire' ? 648 : receivingBay.gate;
  const unit = dispatchAt(id, t, incident,bypass);
  const distance = Math.hypot(unit.x-x,unit.y-y);
  const authorized = unit.call === 'prison' || unit.call === 'cargo';
  return {x,y,open: authorized ? clamp((36-distance)/16) : 0};
}

// The cart arrives on the left of the truck during its six-second dwell.
// Use the same stop clock for both routes. Return before the gate closes.
export function transferAt(t:number) {
  const call=dispatchAt('depot',t).stop;
  const u=clamp(Math.min(call/2,(6-call)/2));
  const pickup=u*u*(3-2*u);
  return {x:224+(receivingBay.x-14-224)*pickup,y:660,loaded:call>=3 && call<6};
}

export function dispatch(c: C, t: number, foreground: boolean, incident: Incident | null,bypass=false) {
  c.save();
  c.scale(2, 2);
  for (const id of ['fire', 'depot'] as const) {
    const { x, y, lift, angle, progress, stop, returning, call } = dispatchAt(id, t, incident,bypass);
    if (id === 'fire' && !foreground && call !== 'prison') response(c, t, stop, call === 'hydrant');
    if (!foreground) {
      const gate = serviceGate(id, t, incident,bypass);
      c.save();
      c.translate(gate.x, gate.y);
      const angle=gate.open*gate.open*(3-2*gate.open)*Math.PI/2;
      for (const d of [-1,1]) {
        const u=d*10;
        const lit=gate.open===1?'#70ffd0':gate.open>0?'#ffbc46':'#ff6458';
        c.fillStyle='#171d3299';
        c.fillRect(u-2,0,6,3);
        c.fillStyle='#192137';
        c.fillRect(u-2.5,-11,5,13);
        c.fillStyle='#777d92';
        c.fillRect(u-1.7,-8,3.4,8);
        c.fillStyle='#38415b';
        c.fillRect(u,-8,1.7,8);
        c.fillStyle='#ffc672';
        c.fillRect(u-2.5,-12,5,1.3);
        c.fillStyle=lit;
        c.fillRect(u-1.6,-10,3.2,2);
        // Amber warning sweeps while the arm is in motion.
        if(gate.open>0 && gate.open<1) {
          c.fillStyle='#ffffdb';
          c.fillRect(u-1.6+(t*7%1)*2.2,-10,1,2);
        }
        c.save();
        c.translate(d*9,-3);
        c.scale(-d,1);
        c.rotate(-angle);
        c.fillStyle='#151a32';
        c.fillRect(-1,-1.7,10,3.4);
        c.fillStyle='#fff3ce';
        c.fillRect(0,-1.1,8.7,2.2);
        c.fillStyle=id==='fire'?'#d34639':'#eaa63c';
        for(let i=0;i<3;i++){
          const a=1+i*2.7;
          c.beginPath();c.moveTo(a,-1.1);c.lineTo(a+1.5,-1.1);
          c.lineTo(a+.7,1.1);c.lineTo(a-.8,1.1);c.fill();
        }
        c.restore();
        c.fillStyle='#e2d4b8';
        c.fillRect(u-1,-4,2,2);
      }
      c.restore();
    }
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


// Composite after the night wash, below aircraft and UI.
export function serviceLights(c:C,t:number,night:number,incident:Incident|null,bypass:boolean) {
  for (const id of ['fire','depot'] as const) {
    const {x,y,open}=serviceGate(id,t,incident,bypass);
    const moving=open>0 && open<1;
    const hue=moving?'amber':open===1?'mint':'rose';
    for (const d of [-1,1]) {
      lamp(c,(x+d*10)*2,(y-9)*2,22,night*(moving?.8+.18*Math.sin(t*9):.7),hue);
      for(let i=0;i<3;i++){
        const pulse=moving?.6+.35*Math.cos(t*7-i*1.6):.36;
        lamp(c,(x+d*6.5)*2,(y-8-i*4)*2,7,night*pulse,hue);
      }
    }
  }
}

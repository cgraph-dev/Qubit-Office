import { quayStops } from './geography';
import { airportStop } from './terminalPlan';
import { hallPlatform, labPlatform } from './commercialPlan';
import { venueStop } from './entertainmentBlock';
import { windowFrame } from './windowFrame';
import { displayGlazing } from './facadeGlass';
import { reroute, type StreetPoint } from './diversions';
import { settledPaint } from './settledPaint';
import { lamp } from './lamplight';
import { roadVehicle, turnSignal, type StreetVehicle } from './vehicles';
import { serviceDiversions } from './relief';
import { journeyPhase, lines, timetable, ridingPose, type Journey } from './journeys';
import { tr } from '../../../../shared/i18n';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { crests } from '../../world/render/venueCrests';
import type { StreetLayer } from './frontage';

type Station = [string, number, number];
type C = CanvasRenderingContext2D;

// Shelter seats share their anchors with the pedestrian reservation system.
export const shelters = [...new Map(lines.flatMap(({ stops }) =>
  stops.map(([x, y, site]) => [x + ',' + y, [x, y,site]] as const),
)).values()];
export const stopBenches = shelters.map(([x, y]) => [x * 2 - 6, y * 2] as const);
// Eave heights at five-unit intervals, west to east. Interchanges use
// their actual curb coordinates, including the two stops for each line.
const studioStop=venueStop('studio'), cinemaStop=venueStop('cinema');
const canopies:Record<string,string>={
  '420/224':'441232144', '160/352':'123444321', '168/472':'440044004', '460/600':'012343210',
  ...Object.fromEntries(quayStops.map(([x,y,site])=>[x+'/'+y, {
    marina:'032103210', tower:'104404401', tech:'011223344', farm:'123432123',
  }[site]])),
  '792/444':'122444221', '604/516':'414141414', '448/516':'041204120',
  '568/120':'023202320', '704/284':'214444412',
  '852/288':'222444222', '996/304':'411444114',
  '1144/624':'422222224', '984/556':'404040404', '1380/416':'042004200',
  '1516/416':'024202420', '1584/236':'442200224', '1360/212':'001434100',
  '1756/140':'123432100', '1920/140':'444333222', '1932/352':'221414122',
  '1680/344':'332112233', '1728/576':'034303430', '1868/576':'013414310',
  '2056/576':'142414241', '2188/576':'404222404', [cinemaStop[0]+'/'+cinemaStop[1]]:'432101234',
  [studioStop[0]+'/'+studioStop[1]]:'440330220', '2324/132':'222333444', '2480/260':'014131410',
  '2856/348':'441141144', '2560/348':'024323420', '3320/348':'124212421',
  '3432/348':'012444210', '3572/348':'112343211', '3916/348':'013333310',
  '4324/648':'023444320', [airportStop.join('/')]:'444210000',
};
// Narrow pavements have low boarding benches and a luminous route tablet.
// Width and height are in sprite pixels. Coordinates match the boarding anchor.
const curbSeats: Record<string,readonly [number,number]> = {
  [studioStop[0]+"/"+studioStop[1]]:[25,9],
  [labPlatform[0]+'/'+labPlatform[1]]:[25,8],
  '420/224':[21,14],
  '1144/624':[22,6], '160/352':[26,13], '792/444':[23,7], [hallPlatform[0]+'/'+hallPlatform[1]]:[21,7], '1380/416':[24,7],
  '1516/416':[26,7], '1584/236':[20,13], '2324/132':[28,19],
  '1680/344':[27,16], '1932/352':[25,15],
};
export function stopBounds(x:number,y:number){
  const size=curbSeats[x+'/'+y];
  return size ? [-15,-size[1],size[0]+5,size[1]+1] as const : [-23,-38,48,41] as const;
}

// Keep each stop's fixed fittings and animated glazing on the same grid.
// A solid crest panel separates the two transoms on the left.
const shelterPanes=[[-19,-30,13,5],[-19,-15,13,4],[-5,-30,13,19]] as const;
const shelterGlass=shelterPanes.map(([,,w,h])=>displayGlazing('station',w,h));
const studioPane=[-5,-25,13,14] as const;
const studioGlass=displayGlazing('station',studioPane[2],studioPane[3]);
function panelAt(x:number,y:number) {
  if(x===studioStop[0] && y===studioStop[1])return 'studio';
  if(x===1756 && y===140)return 'screen';
  return 'glass';
}

const canopyPaths=new Map<string,Path2D>();
function canopyPath(profile='222222222'){
  const cached=canopyPaths.get(profile);
  if(cached)return cached;
  const contour=new Path2D();
  contour.moveTo(-23,-30);
  for(let i=0;i<=8;i++){
    contour.lineTo(-23+i*37/8,-34-Number(profile[i]));
  }
  contour.lineTo(14,-30);
  contour.closePath();
  canopyPaths.set(profile,contour);
  return contour;
}

export function shelter(c: C, x: number, y: number, night = 0, site='station', location=0, curb=0) {
  const district = districtStyle(site);
  const [trim, fascia, accent, light] = finishes[district];
  const ink = '#182a42';
  const r = (u: number, v: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x + u, y + v, w, h);
  };
  const seat=curbSeats[location+'/'+curb];
  if(seat){
    const [width,h]=seat;
    r(-15,-6,width,6,ink);
    for(const dy of [-5,-3])r(-14,dy,width-2,1.5,dy===-5?accent:'#d5985b');
    for(const u of [-13,width-19])r(u,-2,2,3,ink);
    if(location===labPlatform[0] && curb===labPlatform[1]){
      r(-15,-h,width,3,ink);
      for(let j=0;j<7;j++)r(-13+j*3,-6-j%2,2,1+j%2,j%2?"#ee9061":"#78ffe1");
    }
    const post=width-15;
    r(post,-h,5,h,ink);
    r(post+1,1-h,3,4,light);
    if(h>10){
      r(-15,-h,width,h-6,ink);
      r(-14,1-h,width-2,h-8,fascia);
      r(-14,1-h,width-2,1,accent);
      // Narrow interchanges carry their displays on the bench back.
      if(location===1680){
        for(let j=0;j<8;j++)r(-14+j*3,2-h,3,3+j%2,j%2?'#fff5cf':'#be5d40');
      }else if(location===2324){
        r(-13,2-h,width-4,h-9,ink);
        for(let j=0;j<3;j++)r(-12+j*8,4-h,6,h-13,'#e28e92');
        for(const v of [3-h,-9])for(let u=-12;u<11;u+=3)r(u,v,1.5,1,light);
      }
    }
    return;
  }
  // Keep the roof higher than a seated passenger, even at street pitch.
  r(-22, -2, 45, 5, '#24345266');
  r(-21, -32, 32, 30, ink);
  r(-19, -31, 28, 27, '#578a9b');
  // The left panel carries the route crest. Reserve its centre and
  // reflect only in the two clear strips above and below the plate.
  const panel=panelAt(location,curb);
  r(-19,-25,13,10,trim);
  for(const [index,pane] of shelterPanes.entries()){
    if(index===2 && panel==='screen')continue;
    const [u,v,w,h]=index===2 && panel==='studio'?studioPane:pane;
    windowFrame(c,'station',x+u,y+v,w,h,(a,b,width,height)=>{
      c.fillStyle='#78b3c1';
      c.fillRect(a,b,width,height);
      c.fillStyle='#c8eeea88';
      c.fillRect(a,b,width*.24,height);
      c.fillStyle='#467991';
      c.fillRect(a,b+height*.76,width,height*.24);
    });
  }
  for (const u of [-21, 9, 17]) {
    r(u, -32, 2, 32, ink);
    r(u - 1, -3, 4, 3, ink);
    r(u, -29, 0.6, 25, '#6194a1');
  }
  // The roof profile stays inside the same 38-unit vertical clearance.
  const profile=canopies[location+'/'+curb];
  // Sample a continuous eave so seams do not open between columns at
  // fractional zoom. The front beam meets both posts at the glass head.
  const contour=canopyPath(profile);
  c.save();
  c.translate(x,y);
  c.clip(contour);
  for(const [dy,color] of [[0,ink],[1,light],[1.6,fascia]] as const){
    c.save();
    c.translate(0,dy);
    c.fillStyle=color;
    c.fill(contour);
    c.restore();
  }
  c.restore();
  for(let i=1;i<37;i+=5){
    const sample=i*8/37,k=Math.floor(sample),t=sample-k;
    const rise=profile?Math.round(+profile[k]*(1-t)+ +profile[k+1]*t):2;
    r(i-23,-32-rise,.7,1+rise,accent);
  }
  r(-23,-32,37,2,ink);
  r(-22,-32,35,.75,accent);
  for(const u of [-20,9]){
    r(u,-29,1,23,trim);
    r(u-1,-27,3,2,accent);
    r(u-1,-6,3,2,accent);
  }
  if(panel==='screen'){
    r(-5,-30,13,19,ink);
    for(const u of [-4,-1,2,5]){
      r(u,-29,2,17,'#915439');
      r(u,-29,.6,17,'#e9ad77');
    }
    for(const v of [-29,-14])r(-4,v,11,1.5,'#ffc478');
  }else if(panel==='studio'){
    // Hang the lamps from the header, above the clear pane.
    r(-5,-30,13,5,ink);
    for(let j=0;j<4;j++){
      r(-4.5+3*j,-29,2.5,3,trim);
      r(-4+3*j,-28,1.5,1.5,'#ffe992');
    }
  }
  const crest=crests[site as keyof typeof crests];
  if(crest){
    r(-17,-25,10,10,ink);
    r(-16,-24,8,8,trim);
    for(const [row,bits] of crest.entries())
      for(let j=0;j<7;j++)if(bits & (64>>j)) r(-15.5+j,-23.5+row,1,1,light);
  }
  for (const u of [-17, 3]) r(u, -6, 2, 6, ink);
  r(-19, -11, 26, 8, ink);
  for (const start of [-18,-10,-2]) {
    r(start,-10,7.5,5,fascia);
    r(start,-10,7.5,1,light);
    r(start+1,-9,5.5,2,trim);
    r(start+3,-8,1.5,1,accent);
    r(start,-6,7.5,1,accent);
  }
  for(const u of [-20,6]){
    r(u,-9,2,6,trim);
    r(u,-9,2,1,accent);
  }
  r(12, -38, 13, 13, ink);
  r(13, -37, 11, 11, fascia);
  r(15, -35, 7, 6, '#fff3cb');
  r(16, -34, 5, 2, ink);
  for (const u of [16, 20]) r(u, -29, 1, 2, ink);
  r(14, -23, 9, 8, ink);
  r(15, -22, 7, 6, light);
  for (const v of [-21, -19, -17]) r(16, v, 4, 0.8, trim);
  shelterLights(c, x, y, night);
}

export function shelterEffects(c:C,x:number,y:number,t:number,night=0) {
  const phase=t+x*.017+y*.023;
  const seat=curbSeats[(x/2)+'/'+(y/2)];
  if(seat){
    const u=x+seat[0]-13,v=y-seat[1]+3;
    c.fillStyle=Math.sin(phase*2)>.4?'#87ffd4':'#248982';
    c.fillRect(u-1,v-1,3,2);
    lamp(c,u,v,12,night*.78);
    return;
  }
  for(let i=0;i<shelterPanes.length;i++){
    // The second panel can carry a timber screen or an illuminated sign.
    const panel=i===2?panelAt(x/2,y/2):'glass';
    if(panel==='screen')continue;
    const [u,v]=panel==='studio'?studioPane:shelterPanes[i];
    const glass=panel==='studio'?studioGlass:shelterGlass[i];
    glass(c,x+u,y+v,phase,night*.6);
  }
  c.fillStyle=Math.sin(phase*2)>.4?'#87ffd4':'#34ac9f';
  c.fillRect(x+20,y-22,1.5,1.5);
  shelterLights(c,x,y,night);
}

function shelterLights(c: C, x: number, y: number, night = 0) {
  if (night > 0) {
    c.fillStyle = '#fff2bd';
    c.fillRect(x - 18, y - 30, 26, 1);
    lamp(c, x - 5, y - 28, 15, night * 0.72);
    lamp(c, x + 18, y - 32, 8, 0.7 * night, 'ice');
  }
}

export function roadTransit(
  parent: HTMLDialogElement,
  menu: HTMLSelectElement,
  stations: Station[],
  quiet: HTMLInputElement,
  arrive: (x: number, y: number) => void,
  station?: (x?:number,y?:number)=>void,
) {
  const fleetState = scheduledTraffic();
  const { models } = fleetState;
  const modes = [
    ['bus', tr('Ônibus'), 3],
    ['taxi', tr('Táxi'), 0],
    ['sedan', tr('Uber'), 4],
    ['hatch', tr('Bolt'), 6],
  ] as const;
  const group = document.createElement('optgroup');
  group.label = tr('Viagem simulada');
  for (const [kind, label] of modes) group.append(new Option(label, kind));
  menu.append(group);

  function choose(kind: string) {
    if(kind==="bus" && station){ station(); return true; }
    const mode = modes.find(([id]) => id === kind);
    if (!mode) return false;
    const [vehicle, label] = mode;
    const dialog = document.createElement('dialog');
    dialog.className = 'town subway';
    const title = document.createElement('strong');
    title.textContent = label + ' · ' + tr('Viagem simulada');
    dialog.setAttribute('aria-label', title.textContent);
    const screen = document.createElement('canvas');
    screen.width = 384;
    screen.height = 192;
    const c = screen.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    const options = document.createElement('section');
    const cancel = document.createElement('button');
    cancel.textContent = '← ' + tr('Voltar à cidade');
    cancel.onclick = () => dialog.close();
    dialog.append(title, screen, options, cancel);
    parent.append(dialog);
    let frame = 0;
    let start = 0;
    let destination: Station | undefined;
    function draw(now: number) {
      if (!dialog.open) return;
      const progress = destination ? (quiet.checked ? 1 : Math.min(1, (now - start) / 2400)) : 0;
      if (destination && progress >= 1) {
        dialog.close();
        arrive(destination[1], destination[2]);
        return;
      }
      const distance = 320 * (1 - Math.cos(progress * Math.PI));
      const r = (x: number, y: number, w: number, h: number, color: string) => {
        c.fillStyle = color;
        c.fillRect(Math.round(x), y, w, h);
      };
      r(0, 0, 384, 192, '#91d7ef');
      for (let i = 0; i < 13; i++) {
        const x = i * 40 - distance * 0.21;
        const y = 16 + ((i * 43) % 70);
        r(x, y, 39, 130, i % 2 ? '#447d9b' : '#557293');
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 4; k++)
            r(x + 4 + k * 9, y + j * 13 + 5, 5, 8, (i + j + k) % 4 ? '#abd6df' : '#ffe5a0');
      }
      for (let j = 0; j < 12; j++) {
        const x = j * 52 - ((distance * 0.45) % 52);
        r(x, 84, 48, 30, '#202940');
        r(x + 1, 85, 46, 3, '#fbd08a');
        for (let k = 0; k < 4; k++) {
          r(x + 2 + k * 11, 89, 10, 24, k === 1 ? '#465576' : '#779aac');
          r(x + 2 + k * 11, 90, 9, 2, '#b2dae9');
        }
        const color = j % 2 ? '#b65046' : '#397374';
        for (let k = 0; k < 8; k++) r(x + 6 * k, 91, 6, 6, k % 2 ? color : '#f9edc9');
      }
      r(0, 114, 384, 20, '#d6c6ab');
      for (let j = 0; j < 40; j++) r(j * 14 - (distance % 14), 115, 1, 18, '#aa9480');
      for (let j = 0; j < 9; j++) {
        const u = j * 70 - ((distance * 0.8) % 70);
        r(u, 70, 2, 58, '#27324a');
        r(u - 1, 65, 4, 9, '#292438');
        r(u, 65, 2, 7, '#ffe7a4');
        r(u + 5, 118, 20, 10, '#785044');
        r(u + 6, 115, 18, 6, '#387055');
        for (let k = 0; k < 6; k++) r(u + 7 + k * 3, 115 + (k % 2), 2, 2, k % 2 ? '#ff9792' : '#ffce60');
      }
      r(0, 134, 384, 58, '#394359');
      r(0, 134, 384, 3, '#202e44');
      for (let j = 0; j < 20; j++) r(j * 56 - distance, 180, 33, 3, '#ffe4a0');
      c.save();
      c.scale(2, 2);
      for (let j = 0; j < 5; j++) shelter(c, Math.round(41 + j * 80 - distance / 2), 64);
      c.translate(96,82);
      c.scale(1.6,1.6);
      roadVehicle(c, models[vehicle], 0, distance, progress>.9, true);
      c.restore();
      r(0, 189, 384 * progress, 3, '#4acdc5');
      if (destination) frame = requestAnimationFrame(draw);
    }
    for (const stop of stations) {
      const button = document.createElement('button');
      button.textContent = stop[0];
      button.onclick = () => {
        destination = stop;
        title.textContent = label + ' → ' + stop[0];
        options.style.display = 'none';
        cancel.focus();
        start = performance.now();
        draw(start);
      };
      options.append(button);
    }
    dialog.onkeydown = (e) => e.stopPropagation();
    dialog.onclose = () => {
      cancelAnimationFrame(frame);
      dialog.remove();
    };
    dialog.showModal();
    draw(0);
    return true;
  }

  function stops(world: HTMLElement, layers: StreetLayer[], width: number, height: number, names?: ReadonlyMap<string,string>) {
    const controls = new Map<readonly [number,number],HTMLButtonElement>();
    for (const [i,[x,y,site]] of shelters.entries()) {
      const [dx,dy,w,h]=stopBounds(x,y);
      const body = settledPaint(x*2+dx,y*2+dy,w,h, ctx => shelter(ctx, x * 2, y * 2,0,site,x,y));
      layers.push({ x: x * 2, y: y * 2, paint(c, _t, _doors, night) {
        body(c);
        shelterEffects(c, x * 2, y * 2, _t, night);
      } });
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.dataset.platform = x+'/'+y;
      stop.setAttribute('aria-label', tr('Ônibus')+' · '+(names?.get(site) ?? site));
      stop.setAttribute('aria-haspopup','dialog');
      controls.set(stopBenches[i],stop);
      Object.assign(stop.style, {
        left: ((2 * x + dx) * 100) / width + '%',
        top: ((2 * y + dy) * 100) / height + '%',
        width: w * 100 / width + '%',
        height: h * 100 / height + '%',
      });
      stop.onclick = () => station?.(x*2,y*2);
      world.append(stop);
    }
    layers.sort((a, b) => a.y - b.y);
    return controls;
  }
  // Merge this short moving list with the static street layers by depth.
  return { choose, stops, modes, ...fleetState };
}

export function scheduledTraffic(){
  const relief = serviceDiversions();
  type Path = ReturnType<typeof timetable>['lane'];
  let plans = new Map<number,Path>();
  const current = new Map<number,Path>();
  function planClosures(closed:StreetPoint[]){
    // Reject a blocked boarding position before routing the rest of the city.
    for(const line of lines.keys()){
      const {lane,calls}=timetable(line);
      if(calls.some(({at})=>closed.some(p=>Math.hypot(p.x-lane[at].x,p.y-lane[at].y)<18)))return;
    }
    const next = new Map<number,Path>();
    for(const line of lines.keys()){
      const {lane,calls}=timetable(line);
      const path=reroute(lane,closed,calls.map(c=>c.at));
      if(!path)return;
      if(path!==lane)next.set(line,path);
    }
    return ()=>{plans=next;predictions.clear();};
  }
  function position(line:number,t:number,vehicle:number){
    const pose=relief.pose(line,t,vehicle);
    const path=current.get(line*1000+vehicle);
    if(!path)return pose;
    const p=path[pose.index];
    return {...pose,x:p.x*2,y:p.y*2,angle:p.angle};
  }
  const passengers = new Map<string, Journey>();
  // A passenger and their vehicle use exactly the same circuit and clock.
  const models = { bus: 5, taxi: 0, sedan: 4, hatch: 1 };
  function fleet(t: number): StreetVehicle[] {
    const vehicles = [];
    for (const line of lines.keys()) {
      const { count, lane } = timetable(line);
      for (let vehicle = 0; vehicle < count; vehicle++) {
        const pose = position(line, t, vehicle);
        let kind: Journey['service'] = 'bus';
        let seats = 0, countOnboard = 0;
        for (const j of passengers.values()) {
          if (j.service !== 'yacht' && j.service !== 'tram' && j.service !== 'rail' && j.line === line && j.vehicle === vehicle && j.departure! - 1 <= t && t < j.arrival! + 1) {
            const phase = journeyPhase(j, t);
            if (phase === 'arrived') continue;
            kind = j.service;
            if (kind !== 'bus') break;
            if (phase === 'riding') {
              seats |= 1 << (j.seat ?? 0);
              countOnboard++;
            }
          }
        }
        const index = (pose.index + 24) % lane.length;
        const ahead = current.get(line*1000+vehicle)?.[index] ?? (line === 2 ? relief.point(index,vehicle) : lane[index]);
        const bus = kind === 'bus' ? {
          line, seats, countOnboard, stop: lines[line].stops[pose.nextStop][2],
        } : undefined;
        vehicles.push({ ...pose, bus, model: models[kind], signal: turnSignal(pose.angle, ahead.angle, t) });
      }
    }
    return vehicles;
  }
  // Forecast geometry only. All crossings in this quarter-second share
  // the same samples, independent of passenger names and vehicle skins.
  const predictions = new Map<number, { x: number; y: number }[]>();
  function forecast(t: number) {
    const slot = Math.round(t * 4);
    let points = predictions.get(slot);
    if (!points) {
      points = [];
      for (const line of lines.keys()) {
        const { count } = timetable(line);
        for (let vehicle = 0; vehicle < count; vehicle++) points.push(position(line, slot / 4, vehicle));
      }
      // T1 looks ahead 13 quarter-seconds. Retain the entire moving window.
      if (predictions.size >= 16) predictions.delete(predictions.keys().next().value!);
      predictions.set(slot, points);
    }
    return points;
  }
  function divert(now:number,active:boolean){
    if(relief.update(now,active)) predictions.clear();
    if(!plans.size&&!current.size)return;
    for(const line of lines.keys()){
      const {lane,count}=timetable(line);
      for(let i=0;i<count;i++){
        const key=line*1000+i, before=current.get(key),after=plans.get(line);
        if(before===after)continue;
        const index=relief.pose(line,now,i).index;
        const normal=line===2?relief.point(index,i):lane[index];
        if((before??lane)[index]!==normal||(after??lane)[index]!==normal)continue;
        if(after)current.set(key,after);else current.delete(key);
        predictions.clear();
      }
    }
  }
  function rider(j:Journey,t:number){
    return j.line<lines.length && j.service!=='yacht' ? position(j.line,t,j.vehicle!) : ridingPose(j,t);
  }
  return { planClosures, models, passengers, fleet, forecast, divert, rider };
}

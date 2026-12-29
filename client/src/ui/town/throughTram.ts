import { terminalGate, terminalY } from './terminalPlan';
import { tools } from '../../world/render/drawingTools';
import { track } from './streetTrack';
import { railCar, railDoors, railWindows } from './rollingStock';

// The citywide tram is a continuous loop linking the central station,
// civic downtown, airport forecourt and beach promenade. Stop coordinates are
// authored in the same half-scale map units used by the walking graph.
export const throughTramStops = [
  [108, 292, 'station'],
  [532, 260, 'hall'],
  [terminalGate, terminalY, 'airport'],
  [3576, 1080, 'beach'],
] as const;

// Platform entrances above the tunnel remain at the walking graph nodes.
// The beach platform is on the seaward side of the promenade.
const alignments = [
  'M108 292 H276 C380 292 390 260 478 260 H532',
  `M532 260 H1020 C1190 260 1200 218 1430 218 H2600 C2870 218 2870 ${terminalY} 3150 ${terminalY} H${terminalGate}`,
  `M${terminalGate} ${terminalY} H3450 Q3630 ${terminalY} 3630 196 V790 Q3630 870 3710 870 H3930 C4080 870 4080 1097 3930 1097 H3576`,
  'M3576 1097 H3030 Q2890 1097 2790 997 C2600 807 2460 886 2130 886 H520 Q38 886 38 404 V362 Q38 292 108 292',
];
const tracks = alignments.map(path => track(path));
const speed = 54;
const dwell = 2;
const legLengths = tracks.map(path => path.length);
export const throughTramPeriod = legLengths.reduce((sum, length) => sum + length / speed + dwell, 0);
export const throughTramCalls = throughTramStops.map((_, stop) => {
  let departure = dwell;
  for (let i = 0; i < stop; i++) departure += legLengths[i] / speed + dwell;
  return { stop, departure, duration: legLengths[stop] / speed };
});

export function throughTramTravel(from: number, to: number) {
  let duration = 0;
  for (let stop = from; stop !== to; stop = (stop + 1) % tracks.length) {
    duration += legLengths[stop] / speed + dwell;
  }
  return Math.max(0, duration - dwell);
}

export function throughTramAt(clock: number) {
  const phase = ((clock % throughTramPeriod) + throughTramPeriod) % throughTramPeriod;
  const call = throughTramCalls.findLast(c => phase >= c.departure - dwell) ?? throughTramCalls[0];
  const path = tracks[call.stop];
  const distance = Math.max(0, (phase - call.departure) * speed);
  const index = Math.min(path.length - 1, Math.floor(distance));
  const a = path[index], b = path[index+1] ?? tracks[(call.stop+1)%tracks.length][0];
  const f = distance - index;
  return { x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f, angle:a.angle,
    stopped: phase < call.departure, leg:call.stop };
}

// Only the channel viaduct and seafront trestle break the surface. Clip
// the carriage at the tunnel mouths, including its leading and trailing ends.
export const tramSpans = [
  {left:2310, right:2472, y:218},
  {left:3072, right:3900, y:1097},
] as const;

export function onTramSpan(x:number,y:number) {
  return tramSpans.some(span => y===span.y && x>=span.left && x<=span.right);
}

// Use the same longitudinal offsets as railCar. Map agents are in
// doubled coordinates. Keep the track ordinate for tunnel visibility.
export function tramWindow(clock:number,seat:number){
  const tram=throughTramAt(clock);
  const x=tram.x+Math.cos(tram.angle)*railWindows[seat];
  // Six-unit portal jambs are painted in front of the passenger windows.
  const visible=tramSpans.some(span=>tram.y===span.y &&
    x>=span.left+6 && x<=span.right-6);
  return {x:x*2,y:tram.y*2,visible};
}

// Actors use doubled map coordinates. The far platform lies behind
// the carriage roof (five units of half-width plus ten units of rise).
export function clipBeachBoarding(c:CanvasRenderingContext2D){
  const [x,y]=throughTramStops[3];
  const roof=tramSpans[1].y-15;
  c.beginPath();
  c.rect(2*(x-64),2*(y-64),256,2*(roof-y+64));
  c.clip();
}

export function paintThroughTram(c: CanvasRenderingContext2D, clock:number, seats=0) {
  const tram = throughTramAt(clock);
  for (const {left,right,y} of tramSpans) {
    const width = right-left;
    c.save();
    c.translate(left,y);
    const { box: bar } = tools(c);
    bar(0,-6,width,17,'#16263d66');
    bar(0,-8,width,16,'#202940');
    bar(0,-7,width,13,'#6a6870');
    for(let i=2;i<width;i+=5) bar(i,-5,2,10,'#383342');
    for(const side of [-1,1]){
      bar(0,side*3-1,width,2,'#26293b');
      bar(0,side*3-1,width,.8,'#e1ddc2');
    }
    for(let i=8;i<width;i+=32){
      bar(i,6,4,4,'#28354c');
      bar(i,6,3,1,'#ffd181');
    }
    // A flush platform bridges the gap between the planks and the
    // north side of the westbound carriage. Keep the through walk clear.
    const [stopX,stopY]=throughTramStops[3];
    if(stopX>=left && stopX<=right){
      const x=stopX-left;
      const edge=stopY-y-5;
      bar(x-24,edge,48,-6-edge,'#233348');
      bar(x-23,edge+1,46,-8-edge,'#a4b7bb');
      for(let i=-21;i<=21;i+=3)bar(x+i,-16,2,1,'#ffde87');
      for(const door of [railDoors.entry,railDoors.exit]){
        bar(x-door-3,edge,6,6,'#245467');
        bar(x-door-2,edge+1,4,1,tram.stopped && tram.leg===3?'#7effbb':'#ffce79');
        const sign=door===railDoors.entry?1:-1;
        for(let i=-1;i<=1;i++)bar(x-door+i,edge+4-sign*Math.abs(i),1,1,'#fffada');
      }
    }
    if(tram.y===y && tram.x>left-18 && tram.x<right+18){
      c.save();
      c.beginPath();c.rect(0,-20,width,28);c.clip();
      c.translate(-left,-y);
      // Only the far doors serve this platform. The visible side stays shut.
      railCar(c,[tram],0,0,true,0,seats);
      c.restore();
    }
    for(const x of [0,width-6]){
      bar(x,-15,6,23,'#18263d');
      bar(x+1,-14,4,20,'#48627a');
      bar(x+1,-13,4,2,'#ffdb8d');
      bar(x+1,3,4,2,'#6cf1d9');
    }
    c.restore();
  }
}

// Use projected dimensions in map units, including the portal posts at either end.
export function coversTramDeck(x: number, foot: number, width: number, height: number) {
  return tramSpans.some(({left, right, y}) =>
    x + width / 2 >= left - 4 && x - width / 2 <= right + 4 &&
    foot >= y - 17 && foot - height <= y + 11);
}

import { expect, it } from 'vitest';
import { directions, lots } from './harbor';
import { railDoors } from './rollingStock';
import { busSeats, doorStep, journeyPhase, connectedWalk, connectRide, onward, platform, reserveDeparture, throughTramLine, type Journey, lines } from './journeys';
import { tramWindow, coversTramDeck, tramSpans, throughTramAt, throughTramCalls, throughTramPeriod, throughTramStops } from './throughTram';

it('keeps the citywide tram in the required order and reaches each destination door', () => {
  expect(throughTramStops.map(stop => stop[2])).toEqual(['station', 'hall', 'airport', 'beach']);
  for (const [x, y, site] of throughTramStops) {
    const door = lots[site];
    expect(door, site).toBeDefined();
    expect(connectedWalk(directions, x * 2, y * 2, door[0], door[1]), site).toBeDefined();
  }
});

it('samples a finite moving pose and a timed call for every tram leg', () => {
  expect(throughTramPeriod).toBeGreaterThan(throughTramStops.length * 2);
  expect(throughTramCalls).toHaveLength(throughTramStops.length);
  for (const call of throughTramCalls) {
    expect(call.duration).toBeGreaterThan(0);
    const pose = throughTramAt(call.departure + call.duration / 2);
    expect(Number.isFinite(pose.x)).toBe(true);
    expect(Number.isFinite(pose.y)).toBe(true);
    expect(Number.isFinite(pose.angle)).toBe(true);
  }
});

it('reserves every citywide tram destination without losing the final door', () => {
  for (let to = 1; to < throughTramStops.length; to++) {
    const ride: Journey = {
      line: throughTramLine, from: 0, to, service: 'tram',
      destination: throughTramStops[to][2],
    };
    reserveDeparture(ride, 40, []);
    expect(ride.arrival).toBeGreaterThan(ride.departure!);
    expect(platform(ride, true).slice(0, 2)).toEqual(lots[ride.destination].slice(0, 2));
    expect(onward(ride, lots, directions).destination).toBe(ride.destination);
  }
});

it('offers the through-tram as a real transfer from the central bus circuit', () => {
  const first: Journey = { line: 0, from: 1, to: 2, service: 'bus', destination: lines[0].stops[2][2] };
  const transfers = Array.from({ length: 64 }, (_, seed) => connectRide(first, seed, lots, directions));
  expect(transfers.some(ride => ride.next?.line === throughTramLine)).toBe(true);
});

it('synchronizes the boarding dwell and arrival on every leg including wraparound', () => {
  for (const {stop, departure, duration} of throughTramCalls) {
    const next = (stop + 1) % throughTramStops.length;
    const at = throughTramAt(departure - 1);
    expect(at.stopped).toBe(true);
    expect(at.x).toBe(throughTramStops[stop][0]);
    expect(Math.abs(at.y - throughTramStops[stop][1])).toBeLessThanOrEqual(17);
    expect(throughTramAt(departure + duration + .01)).toMatchObject({leg:next,stopped:true});
    expect(throughTramAt(departure + .1).stopped).toBe(false);
  }
});

it('traverses each exposed rail end to end without a jump or off-axis wheels', () => {
  const rails = tramSpans.map(() => new Set<number>());
  let prev = throughTramAt(0);
  for(let i=1;i<=Math.ceil(throughTramPeriod*60);i++){
    const p = throughTramAt(i/60);
    if(Math.hypot(p.x-prev.x,p.y-prev.y)>2) throw Error('tram discontinuity at '+i);
    tramSpans.forEach(({left,right,y},j)=>{
      if(p.x>=left && p.x<=right && p.y===y){
        expect(Math.sin(p.angle)).toBeCloseTo(0);
        rails[j].add(Math.floor(p.x));
      }
    });
    prev=p;
  }
  tramSpans.forEach(({left,right},j)=>expect(rails[j].size).toBeGreaterThanOrEqual(right-left));
});

it('reserves the projected crown at both tram portals without clearing the whole hillside', () => {
  for (const {left, right, y} of tramSpans) {
    for (const x of [left - 7, right + 7]) {
      expect(coversTramDeck(x, y + 23, 12, 21)).toBe(true);
      expect(coversTramDeck(x, y + 38, 12, 21)).toBe(false);
    }
  }
});

it('reserves overlapping legs in either booking order and reuses released seats',()=>{
  function book(from:number,to:number,others:Journey[]){
    const j:Journey={line:throughTramLine,from,to,service:'tram',destination:throughTramStops[to][2]};
    reserveDeparture(j,0,others);
    return j;
  }
  for(const reverse of [false,true]){
    const first=reverse?book(3,0,[]):book(2,1,[]);
    const second=reverse?book(2,1,[first]):book(3,0,[first]);
    expect(first.seat).not.toBe(second.seat);
  }
  const terminating=book(2,3,[]);
  expect(book(3,0,[terminating]).seat).toBe(terminating.seat);
  const full:Journey[]=[];
  for(let i=0;i<busSeats;i++)full.push(book(2,1,full));
  expect(book(3,0,full).departure).toBeCloseTo(throughTramCalls[3].departure+throughTramPeriod);
});

it('steps through the separate beach doors on the platform side during the dwell',()=>{
  for(const exiting of [true,false]){
    const j:Journey={line:throughTramLine,from:exiting?2:3,to:exiting?3:0,
      service:'tram',destination:exiting?'beach':'station'};
    reserveDeparture(j,0,[]);
    const t=exiting?j.arrival!+.0001:j.departure!-.4501;
    const tram=throughTramAt(t),step=doorStep(j,t,exiting);
    expect(tram.stopped).toBe(true);
    expect(journeyPhase(j,t)).toBe(exiting?'alighting':'boarding');
    expect(step.x/2).toBeCloseTo(tram.x-(exiting?railDoors.exit:railDoors.entry));
    expect(step.y/2).toBeCloseTo(tram.y-5);
  }
});

it('tracks separate rider windows on both exposed tracks and hides them behind the portals',()=>{
  const seen=new Set<number>();
  for(let t=0;t<throughTramPeriod;t+=.05){
    const tram=throughTramAt(t);
    const windows=Array.from({length:busSeats},(_,i)=>tramWindow(t,i));
    for(const seat of windows){
      const span=tramSpans.find(s=>s.y===tram.y && seat.x/2>=s.left+6 && seat.x/2<=s.right-6);
      if(seat.visible!==!!span)throw Error('window visibility at '+t);
      if(span)seen.add(span.y);
    }
    if(windows.every(s=>s.visible)){
      for(let i=1;i<windows.length;i++)expect(Math.abs(windows[i].x-windows[i-1].x)).toBeGreaterThanOrEqual(8);
    }
  }
  expect(seen).toEqual(new Set(tramSpans.map(s=>s.y)));
});

it('reserves the pier, boarding doors and entire rail corridor along the resort',async()=>{
  const {walkLights,walkBeds}=await import('./resortWalk');
  const {resortDeck}=await import('./expansion');
  const [stop]=throughTramStops[3];
  expect(walkLights.length).toBeGreaterThan(10);
  for(const u of walkLights){
    expect(Math.abs(u-stop)).toBeGreaterThan(36);
    expect(Math.abs(u-resortDeck.pier)).toBeGreaterThan(17);
  }
  for(const {x,width,foot} of walkBeds){
    expect(width).toBeGreaterThanOrEqual(31);
    expect(coversTramDeck(x+width/2,foot+2,width+4,20)).toBe(false);
    expect(foot+2).toBeLessThan(1144-10);
  }
});

it('protects the water edges while leaving the garden, cove and beach walks open',async()=>{
  const {sideRails}=await import('./resortWalk');
  const guarded=(x:number,y:number)=>sideRails.some(r=>r.edge===x && y>=r.from-7 && y<=r.to+1);
  for(const [x,y] of [[3000,1040],[4136,812],[4136,820],[4136,968],[4152,804],[4152,948]]){
    for(let d=-8;d<=8;d++)expect(guarded(x,y+d),[x,y,d].join()).toBe(false);
  }
  for(const x of [3016,4136]){
    for(let y=1012;y<=1064;y++)expect(guarded(x,y)).toBe(true);
  }
});

import { wingLights, suiteBays, wingBays, seafront, shopPassages, deckY } from './resortLayout';
import { clubDecks, quaySeats, docks, marinaSpans, fairway, marinaLaunch, marinaMouth, launchPeriod } from './marinaPlan';
import { traceStreet } from './pavement';
import { zooWest } from './zooPath';
import { expect, it } from 'vitest';
import { beachPier, beachShore, boardwalks } from './geography';
import { directions, lots, network, walking } from './harbor';
import { lines } from './journeys';
import { buoys } from './seaLife';
import { campusFronts, annexOffset, annexPitch, estate, expanded, footbridges, publicSeats, shuttleRoad } from './expansion';

it('retains the original cove and the swimming buoys inside its piers', () => {
  for (const edge of [736, 1008])
    expect(boardwalks.some(([a, b, u, v]) => b === beachPier && v === b && (a === edge || u === edge))).toBe(
      true,
    );
  for (const [u, v] of buoys)
    if (u > 744 && u < 1000) {
      expect(v).toBeGreaterThan(beachShore);
      expect(v).toBeLessThan(beachPier - 8);
    }
});

it('shrinks the old airport while keeping room for the terminal and two working runways',async()=>{
  const {terminalRunwayY,northRunwayY}=await import('./terminalPlan');
  const [,,width,height]=lots.airport;
  const area=width*height/4;
  expect(area).toBeLessThan(1480*328*.65);
  expect(area).toBeGreaterThan(720*134*3);
  expect(terminalRunwayY-northRunwayY).toBeGreaterThan(220);
});

it('meets the minimum area multipliers against the previous production plots', () => {
  for (const [id, area] of Object.entries({

    beach: 256 * 168 * 10,
    garden: 288 * 168 * 3,
    school: 74 * 74 * 1.5,
    football: 86 * 76 * 3,
    park: 288 * 104 * 2,
    pool: 104 * 54 * 4,
    court: 80 * 64 * 4,
    zoo: 124 * 96 * 4,
  })) {
    const [, , w, h] = lots[id];
    expect((w * h) / 4, id).toBeGreaterThanOrEqual(area);
  }
  const [x, y, w, h] = estate;
  expect(w * h).toBeGreaterThanOrEqual(5 * (84 * 98 + 81 * 80 + 80 * 148));
  for (const id of ['castle', 'cemetery']) {
    const [a, b, u, v] = expanded[id];
    expect(a - u / 2 >= x && a + u / 2 <= x + w && b - v >= y && b <= y + h, id).toBe(true);
  }
});

it('separates all relocated lots and connects the two bridges and garden seats', () => {
  for (const [id, [x, y, w, h]] of Object.entries(expanded)) {
    for (const [other, [a, b, u, v]] of Object.entries(expanded)) {
      if (id === other) continue;
      expect(Math.abs(a - x) * 2 >= w + u || b <= y - h || y <= b - v, id + ' / ' + other).toBe(true);
    }
  }
  expect(footbridges.map(([, , y]) => y)).toEqual([132, 556]);
  for (let y = 132; y <= 148; y += 4) expect(network.walkable(2260 / 4, y / 4)).toBe(true);
  for (const [, , y] of footbridges)
    for (let x = 2260; x <= 2480; x += 4) expect(network.walkable(x / 4, y / 4)).toBe(true);
  for (const [x, y] of publicSeats)
    expect(directions(lots.castle[0], lots.castle[1], 2 * x, 2 * y).slice(-2)).toEqual([2 * x, 2 * y]);
});

it('leaves room for the footbridge between the airport shuttle and expressway', () => {
  const [west, east, y] = footbridges[0];
  const edge = 9;
  let gap = Infinity;
  traceStreet(shuttleRoad, (x, v) => {
    gap = Math.min(gap, Math.hypot(Math.max(west-x, 0, x-east), Math.max(0, Math.abs(y-v)-edge)));
  });
  expect(gap).toBeGreaterThan(10);
  expect(y + edge).toBeLessThan(165 - 20);
  expect(lines.at(-1)!.stops[0].slice(0,2)).toEqual([2324,y]);
});

it('aligns the new beach with both pier returns', () => {
  const [x, y, w] = expanded.beach;
  for (let i = x - w / 2 - 8; i <= x + w / 2 + 8; i += 4) expect(network.walkable(i / 4, y / 4)).toBe(true);
  for (const a of [3008, 4144])
    for (let b = 696; b <= y; b += 4) expect(network.walkable(a / 4, b / 4)).toBe(true);
});

it('links the terminal, express stop and mainland parking without walking through the runway', () => {
  const [x, y, w] = lots.airport;
  const [stop, curb] = lines.at(-1)!.stops.at(-1)!;
  expect(Math.hypot(stop - x / 2, curb - y / 2)).toBeLessThan(80);
  for (const [u, v] of [
    [stop, curb],
    [2188, 28],
  ]) {
    const route = directions(x, y, 2 * u, 2 * v);
    expect(route.slice(-2)).toEqual([2 * u, 2 * v]);
    for (let i = 0; i < route.length; i += 2)
      expect(route[i + 1] >= y || Math.abs(route[i] - x) > w / 2).toBe(true);
  }
});

it('keeps the entire western zoo clear of the promenade and estate', () => {
  const x = annexOffset[0] + zooWest.x;
  const bottom = annexOffset[1] + (zooWest.y + zooWest.h)*annexPitch;
  expect(x).toBeGreaterThan(estate[0] + estate[2]);
  expect(bottom).toBeLessThan(684 - 10);
  expect(x + zooWest.w).toBeLessThan(expanded.zoo[0] - expanded.zoo[2]/2);
});

it('serves relocated destinations from eastern platforms and keeps routes out of the runway', () => {
  for (const id of ['farm','pool','zoo','airport','school','garden','football','park']) {
    const stops = lines.flatMap(line=>line.stops.filter(stop=>stop[2]===id));
    expect(stops.length,id).toBeGreaterThan(0);
    for (const [x,y] of stops) {
      if(id==='farm')expect([x,y]).toEqual([936,656]);
      else expect(x,id).toBeGreaterThan(2456);
      const [u,v]=lots[id];
      const route=directions(x*2,y*2,u,v);
      expect(route.slice(-2),id).toEqual([u,v]);
      for(let i=0;i<route.length;i+=2){
        const [a,b,w]=lots.airport;
        expect(route[i+1]>=b || Math.abs(route[i]-a)>w/2,id).toBe(true);
      }
    }
  }
});

it('links the terminal, both school approaches, courts and parking exits',()=>{
  const [x,y]=lots.airport;
  for(const [u,v] of [[3472,424],[3652,416],[3644,620],[3416,604],
    ...[92,156,216,280].map(row=>[4088,row])]){
    expect(directions(x,y,u*2,v*2).slice(-2)).toEqual([u*2,v*2]);
  }
});

it('links every beach threshold to the airport without stepping into another shop',async()=>{
  const {beachGates}=await import('./expansion');
  expect(beachGates).toHaveLength(6);
  for(const {x,y} of beachGates){
    const path=directions(lots.airport[0],lots.airport[1],x*2,y*2);
    expect(path.slice(-4)).toEqual([x*2,y*2+8,x*2,y*2]);
    for(let i=0;i<path.length;i+=2){
      const u=path[i]/2,v=path[i+1]/2;
      if(v>696&&v<774)expect(seafront.every(site=>Math.abs(site.centre+expanded.beach[0]-expanded.beach[2]/2-u)>site.half)).toBe(true);
    }
  }
});

it('reaches each orchard glasshouse from the garden along its south apron',async()=>{
  const {greenhouseGates}=await import('./publicSquares');
  expect(greenhouseGates).toHaveLength(4);
  for(const {x,y} of greenhouseGates){
    const path=directions(lots.garden[0],lots.garden[1],x*2,y*2);
    expect(path.slice(-4)).toEqual([x*2,y*2+8,x*2,y*2]);
  }
});

it('connects the fountain, western habitats, school walk and zoo gate without detours', () => {
  expect(publicSeats).toContainEqual([3076,448]);
  for (const [x,y,u,v] of [
    [2480,556,2612,556],[2800,556,2952,556],[2752,580,2752,636],
    [3052,460,3076,460],[3076,448,3076,460],
    [3032,620,3228,620],[3208,620,3208,684],
    [3032,388,3032,684],[3032,544,3360,544],[3228,596,3228,544]]) {
    const distance = Math.abs(u-x)+Math.abs(v-y);
    for(let i=0;i<=distance;i+=4)
      expect(network.walkable((x+i*Math.sign(u-x))/4,(y+i*Math.sign(v-y))/4)).toBe(true);
    const route = directions(x*2,y*2,u*2,v*2);
    expect(route.slice(-2)).toEqual([u*2,v*2]);
    for(let i=0;i<route.length;i+=2)
      expect(x===u ? route[i] : route[i+1]).toBe(2*(x===u?x:y));
  }
  expect(directions(6064,776,6064,1088).slice(-2)).toEqual([6064,1088]);
});

it('crosses all four estate courts directly, keeping seated visitors off the through lanes', () => {
  for(const [left,right] of [[2480,2612],[2800,2952]]) {
    for(const y of [476,620]){
      for(let x=left;x<=right;x+=4) expect(network.walkable(x/4,y/4)).toBe(true);
      for(const [a,b] of [[left,right],[right,left]]){
        const route = directions(a*2,y*2,b*2,y*2);
        expect(route.slice(-2)).toEqual([b*2,y*2]);
        for(let i=1;i<route.length;i+=2) expect(route[i]).toBe(y*2);
      }
      const seat=publicSeats.find(([u,v])=>u>left && u<right && v===y-12);
      expect(seat).toBeDefined();
      for(let v=y-12;v<=y;v+=4)expect(network.walkable(seat![0]/4,v/4)).toBe(true);
    }
  }
});

it('gives each estate gate an east and west exit and links both garden walks to the perimeter',()=>{
  for(const id of ['castle','cemetery','dungeon','cave']){
    const [x,y]=lots[id];
    for(const offset of [-8,8])expect(walking.walkable((x+offset)/8,y/8)).toBe(true);
  }
  for(const x of [2612,2800])
    for(let y=392;y<=704;y+=4)expect(network.walkable(x/4,y/4)).toBe(true);
});

it('routes between the rose trellises and around both reading seats',()=>{
  for(const y of [448,636]){
    const path=directions(2612*2,y*2,2704*2,y*2);
    expect(path.slice(-2)).toEqual([2704*2,y*2]);
    for(let i=1;i<path.length;i+=2)expect(path[i]).toBe(y*2);
  }
  for(let y=388;y<=448;y+=4)expect(network.walkable(2656/4,y/4)).toBe(true);
});

it('keeps the campus through lanes straight and all four seating bays off the route',()=>{
  for(const [x,y,u,v] of [
    [3416,516,3416,684],[3360,576,3464,576],[3360,604,3464,604],[3360,644,3464,644],
    [3652,460,3852,460],[3756,460,3756,532],
  ]){
    const path=directions(x*2,y*2,u*2,v*2);
    expect(path.slice(-2)).toEqual([u*2,v*2]);
    for(let i=0;i<path.length;i+=2)
      expect(x===u?path[i]:path[i+1]).toBe(2*(x===u?x:y));
    for(const [a,b] of publicSeats)
      expect(a>=x-8 && a<=u+8 && b>=y-4 && b<=v+4).toBe(false);
  }
  for(const [x,y,end] of [[3388,628,644],[3440,628,644],[3676,448,460],[3832,448,460]]){
    expect(publicSeats).toContainEqual([x,y]);
    for(let row=y;row<=end;row+=4)expect(network.walkable(x/4,row/4)).toBe(true);
  }
});

it('connects each campus and recreation entrance directly to its public sidewalk',()=>{
  for(const [id,end] of [['school',532],['court',684],['football',684],['pool',684],['park',636],['farm',1472],['garden',1040]] as const){
    const [x,y]=lots[id];
    for(let row=y;row<=end*2;row+=8)expect(network.walkable(x/8,row/8),id).toBe(true);
    expect(directions(x,end*2,x,y).slice(-2),id).toEqual([x,y]);
  }
});

it('keeps walkers off the shuttle bend and connects the park waiting seat',()=>{
  expect(publicSeats).toContainEqual([4292,648]);
  for(let x=4124;x<=4144;x+=4){
    expect(walking.walkable(x/4,684/4)).toBe(false);
  }
  for(const [x,y] of [[4292,648],[4324,648],[3980,668],[4144,816]]){
    const path=directions(x*2,y*2,4092*2,684*2);
    expect(path.slice(-2)).toEqual([4092*2,684*2]);
  }
});

it('walks the five resort passages, both shore loops and the pier without detours',()=>{
  const segments=[
    [4092,684,4092,692],[4092,692,4144,692],[4144,692,4144,816],
    [4292,636,4292,648],
    ...shopPassages.flatMap(u=>[-4,0,4].map(d=>[3016+u+d,684,3016+u+d,696+deckY])),
    [3700,816,3700,1080],[3236,816,3236,968],[3008,968,3236,968],
    [3916,816,3916,968],[3916,968,4144,968],
    ...[812,816,820].map(y=>[3008,y,4144,y]),
  ];
  for(const [x,y,u,v] of segments){
    for(let i=0;i<=u-x+v-y;i+=4){
      expect(walking.walkable((x+(x===u?0:i))/4,(y+(y===v?0:i))/4),[x,y,u,v,i].join(',')).toBe(true);
    }
    const route=directions(x*2,y*2,u*2,v*2);
    expect(route.slice(-2)).toEqual([u*2,v*2]);
    for(let i=0;i<route.length;i+=2)expect(x===u?route[i]:route[i+1]).toBe(2*(x===u?x:y));
  }
});

it('routes from the airport to both edges of every floating pier and back', () => {
  for (const {piers,end} of docks) for (const u of piers) {
    expect(end+8).toBeLessThan(fairway[0]);
    for (const x of [u-4,u+4]) {
      for (let y=164;y<=end;y+=4) expect(network.walkable(x/4,y/4)).toBe(true);
      const [a,b]=lots.airport;
      expect(directions(a,b,x*2,end*2).slice(-2)).toEqual([x*2,end*2]);
      expect(directions(x*2,end*2,a,b).slice(-2)).toEqual([a,b]);
    }
  }
});

it('carries each marina footway over the inlet between the bridge rails', () => {
  for(const {left,right,walks} of marinaSpans) for(const x of walks){
    expect(Math.min(x-left,right-x)).toBeGreaterThanOrEqual(10);
    for(let y=164;y<=328;y+=4) expect(network.walkable(x/4,y/4)).toBe(true);
  }
});

it('takes the launch through all four bridges in both directions inside the clear channel',()=>{
  const crossed = new Set<string>();
  for(let n=0;n<2000;n++){
    const {x,y,heading}=marinaLaunch(launchPeriod*n/2000);
    if(x<marinaMouth){
      expect(x).toBeGreaterThanOrEqual(2396);
      expect(y).toBeGreaterThanOrEqual(266);
      expect(y).toBeLessThan(520);
      continue;
    }
    expect(y-5).toBeGreaterThan(fairway[0]);
    expect(y+5).toBeLessThan(fairway[1]);
    for(const {left,right} of marinaSpans){
      if(x>=left && x<=right) crossed.add(left+'/'+Math.sign(Math.cos(heading)));
    }
  }
  expect(crossed.size).toBe(2*marinaSpans.length);
  expect(marinaLaunch(launchPeriod)).toEqual(marinaLaunch(0));
});

it('keeps the widened shop wings back from each passage centre',()=>{
  for(const [i,x] of shopPassages.entries()){
    const left=seafront[i],right=seafront[i+1];
    expect(x-left.centre-left.half).toBeGreaterThanOrEqual(14);
    expect(right.centre-right.half-x).toBeGreaterThanOrEqual(14);
  }
});

it('separates the marina galleries from boat wakes and connects both side aisles',()=>{
  const [a,b]=lots.airport;
  for(const {x,face,half,aisle} of clubDecks){
    expect(aisle-half).toBeGreaterThanOrEqual(6);
    expect(face+23).toBeLessThan(fairway[0]);
    for(const {piers} of docks)for(const pier of piers)
      expect(Math.abs(x-pier)).toBeGreaterThan(aisle+5+19+10);
    for(const side of [-1,1]){
      const u=x+side*aisle;
      for(let y=164;y<=face+12;y+=4)expect(walking.walkable(u/4,y/4)).toBe(true);
      expect(directions(a,b,u*2,2*(face+12)).slice(-2)).toEqual([u*2,2*(face+12)]);
      expect(directions(u*2,2*(face+12),a,b).slice(-2)).toEqual([a,b]);
    }
    for(let u=x-aisle;u<=x+aisle;u+=4){
      expect(walking.walkable(u/4,(face+12)/4)).toBe(true);
      if(Math.abs(x-u)<half)expect(walking.walkable(u/4,face/4)).toBe(false);
    }
  }
});

it('links the four quay benches to the promenade without entering the fairway',()=>{
  for(const [x,y] of quaySeats){
    expect(y-15).toBeGreaterThan(fairway[1]);
    expect(publicSeats).toContainEqual([x,y]);
    for(const d of [-24,24]){
      const path=directions(x*2,y*2,(x+d)*2,656);
      expect(path.slice(-2)).toEqual([(x+d)*2,656]);
      for(let i=1;i<path.length;i+=2)expect(path[i]/2).toBeGreaterThanOrEqual(y);
    }
  }
});

it('routes from school to each campus counter without entering the buildings',()=>{
  const [sx,sy]=lots.school;
  for(const {x,y,half,walk} of campusFronts){
    const landing=4*Math.floor(y/4+1);
    expect(directions(sx,sy,x*2,landing*2).slice(-2)).toEqual([x*2,landing*2]);
    expect(directions(x*2,landing*2,sx,sy).slice(-2)).toEqual([sx,sy]);
    for(let v=landing;v<=walk;v+=4)expect(walking.walkable(x/4,v/4)).toBe(true);
    for(let dx=0;dx<half;dx+=4)for(const d of [-1,1])
      for(let v=landing-4;v>y-24;v-=4)
        expect(walking.walkable((x+d*dx)/4,v/4),[x+d*dx,v].join(',')).toBe(false);
  }
});

it('keeps parasols, loungers and their swinging lights clear of beach circulation',async()=>{
  const {shades,pierX,shoreLoops,shoreY}=await import('./resortLayout');
  expect(new Set(shades.map(s=>s.index)).size).toBe(28);
  for(const {x,y,index} of shades){
    for(const axis of [pierX,...shoreLoops.map(([u])=>u)])expect(Math.abs(x-axis)).toBeGreaterThan(29);
    expect(y+15).toBeLessThan(shoreY-8);
    for(const other of shades)if(other.index!==index)
      expect(Math.abs(x-other.x)>=40 || Math.abs(y-other.y)>=44).toBe(true);
  }
});

it('keeps resort wing glazing within the exposed wall at every setback',()=>{
  seafront.forEach(({half,wingTop,floors},style)=>{
    const rows=wingBays(style);
    expect(rows.length).toBeGreaterThan(0);
    for(const {inner,outer,top,bottom} of rows){
      expect(outer).toBe(half);
      expect(top).toBeGreaterThanOrEqual(wingTop);
      expect(bottom).toBeLessThanOrEqual(72);
      for(let y=top;y<bottom;y++){
        const floor=Math.floor((43-y)/29);
        expect(inner).toBe(floors[floor] ?? 52);
      }
    }
  });
});

it('keeps waterfront windows clear of shop signs, awnings and balcony rails',()=>{
  seafront.forEach(({floors,half},style)=>{
    const lights=wingLights(style);
    expect(lights.some(light=>light.side===1)).toBe(true);
    for(const light of lights){
      expect(light.left).toBeGreaterThan(-half);
      expect(light.left+light.width).toBeLessThan(half);
      if(light.side<0)expect(light.top+light.height).toBeLessThan(43);
    }
    floors.forEach((extent,floor)=>{
      let edge=-extent;
      for(const {centre,width,head,height,shaded} of suiteBays(style,floor)){
        expect(centre-width/2-edge).toBeGreaterThanOrEqual(4);
        expect(head).toBeGreaterThan(shaded?5:2);
        expect(width/height).toBeLessThan(1.25);
        expect(height).toBeGreaterThanOrEqual(12);
        expect(head+height).toBeLessThan(style===2?24:20);
        if(!floor && Math.abs(centre)<width/2+6)expect(15+head+height).toBeLessThan(37);
        edge=centre+width/2;
      }
      expect(edge).toBeLessThan(extent);
    });
  });
});

it('crosses the koi deck both ways while keeping both pools and rails impassable',async()=>{
  const {pond,pondFootprint}=await import('./koiCrossing');
  const {x,y,landing,ry}=pond;
  for(let u=x-landing;u<=x+landing;u+=4){
    for(let v=y-ry;v<=y+ry;v+=4){
      if(!pondFootprint(u,v))continue;
      const pass=Math.abs(v-y)<=4;
      expect(network.walkable(u/4,v/4),[u,v].join(',')).toBe(pass);
      expect(walking.walkable(u/4,v/4)).toBe(pass);
    }
  }
  for(const d of [-1,1]){
    const from=x+d*landing,to=x-d*landing;
    const steps=directions(from*2,y*2,to*2,y*2);
    expect(steps.slice(-2)).toEqual([to*2,y*2]);
    expect(steps).toContain(x*2);
    for(let i=1;i<steps.length;i+=2)expect(steps[i]).toBe(y*2);
    const route=directions(lots.tower[0],lots.tower[1],from*2,y*2);
    expect(route.slice(-2)).toEqual([from*2,y*2]);
  }
});

it('links the terminal door to the tram and the westbound express via the arrival court',async()=>{
  const {terminalGate,terminalY,expressY,terminalCrossings,airportStop}=await import('./terminalPlan');
  const {throughTramStops}=await import('./throughTram');
  const {timetable}=await import('./journeys');
  expect(throughTramStops[2].slice(0,2)).toEqual([terminalGate,terminalY]);
  const {lane,calls}=timetable(lines.length-1);
  const i=calls.find(call=>call.stop===lines.at(-1)!.stops.length-1)!.at;
  expect(lane[i].y).toBeCloseTo(expressY);
  expect(lane[i].x).toBeCloseTo(airportStop[0],0);
  expect(lane[i+1].x).toBeLessThan(lane[i].x);
  for(const x of terminalCrossings)for(let y=terminalY+8;y<=terminalY+92;y+=4)
    expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
});

it('keeps both orchard alleys and the coastal return open without routing through tree roots', async()=>{
  const {orchardCourts,greenhouseGates}=await import('./publicSquares');
  for(const {left,gate,right} of orchardCourts){
    expect(greenhouseGates.filter(g=>g.x>left&&g.x<right&&g.y===484)).toHaveLength(2);
    for(let y=416;y<=608;y+=4)expect(walking.walkable(gate/4,y/4),[gate,y].join(',')).toBe(true);
    for(const x of [gate-32,gate+32]){
      for(let y=524;y<=576;y+=4)expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(false);
    }
  }
  for(const y of [504,592]){
    for(let x=1292;x<=1592;x+=4)expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
  }
});

it('connects the two mountain portals to the castle and chapel by trail',()=>{
  for(const id of ['cave','dungeon']){
    const [x,y,w,h]=lots[id];
    expect(y).toBeLessThan(-1400);
    expect(y-h).toBeGreaterThan(-2200);
    expect(w).toBeGreaterThan(240);
    for(const to of ['castle','cemetery',id==='cave'?'dungeon':'cave']){
      const [a,b]=lots[to];
      expect(directions(x,y,a,b).slice(-2),id+' to '+to).toEqual([a,b]);
      expect(directions(a,b,x,y).slice(-2),to+' to '+id).toEqual([x,y]);
    }
  }
});

it('links the school and all three sports gates to five resort passages',()=>{
  for(const [x,y] of [[3416,516],[3556,672],[3764,672],[3980,668]]){
    for(const d of [-4,0,4])for(let v=y;v<=684;v+=4)
      expect(walking.walkable((x+d)/4,v/4),String([x+d,v])).toBe(true);
    for(const u of [3192,3368,3576,3784,3964]){
      expect(directions(x*2,y*2,u*2,816*2).slice(-2)).toEqual([u*2,816*2]);
    }
  }
});

import { garageCrossingY } from './dispatch';
import { residences } from './residential';
import { groundPitch } from '../../art/town/projection';
import { springSite } from './highlands';
import { expect, it } from 'vitest';
import { BLOCKED, FREE, SEAT, WalkGrid } from '../../world/path/grid';
import { airportLink, campusCrossings, shuttleRoad, shuttleCrossings, terminalApron } from './expansion';
import { roads, turningBays, crossings, verticalCrossings, crossingRadius } from './geography';
import { network, northRows, walking } from './harbor';
import { traceStreet } from './pavement';
import { outlines, roundBoundary, traceMask } from './sidewalks';
import { shelters, stopBounds } from './transit';

it('keeps garden holes and diagonal contacts separate when rounding paving', () => {
  const grid = new WalkGrid(3, 3);
  grid.cells.fill(FREE);
  grid.cells[4] = 0;
  expect(outlines(grid, 3).map(loop => loop.length).sort((a,b) => a-b)).toEqual([4,12]);
  grid.cells.fill(0);
  grid.cells[0] = grid.cells[4] = FREE;
  expect(outlines(grid, 3).map(loop => loop.length)).toEqual([4,4]);
});

it('connects the expanded walking space without disconnected strips or extra stubs', () => {
  const { cells, w } = network;
  const seen = new Set([cells.findIndex(Boolean)]);
  const ends: number[][] = [];
  for (const i of seen) {
    let count = 0;
    for (const d of [-1, 1, -w, w]) {
      if (Math.abs(d) === 1 && Math.floor(i/w) !== Math.floor((i+d)/w)) continue;
      if (cells[i+d]) {
        seen.add(i+d);
        count++;
      }
    }
    if (count === 1) ends.push([4*(i%w),4*Math.floor(i/w)]);
  }
  expect(seen.size).toBe(cells.filter(Boolean).length);
  expect(seen.size).toBeGreaterThan(24000);
  expect(ends).toEqual([]);
});

it('keeps each airport crossing and the estate through path open', () => {
  for (const x of campusCrossings) {
    for (let y=328; y<=388; y+=4) expect(network.walkable(x/4,y/4)).toBe(true);
  }
  for (let y=388; y<=704; y+=4) expect(network.walkable(738,y/4)).toBe(true);
});

it('keeps boarding shelters outside the traffic surface', () => {
  const boxes = shelters.map(([x,y,id]) => {
    const [l,t,w,h] = stopBounds(x,y);
    return { id, left:x+l/2, right:x+(l+w)/2, top:y+t/2, bottom:y+(t+h)/2 };
  });
  const conflicts = new Set<string>();
  for (const path of [...roads,...turningBays,airportLink,shuttleRoad]) {
    const radius = path === roads[4] ? 20 : path === airportLink ? 6 : path === shuttleRoad ? 8 : 16;
    traceStreet(path, (x,y) => {
      for (const b of boxes) {
        const dx = Math.max(0,b.left-x,x-b.right);
        if (dx >= radius) continue;
        const dy = Math.max(0,b.top-y,y-b.bottom);
        // Allow one sprite pixel for the outline touching the curb.
        if (dx*dx + dy*dy < (radius-.5)**2) conflicts.add(b.id);
      }
    });
  }
  expect([...conflicts]).toEqual([]);
});

it('keeps the ridge approaches connected on both sides of each landing', () => {
  for (let y=-northRows;y<0;y++) for (let x=0;x<network.w;x++) {
    if (!walking.walkable(x,y)) continue;
    const exits = [[1,0],[-1,0],[0,1],[0,-1]].filter(([u,v]) => walking.walkable(x+u,y+v));
    expect(exits.length, [x,y].join(',')).toBeGreaterThanOrEqual(2);
  }
});

it('keeps walkers on the south curb around the airport truck apron', () => {
  for (let x=terminalApron.left; x<=terminalApron.right; x+=4) {
    const col=Math.round(x/4);
    expect(network.walkable(col,388/4)).toBe(false);
    expect(network.walkable(col,392/4)).toBe(true);
  }
  for(let y=164;y<=328;y+=4) {
    for(const x of [2480,2540])expect(network.walkable(x/4,y/4)).toBe(true);
    for(const x of [2500,2520])expect(network.walkable(x/4,y/4))
      .toBe(shuttleCrossings.some(row=>Math.abs(row-y)<=4));
  }
  for(const y of shuttleCrossings) {
    for(let x=2480;x<=2540;x+=4) expect(network.walkable(x/4,y/4)).toBe(true);
  }
});

it('connects every mainland zebra to paving beyond both curbs', () => {
  const gaps: number[][] = [];
  for (const [x,y] of [...crossings,...verticalCrossings]) {
    const across = verticalCrossings.some(([u,v]) => u===x && v===y);
    const center = across ? x : y;
    const radius = crossingRadius(y);
    for(let i=Math.ceil((center-radius)/4)-1;i<=Math.floor((center+radius)/4)+1;i++){
      const col=across ? i : x/4;
      const row=across ? y/4 : i;
      if(!walking.walkable(col,row)) gaps.push([x,y,col*4,row*4]);
    }
  }
  expect(gaps).toEqual([]);
});

it('opens six through rows between the farm and the orchard road', () => {
  for(let y=356;y<=376;y+=4)for(let x=1352;x<=1576;x+=4)
    expect(network.walkable(x/4,y/4),x+','+y).toBe(true);
});

it('keeps the spring basin and reeds off the eastern residential sidewalk', () => {
  const {x,y,scale}=springSite;
  for (const home of residences) {
    if (home.y < y-46*scale || home.y-home.height/groundPitch > y+49*scale) continue;
    expect(Math.abs(home.x-x)).toBeGreaterThan(home.width/2+36*scale+1);
  }
  for(let j=Math.floor((y-32*scale)/4);j<=(y+49*scale)/4;j++)
    for(let i=Math.floor((x-34*scale)/4);i<=(x+36*scale+2)/4;i++)
      expect(network.walkable(i,j), i*4+','+j*4).toBe(false);
});

it('routes past street furniture without closing a requested seat or boarding point', async () => {
  const { reserveStreetFeet } = await import('./streetClearance');
  const { PathFinder } = await import('../../world/path/astar');
  const grid = new WalkGrid(22, 6);
  grid.cells.fill(FREE);
  reserveStreetFeet(grid, 3, [[64, -8]], [{ x: 120, y: -8 }]);
  const finder = new PathFinder(grid);
  const route: number[] = [];
  expect(finder.find(0, 2, 20, 2, route)).toBe(true);
  for (let i=0; i<route.length; i+=2) expect(grid.get(route[i],route[i+1])).toBe(FREE);
  expect(finder.find(0, 2, 8, 2, route)).toBe(true);
  expect(route.slice(-2)).toEqual([8,2]);
});

it('retains a bypass to every address with all street seats and planters occupied', async () => {
  const { reserveStreetFeet } = await import('./streetClearance');
  const { lots, benches, promenade, directions } = await import('./harbor');
  const grid = new WalkGrid(network.w,network.h+northRows);
  for(let i=0;i<grid.cells.length;i++){
    if(walking.walkable(i%grid.w, Math.floor(i/grid.w)-northRows)) grid.cells[i]=FREE;
  }
  reserveStreetFeet(grid,northRows,benches,promenade);
  let occupied=0;
  for(let i=0;i<grid.cells.length;i++){
    if(grid.cells[i]===SEAT){
      grid.cells[i]=BLOCKED;
      occupied++;
    }
  }
  expect(occupied).toBeGreaterThan(400);
  const [u,v]=lots.tower;
  const seen=grid.reachableFrom(u/8,v/8+northRows);
  for(const [id,[x,y]] of Object.entries(lots)){
    expect(seen[(y/8+northRows)*grid.w+x/8],id).toBeTruthy();
  }
  // With the ordinary soft reservations a visit to each seat is still possible.
  for(const [x,y] of [...benches,...shelters.map(([a,b])=>[a*2,b*2])]){
    expect(directions(u,v,x,y).slice(-2)).toEqual([x,y]);
  }
});

it('leaves a direct path from each entertainment door to the stop and keeps the crossing mouths open',()=>{
  for(const [id,x,y,curb] of [
    ['studio',2216,316,344],['cinema',2080,308,344],
    ['cabaret',2080,524,576],['alley',2212,532,576],
  ] as const){
    const [u,v]=shelters.find(([,row,site])=>site===id && row===curb)!;
    const [left,,width]=stopBounds(u,v);
    const start=u+left/2, end=start+width/2;
    expect(end,id).toBeLessThanOrEqual(x-10);
    for(const [a,b] of crossings){
      if(Math.abs(b-curb)<=36)expect(a<start-8 || a>end+8,id).toBe(true);
    }
    for(let j=y;j<=curb;j+=4)expect(network.walkable(x/4,j/4),id).toBe(true);
    for(let i=u;i<=x;i+=4)expect(network.walkable(i/4,curb/4),id).toBe(true);
  }
});

it('carries the relocated garage zebra all the way across the service lane',()=>{
  for(let x=260;x<=296;x+=4){
    expect(walking.walkable(x/4,garageCrossingY/4),String(x)).toBe(true);
  }
  expect(walking.walkable(276/4,532/4)).toBe(false);
});

it('keeps the entertainment garden beds outside walking lanes',async()=>{
  const {venueGardens}=await import('./entertainmentBlock');
  for(const {left,right,top,bottom} of venueGardens)
    for(let x=Math.ceil(left/4);x<=right/4;x++)
      for(let y=Math.ceil(top/4);y<=bottom/4;y++)
        expect(walking.walkable(x,y),[x*4,y*4].join(',')).toBe(false);
});

it('keeps the cafe frontage connected to the ridge and relocated hotel crossing',()=>{
  for(let x=588;x<=684;x+=4)expect(walking.walkable(x/4,120/4),String(x)).toBe(true);
});

it('separates the cafe garden from the diagonal walk and the restaurant shortcut',async()=>{
  const {cafePocket,cafeLeft}=await import('./gardenStreets');
  for(let y=448;y<=520;y+=4)expect(walking.walkable(100,y/4),String(y)).toBe(true);
  for(let y=cafePocket.top;y<=cafePocket.bottom;y+=4){
    for(let x=cafeLeft(y);x<=cafePocket.right;x+=4)
      expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(false);
    if(y>=468)expect(walking.walkable((y-112)/4,y/4)).toBe(true);
  }
});

it('fits venue planting behind the actual stop art with room for boarding',async()=>{
  const {entertainmentLots,venueStop,venueGardens}=await import('./entertainmentBlock');
  for(const id of Object.keys(entertainmentLots) as (keyof typeof entertainmentLots)[]){
    const [x,y]=venueStop(id);
    const [dx,dy,w]=stopBounds(x,y);
    const bed=venueGardens.find(b=>b.left<x+(dx+w)/2 && b.right>x+dx/2 && b.bottom<=y && b.top>=y-60);
    expect(bed,id).toBeDefined();
    expect(y+dy/(2*groundPitch)-bed!.bottom,id).toBeGreaterThanOrEqual(3);
  }
});

it('traces RGBA alpha exactly at the coverage threshold, including all tile edges',()=>{
  const grid=new WalkGrid(7,5);
  const bytes=new Uint8ClampedArray(grid.cells.length*4).fill(255);
  for(let i=0;i<grid.cells.length;i++){
    const alpha=[127,128,255,0,255][i%5];
    bytes[4*i+3]=alpha;
    grid.cells[i]=alpha>=128?SEAT:BLOCKED;
  }
  for(const width of [5,7]){
    expect(traceMask(bytes,7,5,width,1,48,4,128)).toEqual(outlines(grid,width,1,48));
  }
});

it('matches direct two-pass curb smoothing through both sides of the wrap',()=>{
  const loop=Array.from({length:155},(_,i)=>({x:i*i%113-48,y:i*7%83-48}));
  for(const radius of [0,1,4,12,32]){
    let expected=loop;
    for(let pass=0;pass<2;pass++){
      expected=expected.map((_,i)=>{
        let x=0,y=0;
        for(let j=-radius;j<=radius;j++){
          const p=expected[(i+j+loop.length)%loop.length];
          x+=p.x;y+=p.y;
        }
        return {x:x/(2*radius+1),y:y/(2*radius+1)};
      });
    }
    const result=roundBoundary(loop,radius);
    expected.forEach((point,i)=>{
      expect(result[i].x).toBeCloseTo(point.x,10);
      expect(result[i].y).toBeCloseTo(point.y,10);
    });
  }
});

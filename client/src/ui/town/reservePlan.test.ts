import {it,expect} from 'vitest';
import {directions,walking,lots} from './harbor';
import {deltaBays,bayLights,bayRoutes,valleyDecks,bayPalms,bayPalmBounds,lagoonLights,lagoonSeats,farmLights,farmMills,orchardLane,farmLane,alpineTrails,deltaTrails,deltaSeats} from './reservePlan';

it('connects each island lookout and the alpine circuit to existing sidewalks',()=>{
  for(const [x,y] of [...deltaSeats,[1880,-376],[2152,-196],[1776,-120]]){
    const end=[x*2,y*2];
    expect(directions(4960,2080,x*2,y*2).slice(-2),end.join(',')).toEqual(end);
  }
});
it('keeps the path anchors and bridge decks on the walk mesh',()=>{
  for(const [x,y,u,v] of valleyDecks){
    const steps=Math.ceil(Math.hypot(u-x,v-y)/4);
    for(let i=0;i<=steps;i++){
      const col=Math.round((x+(u-x)*i/steps)/4),row=Math.round((y+(v-y)*i/steps)/4);
      expect(walking.walkable(col,row),`deck at ${col},${row}`).toBe(true);
    }
  }
  for(const route of [...deltaTrails,...alpineTrails]){
    for(let i=0;i<route.length;i+=2)expect(walking.walkable(route[i]/4,route[i+1]/4),route.slice(i,i+2).join(',')).toBe(true);
  }
  for(const [x,y,u,v] of [farmLane,[2016,944,2016,1184]]){
    for(let a=x;a<=u;a+=4)for(let b=y;b<=v;b+=4)expect(walking.walkable(a/4,b/4)).toBe(true);
  }
});

it('reaches the working farm over the tree-lined farm lane in either direction',()=>{
  const [axis,start,,end]=farmLane;
  for(const [a,b] of [['tower','farm'],['farm','tower']]){
    const [x,y]=lots[a],[u,v]=lots[b];
    const path=directions(x,y,u,v);
    expect(path.slice(-2)).toEqual([u,v]);
    const crossing=new Set<number>();
    for(let i=0;i<path.length;i+=2)if(path[i]===axis*2)crossing.add(path[i+1]/2);
    for(let row=start;row<=end;row+=4)expect(crossing.has(row)).toBe(true);
  }
});

it('walks from the lighthouse to the lagoon without a detour across the farm',async()=>{
  const {lagoonPier}=await import('./geography');
  const [x,y,,end]=lagoonPier;
  const path=directions(x*2,y*2,720,2448);
  expect(path.slice(-2)).toEqual([720,2448]);
  // One lateral step into the southbound lane, then straight to shore.
  for(let v=y;v<=end;v+=4)
    expect(path.slice((v-y)/2,(v-y)/2+2)).toEqual([x*2-8,v*2]);
});

it('reaches the mountain lodge steps from city hall and returns',async()=>{
  const {lodgeSteps:[x,y]}=await import('./summitPlan');
  const [u,v]=lots.hall;
  expect(directions(u,v,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
  expect(directions(x*2,y*2,u,v).slice(-2)).toEqual([u,v]);
});

it('routes from the market to both mill thresholds and separates the orchard ride',()=>{
  for(const [x,y] of farmMills){
    const end=[2*x,2*(y+4)];
    expect(directions(2160,2480,...end as [number,number]).slice(-2)).toEqual(end);
  }
  expect(orchardLane.y-1472).toBeGreaterThanOrEqual(14);
  for(let x=orchardLane.from;x<=orchardLane.to;x+=4){
    for(const y of [1472,orchardLane.y])expect(walking.walkable(x/4,y/4)).toBe(true);
  }
});

it('keeps mill and lagoon lamp bases clear of every trail segment',()=>{
  for(const [a,b] of [...farmLights,...lagoonLights,...bayLights])for(const path of deltaTrails){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy||1)));
      expect(Math.hypot(a-x-t*dx,b-y-t*dy),[a,b,x,y].join(',')).toBeGreaterThan(10);
    }
  }
});

it('keeps three continuous walking lines inside the lagoon rails and two exits at each bench',async()=>{
  const {lagoonPier:[x,y,,end],lagoonHalfWidth}=await import('./geography');
  for(const offset of [-4,0,4]){
    expect(Math.abs(offset)+3).toBeLessThan(lagoonHalfWidth);
    for(let v=y;v<=end;v+=4)expect(walking.walkable((x+offset)/4,v/4),[x+offset,v].join(',')).toBe(true);
  }
  for(const [u,v] of lagoonSeats){
    for(let d=0;d<=20;d+=4)for(const dx of [0,4])
      expect(walking.walkable((u+dx)/4,(v+d)/4)).toBe(true);
  }
});

it('reserves the moving palm crowns and their rocks outside the trail shoulders',()=>{
  const {half,height}=bayPalmBounds;
  for(const [x,y] of bayPalms)for(const path of deltaTrails){
    for(let i=2;i<path.length;i+=2){
      const a=path[i-2],b=path[i-1],dx=path[i]-a,dy=path[i+1]-b;
      const steps=Math.ceil(Math.hypot(dx,dy));
      for(let j=0;j<=steps;j++){
        const u=a+dx*j/steps,v=b+dy*j/steps;
        if(Math.abs(x-u)<half+10 && v>y-height-10 && v<y+18)
          throw new Error('Palm grove '+[x,y]+' encroaches on trail at '+[u,v]);
      }
    }
  }
});

it('joins the garden bench to the yacht club across the straight gravel seam',async()=>{
  const {gardenLink,marinaSeam}=await import('./mainland');
  const [x,y,u,v]=gardenLink;
  expect(marinaSeam).toBeGreaterThan(x+20);
  expect(marinaSeam).toBeLessThan(u-20);
  for(let px=x;px<=u;px+=4){
    const py=y+(px-x)*(v-y)/(u-x);
    expect(walking.walkable(px/4,Math.round(py/4))).toBe(true);
  }
  expect(directions(5360,2584,6208,2680).slice(-2)).toEqual([6208,2680]);
});

it('keeps both flocks and their wakes clear of the banks, lilies and other ducks for a full lap',async()=>{
  const {duckPosition,lagoonCircuits,reedIslets,lagoons}=await import('./reservePlan');
  const {track}=await import('./streetTrack');
  for(const [pool,{speed}] of lagoonCircuits.entries()){
    const bank=track(lagoons[pool]);
    for(let frame=0;frame<360;frame++){
      const t=frame*Math.PI/180/Math.abs(speed);
      const flock=Array.from({length:4},(_,i)=>duckPosition(pool,i,t));
      for(const [i,{x,y}] of flock.entries()){
        if(bank.some(p=>(x-p.x)**2+(y-p.y)**2<100))throw Error('Wake touches bank');
        for(const [u,v] of reedIslets)expect(((x-u)/44)**2+((y-v)/29)**2).toBeGreaterThan(1);
        for(const other of flock.slice(0,i))expect(Math.hypot(x-other.x,y-other.y)).toBeGreaterThan(12);
      }
    }
  }
});

it('reserves the complete turning circle and leaves the stall roofs clear of fences',async()=>{
  const {millFields,millRotor,farmStalls}=await import('./reservePlan');
  for(const [x,y,w,h] of millFields){
    const left=x-2,right=x+w+2,top=y-6,bottom=y+h+5;
    for(const [u,v] of farmMills){
      const hub=v-millRotor.hub;
      const gap=Math.hypot(Math.max(0,left-u,u-right),Math.max(0,top-hub,hub-bottom));
      expect(gap).toBeGreaterThan(Math.hypot(millRotor.span,millRotor.sail)+3);
    }
    for(const [u,v] of farmStalls){
      expect(u+18<left||u-18>right||v-36>bottom||v+4<top).toBe(true);
    }
  }
});

it('leaves the villa approach and the lamp wells open between the planted railings',async()=>{
  const {villaGate:{axis,half,start,end},villaBeds}=await import('./reservePlan');
  for(const [left,right] of villaBeds){
    expect(right<axis-half-2 || left>axis+half+2).toBe(true);
    for(const lamp of [1874,1974,2080,2177])expect(lamp<left-6 || lamp>right+6).toBe(true);
  }
  for(let y=Math.ceil(start/4)*4;y<=end;y+=4)expect(walking.walkable(axis/4,y/4)).toBe(true);
});

it('keeps both garden trail mouths walkable and clear of lamps and planting',async()=>{
  const {gardenLandings,gardenLamps,gardenBorders,gardenEdge}=await import('./reservePlan');
  const {lightSites}=await import('./nightNetwork');
  const poles=lightSites();
  for(const x of gardenLandings){
    for(let y=1040;y<=gardenEdge+24;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
    for(const [a,b] of gardenBorders)expect(b<x-12 || a>x+12).toBe(true);
    for(const [u,v] of gardenLamps){
      expect(Math.abs(u-x)).toBeGreaterThan(10);
      expect(poles.every(p=>Math.hypot(p.x-u,p.y-v)>=36)).toBe(true);
    }
  }
});

it('keeps three continuous walking lines inside all five alpine spans',async()=>{
  const {alpineDecks}=await import('./alpineCrossings');
  expect(alpineDecks).toHaveLength(5);
  for(const [x,y,u,v] of alpineDecks){
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    for(let i=0;i<=Math.hypot(u-x,v-y);i+=4)for(const d of [-4,0,4]){
      const col=(x+dx*i-dy*d)/4,row=(y+dy*i+dx*d)/4;
      expect(walking.walkable(col,row),[col,row].join()).toBe(true);
    }
  }
});

it('links the three lake seats to the circuit without seating anyone in the lane',async()=>{
  const {lakeBays}=await import('./alpineCrossings');
  const {ridgeBenches}=await import('./ridge');
  for(const [x,y,u,v] of lakeBays){
    expect(Math.hypot(x-u,y-v)).toBeGreaterThan(20);
    expect(ridgeBenches).toContainEqual([2*x,2*y]);
    expect(directions(2*u,2*v,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
    expect(directions(2*x,2*y,2*u,2*v).slice(-2)).toEqual([2*u,2*v]);
  }
});

it('holds the reflection lines six units either side of the bending outflow',async()=>{
  const {outletLines}=await import('./alpineCrossings');
  const [left,centre,right]=outletLines();
  expect(centre.length).toBeGreaterThan(400);
  for(const [i,p] of centre.entries()){
    for(const edge of [left,right])expect(Math.hypot(edge[i].x-p.x,edge[i].y-p.y)).toBeCloseTo(6);
  }
});

it('turns the lower channel without sharp corners on either bank',async()=>{
  const {outletLines}=await import('./alpineCrossings');
  for(const path of outletLines()){
    for(let i=3;i<path.length-3;i++){
      const a=path[i-3],b=path[i],c=path[i+3];
      const first=Math.atan2(b.y-a.y,b.x-a.x),second=Math.atan2(c.y-b.y,c.x-b.x);
      expect(Math.cos(second-first)).toBeGreaterThan(.9);
    }
  }
});

it('carries each river band into the inlet and keeps the current inside the water',async()=>{
  const {riverBands,inletContour}=await import('./reservePlan');
  const {outletLines}=await import('./alpineCrossings');
  const {track}=await import('./streetTrack');
  for(const [width] of riverBands){
    const {west,east}=inletContour(width);
    const a=track(west),b=track(east);
    expect(a[0].y-b[0].y).toBeCloseTo(width);
    expect(Math.abs(a[0].angle)).toBeLessThan(.1);
    expect(Math.abs(b[0].angle)).toBeLessThan(.1);
    for(const line of outletLines()){
      for(const p of line){
        if(p.x<2340||p.y> -17)continue;
        for(const bank of [a,b]){
          expect(bank.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1)).toBe(false);
        }
      }
    }
  }
});

it('keeps the channel lookout off the through walk and opens both approach columns',async()=>{
  const {channelSeat:[x,y]}=await import('./reservePlan');
  for(let u=x;u<=x+4;u+=4)for(let v=y;v<=1184;v+=4)
    expect(walking.walkable(u/4,v/4)).toBe(true);
  for(const [u,v] of [[2016,1184],[2480,1280],[2344,1424]]){
    expect(directions(2*x,2*y,2*u,2*v).slice(-2)).toEqual([2*u,2*v]);
    expect(directions(2*u,2*v,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
  }
  expect(walking.walkable(2320/4,1232/4)).toBe(false);
});

it('keeps ten reserved benches and paired access columns off the through lanes',()=>{
  expect(deltaBays).toHaveLength(10);
  const routes=deltaTrails.filter(p=>!bayRoutes.includes(p));
  for(const {x,y,lane,offset,stem} of deltaBays){
    expect(stem[0]).toBe(x);
    for(const dx of [-offset,0,offset])for(let v=y;v<=lane;v+=4)
      expect(walking.walkable((x+dx)/4,v/4),[x+dx,v].join()).toBe(true);
    for(const path of routes)for(let i=2;i<path.length;i+=2){
      const a=path[i-2],b=path[i-1],dx=path[i]-a,dy=path[i+1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
      expect(Math.hypot(x-a-t*dx,y-b-t*dy),[x,y,a,b].join()).toBeGreaterThanOrEqual(16);
    }
    const start=[x*2,y*2] as const;
    expect(directions(...start,4960,2080).slice(-2)).toEqual([4960,2080]);
  }
});

it('trails each swimming bird continuously through both direction changes',async()=>{
  const {duckPosition,wakePoint,lagoonCircuits}=await import('./reservePlan');
  for(const [pool,{speed}] of lagoonCircuits.entries()){
    for(let i=0;i<4;i++)for(let tick=0;tick<360;tick++){
      const t=tick*Math.PI/180/Math.abs(speed);
      const a=duckPosition(pool,i,t),b=wakePoint(pool,i,t,8);
      const prev=wakePoint(pool,i,t-.01,8);
      const distance=Math.hypot(a.x-b.x,a.y-b.y);
      if(distance<7.4||distance>8.3||Math.hypot(prev.x-b.x,prev.y-b.y)>.2||
        Math.abs(Math.hypot(b.nx,b.ny)-1)>1e-6)throw Error('Wake discontinuity '+[pool,i,tick]);
    }
  }
});

it('fits the whole orchard bay between the farm hedge and the western path',async()=>{
  const {expanded}=await import('./expansion');
  const [farmX,,width]=expanded.farm;
  const {x}=deltaBays[2];
  // Include both lantern shadows and the rounded corners of the gravel.
  expect(x+21).toBeLessThan(farmX-width/2-3);
  expect(x-21).toBeGreaterThan(farmLane[0]+10);
});

it('takes each side of the ten bays without walking through a seated neighbour',async()=>{
  const {seatApproach,chooseBench}=await import('./map');
  for(const {x,y,lane} of deltaBays){
    const bench=[2*x,2*y] as const;
    const a=chooseBench([bench],[],undefined,0)!;
    const b=chooseBench([bench],[a],undefined,0)!;
    for(const spot of [a,b]){
      const target=seatApproach(spot,walking);
      const u=2*x+8*spot.side;
      expect(target).toEqual([u,2*y]);
      const route=directions(u,lane*2,...target);
      expect(route.slice(-2)).toEqual(target);
      expect(route.filter((_,i)=>!(i%2)).every(v=>v===u)).toBe(true);
      expect(chooseBench([bench],[spot],undefined,0)?.side).toBe(-spot.side);
    }
    expect(chooseBench([bench],[a,b],undefined,0)).toBeUndefined();
    expect(seatApproach(a,{walkable:u=>u===x/4})).toBe(bench);
  }
});

it('keeps the continuous garden bank clear of every southern trail shoulder',async()=>{
  const {bankSamples}=await import('./gardenCoast');
  let clearance=Infinity,turn=1;
  for(const [i,{x,y,nx,ny}] of bankSamples.entries()){
    if(i){
      const prev=bankSamples[i-1];
      turn=Math.min(turn,nx*prev.nx+ny*prev.ny);
      expect(Math.hypot(x-prev.x,y-prev.y)).toBeCloseTo(3,1);
    }
    for(const path of deltaTrails)for(let k=2;k<path.length;k+=2){
      const a=path[k-2],b=path[k-1],dx=path[k]-a,dy=path[k+1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
      clearance=Math.min(clearance,Math.hypot(x-a-dx*t,y-b-dy*t));
    }
  }
  expect(clearance).toBeGreaterThan(15);
  expect(turn).toBeGreaterThan(.98);
});

it('keeps the inlet surf on the channel side of both banks and follows the orchard bend',async()=>{
  const {inletSamples,bankSamples}=await import('./gardenCoast');
  const [west,east]=inletSamples;
  for(const bank of inletSamples){
    for(let i=1;i<bank.length;i++){
      const a=bank[i-1],b=bank[i];
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeCloseTo(3,1);
      expect(a.nx*b.nx+a.ny*b.ny).toBeGreaterThan(.97);
    }
  }
  for(const p of west)if(p.y>780 && p.y<1400)expect(p.nx).toBeGreaterThan(.9);
  for(const p of east)if(p.y>780 && p.y<1300)expect(p.nx).toBeLessThan(-.9);
  const a=west.at(-1)!,b=bankSamples[0];
  expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeLessThan(3.1);
  expect(a.nx*b.nx+a.ny*b.ny).toBeGreaterThan(.99);
});

it('fits the delta and marina seat lights inside the gravel and outside the seating positions',async()=>{
  const {seatMarkers,seatScale,seatWalk}=await import('./benchVerge');
  const {harborSeats}=await import('./soundPlan');
  for(const [x,y] of [...deltaSeats,...harborSeats]){
    const [left,,right]=seatWalk(x,y);
    for(const [u,v] of seatMarkers(x,y)){
      expect(Math.abs(u-x)-1.6).toBeGreaterThan(7);
      const end=u<x?left:right;
      expect(Math.hypot(Math.abs(u-end)+1.6,Math.abs(v-y)+1)).toBeLessThan(23*seatScale/2);
    }
  }
});

it('links each stall to the mill and north approach without crossing the planted beds',async()=>{
  const {farmStalls,harvestAisle,millFields}=await import('./reservePlan');
  for(const [x,y] of farmStalls){
    for(let v=harvestAisle.row;v<=harvestAisle.through;v+=4)
      expect(walking.walkable(x/4,v/4)).toBe(true);
    expect(harvestAisle.row-y).toBeGreaterThan(4);
    for(const [a,b] of [[1256,1068],[972,1192]]){
      const path=directions(a*2,b*2,x*2,harvestAisle.row*2);
      expect(path.slice(-2)).toEqual([x*2,harvestAisle.row*2]);
      for(let i=0;i<path.length;i+=2){
        const u=path[i]/2,v=path[i+1]/2;
        expect(u).toBeGreaterThanOrEqual(972);
        expect(u).toBeLessThanOrEqual(1256);
        for(const [left,top,w,h] of millFields)
          expect(u<left-6||u>left+w+6||v<top-8||v>top+h+6).toBe(true);
      }
    }
  }
});

it('reserves the whole orchard crown outside each rotor disc and travel lane',async()=>{
  const {orchardTrees,millRotor}=await import('./reservePlan');
  for(const {x,y,scale} of orchardTrees){
    const half=18*scale,top=y-45*scale,bottom=y+3*scale;
    for(const [a,b] of farmMills){
      const hub=b-millRotor.hub;
      const gap=Math.hypot(Math.max(0,Math.abs(a-x)-half),Math.max(0,top-hub,hub-bottom));
      expect(gap).toBeGreaterThan(Math.hypot(millRotor.span,millRotor.sail)+3);
    }
    for(const path of deltaTrails)for(let i=2;i<path.length;i+=2){
      const dx=path[i]-path[i-2],dy=path[i+1]-path[i-1];
      const count=Math.ceil(Math.hypot(dx,dy)/4)||1;
      for(let j=0;j<=count;j++){
        const u=path[i-2]+dx*j/count,v=path[i-1]+dy*j/count;
        if(Math.abs(x-u)<half+10 && v>top-10 && v<bottom+10)
          throw Error('Orchard overlaps trail at '+[u,v]);
      }
    }
  }
});

it('separates the mill entrance lanterns from existing farm lights',()=>{
  for(const [i,[x,y]] of farmLights.entries())
    for(const [a,b] of farmLights.slice(i+1))
      expect(Math.hypot(a-x,b-y),[x,y,a,b].join(',')).toBeGreaterThan(18);
});

it('crosses both lagoons directly on three walk columns with dry approaches and clear water for ducks',async()=>{
  const {marshSpans,reedIslets,lagoonCircuits,lagoons,duckPosition,wakePoint}=await import('./reservePlan');
  const {track}=await import('./streetTrack');
  const {deckRadius}=await import('./deckProfile');
  const edge=deckRadius(true)+2;
  for(const [pool,{x,top,bottom,from,to}] of marshSpans.entries()){
    const banks=track(lagoons[pool]).filter(p=>Math.abs(p.x-x)<=edge);
    expect(banks.length).toBeGreaterThan(40);
    for(const p of banks)expect(p.y>top+8&&p.y<bottom-8).toBe(true);
    for(const [u] of reedIslets)expect(Math.abs(x-u)).toBeGreaterThan(edge+33);
    for(const dx of [-4,0,4])for(let y=from;y<=to;y+=4)
      expect(walking.walkable((x+dx)/4,y/4)).toBe(true);
    for(const [a,b] of [[from,to],[to,from]]){
      const path=directions(x*2,a*2,x*2,b*2);
      expect(path.slice(-2)).toEqual([x*2,b*2]);
      expect(path.every((v,i)=>i%2 || v===x*2)).toBe(true);
    }
    for(let i=0;i<4;i++)for(let tick=0;tick<360;tick++){
      const t=tick*Math.PI/180/Math.abs(lagoonCircuits[pool].speed);
      expect(Math.abs(duckPosition(pool,i,t).x-x)).toBeGreaterThan(edge+6);
      expect(Math.abs(wakePoint(pool,i,t,8).x-x)).toBeGreaterThan(edge+4);
    }
  }
});

it('flies the gulls clear of the east bridge, walking lane and palm crowns',async()=>{
  const {marshSpans,marshGull,reedIslets}=await import('./reservePlan');
  const {x,from}=marshSpans[1];
  for(let tick=0;tick<360;tick++)for(let i=0;i<5;i++){
    const p=marshGull(tick*Math.PI/180/.22,i);
    expect(p.x-x).toBeGreaterThan(18);
    expect(p.y-from).toBeGreaterThan(18);
    for(const [a,b] of reedIslets)
      if(Math.abs(p.x-a)<28)expect(b-p.y).toBeGreaterThan(55);
  }
});

it('crosses the fruit garden without routing around the bank or through the planting',async()=>{
  const {gardenLandings,gardenCourt,gardenWalks}=await import('./reservePlan');
  const [west,east]=gardenLandings;
  const {x,y}=gardenCourt;
  const route=directions(2*west,2*y,2*east,2*y);
  expect(route.slice(-2)).toEqual([2*east,2*y]);
  for(let i=1;i<route.length;i+=2)expect(Math.abs(route[i]/2-y)).toBeLessThanOrEqual(40);
  expect(walking.walkable(x/4,y/4)).toBe(false);
  for(const path of gardenWalks)for(let i=2;i<path.length;i+=2){
    const dx=path[i]-path[i-2],dy=path[i+1]-path[i-1];
    const steps=Math.max(Math.abs(dx),Math.abs(dy))/4;
    for(let j=0;j<=steps;j++){
      expect(walking.walkable((path[i-2]+dx*j/steps)/4,(path[i-1]+dy*j/steps)/4)).toBe(true);
    }
  }
});

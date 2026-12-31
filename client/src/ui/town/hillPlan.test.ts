import { fairAccess } from './hillPlan';
import { deckRadius } from './deckProfile';
import { summitHomes,summitPaths,summitBridges } from './summitPlan';
import {it,expect} from 'vitest';
import {bluffDecks,hillCrossings,hillHomes,hillWalks} from './hillPlan';
import {directions,walking,streetFleet} from './harbor';

it('connects each Hillside crossing and every trail landing to the old creek path',()=>{
  expect(hillHomes).toHaveLength(16);
  expect(hillCrossings).toHaveLength(19);
  for(const path of hillWalks){
    for(let i=0;i<path.length;i+=2){
      const x=path[i],y=path[i+1];
      expect(walking.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
    }
  }
  for(const [x,y] of [[596,-192],[832,-148],[4,-504],[800,-504],[448,-288]]){
    expect(directions(2*fairAccess[2],2*fairAccess[3],2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
  }
});

it('reserves the ten perimeter crossings on the local circuit',()=>{
  const {vehicles}=streetFleet();
  const local=vehicles.fleets[vehicles.fleets.length-1];
  expect(local).toHaveLength(8);
  expect(new Set(local[0].lane.stops.map(stop=>stop.zebra)).size).toBe(10);
});

it('stops local traffic for a pedestrian on the north crossing and restarts',()=>{
  const {vehicles}=streetFleet();
  const car=vehicles.fleets[vehicles.fleets.length-1][0];
  const pedestrian={x:296,y:-960,route:[296,-952]};
  for(let i=0;i<180;i++)vehicles.advance(1/30,[pedestrian]);
  const stop=car.position;
  expect(stop).toBeGreaterThan(50);
  expect(stop).toBeLessThan(96);
  for(let i=0;i<90;i++)vehicles.advance(1/30,[]);
  expect(car.position).toBeGreaterThan(96);
});

it('carries both expressway lanes through Hillside and the mainland tunnel',()=>{
  const {vehicles}=streetFleet();
  for(const car of vehicles.fleets[3].slice(0,2)){
    const path=car.lane.points;
    const sign=car.lane.reverse?-1:1;
    for(const [x,y] of [[400,-352-6*sign],[-48-6*sign,-240],[156,16+11.5*sign]]){
      expect(path.some(p=>Math.hypot(p.x-x,p.y-y)<1)).toBe(true);
    }
    expect(car.lane.stops.length).toBeGreaterThan(5);
  }
});

it('gives through traffic priority over a local car entering the west junction',()=>{
  const {vehicles}=streetFleet();
  const local=vehicles.fleets[5][7], highway=vehicles.fleets[3][0];
  local.position=local.lane.points.findIndex(p=>Math.abs(p.x-34)<1&&Math.abs(p.y+320)<.6);
  highway.position=highway.lane.points.findIndex(p=>Math.abs(p.x-76)<1&&p.y< -350);
  expect(local.position).toBeGreaterThan(0);
  expect(highway.position).toBeGreaterThan(0);
  vehicles.advance(.05,[]);
  expect(local.speed).toBeLessThan(5);
  expect(highway.speed).toBe(24);
});

it('routes visitors to both bluff decks and out the other ramp',()=>{
  for(const [l,r] of bluffDecks){
    const mid=l+r;
    for(const x of [l,r]){
      const route=directions(mid,-1056,x*2,-1008);
      expect(route.slice(-2)).toEqual([x*2,-1008]);
      expect(route.some((u,i)=>i%2===0 && u===x*2 && route[i+1]<=-1048)).toBe(true);
      for(let y=-528;y<=-504;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
      expect(route.filter((_,i)=>i%2===1).every(y=>y<=-1008)).toBe(true);
    }
  }
});

it('links the six ridge homes, both river spans and the back trails to Hillside',()=>{
  expect(summitHomes).toHaveLength(6);
  for(const path of [...summitPaths,...summitBridges]){
    for(let i=0;i<path.length;i+=2){
      expect(walking.walkable(path[i]/4,path[i+1]/4),path.slice(i,i+2).join(',')).toBe(true);
    }
  }
  for(const {x,y} of [...summitHomes,{x:484,y:-1004},{x:1960,y:-640}]){
    expect(directions(2*fairAccess[2],2*fairAccess[3],2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
  }
});

it('connects the valley streets to town and the ridge without a hillside detour',async()=>{
  const {valleyHomes}=await import('./valley');
  expect(valleyHomes).toHaveLength(18);
  for(const {x,y} of valleyHomes){
    for(const [u,v] of [[844,-68],[1024,-604]]){
      const trip=directions(x*2,y*2,u*2,v*2);
      expect(trip.slice(-2)).toEqual([u*2,v*2]);
      expect(trip.every((n,i)=>i%2===1||n>=844*2)).toBe(true);
    }
  }
});

it('connects both lake seats and keeps lift footings clear of walkers',async()=>{
  const {terrace,terraceSeats,liftBase,mountainLots}=await import('./summitPlan');
  for(const [x,y] of terraceSeats){
    for(const [a,b] of Object.values(mountainLots)){
      expect(directions(2*a,2*b,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
      expect(directions(2*x,2*y,2*a,2*b).slice(-2)).toEqual([2*a,2*b]);
    }
  }
  for(let x=terrace.left;x<=terrace.right;x+=4)
    expect(walking.walkable(x/4,terrace.lane/4)).toBe(true);
  for(const u of [0,.5,1]){
    const [x,y]=liftBase(u);
    expect(walking.nearestWalkable(Math.round(x/4),Math.round(y/4),2)).toBeNull();
  }
});

it('keeps the valley garden lanes continuous and the seat approaches open',async()=>{
  const {valleyPaving,valleySeats}=await import('./valley');
  for(const path of valleyPaving){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const steps=Math.hypot(dx,dy)/4;
      for(let j=0;j<=steps;j++){
        const u=(x+dx*j/steps)/4,v=(y+dy*j/steps)/4;
        expect(walking.walkable(u,v),u+','+v).toBe(true);
      }
    }
  }
  for(const [x,y] of valleySeats){
    const from=[1576*2,-80*2] as const;
    expect(directions(...from,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
    expect(directions(x*2,y*2,...from).slice(-2)).toEqual(from);
  }
});

it('keeps three continuous walking lines inside each fairground bridge',async()=>{
  const {creekDecks,creekPoint}=await import('./creek');
  for(const {x,y,length,vertical} of creekDecks){
    for(const offset of [-4,0,4]){
      expect(Math.abs(offset)+4).toBeLessThan(deckRadius(vertical));
      for(let d=0;d<=length;d+=4){
        const a=x+(vertical?offset:d),b=y+(vertical?d:offset);
        expect(walking.walkable(a/4,b/4),[a,b].join(',')).toBe(true);
      }
    }
    // Both abutments must be out of the 35-unit stream bed.
    for(const d of [0,length]){
      const ax=x+(vertical?0:d),ay=y+(vertical?d:0);
      let nearest=Infinity;
      for(const reach of [0,1] as const)for(let i=0;i<=500;i++){
        const p=creekPoint(reach,i/500);
        nearest=Math.min(nearest,Math.hypot(ax-p.x,ay-p.y));
      }
      expect(nearest).toBeGreaterThan(17.5);
    }
  }
});

it('leaves an open rail and walkable approach at both mountain gates',async()=>{
  const {bluffGates}=await import('./summitPlan');
  const {bluffRails}=await import('./hillPlan');
  for(const [i,x] of bluffGates.entries()){
    for(const [left,right] of bluffRails(i))expect(right<=x-10||left>=x+10).toBe(true);
    for(let y=-688;y<=-528;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
  }
});

it('reaches the meadow lookout from each upper fork and the lodge without crossing the herd',async()=>{
  const {meadowDeck,meadowSeats,lodgeSteps}=await import('./summitPlan');
  const {ridgeBenches}=await import('./ridge');
  const {left,right,lane,front}=meadowDeck;
  for(let x=left;x<=right;x+=4)expect(walking.walkable(x/4,lane/4)).toBe(true);
  for(const [x,y] of meadowSeats){
    expect(ridgeBenches).toContainEqual([2*x,2*y]);
    for(const [u,v] of [[388,-944],[580,-972],lodgeSteps]){
      const path=directions(2*u,2*v,2*x,2*y);
      expect(path.slice(-2)).toEqual([2*x,2*y]);
      for(let i=0;i<path.length;i+=2)
        expect(path[i]<748||path[i]>1000||path[i+1]<=2*front||path[i+1]>=-1610).toBe(true);
    }
  }
});

it('preserves both lanes under each timber gate and keeps the orchard crowns off the trail',async()=>{
  const {cottageGates,cottageLights,orchards,summitTrails}=await import('./summitPlan');
  for(const [i,{x,y,lane}] of summitHomes.entries()){
    expect(summitTrails).not.toContain(cottageGates[i]);
    expect(summitPaths).toContain(cottageGates[i]);
    for(let v=y;v<=lane;v+=4)for(const u of [x,x+4])
      expect(walking.walkable(u/4,v/4)).toBe(true);
    const [post,base]=cottageLights[i];
    expect(Math.abs(post-x)).toBeGreaterThan(13);
    expect(base).toBeLessThan(lane-11.5);
  }
  for(const {roots,front,left,right} of orchards)for(const {x,y,scale} of roots){
    expect(y-45*scale).toBeGreaterThan(summitHomes[0].lane+11.5);
    expect(y+3*scale).toBeLessThan(front-5);
    expect(Math.min(x-left,right-x)).toBeGreaterThan(18*scale+4);
  }
});

it('reserves the orchard fence and flowers even for a crown rooted outside a corner',async()=>{
  const {orchards,orchardScale}=await import('./summitPlan');
  for(const {left,right,front} of orchards){
    for(const x of [left-12,left+60,right+12]){
      expect(orchardScale(x,front+12,18,45,1)).toBe(0);
      const fit=orchardScale(x,front+38,18,45,1.2);
      expect(fit).toBeGreaterThan(.5);
      expect(front+38-fit*45).toBeGreaterThanOrEqual(front+6);
    }
    expect(orchardScale(right+30,front+12,18,45,1)).toBe(1);
  }
});

it('links the back parking walk directly to both summit paths and the two bluff benches',async()=>{
  const {bluffLinks}=await import('./summitPlan');
  const {bluffSeats}=await import('./hillPlan');
  const {ridgeParking}=await import('./parkingPlan');
  const {benches}=await import('./harbor');
  for(const [i,[gate,y,end]] of bluffLinks.entries()){
    expect(y).toBe(ridgeParking.back);
    for(let x=Math.min(gate,end);x<=Math.max(gate,end);x+=4)
      expect(walking.walkable(x/4,y/4)).toBe(true);
    const [u,v]=bluffSeats[i];
    expect(benches.filter(([x,y])=>x===2*u&&y===2*v)).toHaveLength(1);
    const path=directions(2*end,2*y,2*u,2*v);
    expect(path.slice(-2)).toEqual([2*u,2*v]);
    expect(path.filter((_,j)=>j%2).every(z=>z<=-1056)).toBe(true);
  }
});

it('crosses the fountain garden without cutting through the basin or seat bays',async()=>{
  const {fountainSeats}=await import('./hillPlan');
  for(const [x,y] of [[288,-288],[404,-328]]){
    const target=[2*(x===288?516:x),2*(-576-y)];
    const path=directions(x*2,y*2,target[0],target[1]);
    expect(path.slice(-2)).toEqual(target);
    for(let i=0;i<path.length;i+=2){
      const u=path[i]/2,v=path[i+1]/2;
      expect(Math.hypot((u-402)/22,(v+288)/18)).toBeGreaterThan(1);
      expect(fountainSeats).not.toContainEqual([u,v]);
    }
  }
});

it('carries ripples downstream through the bend and masks only the bridge footprints',async()=>{
  const {creekSample,underDeck,creekDecks}=await import('./creek');
  let previous=creekSample(0,0);
  for(let i=1;i<500;i++){
    const p=creekSample(i/500,0);
    const step=Math.hypot(p.x-previous.x,p.y-previous.y);
    expect(step).toBeGreaterThan(.7);
    expect(step).toBeLessThan(1);
    previous=p;
  }
  for(const d of creekDecks){
    const dx=d.vertical?0:1,dy=d.vertical?1:0;
    expect(underDeck(d.x+dx*28,d.y+dy*28,4)).toBe(true);
    expect(underDeck(d.x-dx*12,d.y-dy*12,4)).toBe(false);
  }
  expect(creekSample(1,0)).toEqual(creekSample(0,0));
});

it('separates porch and valley paving from the gravel renderer',async()=>{
  const {valleyGravel,valleyPaths}=await import('./valley');
  const {ridgeFootpaths,ridgePaths}=await import('./ridge');
  const {cottagePaths}=await import('./residential');
  for(const path of [...valleyPaths,...cottagePaths]){
    expect(ridgePaths.includes(path)).toBe(true);
    expect(ridgeFootpaths.includes(path)).toBe(valleyGravel.includes(path));
  }
});

it('connects each orchard bench with two approach cells outside the through lane',async()=>{
  const {orchardBays}=await import('./valley');
  const {ridgeBenches}=await import('./ridge');
  for(const [x,y,u,v] of orchardBays){
    expect(ridgeBenches).toContainEqual([x*2,y*2]);
    expect(v-y).toBeGreaterThanOrEqual(16);
    for(const dx of [0,4])for(const dy of [0,4]){
      expect(walking.walkable((x+dx)/4,(y+dy)/4)).toBe(true);
    }
    expect(directions(2*u,2*v,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
    expect(directions(2*x,2*y,2*u,2*v).slice(-2)).toEqual([2*u,2*v]);
  }
});

it('reserves the entire crown, foot shadow and lamp caps around both lookouts',async()=>{
  const {clearsLookouts,meadowDeck,terrace}=await import('./summitPlan');
  for(const {left,right,front,back} of [meadowDeck,terrace]){
    expect(clearsLookouts(left-20,front+48,22,56,4)).toBe(false);
    expect(clearsLookouts(right-8,back-15,12,30,3)).toBe(false);
    expect(clearsLookouts(left,front+66,22,56,4)).toBe(true);
    expect(clearsLookouts(right+28,back,22,56,4)).toBe(true);
  }
});

it('keeps projected portal pines off both entrance sprites',async()=>{
  const {portalPines,mountainLots}=await import('./summitPlan');
  for(const [x,y,w] of Object.values(mountainLots)){
    const row=portalPines(x,y,w);
    expect(row).toHaveLength(8);
    for(const p of row)expect(Math.abs(p.x-x)-14*p.k).toBeGreaterThan(w/2);
  }
});

it('ends each stone course flush at the gravel junction without changing adjacent caps',async()=>{
  const {edgedWalk}=await import('./walkEdges');
  const {hillTrailLinks}=await import('./hillPlan');
  const {ridgeFootpaths}=await import('./ridge');
  for(const path of hillTrailLinks){
    expect(hillWalks).toContain(path);
    expect(ridgeFootpaths.some(line=>line.some((x,i)=>i%2===0 &&
      x===path.at(-2)&&line[i+1]===path.at(-1)))).toBe(true);
  }
  const caps:CanvasLineCap[]=[];
  const c={lineCap:'round' as CanvasLineCap,save(){},restore(){},stroke(){caps.push(this.lineCap)}};
  edgedWalk(c as unknown as CanvasRenderingContext2D,{} as CanvasPattern,
    [[{} as Path2D,14],[{} as Path2D,14,'butt']]);
  expect(caps).toEqual(Array(4).fill(['round','butt']).flat());
});

it('keeps animated creek wakes downstream of the rails and inside the channel',async()=>{
  const {creekDecks,creekOutflows,wakePoint,creekSample}=await import('./creek');
  const course=Array.from({length:500},(_,i)=>creekSample(i/500,0));
  for(const [index,start] of creekOutflows.entries()){
    const d=creekDecks[index];
    for(let frame=0;frame<60;frame++)for(let i=0;i<6;i++){
      const p=wakePoint(start,i,frame/30);
      for(const sign of [-1,1]){
        const x=p.x+sign*p.dy*p.width/2,y=p.y-sign*p.dx*p.width/2;
        expect(d.vertical?d.x-x:y-d.y).toBeGreaterThan(deckRadius(d.vertical)+2);
        expect(course.some(q=>Math.hypot(x-q.x,y-q.y)<10)).toBe(true);
      }
    }
  }
});

it('keeps the riverbank route out of the creek and the moving cabins',async()=>{
  const {creekPoint}=await import('./creek');
  const {wheelCentre,fairgroundAt,wheelCars}=await import('../../art/town/rides');
  const water=Array.from({length:501},(_,i)=>creekPoint(0,i/500));
  const cabins=Array.from({length:96},(_,i)=>wheelCars(fairgroundAt(i/12).cabins)).flat();
  const path=directions(296,-152,680,-192);
  expect(path.slice(-2)).toEqual([680,-192]);
  expect(path.some((x,i)=>i%2===0&&x===520&&path[i+1]===-240)).toBe(true);
  for(let i=0;i<path.length;i+=2){
    const x=path[i]/2,y=path[i+1]/2;
    expect(water.some(p=>Math.hypot(p.x-x,p.y-y)<25),[x,y].join()).toBe(false);
    expect(cabins.some(p=>Math.abs(p.x+wheelCentre.x-x)<12&&p.y+wheelCentre.y-7<y+2),[x,y].join()).toBe(false);
  }
  expect(walking.walkable(284/4,-72/4)).toBe(false);
});

it('keeps through traffic on the promenade below the two platforms',async()=>{
  const {midway:{west,east,walk}}=await import('../../art/town/rides');
  for(const [a,b] of [[west,east],[east,west]]){
    const path=directions(a*2,walk*2,b*2,walk*2);
    expect(path.slice(-2)).toEqual([b*2,walk*2]);
    expect(path.every((v,i)=>i%2===0||v===walk*2)).toBe(true);
  }
});

it('serves every midway seat and ride without routing under the marquee',async()=>{
  const {fairBays,ridgeBenches}=await import('./ridge');
  for(const [x,y] of fairBays)expect(ridgeBenches).toContainEqual([2*x,2*y]);
  for(const [x,y] of [...fairBays,[208,-60],[420,-56],[280,-36],[364,-40]]){
    expect(directions(520,-240,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
    expect(directions(2*x,2*y,520,-240).slice(-2)).toEqual([520,-240]);
  }
  expect(walking.walkable(336/4,-60/4)).toBe(false);
  const lane=directions(784,-240,784,-64);
  expect(lane.slice(-2)).toEqual([784,-64]);
  expect(lane.every((value,i)=>i%2===1||value===784)).toBe(true);
});

it('keeps whole centre dashes off the nineteen crossings and the central junctions',async()=>{
  const {hillBars,hillMarks,hillTurns,hillAxes,hillAvenue}=await import('./hillPlan');
  expect(hillTurns).toHaveLength(5);
  expect(hillMarks.length).toBeGreaterThan(100);
  for(const [x,y,u,v] of hillMarks){
    expect(Math.hypot(u-x,v-y)).toBeGreaterThan(4);
    for(const {x:a,y:b} of hillBars){
      const distance=Math.hypot(Math.max(x-a,a-u,0),Math.max(y-b,b-v,0));
      expect(distance).toBeGreaterThan(9);
    }
    for(const a of hillAxes){
      expect(Math.hypot(Math.max(x-a,a-u,0),Math.max(y-hillAvenue,hillAvenue-v,0))).toBeGreaterThan(14);
    }
  }
});

it('joins the gravel of every woodland and midway bay to its actual seat',async()=>{
  const {ridgeBays,ridgeBenches,ridgeFootpaths}=await import('./ridge');
  for(const [x,y] of ridgeBays){
    expect(ridgeBenches.some(([u,v])=>u===2*x&&v===2*y)).toBe(true);
    expect(ridgeFootpaths.some(line=>line.at(-2)===x&&line.at(-1)===y)).toBe(true);
    expect(ridgeFootpaths).toContainEqual([x-5,y,x+5,y]);
  }
});

it('anchors creek lights to both rails and confines their reflections to open water',async()=>{
  const {creekDecks,creekLamps,creekReflections,underDeck,creekSample}=await import('./creek');
  const course=Array.from({length:500},(_,i)=>creekSample(i/500,0));
  for(const [index,d] of creekDecks.entries()){
    const lights=creekLamps.filter(p=>p.deck===index);
    expect(lights).toHaveLength(8);
    for(const p of lights){
      expect(Math.abs(d.vertical?p.x-d.x:p.y-d.y)).toBe(deckRadius(d.vertical));
      expect(d.vertical?p.y-d.y:p.x-d.x).toBe(Math.round(d.length*p.j/5));
    }
    const ripples=creekReflections.filter(p=>p.deck===index);
    expect(ripples.length).toBeGreaterThan(0);
    for(const p of ripples){
      expect(underDeck(p.x,p.y,4)).toBe(false);
      expect(course.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<11)).toBe(true);
    }
  }
});

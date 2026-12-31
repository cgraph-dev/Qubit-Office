import {expect,it} from 'vitest';
import {directions,walking} from './harbor';
import {harborSeats,harborDecks,harborTrails,slipways,harborApproaches,fingerEnd,fingers} from './soundPlan';

it('connects both boardwalk ends to the lighthouse, yacht club, seats and four fingers',()=>{
  for(const [x,y] of [...harborSeats,[3104,1340],[4032,1476],...slipways.map(x=>[x,1368])]){
    for(const start of [3008,4144]){
      expect(directions(start*2,2160,x*2,y*2).slice(-2),[start,x,y].join(',')).toEqual([x*2,y*2]);
    }
  }
});

it('keeps walkers on deck at every approach and across the harbor',()=>{
  for(const [x,y,u,v] of harborDecks){
    for(let i=x;i<=u;i+=4)for(let j=y;j<=v;j+=4)expect(walking.walkable(i/4,j/4)).toBe(true);
  }
  for(const path of harborTrails)for(let i=0;i<path.length;i+=2){
    expect(walking.walkable(path[i]/4,path[i+1]/4)).toBe(true);
  }
});

it('reaches the yacht club directly from the gardens across the joined coast',()=>{
  const path=directions(2768*2,1256*2,3008*2,1224*2);
  expect(path.slice(-2)).toEqual([6016,2448]);
  for(let i=1;i<path.length;i+=2)expect(path[i]/2).toBeGreaterThanOrEqual(1224);
  for(let x=3008;x<=4144;x+=4)expect(walking.walkable(x/4,1144/4)).toBe(true);
});

it('keeps both walking columns clear of each pier rail and dirt off the deck',()=>{
  const [west,y,east]=harborDecks[0];
  for(const path of harborApproaches){
    for(let i=2;i<path.length;i+=2){
      const left=Math.min(path[i-2],path[i]),right=Math.max(path[i-2],path[i]);
      const top=Math.min(path[i-1],path[i+1]),bottom=Math.max(path[i-1],path[i+1]);
      expect(right<=west || left>=east || bottom<y-11 || top>y+11).toBe(true);
    }
  }
  expect(fingers).toHaveLength(4);
  for(const [i,pier] of fingers.entries()){
    for(const x of [slipways[i],slipways[i]+4]){
      expect(Math.min(x-pier.left,pier.right-x)).toBeGreaterThanOrEqual(8);
      for(let v=y;v<=fingerEnd-8;v+=4)expect(walking.walkable(x/4,v/4)).toBe(true);
    }
  }
});

it('walks straight from the seafront trail to either quay entrance',()=>{
  for(const x of [3200,3984]){
    const path=directions(x*2,2288,x*2,2448);
    expect(path.slice(-2)).toEqual([x*2,2448]);
    for(let i=0;i<path.length;i+=2)expect(path[i]).toBe(x*2);
    for(let y=1144;y<=1224;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
  }
});

it('reserves six harbor seats off the through trails and connects each in both directions',async()=>{
  const {harborBays,harborReturns}=await import('./soundPlan');
  const {benches}=await import('./harbor');
  expect(harborBays).toHaveLength(6);
  for(const [i,[x,y,u,v]] of harborBays.entries()){
    expect(benches).toContainEqual([2*x,2*y]);
    for(const line of harborApproaches)for(let j=2;j<line.length;j+=2){
      const a=line[j-2],b=line[j-1],dx=line[j]-a,dy=line[j+1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
      expect(Math.hypot(x-a-t*dx,y-b-t*dy)).toBeGreaterThan(19);
    }
    const back=harborReturns[i];
    for(let j=0;j<back.length;j+=2)expect(walking.walkable(back[j]/4,back[j+1]/4)).toBe(true);
    expect(directions(2*u,2*v,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
    expect(directions(2*x,2*y,2*u,2*v).slice(-2)).toEqual([2*u,2*v]);
  }
});

it('assigns opposite ends of each wide bench and rejects a third booking',async()=>{
  const {benchGeometry,marinaBenches}=await import('./soundPlan');
  const {chooseBench}=await import('./map');
  const {benches}=await import('./harbor');
  for(const bench of marinaBenches){
    expect(benches.includes(bench)).toBe(true);
    const first=chooseBench([bench],[],undefined,0)!;
    const second=chooseBench([bench],[first],undefined,0)!;
    const {offset,half}=benchGeometry(bench);
    expect((second.side-first.side)*offset).toBe(20);
    expect(half-offset).toBeGreaterThanOrEqual(9);
    expect(chooseBench([bench],[first,second],undefined,0)).toBeUndefined();
  }
  expect(benchGeometry([0,0])).toEqual({half:15,offset:8});
});

it('moors each vessel to two real uprights outside the walking columns',async()=>{
  const {berths,deckEdge}=await import('./soundPlan');
  const {jettyPosts}=await import('./gardenWater');
  const uprights=jettyPosts(deckEdge,fingerEnd);
  expect(berths).toHaveLength(8);
  for(const {i,side,rail,posts,x,y} of berths){
    expect(rail).toBe(side<0?fingers[i].left:fingers[i].right);
    expect((x-rail)*side).toBeGreaterThan(20);
    expect(posts[0]).toBeLessThan(y-1);
    expect(posts[1]).toBeGreaterThan(y+1);
    for(const v of posts)expect(uprights).toContain(v);
    for(const col of [slipways[i],slipways[i]+4])expect(Math.abs(rail-col)).toBeGreaterThan(6);
  }
});

it('keeps the beacon gardens and quay beds clear of through routes',async()=>{
  const {beaconWings,quayBeds,quayLinks,harborPlots}=await import('./soundPlan');
  for(const [a,b] of beaconWings){
    expect(b<4000||a>4064).toBe(true);
    expect(harborPlots.some(([x,y,w,h])=>x<=a-4&&x+w>=b+4&&y<=1413&&y+h>=1476)).toBe(true);
  }
  for(const x of quayBeds){
    for(const [u] of quayLinks)expect(Math.abs(x-u)).toBeGreaterThan(72);
    expect(harborPlots.some(([u,v,w,h])=>u<=x-59&&u+w>=x+59&&v<=1152&&v+h>=1175)).toBe(true);
  }
});

it('carries the club surf across both terrain seams without reversing or reaching the footpath',async()=>{
  const {clubSamples}=await import('./gardenCoast');
  const {clubBorders}=await import('./soundPlan');
  const {gardenLink}=await import('./mainland');
  const points=clubSamples.flat();
  let separation=Infinity;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeLessThan(3.1);
    expect(a.nx*b.nx+a.ny*b.ny).toBeGreaterThan(.97);
    for(const path of harborApproaches)for(let j=2;j<path.length;j+=2){
      const x=path[j-2],y=path[j-1],dx=path[j]-x,dy=path[j+1]-y;
      const t=Math.max(0,Math.min(1,((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy||1)));
      separation=Math.min(separation,Math.hypot(b.x-x-t*dx,b.y-y-t*dy));
    }
  }
  expect(separation).toBeGreaterThan(15);
  for(const [a,b] of clubBorders){
    expect(a).toBeGreaterThan(gardenLink[2]);
    expect(b+15).toBeLessThan(gardenLink[4]);
  }
});

it('joins the exposed lighthouse bank to the bluff and clears the lookout walks',async()=>{
  const {beaconSamples,beaconJoin}=await import('./gardenCoast');
  const {beachBank}=await import('./southBeachPlan');
  const {track}=await import('./streetTrack');
  const [a,b]=track(beachBank);
  expect([a.x,a.y]).toEqual(beaconJoin);
  const first=beaconSamples[0];
  const dx=b.x-a.x,dy=b.y-a.y;
  expect((first.nx*dy-first.ny*dx)/Math.hypot(dx,dy)).toBeLessThan(-.99);
  let margin=Infinity;
  for(const [i,p] of beaconSamples.entries()){
    if(i){
      const prev=beaconSamples[i-1];
      expect(Math.hypot(prev.x-p.x,prev.y-p.y)).toBeCloseTo(3,1);
      expect(prev.nx*p.nx+prev.ny*p.ny).toBeGreaterThan(.97);
    }
    for(const line of harborTrails)for(let k=2;k<line.length;k+=2){
      const x=line[k-2],y=line[k-1],u=line[k]-x,v=line[k+1]-y;
      const t=Math.max(0,Math.min(1,((p.x-x)*u+(p.y-y)*v)/(u*u+v*v||1)));
      margin=Math.min(margin,Math.hypot(p.x-x-u*t,p.y-y-v*t));
    }
  }
  expect(margin).toBeGreaterThan(15);
});

it('keeps the lighthouse entrance and the beach return clear of planting',async()=>{
  const {beaconCourt,harborPlots}=await import('./soundPlan');
  for(const [a,b] of beaconCourt){
    expect(a-6).toBeGreaterThan(3984+10);
    expect(b+6).toBeLessThan(4144-10);
    expect(harborPlots.some(([x,y,w,h])=>x<a && x+w>b && y<=1238 && y+h>1256)).toBe(true);
  }
  for(const x of [4028,4036]){
    for(let y=1476;y<=1488;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
    expect(directions(8288,2160,x*2,2952).slice(-2)).toEqual([x*2,2952]);
  }
});

it('turns gradually around both lookout benches without reversing on a single cell',()=>{
  for(const [x,y] of [harborSeats[2],harborSeats[3]]){
    let corners=0;
    for(const line of harborApproaches)for(let i=2;i<line.length-2;i+=2){
      const u=line[i],v=line[i+1];
      if(Math.hypot(u-x,v-y)>55)continue;
      const a=u-line[i-2],b=v-line[i-1],c=line[i+2]-u,d=line[i+3]-v;
      expect((a*c+b*d)/(Math.hypot(a,b)*Math.hypot(c,d))).toBeGreaterThan(.6);
      corners++;
    }
    expect(corners).toBeGreaterThan(5);
  }
});

it('mounts lights and rescue rings on separate piles clear of mooring lines and walkers',async()=>{
  const {berths,pierFixtures,deckEdge}=await import('./soundPlan');
  const {jettyPosts}=await import('./gardenWater');
  const piles=jettyPosts(deckEdge,fingerEnd);
  expect(pierFixtures).toHaveLength(berths.length);
  for(const [index,{x,side,ringY,lamps}] of pierFixtures.entries()){
    const {posts,rail,i}=berths[index];
    expect(x).toBe(rail);
    expect((x-fingers[i].x)*side).toBeGreaterThan(8);
    const used=[...posts,...lamps,ringY];
    expect(new Set(used).size).toBe(used.length);
    for(const y of used)expect(piles).toContain(y);
    for(const col of [slipways[i],slipways[i]+4])expect(Math.abs(x-col)-2.6).toBeGreaterThan(5);
  }
});

it('takes the garden shortcut in both directions and keeps lamps off the cape trails',async()=>{
  const {beaconWalks,capeLights}=await import('./soundPlan');
  for(const [a,b] of [[[4060,1144],[4032,1476]],[[4032,1476],[4060,1144]]]){
    const path=directions(a[0]*2,a[1]*2,b[0]*2,b[1]*2);
    expect(path.slice(-2)).toEqual(b.map(n=>2*n));
    for(let i=0;i<path.length;i+=2){
      expect(path[i]/2).toBeGreaterThanOrEqual(4028);
      expect(path[i]/2).toBeLessThanOrEqual(4068);
    }
  }
  for(const [x,y] of capeLights)for(const path of harborTrails){
    for(let i=2;i<path.length;i+=2){
      const u=path[i-2],v=path[i-1],dx=path[i]-u,dy=path[i+1]-v;
      const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
      expect(Math.hypot(x-u-t*dx,y-v-t*dy),[x,y].join(',')).toBeGreaterThan(11);
    }
  }
  for(const route of beaconWalks)for(let i=2;i<route.length;i+=2){
    const u=route[i-2],v=route[i-1],dx=route[i]-u,dy=route[i+1]-v;
    // Grid tracing and Math.round choose opposite sides of some half
    // cells. Check every returned footstep against the actual centreline.
    const path=directions(2*u,2*v,2*(u+dx),2*(v+dy));
    expect(path.slice(-2)).toEqual([2*(u+dx),2*(v+dy)]);
    for(let j=0;j<path.length;j+=2){
      const x=path[j]/2,y=path[j+1]/2;
      expect(walking.walkable(x/4,y/4)).toBe(true);
      const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
      expect(Math.hypot(x-u-t*dx,y-v-t*dy),[x,y,u,v,dx,dy].join(",")).toBeLessThan(6);
    }
  }
});

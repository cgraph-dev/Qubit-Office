import { track } from './streetTrack';
import { expect, it } from 'vitest';
import { directions, height, lots, network } from './harbor';
import { marketAisle, tideLine, waveLine, duneWalk, dunePalms, duneShades, parkBend, parkTurn, crossings, marketSites, pierAxis, pierEnd, sandGates, southSeats, southWalks, surfY } from './southBeachPlan';

it('keeps new beach routes on the grid, with stalls clear of entrances',()=>{
  for(const path of southWalks)for(const value of path)expect(value%4).toBe(0);
  for(const x of marketSites)for(const gate of sandGates)expect(Math.abs(x-gate)).toBeGreaterThan(92);
  for(const x of crossings)for(let y=740;y<=1184;y+=4)expect(network.walkable(x/4,y/4)).toBe(true);
  for(let x=4760;x<=5640;x+=4)expect(surfY(x)).toBeGreaterThan(1210);
  expect(pierEnd).toBeGreaterThan(surfY(pierAxis));
  expect(2*(pierEnd+16)).toBeLessThan(height);
});
it('connects the original beach, stadium and every new public seat',()=>{
  for(const [x,y] of [...southSeats,[pierAxis,740],[4464,804]]){
    const path=directions(x*2,y*2,pierAxis*2,pierEnd*2);
    expect(path.slice(-2)).toEqual([pierAxis*2,pierEnd*2]);
  }
  expect(directions(lots.beach[0],lots.beach[1],pierAxis*2,pierEnd*2).slice(-2)).toEqual([pierAxis*2,pierEnd*2]);
});

it('reserves the entire parkway sidewalk under the eastern dune bend',()=>{
  const road=track(`M${parkBend.east} 176${parkTurn}`);
  const crowns=dunePalms.map(({x,y,h})=>({x,y,r:Math.ceil(h*.72)}));
  const seats=duneShades.map(({x,y})=>({x,y:y-4,r:25}));
  const assets=[...crowns,...seats];
  for(const [i,p] of assets.entries()){
    const clearance=Math.min(...road.map(q=>Math.hypot(p.x-q.x,p.y-q.y)));
    expect(clearance-p.r).toBeGreaterThan(26);
    for(const q of assets.slice(i+1))
      expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeGreaterThan(p.r+q.r);
  }
});

it('links the lookout crossing directly to the market outside the parkway',()=>{
  const road=track(`M${parkBend.east} 176${parkTurn}`);
  for(let i=0;i<duneWalk.length;i+=2){
    const x=duneWalk[i],y=duneWalk[i+1];
    expect(network.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
    expect(Math.min(...road.map(p=>Math.hypot(p.x-x,p.y-y)))).toBeGreaterThan(25);
  }
  const route=directions(5912*2,192*2,5640*2,1016*2);
  expect(route.slice(-2)).toEqual([11280,2032]);
  expect(route.some((x,i)=>i%2===0 && x>5868*2 && route[i+1]>340*2)).toBe(true);
});

it('keeps the waterfront market aisle continuous through all five entrances',async()=>{
  const {marketAisle,marketWalk,parkWalks}=await import('./southBeachPlan');
  const {lightSites}=await import('./nightNetwork');
  for(let x=marketWalk[0];x<=marketWalk[2];x+=4)
    expect(network.walkable(x/4,marketAisle/4),String(x)).toBe(true);
  for(const x of marketSites){
    const path=directions(x*2,marketAisle*2,pierAxis*2,pierEnd*2);
    expect(path.slice(-2)).toEqual([pierAxis*2,pierEnd*2]);
  }
  for(const {x,y,path} of lightSites()){
    if(path && sandGates.some(g=>Math.abs(g-x)<16))
      for(const row of [...parkWalks,1016,1184])expect(Math.abs(y-row)).toBeGreaterThanOrEqual(16);
    if(x>=marketWalk[0] && x<=marketWalk[2])expect(Math.abs(y-marketAisle)).toBeGreaterThan(10);
  }
});

it('fits the parkway trees between the crossing sidewalks and the two public paths',async()=>{
  const {parkGardens,parkWalks}=await import('./southBeachPlan');
  const {groveTrees}=await import('./gardenStreets');
  for(const [i,g] of parkGardens.entries()){
    for(const {x,y,k} of groveTrees(g.left-1,g.top,g.right+1,g.bottom-5)){
      expect(x-18*k).toBeGreaterThan(crossings[i]+15);
      expect(x+18*k).toBeLessThan(crossings[i+1]-15);
      expect(y-45*k).toBeGreaterThan(parkWalks[0]+15);
      expect(y+3*k).toBeLessThan(parkWalks[1]-15);
    }
  }
});

it('carries the tide continuously around the headland and out toward open water',()=>{
  expect(tideLine[0]).toMatchObject({x:3,y:773,fade:0});
  expect(waveLine[0]).toMatchObject({x:5952,y:156,fade:1});
  expect(waveLine.at(-1)?.fade).toBe(0);
  expect(waveLine.filter(p=>p.y<640).every(p=>p.nx>.9)).toBe(true);
  const pier=waveLine.find(p=>Math.abs(p.x-pierAxis)<2);
  expect(pier?.ny).toBeGreaterThan(.8);
  expect(pier?.y).toBeCloseTo(surfY(pier!.x),0);
  expect(waveLine.every(({x,y,nx,ny},i)=>{
    const a=waveLine[Math.max(0,i-1)];
    return Math.hypot(x-a.x,y-a.y)<=3.001 && Math.abs(1-Math.hypot(nx,ny))<1e-6;
  })).toBe(true);
});

it('keeps the cove landing accessible from the market and the resort',async()=>{
  const {fishingPier}=await import('./resortLayout');
  const {coveWalks}=await import('./expansion');
  expect(coveWalks).toContain(fishingPier);
  const [x,y,,end]=fishingPier;
  for(let v=y;v<=end;v+=4)expect(network.walkable(x/4,v/4)).toBe(true);
  for(const [a,b] of [lots.beach,[pierAxis*2,marketAisle*2]]){
    expect(directions(a,b,x*2,end*2).slice(-2)).toEqual([x*2,end*2]);
  }
});

it('preserves the level swim entrance and keeps the shore off the return decks',async()=>{
  const {beachTide,shoreLoops,shoreY}=await import('./resortLayout');
  const {expanded}=await import('./expansion');
  const width=expanded.beach[2];
  for(let x=0;x<=width;x++){
    const y=beachTide(x,width);
    if(Math.abs(x-width/2)<=115)expect(y).toBe(288);
    if(shoreLoops.some(([u,v])=>(x-u)*(x-v)<=0))expect(y).toBeGreaterThan(shoreY+10);
  }
});

it('reserves the whole palm crown beside the diagonal market approach',async()=>{
  const {marketPalms}=await import('./southBeachPlan');
  const {lightSites}=await import('./nightNetwork');
  const approach=southWalks[0];
  const walk=track('M'+approach.slice(0,2).join(' ')+approach.slice(2).map((u,i)=>(i%2?' ':' L')+u).join(''));
  for(const [x,y,h,d] of marketPalms){
    const cx=x+d*5*h/36,cy=y-35*h/36;
    expect(walk.every(p=>Math.hypot(p.x-cx,p.y-cy)>24*h/36+15),String(x)).toBe(true);
  }
  expect(lightSites().filter(p=>p.y>=1184&&p.y<=pierEnd&&Math.abs(p.x-pierAxis)<20)).toEqual([]);
});

it('follows the exposed bluff past the rocky point and fades before the wooded cape',async()=>{
  const {beachBank,surfWest}=await import('./southBeachPlan');
  const {track}=await import('./streetTrack');
  const bank=track(beachBank);
  const live=waveLine.filter(p=>p.x<surfWest && p.fade>0);
  expect(live.length).toBeGreaterThan(70);
  expect(live.every(p=>p.x>4340 && p.ny>0)).toBe(true);
  for(const p of live){
    expect(bank.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<1)).toBe(true);
    if(p.x>4420)expect(p.fade).toBe(1);
  }
  expect(waveLine.filter(p=>p.x<=4340).every(p=>p.fade===0)).toBe(true);
});

it('mounts the cove lanterns in pairs on actual posts and outside the walking lane',async()=>{
  const {coveLanterns}=await import('./resortCove');
  const {fishingPier:[x,y,,end]}=await import('./resortLayout');
  const {jettyPosts}=await import('./gardenWater');
  const posts=jettyPosts(y+8,end-10);
  expect(coveLanterns).toHaveLength(6);
  for(const {u,v,side} of coveLanterns){
    expect(u).toBe(x+side*(v===end-9?20:10));
    if(v!==end-9)expect(posts).toContain(v);
    expect(coveLanterns).toContainEqual({u:2*x-u,v,side:-side});
  }
});

it('keeps dune loungers and fenced banks inland of the full wet sand band',async()=>{
  const {duneBeds}=await import('./southBeachPlan');
  for(const {x,y} of duneShades){
    expect(waveLine.every(p=>Math.hypot(p.x-x,p.y-y+4)>25+23),String(x)).toBe(true);
  }
  for(const [x,y,r] of duneBeds){
    for(const p of waveLine){
      const dx=Math.max(0,Math.abs(p.x-x)-r-5);
      const dy=Math.max(0,Math.abs(p.y-y)-16);
      if(dx<25)expect(Math.hypot(dx,dy),String(x)).toBeGreaterThan(23);
    }
  }
});

it('seats pier lanterns on paired timber posts before the observation deck',async()=>{
  const {beachLanternPosts}=await import('./southBeach');
  const {jettyPosts}=await import('./gardenWater');
  const posts=jettyPosts(1198,pierEnd-17);
  expect(beachLanternPosts).toHaveLength(9);
  for(const y of beachLanternPosts){
    expect(posts).toContain(y);
    expect(y).toBeLessThan(pierEnd-30);
  }
});

it('keeps both lake shelterbelts outside the finished paving and lamp bases',async()=>{
  const {lakeVerges}=await import('./lakeVerge');
  const {lakeRoad}=await import('./expansion');
  const {lakeRim}=await import('./stadiumPlan');
  const {lightSites}=await import('./nightNetwork');
  const road=track(lakeRoad);
  const trail=track('M'+lakeRim.slice(0,2).join(' ')+lakeRim.slice(2).map((u,i)=>(i%2?' ':' L')+u).join(''));
  const lamps=lightSites();
  for(const {edge,trees} of lakeVerges){
    expect(trees.length).toBeGreaterThan(8);
    expect(edge.length).toBeGreaterThan(20);
    for(const [i,p] of edge.entries())if(i)expect(Math.hypot(p.x-edge[i-1].x,p.y-edge[i-1].y)).toBeLessThan(13);
    const crowns=trees.map(({x,y,k})=>({x,y:y-21*k,r:30*k}));
    for(const {x,y,r} of [...crowns,...edge.map(p=>({...p,r:8}))]){
      const label=[x,y].join(',');
      expect(road.every(p=>Math.hypot(p.x-x,p.y-y)>26+r),label).toBe(true);
      expect(trail.every(p=>Math.hypot(p.x-x,p.y-y)>16+r),label).toBe(true);
      expect(lamps.every(p=>Math.hypot(p.x-x,p.y-y)>4+r),label).toBe(true);
    }
  }
});

it('keeps the deck entrance open and seats inside the four light posts',async()=>{
  const {lookout,lookoutSeats,lookoutLamps}=await import('./southBeachPlan');
  const {benches}=await import('./harbor');
  expect(lookoutLamps).toHaveLength(4);
  expect(lookout.opening).toBe(16);
  for(const [x,y] of lookoutLamps){
    expect(Math.abs(x-pierAxis)).toBe(lookout.half);
    expect([lookout.top,lookout.bottom]).toContain(y);
  }
  for(const [x,y] of lookoutSeats){
    expect(benches).toContainEqual([x*2,y*2]);
    expect(Math.abs(x-pierAxis)+9).toBeLessThan(lookout.half);
    expect(y-10).toBeGreaterThan(lookout.top);
    expect(directions(pierAxis*2,1184*2,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
  }
  for(let y=1184;y<=pierEnd;y+=4)expect(network.walkable(pierAxis/4,y/4)).toBe(true);
});

it('aligns the twelve beach counters with reachable aisle cells and keeps the gates open',async()=>{
  const {beachCounters}=await import('./quayMarket');
  expect(new Set(beachCounters.flat().map(s=>s.goods)).size).toBe(12);
  for(const [i,row] of beachCounters.entries()){
    expect(row).toHaveLength(3);
    for(const {x,y,scale} of row){
      expect(Math.abs(x-marketSites[i])+18*scale).toBeLessThan(74);
      expect(y+4*scale).toBeLessThan(marketAisle-8);
      const u=Math.round(x/4);
      expect(network.walkable(u,marketAisle/4)).toBe(true);
      expect(directions(pierAxis*2,pierEnd*2,u*8,marketAisle*2).slice(-2)).toEqual([u*8,marketAisle*2]);
    }
  }
});

it('separates beach spectators, loungers, rescue chairs and promenade paving',async()=>{
  const {sunbeds,rescuePosts,volleyCourts,volleyLayout}=await import('./southBeachPlan');
  const {originX,scaleX}=volleyLayout;
  expect(volleyCourts).toHaveLength(4);
  expect((originX-volleyLayout.fanX)*scaleX).toBeGreaterThan(40);
  const scoreY=volleyLayout.y-volleyLayout.originY+volleyLayout.boardY;
  expect(scoreY-7).toBeGreaterThan(1184+16);
  expect(scoreY+10).toBeLessThan(volleyLayout.y-67);
  expect(sunbeds.length).toBeGreaterThan(20);
  for(const {x,y} of sunbeds){
    expect(y+15).toBeLessThan(surfY(x)-35);
    for(const court of volleyCourts){
      expect(Math.abs(x-court)).toBeGreaterThan(60);
      const spectator=court+(volleyLayout.fanX-originX)*scaleX;
      expect(Math.abs(x-spectator)).toBeGreaterThan(19);
    }
    for(const post of rescuePosts)
      if(Math.abs(x-post)<30)expect(y-25).toBeGreaterThan(1244);
  }
});

it('links the surf racks to the pier between piles, above the wet sand',async()=>{
  const {surfBays,surfLanding,volleyCourts,volleyLayout}=await import('./southBeachPlan');
  const {beachLanternPosts}=await import('./southBeach');
  const {jettyPosts}=await import('./gardenWater');
  const {benches}=await import('./harbor');
  const {aisle,front,half}=surfLanding;
  const posts=jettyPosts(1198,front);
  expect(posts.slice(-2)).toEqual([aisle-6,aisle+10]);
  expect(beachLanternPosts.every(y=>Math.abs(y-aisle)>14)).toBe(true);
  for(let x=pierAxis-half;x<=pierAxis+half;x++)
    expect(waveLine.every(p=>Math.hypot(p.x-x,p.y-front)>23)).toBe(true);
  for(const {seat:[x,y],racks,side} of surfBays){
    expect(benches).toContainEqual([x*2,y*2]);
    expect(directions(pierAxis*2,1184*2,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
    for(let d=0;d<=128;d+=4)expect(network.walkable((pierAxis+side*d)/4,aisle/4)).toBe(true);
    for(const u of racks){
      expect(Math.abs(u-x)).toBeGreaterThanOrEqual(32);
      for(const court of volleyCourts)
        if(Math.abs(u-court)<64)expect(aisle-14-32).toBeGreaterThan(volleyLayout.y+74);
    }
  }
});

it('keeps dune planting clear of the landing, pool and breaking waves',async()=>{
  const {duneMargins}=await import('./southBeachPlan');
  const {tidePool}=await import('./resortCove');
  const {track}=await import('./streetTrack');
  const edges=[...track(tidePool),...waveLine];
  expect(duneMargins.some(p=>p.x<4240)).toBe(true);
  expect(duneMargins.some(p=>p.x>4500)).toBe(true);
  for(const {x,y} of duneMargins){
    expect(edges.every(p=>Math.hypot(p.x-x,p.y-y)>22)).toBe(true);
  }
});

it('routes to all market chairs from the pier without crossing a tabletop',async()=>{
  const {cafeSeats,cafeTables}=await import('./southBeachPlan');
  const {benches}=await import('./harbor');
  expect(new Set(cafeSeats.map(p=>p.join(','))).size).toBe(24);
  for(const chair of cafeSeats){
    expect(benches).toContain(chair);
    expect(directions(pierAxis*2,pierEnd*2,...chair).slice(-2)).toEqual(chair);
  }
  for(const {x,y} of cafeTables.flat()){
    for(let dx=-8;dx<=8;dx+=4)expect(network.walkable((x+dx)/4,y/4)).toBe(false);
  }
});

it('keeps hedges and fence posts inside the sand strips on both sides of each ramp',async()=>{
  const {marketHedges}=await import('./southBeachPlan');
  const {lightSites}=await import('./nightNetwork');
  const lights=lightSites();
  expect(marketHedges).toHaveLength(16);
  for(const {x,start,end,gate,centre} of marketHedges){
    expect(Math.abs(x-gate)-6).toBeGreaterThan(15);
    expect(Math.abs(x-centre)-6).toBeGreaterThan(76);
    expect(end+5<marketAisle-8 || start-8>marketAisle+8).toBe(true);
    expect(lights.some(p=>Math.abs(p.x-x)<9 && p.y>=start-8 && p.y-10<=end+5)).toBe(false);
  }
});

it('routes spectators to both benches at every court without entering play or the scoreboard',async()=>{
  const {courtLandings,courtSeats,volleyLayout}=await import('./southBeachPlan');
  const {benches}=await import('./harbor');
  const {chooseBench}=await import('./map');
  const {lightSites}=await import('./nightNetwork');
  const lamps=lightSites();
  const {boardX,originX,scaleX,y}=volleyLayout;
  expect(courtLandings).toHaveLength(4);
  expect(courtSeats).toHaveLength(8);
  for(const deck of courtLandings){
    expect(deck.x-deck.half-3).toBeGreaterThan(deck.court+(boardX-originX)*scaleX+13);
    expect(deck.top+29).toBeLessThan(y-72);
    expect(lamps.some(p=>Math.abs(p.x-deck.x)<deck.half+4 && p.y>=deck.top)).toBe(false);
    expect(lamps.some(p=>Math.abs(p.x-deck.x)<12 && p.y>=1184 && p.y<deck.top)).toBe(false);
    for(const [x,v] of deck.seats){
      expect(deck.lights.every(([u])=>Math.abs(x-u)>10)).toBe(true);
      const path=directions(deck.x*2,1184*2,x*2,v*2);
      expect(path.slice(-2)).toEqual([x*2,v*2]);
      expect(path.every((n,i)=>i%2?n<=v*2:Math.abs(n-2*deck.x)<deck.half*2)).toBe(true);
    }
  }
  for(const bench of courtSeats){
    expect(benches).toContain(bench);
    const first=chooseBench([bench],[],undefined,0)!;
    expect(chooseBench([bench],[first],undefined,0)?.side).toBe(-first.side);
  }
});

it('reaches each individual sunbed from the promenade without crossing other seats',async()=>{
  const {loungerRows,loungerSeats,singleFacing,sunbeds,volleyCourts}=await import('./southBeachPlan');
  const {benches}=await import('./harbor');
  const {chooseBench}=await import('./map');
  const {lightSites}=await import('./nightNetwork');
  const lamps=lightSites();
  const keys=new Set(loungerSeats.map(p=>p.join(',')));
  expect(keys.size).toBe(2*sunbeds.length);
  for(const {x,canopyLimit} of sunbeds){
    expect(canopyLimit).toBeGreaterThanOrEqual(14);
    expect(loungerRows.every(g=>Math.abs(g.lane-x)>5+canopyLimit)).toBe(true);
  }
  for(const seat of loungerSeats){
    expect(benches).toContain(seat);
    expect(singleFacing.get(seat)).toBe('down');
    const guest=chooseBench([seat],[],undefined,0)!;
    expect(guest.side).toBe(0);
    expect(chooseBench([seat],[guest],undefined,0)).toBeUndefined();
  }
  for(const {lane,bottom,rows} of loungerRows){
    expect(lamps.every(p=>p.y<1184||Math.abs(p.x-lane)>9)).toBe(true);
    expect(volleyCourts.every(x=>Math.abs(x-lane)>=44)).toBe(true);
    expect(bottom+26).toBeLessThan(surfY(lane));
    for(const {seats} of rows)for(const [x,y] of seats){
      const path=directions(lane*2,1184*2,x*2,y*2);
      expect(path.slice(-2)).toEqual([x*2,y*2]);
      for(let i=0;i<path.length-2;i+=2)
        expect(keys.has(path[i]+','+path[i+1])).toBe(false);
    }
  }
});

it('links all ten east bend loungers to the curved walk without crossing vegetation or wet sand',async()=>{
  const {duneAisles,duneSeats,duneLights,singleFacing}=await import('./southBeachPlan');
  const {benches}=await import('./harbor');
  const {chooseBench}=await import('./map');
  expect(duneSeats).toHaveLength(10);
  expect(duneAisles.filter(g=>g.mat)).toHaveLength(4);
  for(const seat of duneSeats){
    expect(benches).toContain(seat);
    expect(singleFacing.get(seat)).toBe('down');
    const guest=chooseBench([seat],[],undefined,0)!;
    expect(chooseBench([seat],[guest],undefined,0)).toBeUndefined();
    for(const start of [[5912,192],[5640,1016]]){
      const path=directions(start[0]*2,start[1]*2,...seat);
      expect(path.slice(-2)).toEqual(seat);
      for(let i=0;i<path.length-2;i+=2)
        expect(duneSeats.some(([x,y])=>path[i]===x && path[i+1]===y)).toBe(false);
    }
  }
  for(const {trail} of duneAisles){
    const points=track('M'+trail.slice(0,2).join(' ')+trail.slice(2).map((u,i)=>(i%2?' ':' L')+u).join(''));
    for(const {x,y} of points){
      const tag=x.toFixed(1)+','+y.toFixed(1);
      expect(duneLights.every(([u,v])=>Math.hypot(u-x,v-y)>11),tag).toBe(true);
      expect(dunePalms.every(p=>Math.hypot(p.x-x,p.y-y)>p.h*.72+5),tag).toBe(true);
      expect(dunePalms.every(p=>Math.hypot(p.x-x,p.y+p.h-y)>13),tag).toBe(true);
      expect(waveLine.every(p=>Math.hypot(p.x-x,p.y-y)>29),tag).toBe(true);
    }
  }
});

it('joins the cape and dune on the same shoreline with palms rooted above high water',async()=>{
  const {capeBank,capeTufts,capeStart,eastCape,eastTide,palmFeet}=await import('./southBeachPlan');
  const {districtShore}=await import('./expansion');
  const {seaPaving,eastLimit}=await import('./stadiumPlan');
  expect(districtShore).toContain(eastCape+eastTide);
  const cape=track(capeStart+eastCape);
  expect(Math.abs(cape.at(-1)!.angle-Math.PI/2)).toBeLessThan(.03);
  expect(Math.abs(waveLine[0].ny)).toBeLessThan(.03);
  const pavement=track(seaPaving);
  for(const [i,p] of capeBank.entries()){
    if(i)expect(p.width).toBeGreaterThanOrEqual(capeBank[i-1].width);
  }
  for(const p of capeTufts){
    expect(pavement.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>20)).toBe(true);
  }
  for(const {x,y,h} of palmFeet){
    expect(waveLine.every(p=>Math.hypot(p.x-x,p.y-y)>23+13*h/36),[x,y].join(',')).toBe(true);
  }
  expect(waveLine.every(p=>p.x+29*p.nx<eastLimit)).toBe(true);
});

it('turns smoothly from the dune coast onto the south strand',async()=>{
  const {surfEast,beachLine}=await import('./southBeachPlan');
  const shore=track(beachLine);
  for(const [x,y] of [[5952,636],[surfEast,surfY(surfEast)]]){
    const i=shore.findIndex(p=>Math.hypot(p.x-x,p.y-y)<1);
    expect(i).toBeGreaterThan(6);
    expect(Math.abs(shore[i-4].angle-shore[i+4].angle)).toBeLessThan(.065);
  }
});

it('reserves the full walking surface and the ends of the dune approaches',async()=>{
  const {duneGrassFits,duneAisles,duneLights,dunePaving}=await import('./southBeachPlan');
  for(const line of [dunePaving,...duneAisles.map(a=>a.trail)]){
    for(let i=2;i<line.length;i+=2){
      const x=line[i],y=line[i+1];
      expect(duneGrassFits(x+16,y)).toBe(false);
      expect(duneGrassFits((x+line[i-2])/2,(y+line[i-1])/2)).toBe(false);
    }
  }
  for(const [x,y] of duneLights)expect(duneGrassFits(x,y)).toBe(false);
  expect(duneGrassFits(5840,996)).toBe(true);
});

it('lines up the lookout piles with the deck corners and the walking axis',async()=>{
  const {lookoutPiles,lookout,pierOutline}=await import('./southBeachPlan');
  const outline=track(pierOutline);
  expect(lookoutPiles).toHaveLength(7);
  expect(lookoutPiles[3]).toBe(pierAxis);
  for(const x of lookoutPiles){
    expect(outline.some(p=>p.x===x && p.y===lookout.bottom)).toBe(true);
    expect(surfY(x)).toBeLessThan(lookout.top);
  }
});

it('carries unbroken high water past the northern terrace into the dune coast',async()=>{
  const {northTide}=await import('./southBeachPlan');
  const {seaPaving,eastLimit}=await import('./stadiumPlan');
  const path=track(seaPaving);
  for(const [x,y] of [[96,-570],[112,-696],[2072,-1124],[2540,-1340],[4564,-184]]){
    expect(northTide.filter(p=>p.x===x && p.y===y && p.fade===1)).toHaveLength(1);
  }
  const joint=northTide.length-1;
  expect(tideLine[joint]).toBe(waveLine[0]);
  expect(tideLine.filter(p=>p.step===0)).toHaveLength(1);
  let minTurn=1,clearance=Infinity;
  for(let i=1;i<=joint+10;i++){
    const p=tideLine[i],prev=tideLine[i-1];
    minTurn=Math.min(minTurn,p.nx*prev.nx+p.ny*prev.ny);
    expect(Math.hypot(p.x-prev.x,p.y-prev.y)).toBeCloseTo(3,1);
    expect(p.x+29*p.nx).toBeLessThan(eastLimit);
    if(i>32)expect(p.fade).toBe(1);
    for(const q of path)clearance=Math.min(clearance,Math.hypot(q.x-p.x,q.y-p.y));
  }
  expect(minTurn).toBeGreaterThan(.99);
  expect(clearance).toBeGreaterThan(18);
});

it('keeps the curved promenade on the pedestrian grid and its four junctions pinned',async()=>{
  const {seaPaving,seaWalk,seaTerrace,lakeCrossings}=await import('./stadiumPlan');
  const path=track(seaPaving);
  for(let i=0;i<seaWalk.length;i+=2){
    const x=seaWalk[i],y=seaWalk[i+1];
    const distance=Math.min(...path.map(p=>Math.hypot(p.x-x,p.y-y)));
    const pinned=lakeCrossings.includes(x)||x===seaTerrace.west||x===seaTerrace.east;
    expect(distance,[x,y].join(',')).toBeLessThan(pinned?1:6);
  }
});

it('keeps the outer shelf advancing through the western inlet',()=>{
  const west=tideLine.filter(p=>p.x<110 && p.y> -570);
  expect(west.length).toBeGreaterThan(400);
  for(let i=1;i<west.length;i++){
    const a=west[i-1],b=west[i];
    const dx=b.x-a.x,dy=b.y-a.y;
    const ux=dx+31*(b.nx*b.spread-a.nx*a.spread);
    const uy=dy+31*(b.ny*b.spread-a.ny*a.spread);
    expect(dx*ux+dy*uy).toBeGreaterThan(0);
  }
});

it('routes to all resort and fishing cove places without walking through another seat',async()=>{
  const {resortSeats,resortPaths,resortAisles}=await import('./resortAccess');
  const {benches,walking}=await import('./harbor');
  const {singleFacing}=await import('./southBeachPlan');
  const {chooseBench}=await import('./map');
  const occupied=new Set(resortSeats.map(s=>s.join()));
  expect(occupied.size).toBe(80);
  for(const line of resortPaths)for(const n of line)expect(n%4).toBe(0);
  for(const {seats,dining} of resortAisles)for(const [i,seat] of seats.entries()){
    expect(benches).toContain(seat);
    expect(singleFacing.get(seat)).toBe(dining?(i?'left':'right'):'down');
    const guest=chooseBench([seat],[],undefined,0)!;
    expect(guest.side).toBe(0);
    expect(chooseBench([seat],[guest],undefined,0)).toBeUndefined();
    for(const start of [[3576,816],[4384,1076]]){
      const path=directions(start[0]*2,start[1]*2,...seat);
      expect(path.slice(-2),seat.join()).toEqual(seat);
      for(let j=0;j<path.length-2;j+=2){
        const point=path[j]+','+path[j+1];
        if(occupied.has(point))throw Error('Through '+point+' to '+seat);
      }
    }
  }
  for(let y=872;y<=1076;y+=4)for(const x of [4380,4384,4388])
    expect(walking.walkable(x/4,y/4)).toBe(true);
});

it('connects each market table aisle directly to both local spectator benches',async()=>{
  const {courtLandings,marketExits,cafeTables,promenadeY}=await import('./southBeachPlan');
  const {lightSites}=await import('./nightNetwork');
  const lamps=lightSites();
  expect(marketExits.flat()).toHaveLength(8);
  for(const [i,row] of marketExits.entries())for(const gate of row){
    for(const table of cafeTables[i])expect(Math.abs(table.x-gate.x)).toBeGreaterThan(12+4+gate.width/2);
    expect(lamps.some(p=>Math.abs(p.x-gate.x)<gate.width/2+4 &&
      p.y>=gate.start-4 && p.y-12<=gate.end)).toBe(false);
    for(const [x,y] of courtLandings[i].seats){
      const path=directions(2*gate.x,marketAisle*2,2*x,2*y);
      expect(path.slice(-2)).toEqual([2*x,2*y]);
      // No detour back to a side gate or through a table.
      for(let j=0;j<path.length;j+=2){
        if(path[j+1]<2*(promenadeY-4))expect(path[j]).toBe(2*gate.x);
        expect(path[j+1]).toBeLessThanOrEqual(2*y);
      }
    }
  }
});

it('keeps three continuous walking lanes at the trading aisle, promenade and court mouths',async()=>{
  const {courtLandings,promenadeY}=await import('./southBeachPlan');
  const {walking}=await import('./harbor');
  for(const d of [-4,0,4]){
    for(const y of [marketAisle,promenadeY])for(let x=sandGates[0];x<=sandGates.at(-1)!;x+=4)
      expect(walking.walkable(x/4,(y+d)/4)).toBe(true);
    for(const {x,top} of courtLandings)for(let y=promenadeY;y<=top+4;y+=4)
      expect(walking.walkable((x+d)/4,y/4)).toBe(true);
    for(const x of sandGates)for(let y=1016;y<=promenadeY;y+=4)
      expect(walking.walkable((x+d)/4,y/4)).toBe(true);
  }
});

it('approaches all sixteen spectator positions from behind without crossing a seated neighbour',async()=>{
  const {courtSeats}=await import('./southBeachPlan');
  const {seatApproach,chooseBench}=await import('./map');
  const {walking}=await import('./harbor');
  for(const bench of courtSeats){
    const first=chooseBench([bench],[],undefined,0)!;
    for(const place of [first,chooseBench([bench],[first],undefined,0)!]){
      const x=bench[0]+place.side*8;
      const goal=seatApproach(place,walking);
      expect(goal).toEqual([x,bench[1]]);
      const path=directions(x,bench[1]-32,...goal);
      expect(path.slice(-2)).toEqual(goal);
      expect(path.every((v,i)=>i%2 || v===x)).toBe(true);
    }
  }
});

it('links the two inner mats to the surf decks on dry sand without backtracking',async()=>{
  const {surfBays,surfLanding,loungerRows}=await import('./southBeachPlan');
  for(const {link,seat,side} of surfBays){
    const row=loungerRows[side<0?1:2];
    expect(link.slice(0,2)).toEqual([row.lane,row.bottom]);
    expect(row.bottom-5-row.rows.at(-1)!.y-15).toBeGreaterThanOrEqual(4);
    expect(link.slice(-2)).toEqual([pierAxis+side*surfLanding.half,surfLanding.aisle]);
    for(let i=2;i<link.length;i+=2){
      const dx=link[i]-link[i-2],dy=link[i+1]-link[i-1];
      for(let j=0;j<=Math.abs(dx)+Math.abs(dy);j++){
        const x=link[i-2]+j*Math.sign(dx),y=link[i-1]+j*Math.sign(dy);
        // Include the five-unit shoulder, even at a concave stretch of coast.
        expect(waveLine.some(p=>Math.abs(p.x-x)<28 && Math.hypot(p.x-x,p.y-y)<28),[x,y].join()).toBe(false);
      }
    }
    const route=directions(row.lane*2,row.bottom*2,seat[0]*2,seat[1]*2);
    expect(route.slice(-2)).toEqual(seat.map(v=>v*2));
    expect(route.every((n,i)=>i%2?n>=row.bottom*2:(n/2-pierAxis)*side>0)).toBe(true);
  }
});

it('provides clear routes to both halves of each surf and lookout bench and three paths along the pier',async()=>{
  const {lookoutSeats,surfBays,surfLanding,promenadeY}=await import('./southBeachPlan');
  const {walking}=await import('./harbor');
  const {seatApproach}=await import('./map');
  for(let y=promenadeY;y<=pierEnd;y+=4)for(const d of [-4,0,4])
    expect(walking.walkable((pierAxis+d)/4,y/4)).toBe(true);
  for(const [x,y] of [...lookoutSeats,...surfBays.map(b=>b.seat)]){
    for(const side of [-1,1] as const){
      const bench=[x*2,y*2] as const;
      const goal=seatApproach({bench,side},walking);
      expect(goal).toEqual([bench[0]+side*8,bench[1]]);
      const aisle=y>surfLanding.front?pierEnd-4:surfLanding.aisle;
      const path=directions(goal[0],aisle*2,...goal);
      expect(path.slice(-2)).toEqual(goal);
      expect(path.every((n,i)=>i%2||n===goal[0])).toBe(true);
    }
  }
});

it('keeps the continuous dune mat clear of planted banks, lights, loungers and high water',async()=>{
  const {duneLoop,duneLanterns,duneLights,duneGrassFits}=await import('./southBeachPlan');
  const line=track('M'+duneLoop.slice(0,2).join(' ')+duneLoop.slice(2).map((u,i)=>(i%2?' ':' L')+u).join(''));
  for(const {x,y} of line){
    const tag=x.toFixed(1)+','+y.toFixed(1);
    expect(duneGrassFits(x,y),tag).toBe(false);
    expect(waveLine.every(p=>Math.abs(p.x-x)>29||Math.hypot(p.x-x,p.y-y)>29),tag).toBe(true);
    for(const [u,v] of [...duneLanterns,...duneLights])
      expect(Math.hypot(u-x,Math.max(0,y-v,v-11-y)),tag).toBeGreaterThan(8);
    for(const shade of duneShades){
      expect(Math.hypot(Math.max(0,Math.abs(shade.x-x)-13),Math.max(0,shade.y-8-y,y-shade.y-15)),tag).toBeGreaterThan(5);
    }
  }
});

it('fits the parkway hedge and fence ends between the two curbs',async()=>{
  const {duneVerge,dunePaving}=await import('./southBeachPlan');
  const path=track('M'+dunePaving.slice(0,2).join(' ')+dunePaving.slice(2).map((u,i)=>(i%2?' ':' L')+u).join(''));
  for(const [x,y,u,v] of duneVerge){
    for(const pt of track('M'+x+' '+y+' L'+u+' '+v)){
      expect(pt.x-5552).toBeGreaterThan(30);
      expect(path.every(p=>Math.hypot(p.x-pt.x,p.y-pt.y)>17)).toBe(true);
    }
    expect(path.every(p=>Math.hypot(p.x-u,p.y-v-5)>18)).toBe(true);
  }
});

it('links the dune landing to the market and all ten loungers with independent bench approaches',async()=>{
  const {duneDeck,duneBenches,duneSeats,duneLoop}=await import('./southBeachPlan');
  const {walking,benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  for(let i=0;i<duneLoop.length;i+=2)
    expect(walking.walkable(duneLoop[i]/4,duneLoop[i+1]/4)).toBe(true);
  for(const [x,y] of duneBenches){
    const bench=benches.find(([u,v])=>u===2*x && v===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+8*side,y*2]);
      const path=directions(5640*2,1016*2,...target);
      expect(path.slice(-2)).toEqual(target);
    }
  }
  for(const seat of duneSeats){
    const path=directions(duneDeck.x*2,duneDeck.entry*2,...seat);
    expect(path.slice(-2)).toEqual(seat);
    for(let i=0;i<path.length-2;i+=2)
      expect(duneSeats.some(([x,y])=>x===path[i]&&y===path[i+1])).toBe(false);
  }
});

it('keeps the headland rail inland and both bench approaches on the level promenade',async()=>{
  const {capeLookout:deck,seaTerrace,lakeCrossings}=await import('./stadiumPlan');
  const {walking,benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  const bank=tideLine.filter(p=>p.x>=deck.left-20 && p.x<=deck.right+20 && p.y<0);
  expect(bank.length).toBeGreaterThan(20);
  for(const p of bank)expect(p.y).toBeLessThan(deck.back-8);
  for(const [x,y] of [...deck.seats,...seaTerrace.seats]){
    const bench=benches.find(([u,v])=>u===2*x && v===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+8*side,y*2]);
      for(const [u,v] of [[lakeCrossings[1],352],[5896,224]])
        expect(directions(2*u,2*v,...target).slice(-2)).toEqual(target);
    }
  }
});

it('lights the entire sea walk from outside the paving and keeps lanterns inland',async()=>{
  const {seaPaving,promenadeLights}=await import('./stadiumPlan');
  const {lightSites}=await import('./nightNetwork');
  const sites=lightSites();
  const walk=track(seaPaving);
  for(const [x,y] of promenadeLights){
    const tag=x+','+y;
    expect(sites.some(p=>p.x===x && p.y===y),tag).toBe(true);
    expect(Math.min(...walk.map(p=>Math.hypot(x-p.x,y-p.y))),tag).toBeGreaterThan(17);
    expect(tideLine.every(p=>Math.abs(p.x-x)>6||p.y<y-13||p.y>y+6),tag).toBe(true);
  }
});

it('keeps the paired promenade gardens clear of paving, road, and light posts',async()=>{
  const {seaPaving,promenadeBeds,promenadeGroves}=await import('./stadiumPlan');
  const {lakeRoad}=await import('./expansion');
  const {lightSites}=await import('./nightNetwork');
  const curb=track(lakeRoad),walk=track(seaPaving),sites=lightSites();
  for(const [a,b,u,v] of promenadeGroves){
    const distance=(p:{x:number;y:number})=>Math.hypot(Math.max(0,a-p.x,p.x-u),Math.max(0,b-p.y,p.y-v));
    expect(Math.min(...walk.map(distance)),String(a)).toBeGreaterThan(15);
    expect(Math.min(...curb.map(distance)),String(a)).toBeGreaterThan(26);
  }
  for(const {x,y} of promenadeBeds){
    const distance=(p:{x:number;y:number})=>Math.hypot(Math.max(0,Math.abs(p.x-x)-44),Math.max(0,y-12-p.y,p.y-y-8));
    expect(Math.min(...walk.map(distance))).toBeGreaterThan(15);
    expect(Math.min(...curb.map(distance))).toBeGreaterThan(26);
    expect(sites.every(p=>Math.abs(p.x-x)>48||p.y<y-16||p.y>y+21)).toBe(true);
  }
});

it('carries all three passing lanes across the park roads to the boardwalk',async()=>{
  const {parkWalks,parkRoads,marketEntry,promenadeY,parkLanterns}=await import('./southBeachPlan');
  const {campusZebras}=await import('./campusMarkings');
  const {lightSites}=await import('./nightNetwork');
  const posts=lightSites();
  expect(parkLanterns).toHaveLength(12);
  for(const x of crossings){
    for(const y of parkRoads){
      expect(campusZebras).toContainEqual({x,y,vertical:false});
      for(let offset=-12;offset<=12;offset+=4)
        expect(network.walkable((x+offset)/4,y/4)).toBe(Math.abs(offset)<=4);
      expect(parkLanterns.filter(([a,b])=>Math.abs(a-x)<24 && Math.abs(b-y)<28)).toHaveLength(2);
    }
    for(const d of [-4,0,4]){
      for(let y=740;y<=promenadeY;y+=4)
        expect(network.walkable((x+d)/4,y/4),[x+d,y].join()).toBe(true);
      const path=directions(2*(x+d),1480,2*(x+d),2*promenadeY);
      expect(path.slice(-2)).toEqual([2*(x+d),2*promenadeY]);
      expect(path.every((v,i)=>i%2===1||v===2*(x+d))).toBe(true);
    }
    expect(posts.filter(p=>Math.abs(p.x-x)<10 && p.y>=740 && p.y<=marketEntry)).toEqual([]);
  }
  for(const y of parkWalks)for(const d of [-4,0,4])
    for(let x=crossings[0];x<=crossings[2];x+=4)expect(network.walkable(x/4,(y+d)/4)).toBe(true);
});

it('reaches either half of all four market entrance benches without crossing a seated neighbour',async()=>{
  const {entrySeats,marketEntry}=await import('./southBeachPlan');
  const {walking,benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  expect(entrySeats).toHaveLength(4);
  for(const [x,y] of entrySeats){
    const bench=benches.find(([a,b])=>a===2*x&&b===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+side*8,y*2]);
      const path=directions(target[0],marketEntry*2,...target);
      expect(path.slice(-2)).toEqual(target);
      expect(path.every((v,i)=>i%2===1||v===target[0])).toBe(true);
    }
  }
});

it('links the two outer markets to the cove and dune landing without traversing seats',async()=>{
  const {coveRunner,coveBranch,resortSeats}=await import('./resortAccess');
  const {duneReturnWalk,duneBenches,duneDeck,marketEntry,outerLamps}=await import('./southBeachPlan');
  const {walking}=await import('./harbor');
  const occupied=new Set(resortSeats.map(p=>p.join()));
  for(const [x,y] of duneBenches)for(const d of [-4,0,4])occupied.add([2*(x+d),2*y].join());
  for(const line of [coveRunner,coveBranch,duneReturnWalk]){
    for(let i=0;i<line.length;i+=2)expect(walking.walkable(line[i]/4,line[i+1]/4)).toBe(true);
  }
  for(const [x,y,gate,via] of [[4464,872,4760,960],[duneDeck.x,duneDeck.entry,5640,duneDeck.front]]){
    const path=directions(x*2,y*2,gate*2,marketAisle*2);
    expect(path.slice(-2)).toEqual([gate*2,marketAisle*2]);
    expect(path.some((n,i)=>i%2===1&&n===2*via)).toBe(true);
    for(let i=0;i<path.length;i+=2){
      const u=path[i],v=path[i+1];
      expect(occupied.has([u,v].join())).toBe(false);
      expect(outerLamps.every(([a,b])=>Math.hypot(a-u/2,b-v/2)>6)).toBe(true);
    }
    for(const d of [-4,0,4])expect(walking.walkable((gate+d)/4,marketEntry/4)).toBe(true);
  }
});

it('crosses the fishing pier through the open rails from both sides of the cove',async()=>{
  const {fishingCrossing,fishingGate,fishingMats,fishingLights,resortSeats}=await import('./resortAccess');
  const {fishingPier:[axis]}=await import('./resortLayout');
  const {walking}=await import('./harbor');
  for(const mat of fishingMats){
    for(let i=2;i<mat.length;i+=2){
      const x=mat[i-2],y=mat[i-1],dx=mat[i]-x,dy=mat[i+1]-y;
      const steps=Math.max(Math.abs(dx),Math.abs(dy))/4;
      for(let j=0;j<=steps;j++){
        const a=x+dx*j/steps,b=y+dy*j/steps;
        expect(walking.walkable(a/4,b/4),[a,b].join()).toBe(true);
        expect(fishingLights.every(([u,v])=>Math.hypot(u-a,v-b)>8)).toBe(true);
        expect(resortSeats.every(([u,v])=>Math.hypot(u/2-a,v/2-b)>6)).toBe(true);
      }
    }
  }
  for(const [x,y] of [fishingCrossing.slice(0,2),fishingCrossing.slice(-2)]){
    const path=directions(x*2,y*2,axis*2,2016);
    expect(path.slice(-2)).toEqual([axis*2,2016]);
    expect(path.some((n,i)=>i%2===1&&n===2*fishingGate&&Math.abs(path[i-1]/2-axis)<=12)).toBe(true);
  }
});

it('opens the dining gate toward the cove and keeps return lanes on timber',async()=>{
  const {terrace,resortLot,shoreLoops,shoreY,pierX,swimMarkers,beachTide}=await import('./resortLayout');
  const {resortDeck}=await import('./expansion');
  const {sideRails}=await import('./resortWalk');
  const {resortSeats,resortAisles}=await import('./resortAccess');
  const {walking}=await import('./harbor');
  const [centre,base,w,h]=resortLot,left=centre-w/2,top=base-h;
  const gate=top+terrace.aisle;
  expect(sideRails.some(r=>r.edge===resortDeck.right-8&&r.from-7<=gate+8&&r.to>=gate-8)).toBe(false);
  for(let x=left+pierX;x<=resortDeck.right;x+=4)expect(walking.walkable(x/4,gate/4)).toBe(true);
  for(const [x,edge] of shoreLoops)for(const d of [-4,0,4]){
    for(let i=Math.min(x+d,edge);i<=Math.max(x+d,edge);i+=4)
      expect(walking.walkable((left+i)/4,(top+shoreY+d)/4)).toBe(true);
  }
  for(const d of [-4,0,4])for(let y=gate;y<=base;y+=4)
    expect(walking.walkable((left+pierX+d)/4,y/4)).toBe(true);
  for(const x of swimMarkers)expect(beachTide(x,w)).toBeLessThan(305);
  const occupied=new Set(resortSeats.map(p=>p.join()));
  const chairs=resortAisles.filter(a=>a.dining).flatMap(a=>a.seats);
  expect(chairs).toHaveLength(8);
  for(const seat of chairs){
    const path=directions(resortDeck.right*2,gate*2,...seat);
    expect(path.slice(-2)).toEqual(seat);
    for(let i=0;i<path.length-2;i+=2)expect(occupied.has(path.slice(i,i+2).join())).toBe(false);
  }
});

it('reserves both sides of each promenade bench without blocking the shops or tram',async()=>{
  const {promenadeBenches}=await import('./resortAccess');
  const {beachGates,resortDeck}=await import('./expansion');
  const {throughTramStops}=await import('./throughTram');
  const {chooseBench,seatApproach}=await import('./map');
  const {walking,benches}=await import('./harbor');
  const [stop,y]=throughTramStops[3];
  const occupied=new Set<string>();
  expect(promenadeBenches).toHaveLength(20);
  for(const bench of promenadeBenches){
    expect(benches).toContain(bench);
    const a=chooseBench([bench],[],undefined,0)!;
    const b=chooseBench([bench],[a],undefined,0)!;
    expect(chooseBench([bench],[a,b],undefined,0)).toBeUndefined();
    for(const seat of [a,b]){
      const target=seatApproach(seat,walking);
      expect(target).toEqual([bench[0]+seat.side*8,bench[1]]);
      occupied.add(target.join());
      expect(directions(stop*2,y*2,...target).slice(-2)).toEqual(target);
    }
  }
  expect(occupied.size).toBe(40);
  for(const gate of beachGates){
    const path=directions(stop*2,y*2,gate.x*2,gate.y*2);
    expect(path.slice(-4)).toEqual([gate.x*2,gate.y*2+8,gate.x*2,gate.y*2]);
    for(let i=0;i<path.length;i+=2)expect(occupied.has(path.slice(i,i+2).join())).toBe(false);
  }
  for(let x=resortDeck.left+4;x<=stop;x+=4)expect(walking.walkable(x/4,y/4-1)).toBe(true);
});

it('enters each outside café chair from its side street without crossing a hedge or another seat',async()=>{
  const {cafeAisle,cafeTables,marketHedges,marketLanding}=await import('./southBeachPlan');
  const {lightSites}=await import('./nightNetwork');
  const lamps=lightSites();
  for(const {start,end} of marketHedges)
    expect(end+5<marketLanding.top||start-8>marketLanding.bottom).toBe(true);
  for(const [i,x] of marketSites.entries())for(const side of [-1,1]){
    const gate=sandGates[side<0?i:i+1];
    const outer=x+side*68;
    const table=cafeTables[i][side<0?0:2];
    for(const dy of [-4,0,4])for(let u=gate;u!==outer;u-=side*4)
      expect(network.walkable(u/4,(cafeAisle+dy)/4)).toBe(true);
    expect(lamps.some(p=>Math.abs(p.x-gate)<16&&p.y>=marketLanding.top&&p.y-10<=marketLanding.bottom)).toBe(false);
    const chair=[2*(table.x+side*12),2*table.y];
    const back=directions(chair[0],chair[1],2*gate,2*cafeAisle);
    expect(back.slice(-2)).toEqual([2*gate,2*cafeAisle]);
    const path=directions(2*gate,2*cafeAisle,chair[0],chair[1]);
    expect(path.slice(-2)).toEqual(chair);
    for(let k=0;k<path.length;k+=2){
      expect(path[k+1]/2).toBeGreaterThanOrEqual(cafeAisle-4);
      expect(side*(path[k]/2-x)).toBeGreaterThanOrEqual(60);
    }
  }
});

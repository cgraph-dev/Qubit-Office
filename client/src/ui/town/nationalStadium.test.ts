import {groundPitch} from '../../art/town/projection';
import {expect,it} from 'vitest';
import {planMetres} from '../../art/town/cityScale';
import {airfieldTop,terminalSpan,terminalGate} from './terminalPlan';
import {stadiumScale,ringSouth} from './stadiumPlan';
import {arena,goalMouth,scorePanel,trackPoint,trackWorkout,onOval,grandstand,stadiumSeatAt} from './nationalStadium';
import {directions,lots} from './harbor';

it('retains the school sports lots and provides a separate full-size pitch',()=>{
  expect(lots.football).toEqual([7528,1344,400,272]);
  expect(lots.court).toEqual([7112,1344,328,272]);
  expect(lots.pool).toEqual([7960,1336,400,264]);
  expect(arena.length).toBe(planMetres(105));
  expect(arena.width).toBe(planMetres(68));
  expect(Math.hypot((arena.length-arena.straight)/2,arena.width/2)).toBeLessThan(arena.radius);
  expect((2*arena.straight+2*Math.PI*(arena.radius+planMetres(.3)))/planMetres(1)).toBeCloseTo(400,1);
});
it('keeps runners on their own lanes across bends and the lap join',()=>{
  for(let i=0;i<8;i++){
    const r=arena.radius+(i+.5)*arena.lane;
    const lap=2*(arena.straight+Math.PI*r);
    for(let d=0;d<lap;d+=3){
      const a=onOval(d,r),b=onOval(d+3,r);
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeCloseTo(3,3);
    }
  }
});
it('routes from the terminal to the stadium entrance and the new jetty',()=>{
  for(const [x,y] of [[5200,740],[4384,1076],[5812,192]]){
    const path=directions(lots.airport[0],lots.airport[1],x*2,y*2);
    expect(path.slice(-2)).toEqual([x*2,y*2]);
  }
});

it('links both sides of the inlet to tennis with a walkable deck',async()=>{
  const {channelDeck,lookoutGates,lookoutWalk}=await import('./expansion');
  const {walking}=await import('./harbor');
  for(const x of lookoutGates){
    for(let y=0;y<=40;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
    const trip=directions(x*2,80,channelDeck.west*2,channelDeck.y*2);
    expect(trip.slice(-2)).toEqual([channelDeck.west*2,channelDeck.y*2]);
  }
  for(let x=channelDeck.west;x<=channelDeck.east;x+=4)
    expect(walking.walkable(x/4,channelDeck.y/4)).toBe(true);
  for(let i=0;i<lookoutWalk.length;i+=2)
    expect(walking.walkable(lookoutWalk[i]/4,lookoutWalk[i+1]/4)).toBe(true);
});

it('routes from the airport road through the residential garden lanes',async()=>{
  const {homeWalks}=await import('./gardenStreets');
  const {walking}=await import('./harbor');
  for(const [x,y,u,v] of homeWalks){
    for(let i=x;i<=u;i+=4)for(let j=y;j<=v;j+=4)
      expect(walking.walkable(i/4,j/4),[i,j].join(',')).toBe(true);
  }
  expect(directions(3852*2,388*2,3936*2,532*2).slice(-2)).toEqual([7872,1064]);
});

it('connects the relocated stadium entrance to the terminal, lake deck and beach pier',async()=>{
  const {lakeAxis,lakeGate,stadiumGate,headlandNorth}=await import('./stadiumPlan');
  const {northConcourse}=await import('./expansion');
  const {walking}=await import('./harbor');
  const {pierEnd}=await import('./southBeachPlan');
  expect(arena.y-600*stadiumScale).toBeGreaterThan(-headlandNorth);
  expect(arena.y-332).toBeGreaterThan(lots.airport[1]/2+92);
  expect(Math.abs(arena.x-lots.airport[0]/2)).toBeLessThan(160);
  for(let y=lakeGate;y<=740;y+=4)
    expect(walking.walkable(lakeAxis/4,y/4),String(y)).toBe(true);
  for(const x of [5140,5260])expect(walking.walkable(x/4,544/4)).toBe(false);
  for(const [x,y] of [lots.airport,[lakeAxis*2,pierEnd*2],[northConcourse[8]*2,northConcourse[9]*2]]){
    const path=directions(x,y,arena.x*2,(stadiumGate-20)*2);
    expect(path.slice(-2)).toEqual([arena.x*2,(stadiumGate-20)*2]);
  }
});

it('routes both sides of the airport to the stands without entering the airfield',async()=>{
  const {stadiumCrosswalks,stadiumGate}=await import('./stadiumPlan');
  const {walking}=await import('./harbor');
  for(const [i,x] of stadiumCrosswalks.entries()){
    for(let y=stadiumGate;y<=ringSouth+36;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
    const path=directions((i===0?2992:3568)*2,lots.airport[1]+16,x*2,stadiumGate*2);
    expect(path.slice(-2)).toEqual([x*2,stadiumGate*2]);
    for(let j=0;j<path.length;j+=2){
      const u=path[j]/2,v=path[j+1]/2;
      if(v<lots.airport[1]/2 && v>=airfieldTop)expect(Math.abs(u-terminalGate)>terminalSpan/2).toBe(true);
    }
  }
});

it('fits the oval into a smaller footprint than the terminal while retaining an adult pitch aspect',()=>{
  expect(arena.length/arena.width).toBeCloseTo(105/68);
  expect(arena.length*stadiumScale).toBeGreaterThan(lots.football[2]/2);
  expect(1760*stadiumScale).toBeLessThan(terminalSpan);
  expect(terminalSpan).toBeLessThan(1150);
});

it('crosses the wooded saddle on foot without the southern city bridge',async()=>{
  const {ridgeLinks}=await import('./mainland');
  const {walking}=await import('./harbor');
  for(const line of ridgeLinks){
    for(let i=0;i<line.length;i+=2)
      expect(walking.walkable(line[i]/4,line[i+1]/4),line.slice(i,i+2).join(',')).toBe(true);
    const path=directions(line[0]*2,line[1]*2,line.at(-2)!*2,line.at(-1)!*2);
    expect(path.slice(-2)).toEqual([line.at(-2)!*2,line.at(-1)!*2]);
    for(let i=1;i<path.length;i+=2)expect(path[i]).toBeLessThan(0);
  }
});

it('links the six lakeside doors to the coastal walk at the marked crossings',async()=>{
  const {lakeHomes,lakeAxis,lakeCrossings,seaWalk}=await import('./stadiumPlan');
  const {walking}=await import('./harbor');
  expect(lakeHomes).toHaveLength(6);
  for(let i=0;i<seaWalk.length;i+=2)
    expect(walking.walkable(seaWalk[i]/4,seaWalk[i+1]/4)).toBe(true);
  for(let x=5812;x<=5912;x+=4)expect(walking.walkable(x/4,192/4)).toBe(true);
  for(const {x,y} of lakeHomes){
    const path=directions(x*2,y*2,5200*2,204*2);
    expect(path.slice(-2)).toEqual([10400,408]);
    const bars=[];
    for(let i=0;i<path.length;i+=2)
      if(path[i+1]===272*2)bars.push(path[i]/2);
    // The central bridge now reaches the lookout directly. A house may
    // use that crossing or its local one, never the opposite bank.
    const local=lakeCrossings[x<lakeAxis?0:1];
    expect(bars).toHaveLength(1);
    expect([lakeAxis,local]).toContain(bars[0]);
    const goal=[local*2,seaWalk[seaWalk.indexOf(local)+1]*2] as const;
    const direct=directions(x*2,y*2,...goal);
    expect(direct.slice(-2)).toEqual(goal);
    expect(direct.filter((_,i)=>i%2===0 && direct[i+1]===544)).toEqual([local*2]);
  }
});

import {exhibitionAt,entrance,sessionLength,stadiumFrame,stadiumGame} from './stadiumGame';
it('routes real visitors to the pitch and releases recalled players',()=>{
  const path=directions(lots.tower[0],lots.tower[1],...entrance);
  expect(path.slice(-2)).toEqual([...entrance]);
  const game=stadiumGame();
  expect(game.join('one',10)).toBe(true);
  expect(game.join('two',11)).toBe(true);
  expect(game.join('three',12)).toBe(false);
  game.leave('one',20);
  expect([...game.seats]).toEqual([['two',1]]);
  expect(game.expired(20+sessionLength)).toBe(true);
});
it('keeps players inside the pitch, switches possession and records completed shots',()=>{
  for(const sides of [[0],[1],[0,1]]){
    const first=stadiumFrame(0,sides,1);
    expect(first.players[0].y).toBe(entrance[1]);
    for(let i=8;i<80;i+=.25){
      const f=stadiumFrame(i,sides,1);
      expect(sides).toContain(f.owner);
      for(const p of f.players){
        expect(Math.abs(p.x-2*arena.x)).toBeLessThan(arena.length*stadiumScale);
        expect(Math.abs(p.y-2*arena.y)).toBeLessThan(arena.width*stadiumScale);
      }
    }
    const last=stadiumFrame(sessionLength,sides,1);
    const goals=[0,0];
    for(let turn=0;turn<6;turn++){
      const impact=stadiumFrame(8+12*turn+8.5,sides,1);
      if(impact.event==='goal')goals[impact.owner]++;
    }
    expect(last.score).toEqual(goals);
    expect(last.players[0].y).toBe(entrance[1]);
  }
});
it('continues from the current position when another session joins or leaves',()=>{
  const game=stadiumGame();
  game.join('host',0);
  const position=game.current(15).players[0];
  game.join('guest',15);
  expect(game.current(15).players[0]).toEqual(position);
  const next=game.current(42).players[0];
  game.leave('guest',42);
  expect(game.current(42).players[0]).toEqual(next);
});
it('returns the ball without a jump at each change of possession',()=>{
  for(const sides of [[0],[1],[0,1]]){
    for(let time=20;time<80;time+=12){
      const a=stadiumFrame(time-.001,sides,1).ball;
      const b=stadiumFrame(time,sides,1).ball;
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeLessThan(1);
    }
  }
});

it('keeps the campus passages and outer lake walks open between both sidewalks', async()=>{
  const {gardenPassages,campusHomes}=await import('./gardenStreets');
  const {lakeReturns}=await import('./stadiumPlan');
  const {walking}=await import('./harbor');
  expect(gardenPassages).toHaveLength(3);
  expect(lakeReturns).toHaveLength(2);
  for(const x of gardenPassages)
    expect(Math.min(...campusHomes.map(h=>Math.abs(x-h.x)))).toBeGreaterThanOrEqual(34);
  for(const [x,y,,end] of [...lakeReturns,...gardenPassages.map(x=>[x,436,x,532])]){
    for(let v=y;v<=end;v+=4)expect(walking.walkable(x/4,v/4),[x,v].join(',')).toBe(true);
    expect(directions(x*2,y*2,x*2,end*2).slice(-2)).toEqual([x*2,end*2]);
  }
});

it('links both lake gardens to the home sidewalks with seating off the through route',async()=>{
  const {lakeGardens}=await import('./stadiumPlan');
  const {publicSeats}=await import('./expansion');
  const {walking}=await import('./harbor');
  expect(lakeGardens).toHaveLength(2);
  for(const {gate,turn,aisle,seats} of lakeGardens){
    for(let y=552;y<=aisle;y+=4)expect(walking.walkable(turn/4,y/4)).toBe(true);
    for(let x=Math.min(gate,turn);x<=Math.max(gate,turn);x+=4)
      expect(walking.walkable(x/4,aisle/4)).toBe(true);
    expect(seats).toHaveLength(2);
    for(const [x,y] of seats){
      expect(publicSeats).toContainEqual([x,y]);
      expect(aisle-y).toBeGreaterThanOrEqual(12);
      expect(directions(2*gate,1104,2*x,2*y).slice(-2)).toEqual([2*x,2*y]);
    }
  }
});

it('addresses every chair independently without picking the pitch or gate',()=>{
  expect(grandstand).toHaveLength(1000);
  for(const [i,p] of grandstand.entries()){
    expect(stadiumSeatAt(...p.bench)?.number).toBe(i+1);
  }
  expect(stadiumSeatAt(arena.x*2,arena.y*2)).toBeUndefined();
  expect(stadiumSeatAt(arena.x*2,-184)).toBeUndefined();
});

it('links the lake rim to both residential walks with a lit bench off each shortcut',async()=>{
  const {lakeCourts}=await import('./stadiumPlan');
  const {walking,benches}=await import('./harbor');
  const {lightSites}=await import('./nightNetwork');
  const lights=lightSites();
  expect(lakeCourts).toHaveLength(2);
  for(const {lane,side,mid,aisle,mouth,seat} of lakeCourts){
    expect(lights.some(p=>p.x===mid-36*side && p.y===aisle+192)).toBe(true);
    expect(aisle-seat[1]).toBeGreaterThanOrEqual(16);
    expect(benches).toContainEqual([mid*2,seat[1]*2]);
    for(let x=lane;(mouth-x)*side>=0;x+=side*4)
      expect(walking.walkable(x/4,aisle/4),[x,aisle].join()).toBe(true);
    for(const x of [lane,mouth]){
      expect(directions(x*2,aisle*2,mid*2,seat[1]*2).slice(-2)).toEqual([mid*2,seat[1]*2]);
    }
    for(const d of [-1,1])
      expect(lights.some(p=>p.x===mid+d*42 && p.y===aisle-18)).toBe(true);
  }
});

it('keeps tennis gates connected and the painted fences off the public walks',async()=>{
  const {tennisGround,tennisGates,tennisLights}=await import('./stadiumPlan');
  const {walking,benches}=await import('./harbor');
  const {lightSites}=await import('./nightNetwork');
  const sites=lightSites();
  expect(tennisGates).toHaveLength(3);
  expect(tennisLights).toHaveLength(12);
  for(const [x,y,,gate] of tennisGates){
    for(let v=gate;v<=y;v+=4)expect(walking.walkable(x/4,v/4)).toBe(true);
    for(const lane of [4160,4376,4508])expect(Math.abs(x-lane)-tennisGround.half).toBeGreaterThan(16);
    for(const from of [4160,4428])
      expect(directions(from*2,800,x*2,gate*2).slice(-2)).toEqual([x*2,gate*2]);
  }
  for(const x of [4188,4268,4344,4464]){
    expect(benches).toContainEqual([x*2,640]);
    expect(directions(8320,800,x*2,640).slice(-2)).toEqual([x*2,640]);
  }
  expect(sites.filter(p=>p.x>=4145 && p.x<=4516 && p.y>=32 && p.y<=346)).toEqual([]);
});

it.each([
  ['west',0,4508,4720],['east',1,5912,5680],
] as const)('connects the %s benches to the crossing and lake diagonal',async(_,index,crossing,diagonal)=>{
  const {rimGardens}=await import('./stadiumPlan');
  const gateGarden=rimGardens[index];
  const {walking,benches}=await import('./harbor');
  const {lightSites}=await import('./nightNetwork');
  for(const [x,y] of gateGarden.lamps)
    expect(lightSites().some(p=>p.x===x && p.y===y)).toBe(true);
  for(const [x,y] of gateGarden.seats){
    expect(benches).toContainEqual([x*2,y*2]);
    for(const [u,v] of [[crossing,192],[diagonal,296]])
      expect(directions(u*2,v*2,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
  }
  const line=gateGarden.walk;
  for(let i=2;i<line.length;i+=2){
    let x=line[i-2],y=line[i-1];
    const endX=line[i],endY=line[i+1];
    for(;x!==endX||y!==endY;x+=4*Math.sign(endX-x),y+=4*Math.sign(endY-y))
      expect(walking.walkable(x/4,y/4)).toBe(true);
  }
});

it('keeps the lake garden returns continuous and the lanterns off the walking lanes',async()=>{
  const {rimApproach,rimGardens}=await import('./stadiumPlan');
  const {walking}=await import('./harbor');
  const {lightSites}=await import('./nightNetwork');
  for(const [i,{walk,lamps}] of rimGardens.entries()){
    const [west,,,north,east]=walk;
    const south=Math.max(walk[1],walk[7]);
    const [a,b,u,v]=i?rimApproach.slice(-6,-2):rimApproach.slice(2,6);
    for(const {x,y} of lightSites()){
      const t=((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2);
      if(t>=0&&t<=1)expect(Math.hypot(x-a-t*(u-a),y-b-t*(v-b))).toBeGreaterThan(18);
    }
    expect(i?rimApproach.slice(-4):rimApproach.slice(0,4)).toEqual([west,south,east,south]);
    for(let x=west;x<=east;x+=4)
      expect(walking.walkable(x/4,south/4)).toBe(true);
    for(const {x,y} of lightSites()){
      if(x<west-18||x>east+18||y<north-12||y>290)continue;
      expect(lamps).toContainEqual([x,y]);
      expect(y-11).toBeGreaterThan(south+15);
      expect(Math.min(Math.abs(x-west),Math.abs(x-east))).toBeGreaterThan(18);
    }
  }
});

it('links all four lake deck benches to both banks and keeps the landings clear',async()=>{
  const {lakeDecks,lakeCrossings}=await import('./stadiumPlan');
  const {walking,benches}=await import('./harbor');
  const {lightSites}=await import('./nightNetwork');
  expect(lakeDecks.flatMap(d=>d.seats)).toHaveLength(4);
  for(const {gate,y,dir,end,seats,paths} of lakeDecks){
    for(const [a,b,u,v] of paths){
      for(let x=a,z=b;x!==u||z!==v;x+=4*Math.sign(u-a),z+=4*Math.sign(v-b))
        expect(walking.walkable(x/4,z/4)).toBe(true);
    }
    expect(lightSites().filter(p=>Math.abs(p.y-y)<31 &&
      (p.x-gate)*dir>=-32 && (p.x-gate)*dir<=end+8)).toEqual([]);
    for(const [x,v] of seats){
      expect(benches).toContainEqual([x*2,v*2]);
      expect(Math.abs(x-gate)).toBeLessThanOrEqual(end-16);
      for(const from of lakeCrossings)
        expect(directions(from*2,y*2,x*2,v*2).slice(-2)).toEqual([x*2,v*2]);
    }
  }
});

it('routes from the sports crossings to either half of all six outdoor benches',async()=>{
  const {sportsSeats,tennisSeats,stadiumCrosswalks}=await import('./stadiumPlan');
  const {walking,benches}=await import('./harbor');
  const {seatApproach}=await import('./map');
  expect(sportsSeats).toHaveLength(6);
  for(const [i,[x,y]] of sportsSeats.entries()){
    const bench=benches.find(([a,b])=>a===2*x&&b===2*y)!;
    expect(bench).toBeDefined();
    for(const side of [-1,1] as const){
      const target=seatApproach({bench,side},walking);
      expect(target).toEqual([x*2+8*side,y*2]);
      const court=i<tennisSeats.length;
      for(const gate of court?[4160,4428]:stadiumCrosswalks){
        const path=directions(2*gate,court?800:-184,...target);
        expect(path.slice(-2)).toEqual(target);
      }
    }
  }
});

it('keeps gate glazing, court paths and stadium crossings clear of lamp posts',async()=>{
  const {sportsLanterns,tennisCentres,stadiumCrosswalks,stadiumGate}=await import('./stadiumPlan');
  const {lightSites}=await import('./nightNetwork');
  expect(sportsLanterns).toHaveLength(20);
  for(const [x,y] of sportsLanterns){
    if(y===320){
      expect(Math.min(...tennisCentres.map(u=>Math.abs(x-u)))).toBeGreaterThan(12);
      expect(Math.min(...[4160,4376,4508].map(u=>Math.abs(x-u)))).toBeGreaterThan(16);
    }else{
      expect(Math.min(...stadiumCrosswalks.map(u=>Math.abs(x-u)))).toBeGreaterThan(35);
      if(y<0)expect(y-11).toBeGreaterThan(-784);
      else expect(y-11-ringSouth).toBeGreaterThan(26);
    }
  }
  for(const {x,y} of lightSites()){
    if(Math.abs(x-arena.x)<180)expect(y<stadiumGate-34||y>stadiumGate+16).toBe(true);
    if(Math.abs(x-arena.x)<155 && y<arena.y-200)expect(y).toBeLessThan(arena.y-260);
  }
});

it('continues the stadium zebras between the planted courts without a detour',async()=>{
  const {plazaLinks,plazaGardens,plazaLights,stadiumGate}=await import('./stadiumPlan');
  const {walking}=await import('./harbor');
  for(const [x,,,end] of plazaLinks){
    for(let y=stadiumGate;y<=end;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
    for(const [l,r] of plazaGardens)expect(x<=l-20||x>=r+20).toBe(true);
    const path=directions(x*2,end*2,x*2,stadiumGate*2);
    expect(path.slice(-2)).toEqual([x*2,stadiumGate*2]);
    for(let i=0;i<path.length;i+=2)expect(path[i]).toBe(x*2);
    for(const [u] of plazaLights)expect(Math.abs(x-u)).toBeGreaterThan(20);
  }
});

it('approaches every selected seat through the pedestrian entrance',async()=>{
  const {walking}=await import('./harbor');
  const {seatApproach}=await import('./map');
  for(const {bench,number} of grandstand){
    expect(seatApproach({bench,side:0,stadium:number},walking)).toEqual(entrance);
  }
});

it('keeps exhibition play live across repeat kickoffs',()=>{
  for(let tick=0;tick<1500;tick++){
    const frame=exhibitionAt(tick/4);
    expect(frame.live).toBe(true);
    expect(frame.players).toHaveLength(2);
    expect(Number.isFinite(frame.ball.x+frame.ball.y)).toBe(true);
  }
});

it('resolves shots at the painted posts and only scores after an unsaved finish',()=>{
  const results=new Set<string>();
  const post=planMetres(7.32)*stadiumScale;
  for(let i=0;i<60;i++){
    const t=i*12+8.5;
    const before=exhibitionAt(t-.001);
    const f=exhibitionAt(t);
    const keeper=f.keepers[1-f.owner];
    const offset=Math.abs(f.ball.y-arena.y*2);
    const caught=Math.hypot(f.ball.x-keeper.x,f.ball.y-keeper.y)<=7;
    expect(f.event).toBe(offset>post+4?'wide':caught?'save':offset>=post-4?'post':'goal');
    results.add(f.event);
    expect(f.score[f.owner]-before.score[f.owner]).toBe(Number(f.event==='goal'));
    expect(f.score[keeper.side]).toEqual(before.score[keeper.side]);
    expect(f.lift).toBeCloseTo(0);
    const a=exhibitionAt(t+3.499),b=exhibitionAt(t+3.5);
    expect(Math.hypot(a.ball.x-b.ball.x,a.ball.y-b.ball.y)).toBeLessThan(.1);
    for(const [j,p] of b.players.entries())
      expect(Math.hypot(p.x-a.players[j].x,p.y-a.players[j].y)).toBeLessThan(.1);
  }
  expect(results).toEqual(new Set(['goal','save','wide','post']));
});


it('uses the same shot geometry in training and paired matches, including reversed arrival order',()=>{
  for(const sides of [[0],[1],[0,1],[1,0]])for(let turn=0;turn<60;turn++){
    const seed=turn-turn%6;
    const age=8+12*(turn%6)+8.5;
    const shot=stadiumFrame(age,sides,seed);
    expect(shot.owner).toBe(sides[turn%sides.length]);
    expect(shot.event).toBe(exhibitionAt(turn*12+8.5).event);
    const keeper=shot.keepers[1-shot.owner];
    expect(keeper.diving).toBe(1);
    if(shot.event==='save')expect(Math.hypot(shot.ball.x-keeper.x,shot.ball.y-keeper.y)).toBeLessThanOrEqual(7);
    const before=stadiumFrame(age-.01,sides,seed);
    expect(shot.score[shot.owner]-before.score[shot.owner]).toBe(Number(shot.event==='goal'));
    expect(stadiumFrame(age-.5,sides,seed).lift).toBeGreaterThan(10);
  }
});

it('mounts the display behind all seats and uses a full 7.32 m goal',()=>{
  expect(scorePanel.bottom).toBeLessThan(Math.min(...grandstand.map(p=>p.y))-8);
  expect(goalMouth.halfWidth*2).toBeCloseTo(planMetres(7.32));
});
it('rebounds post strikes toward midfield on both ends',()=>{
  const ends=new Set<number>();
  for(let i=0;i<100;i++){
    const t=i*12+8.5,hit=exhibitionAt(t);
    if(hit.event!=='post')continue;
    ends.add(hit.owner);
    const rebound=exhibitionAt(t+.3);
    expect(rebound.lift).toBeGreaterThan(0);
    expect(Math.abs(rebound.ball.x-2*arena.x)).toBeLessThan(Math.abs(hit.ball.x-2*arena.x));
    expect(rebound.score).toEqual(hit.score);
  }
  expect(ends.size).toBe(2);
});

it('measures all eight staggered starts to the same finish line',()=>{
  for(let i=0;i<8;i++){
    let p=trackPoint(i,0),distance=0;
    for(let n=1;n<=1600;n++){
      const next=trackPoint(i,n/4);
      distance+=Math.hypot(next.x-p.x,next.y-p.y);
      p=next;
    }
    expect(distance).toBeCloseTo(planMetres(400),1);
    expect(p.x).toBeCloseTo(arena.straight/2);
    expect(p.y).toBeCloseTo(arena.radius+(i+.5)*arena.lane);
  }
});
it('keeps runners on dedicated lanes across repeated laps',()=>{
  for(let t=0;t<270;t+=.25){
    for(const p of trackWorkout(t)){
      const x=Math.max(0,Math.abs(p.x)-arena.straight/2);
      expect(Math.hypot(x,p.y)).toBeCloseTo(arena.radius+(p.index+.5)*arena.lane);
    }
  }
});

import {supporters,clearsVisitor,cheers} from './stadiumCrowd';

it('keeps the visitor visible in every seat among depth-sorted home and away fans',()=>{
  expect(supporters.length).toBeGreaterThan(180);
  expect(new Set(supporters.map(f=>f.number)).size).toBe(supporters.length);
  for(const [i,fan] of supporters.entries()){
    expect([fan.x,fan.y]).toEqual(grandstand[fan.number-1].bench);
    for(const other of supporters.slice(0,i)){
      if(Math.abs(other.x-fan.x)<14 && Math.abs(other.y-fan.y)*groundPitch<24)
        throw Error('Crowd overlap '+fan.number+' and '+other.number);
    }
    if(i)expect(fan.y).toBeGreaterThanOrEqual(supporters[i-1].y);
    expect(clearsVisitor(fan,undefined)).toBe(true);
    expect(clearsVisitor(fan,fan.number)).toBe(false);
  }
  for(const seat of grandstand){
    expect(supporters.some(f=>clearsVisitor(f,seat.number)&&
      Math.hypot(f.x-seat.bench[0],f.y-seat.bench[1])<20)).toBe(false);
  }
});

it('cues just the scoring or defending stand after impact, then returns everyone to their seats',()=>{
  const results=new Set<string>();
  for(let n=0;n<36;n++){
    const frame=exhibitionAt(n*12+9.2);
    results.add(frame.event);
    const side=frame.event==='goal'?frame.owner:frame.event==='save'?1-frame.owner:-1;
    expect(supporters.filter(f=>cheers(f,frame))).toEqual(supporters.filter(f=>f.side===side));
    for(const t of [8.49,10.51]){
      const quiet=exhibitionAt(n*12+t);
      expect(supporters.some(f=>cheers(f,quiet))).toBe(false);
    }
  }
  expect(results).toContain('goal');
  expect(results).toContain('save');
});

it('fields two elevens and delivers passes to the moving midfielder or winger',()=>{
  const targets=new Set<number>();
  let clearance=Infinity;
  for(let tick=0;tick<12*24*10;tick++){
    const f=exhibitionAt(tick/10);
    const all=[...f.players,...f.keepers,...f.support];
    if(!tick)for(const side of [0,1])expect(all.filter(p=>p.side===side)).toHaveLength(11);
    for(const [i,p] of all.entries()){
      if(Math.abs(p.x-2*arena.x)>arena.length*stadiumScale ||
         Math.abs(p.y-2*arena.y)>arena.width*stadiumScale)throw Error('Outside field');
      for(let j=0;j<i;j++){
        const q=all[j];
        clearance=Math.min(clearance,Math.hypot(p.x-q.x,p.y-q.y));
      }
    }
    const target=f.passTarget;
    if(target){
      targets.add(target.slot);
      expect(target.side).toBe(f.owner);
      expect(Math.abs(f.ball.x-target.x)).toBeCloseTo(9);
      expect(f.ball.y).toBeCloseTo(target.y);
      expect(f.lift).toBeCloseTo(0);
    }
  }
  expect(targets).toEqual(new Set([5,7,8,9]));
  expect(clearance).toBeGreaterThan(20);
});

it('maintains supporting runs across kickoffs and limits solo drills to two wide receivers',()=>{
  for(let turn=1;turn<=12;turn++){
    const before=exhibitionAt(turn*12-.001),after=exhibitionAt(turn*12);
    for(const [i,p] of before.support.entries()){
      const q=after.support[i];
      expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeLessThan(.1);
    }
  }
  for(const side of [0,1]){
    const f=stadiumFrame(12,[side],0);
    expect(f.support.map(p=>p.slot)).toEqual([8,9]);
    expect(f.support.every(p=>p.side===side)).toBe(true);
  }
});

it('carries all residents continuously through interrupted substitutions and a fresh kickoff',()=>{
  const game=stadiumGame();
  const positions=(t:number)=>new Map(game.scene(t).cast.flatMap(p=>p.localId?[[p.localId,p] as const]:[]));
  const switches=[[5,'A'],[7,'B'],[20,'A'],[23,'B']] as const;
  for(const [time,id] of switches){
    const before=positions(time);
    if(game.seats.has(id))game.leave(id,time);
    else game.join(id,time);
    const after=positions(time);
    expect(after.size).toBe(22);
    for(const [key,p] of before){
      expect(after.get(key)?.x).toBeCloseTo(p.x);
      expect(after.get(key)?.y).toBeCloseTo(p.y);
    }
    const mid=positions(time+4);
    expect([...mid.values()].some(p=>p.travel)).toBe(true);
    const last=positions(time+7.999);
    const end=positions(time+8);
    for(const [key,p] of last){
      const q=end.get(key)!;
      expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeLessThan(.1);
    }
    expect(positions(time+4)).toEqual(mid);
  }
  expect(game.scene(30).frame.live).toBe(false);
  expect(game.scene(31).frame).toMatchObject({live:true,seconds:72,score:[0,0]});
});

it('does not reintroduce a hired player during a transfer',()=>{
  const game=stadiumGame();
  game.join('guest',4);
  const scene=game.scene(8,new Set(['resident/Lara']));
  expect(scene.cast.flatMap(p=>p.localId?[p.localId]:[])).toEqual(['resident/Lara']);
  expect(scene.cast.find(p=>p.localId)?.travel).toBeDefined();
});

it('routes substitutes around both nets without jumping across the mesh',()=>{
  const game=stadiumGame();
  const line=arena.length*stadiumScale;
  const back=line+goalMouth.depth*2*stadiumScale;
  for(const [t,id] of [[5,'A'],[16,'B'],[36,'A'],[52,'B']] as const){
    if(game.seats.has(id))game.leave(id,t);
    else game.join(id,t);
    const last=new Map<string,{x:number;y:number}>();
    let maxStep=0,minGap=Infinity;
    for(let i=0;i<=480;i++){
      const {cast}=game.scene(t+i/60);
      for(const [j,p] of cast.entries()){
        if(!p.localId)continue;
        const x=Math.abs(p.x-2*arena.x),y=Math.abs(p.y-2*arena.y);
        if(x>line-8 && x<back+8 && y<goalMouth.halfWidth*2*stadiumScale+10)
          throw Error('Goal obstruction '+p.localId+' at '+(t+i/60));
        const prev=last.get(p.localId);
        if(prev)maxStep=Math.max(maxStep,Math.hypot(p.x-prev.x,p.y-prev.y));
        last.set(p.localId,p);
        for(let k=0;k<j;k++){
          const q=cast[k];
          minGap=Math.min(minGap,Math.hypot(p.x-q.x,(p.y-q.y)*.7));
        }
      }
    }
    expect(maxStep).toBeLessThan(5);
    expect(minGap).toBeGreaterThan(20);
  }
});

it('projects four light banks above the running lanes and clear of the press display',async()=>{
  const {floodlights}=await import('./nationalStadium');
  const {stadiumLamps}=await import('./stadiumGame');
  expect(floodlights).toHaveLength(4);
  expect(new Set(stadiumLamps.map(p=>Math.sign(p.x-2*arena.x)+','+Math.sign(p.y-2*arena.y))).size).toBe(4);
  for(const [i,p] of floodlights.entries()){
    const lamp=stadiumLamps[i];
    expect(lamp.x).toBeCloseTo(2*(arena.x+p.x*stadiumScale));
    expect(lamp.y).toBeCloseTo(2*(arena.y+p.head*stadiumScale));
    expect(Math.abs(p.x)-35).toBeGreaterThan(scorePanel.halfWidth);
    const inner=Math.hypot(Math.abs(p.x)-35-arena.straight/2,Math.abs(p.head)-14);
    expect(inner).toBeGreaterThan(505);
  }
});

it('resolves every seat in the miniature and restores only gate-bound reservations',async()=>{
  const {sectionAt,miniatureSeat}=await import('./stadiumPicker');
  const {restoredChair}=await import('./nationalStadium');
  const gate={x:entrance[0],y:entrance[1],classic:false};
  for(const s of grandstand){
    expect(miniatureSeat(150+.165*s.x,91+.165*s.y)).toBe(s);
    expect(sectionAt(150+.165*s.x,91+.165*s.y)).toBe(s.section);
    expect(restoredChair({...gate,stadiumSeat:s.number},entrance)).toBe(s);
  }
  expect(sectionAt(150,91)).toBeUndefined();
  const view={...gate,stadiumSeat:555,x:100,y:100,route:[108,100,...entrance]};
  expect(restoredChair(view,entrance)?.number).toBe(555);
  for(const changes of [{route:[]},{classic:true},{bike:true},{stadiumSeat:1001},{stadiumSeat:1.5}])
    expect(restoredChair({...view,...changes},entrance)).toBeUndefined();
});

it('stretches only the scoring net and settles the ball before the restart',()=>{
  const ends=new Set<number>();
  const depth=goalMouth.depth*2*stadiumScale;
  const line=arena.length*stadiumScale;
  expect(goalMouth.height).toBeCloseTo(planMetres(2.44));
  for(let turn=0;turn<60;turn++){
    const t=turn*12+8.5;
    const hit=exhibitionAt(t);
    const stretch=exhibitionAt(t+.18);
    expect(hit.netFlex).toBe(0);
    expect(exhibitionAt(t+.4).netFlex).toBeCloseTo(0);
    if(hit.event!=='goal'){
      expect(stretch.netFlex).toBe(0);
      continue;
    }
    ends.add(hit.owner);
    expect(stretch.netFlex).toBeCloseTo(7);
    expect(Math.abs(stretch.ball.x-arena.x*2)-line+4).toBeCloseTo(depth+stretch.netFlex);
    expect(exhibitionAt(t+.45).ball.x).toBeCloseTo(hit.ball.x);
    expect(stretch.score).toEqual(hit.score);
  }
  expect(ends.size).toBe(2);
});

it('projects all four mast shadows from their feet and drops them after sunset', async()=>{
  const {stadiumGround,floodlights}=await import('./nationalStadium');
  const {paintStreetOptics}=await import('./streetOptics');
  function shadows(hour:number){
    const heads:number[][]=[];
    const noop=()=>{};
    const c={
      canvas:{width:900,height:600},
      getTransform:()=>({a:1,d:1,e:450-arena.x*2,f:300-arena.y*2}),
      save:noop,restore:noop,translate:noop,scale:noop,beginPath:noop,rect:noop,
      roundRect:noop,clip:noop,fill:noop,moveTo:noop,lineTo:noop,
      fillRect:(...args:number[])=>heads.push(args),
    };
    paintStreetOptics(c as unknown as CanvasRenderingContext2D,[stadiumGround],hour,0,'');
    return heads;
  }
  const am=shadows(8),pm=shadows(16);
  expect(am).toHaveLength(4);
  expect(pm).toHaveLength(4);
  floodlights.forEach(({x,y},i)=>{
    const [left,top,w,h]=am[i];
    expect(left+w/2).toBeGreaterThan(x);
    expect(pm[i][0]+w/2).toBeLessThan(x);
    expect(top+h/2).toBeGreaterThan(y);
  });
  expect(shadows(22)).toEqual([]);
});

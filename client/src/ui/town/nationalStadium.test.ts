import {expect,it} from 'vitest';
import {planMetres} from '../../art/town/cityScale';
import {arena,onOval} from './nationalStadium';
import {directions,lots} from './harbor';

it('retains the school sports lots and provides a separate full-size pitch',()=>{
  expect(lots.football).toEqual([7528,1336,392,240]);
  expect(lots.court).toEqual([7112,1344,320,256]);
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
  for(const [x,y] of [[5520,740],[4384,1076],[6452,192]]){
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
  const {lakeAxis,stadiumGate,headlandNorth}=await import('./stadiumPlan');
  const {northConcourse}=await import('./expansion');
  const {walking}=await import('./harbor');
  const {pierEnd}=await import('./southBeachPlan');
  expect(arena.y-600).toBeGreaterThan(-headlandNorth);
  expect(arena.y).toBeLessThan(0);
  for(let y=stadiumGate-32;y<=740;y+=4)
    expect(walking.walkable(lakeAxis/4,y/4),String(y)).toBe(true);
  for(const x of [5400,5640])expect(walking.walkable(x/4,544/4)).toBe(false);
  for(const [x,y] of [lots.airport,[lakeAxis*2,pierEnd*2],[northConcourse[8]*2,northConcourse[9]*2]]){
    const path=directions(x,y,lakeAxis*2,(stadiumGate-32)*2);
    expect(path.slice(-2)).toEqual([lakeAxis*2,(stadiumGate-32)*2]);
  }
});

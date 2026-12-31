import {expect,it} from 'vitest';
import {skiCentre,skiSpray,skiPose,skiHull,lapTime,wakePair,castAt} from './bayMotion';

it('keeps the projected hull in the fleet clearance envelope and foam at the stern through both turns',()=>{
  let last=skiPose(0);
  for(let i=0;i<=900;i++){
    const t=i*lapTime/900,p=skiPose(t);
    for(const [u,v] of skiHull){
      const [x,y]=p.at(u,v);
      if(Math.abs(x+p.x-skiCentre.x)>65||Math.abs(y+p.y-skiCentre.y)>16)
        throw Error('Ski outside protected lane at '+t);
    }
    const [a,b]=wakePair(t,0);
    const [dx,dy]=p.at(-12,0);
    expect((a.x+b.x)/2).toBeCloseTo(p.x+dx);
    expect((a.y+b.y)/2).toBeCloseTo(p.y+dy);
    expect(Math.hypot(p.riderX-last.riderX,p.riderY-last.riderY)).toBeLessThan(.5);
    last=p;
  }
  expect(last.x).toBeCloseTo(skiPose(0).x);
  expect(last.y).toBeCloseTo(skiPose(0).y);
});

it('casts, waits for a bite, reels in and releases at the waterline before repeating',()=>{
  expect(castAt(.7).y).toBeLessThan(0);
  expect(castAt(6.6).nibble).toBeCloseTo(1);
  expect(castAt(8.7).fishY).toBeLessThan(0);
  expect(castAt(10.5).fishY).toBeCloseTo(castAt(10.5).water);
  let prev=castAt(0);
  for(let i=1;i<=720;i++){
    const p=castAt(i/60);
    expect(Math.hypot(p.x-prev.x,p.y-prev.y)).toBeLessThan(2);
    prev=p;
  }
});

it('keeps fishing gear off the walkway and out of the fleet for a full tide',async()=>{
  const {fishingBay,estatePier}=await import('./geography');
  const {fishingSpot}=await import('./bayMotion');
  const {tideCycle,sailings,sailingAt,model,outline}=await import('./harborFleet');
  expect(fishingBay.east).toBe(estatePier[0]-6);
  expect(fishingSpot.x-5).toBeGreaterThan(fishingBay.west);
  expect(fishingSpot.x+5).toBeLessThan(fishingBay.east);
  let westernCast=Infinity,easternHull=-Infinity;
  for(let i=0;i<tideCycle*30;i++){
    const t=i/30;
    westernCast=Math.min(westernCast,fishingSpot.x+castAt(t).x-11);
    for(const route of sailings){
      const p=sailingAt(route,t);
      const at=model(p.angle);
      for(const [u,v] of outline)easternHull=Math.max(easternHull,p.x+at(u,v)[0]*route.scale);
    }
  }
  expect(westernCast-easternHull).toBeGreaterThan(2);
});

it('keeps both shoals inside clear water on either side of the farm landing',async()=>{
  const {shoalPoint,shoals}=await import('./pierLife');
  const {beachPier,beachShore}=await import('./geography');
  for(const [index,pool] of shoals.entries()){
    for(let i=0;i<5;i++)for(let tick=0;tick<600;tick++){
      const {x,y}=shoalPoint(pool,i,tick/30);
      if(x<(index?907:755)||x>(index?968:829)||y<beachShore+13||y>beachPier-13)
        throw Error('Fish outside pool '+index+' at '+x+','+y);
    }
  }
});

it('separates the fish even on the tight returns at the ends of the market pools',async()=>{
  const {shoalPoint,shoals}=await import('./pierLife');
  for(const pool of shoals){
    let gap=Infinity;
    for(let i=0;i<1200;i++){
      const fish=Array.from({length:5},(_,j)=>shoalPoint(pool,j,i/60));
      for(const [j,p] of fish.entries())for(const q of fish.slice(j+1))
        gap=Math.min(gap,Math.hypot(p.x-q.x,p.y-q.y));
    }
    expect(gap).toBeGreaterThan(8);
  }
});

it('separates the entire rider circuit from the projected fleet at independent phases',async()=>{
  const {sailings,tideCycle,fleetPose}=await import('./harborFleet');
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(let i=0;i<720;i++){
    const t=i*lapTime/720,p=skiPose(t);
    left=Math.min(left,p.x-15);
    right=Math.max(right,p.x+15);
    top=Math.min(top,p.riderY-19);
    bottom=Math.max(bottom,p.level+7);
    for(let j=0;j<12;j++){
      const drop=skiSpray(t,j);
      if(Math.hypot(drop.x-p.x,drop.y-p.y)>42)throw Error('Detached spray at '+t);
    }
  }
  const rise={tug:36,ferry:45,launch:39,sloop:40};
  for(let i=0;i<tideCycle*30;i++)for(const r of sailings){
    const p=fleetPose(r,i/30);
    if(p.x+27*r.scale<left||p.x-27*r.scale>right)continue;
    if(p.level+6*r.scale>=top && p.level-rise[r.kind]*r.scale<=bottom)
      throw Error('Rider clearance '+r.kind+' at '+i/30+' '+p.x+','+p.level+' vs '+top+'..'+bottom);
  }
});

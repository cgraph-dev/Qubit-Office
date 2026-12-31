import {expect,it} from 'vitest';
import {clubBoat,clubCraft,clubPeriod,soundBoat,soundPeriod} from './marinaTraffic';
import {berths} from './soundPlan';
import {marinaLaunch,marinaSpans} from './marinaPlan';

it('casts off and returns every boat without crossing another hull or jumping during turns',()=>{
  const sea=new Set<number>();
  let min=Infinity,step=0,turn=1;
  for(let n=0;n<soundPeriod*30;n++){
    const t=n/30;
    const boats=berths.map((_,i)=>soundBoat(i,t));
    for(const [i,p] of boats.entries()){
      const prev=soundBoat(i,t-1/30);
      if(p.y>1600)sea.add(i);
      if(p.tied)expect(p.x===berths[i].x&&p.y===berths[i].y).toBe(true);
      step=Math.max(step,Math.hypot(p.x-prev.x,p.y-prev.y));
      turn=Math.min(turn,Math.cos(p.angle-prev.angle));
      for(const q of boats.slice(0,i))
        min=Math.min(min,Math.hypot(p.x-q.x,(p.y-q.y)/.55));
    }
  }
  expect(sea.size).toBe(8);
  expect(step).toBeLessThan(2);
  expect(turn).toBeGreaterThan(.97);
  expect(min).toBeGreaterThan(62);
});

it('gives every marina slip a clear window between scheduled launch passes',()=>{
  const away=new Set<number>();
  let closest=Infinity;
  for(let n=0;n<clubPeriod*10;n++){
    const t=n/10,launch=marinaLaunch(t);
    const fleet=clubCraft.map(boat=>clubBoat(boat,t));
    for(const [i,p] of fleet.entries()){
      if(p.tied)continue;
      if(p.y>=271)away.add(i);
      closest=Math.min(closest,Math.hypot(launch.x-p.x,launch.y-p.y));
      for(const {left,right} of marinaSpans)
        if(p.x>left-23 && p.x<right+23)throw Error('Span conflict at '+p.x);
      for(const [j,q] of fleet.entries()){
        if(i===j)continue;
        // Project both oriented hull boxes onto each boat's beam and keel.
        const axes=[p.angle,q.angle,p.angle+Math.PI/2,q.angle+Math.PI/2];
        const radius=(a:number)=>9*Math.abs(Math.cos(a))+22*Math.abs(Math.sin(a));
        const clear=axes.some(a=>Math.abs((q.x-p.x)*Math.cos(a)+(q.y-p.y)*Math.sin(a))>
          radius(a-p.angle)+radius(a-q.angle)+1);
        if(!clear)throw Error('Slip conflict '+i+' / '+j+' at '+t);
      }
    }
  }
  expect(closest).toBeGreaterThan(35);
  expect(away.size).toBe(clubCraft.length);
});

it('passes the strait marks on separate lanes and turns clear of the pedestrian bridge',async()=>{
  const {launchMarks,launchPeriod,launchTime}=await import('./marinaPlan');
  let nearest=Infinity,turn=1,step=0;
  for(let n=0;n<launchPeriod*60;n++){
    const t=n/60,p=marinaLaunch(t),before=marinaLaunch(t-1/60);
    turn=Math.min(turn,Math.cos(p.heading-before.heading));
    step=Math.max(step,Math.hypot(p.x-before.x,p.y-before.y));
    for(const mark of launchMarks)nearest=Math.min(nearest,Math.hypot(mark.x-p.x,mark.y-p.y));
  }
  expect(turn).toBeGreaterThan(.99);
  expect(step).toBeLessThan(.68);
  expect(nearest).toBeGreaterThan(5.9);
  for(const x of [2396,2428]){
    const p=marinaLaunch(launchTime(x,464));
    expect(p.x).toBeCloseTo(x);
    expect(Math.abs(p.y-464)).toBeLessThan(1);
    expect(Math.sign(Math.sin(p.heading))).toBe(x===2396?1:-1);
  }
  expect(marinaLaunch(launchTime(2412,512)).y).toBeGreaterThan(510);
});

it('keeps independently stroked rentals within their shared clearance envelope',async()=>{
  const {kayakPose,clubPose}=await import('./marinaTraffic');
  const {launchPeriod}=await import('./marinaPlan');
  let lead=0,beam=0,length=0,gap=Infinity;
  for(const craft of clubCraft.filter(c=>c.club===2620)){
    for(let frame=-1;frame<=18*60;frame++){
      const time=12+craft.j*launchPeriod+frame/60;
      const boat=clubPose(craft,time);
      const pair=[-1,1].map(side=>kayakPose(boat,side,craft.j,time));
      lead=Math.max(lead,pair[1].y-pair[0].y);
      gap=Math.min(gap,pair[1].x-pair[0].x);
      for(const p of pair){
        beam=Math.max(beam,Math.abs(p.x)+3+16*Math.abs(Math.sin(p.yaw)));
        length=Math.max(length,Math.abs(p.y)+16+3*Math.abs(Math.sin(p.yaw)));
      }
    }
  }
  expect(lead).toBeGreaterThan(7);
  expect(gap).toBeGreaterThanOrEqual(8);
  expect(beam).toBeLessThan(9);
  expect(length).toBeLessThan(22);
});

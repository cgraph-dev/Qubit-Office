import { expect,it } from 'vitest';
import type { View } from '../cityResume';
import { relocateView } from './relocatedTrips';
import { lots,walking } from './harbor';

const view:View={classic:false,labels:true,clock:50,x:2248,y:216,cx:2248,cy:216,dir:'down',zoom:10};
it('keeps indoor pairs and rewrites all old lake thresholds and histories once',()=>{
  const gates=[['dungeon',5496,1344],['dungeon',5496,1344],['castle',5496,1024],['cemetery',5320,1160],
    ...[4956,5024,5092,5948,6016,6084].map(x=>['home/'+x+'/524',2*x,1048] as const)] as const;
  const walkers=gates.map(([target,x,y],i)=>({name:String(i),target,x,y,route:[],outside:target,
    recent:[target],entered:20,pause:65}));
  const next=relocateView({...view,walkers});
  expect([next.x,next.y,next.cx,next.cy]).toEqual([...lots.cave.slice(0,2),...lots.cave.slice(0,2)]);
  next.walkers!.forEach((w,i)=>{
    const [x,y]=i<4?lots[w.target]:[2*[4804,4872,4940,5460,5528,5596][i-4],1048];
    expect([w.x,w.y]).toEqual([x,y]);
    expect(w.recent).toEqual([w.target]);
    expect(w.outside).toBe(w.target);
    expect(w.pause).toBe(65);
    expect(walking.walkable(x/8,y/8)).toBe(true);
  });
  expect(relocateView(next)).toBe(next);
  const old={...view,classic:true};
  expect(relocateView(old)).toBe(old);
});
it('replans a saved walk from the old cave to the relocated dungeon',()=>{
  const next=relocateView({...view,route:[2248,256,5496,1344]});
  expect(next.route?.slice(-2)).toEqual(lots.dungeon.slice(0,2));
  expect(next.route?.every((x,i,a)=>i%2 || walking.walkable(x/8,a[i+1]/8))).toBe(true);
});

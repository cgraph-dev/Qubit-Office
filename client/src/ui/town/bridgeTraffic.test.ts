import { apronLength, deckRadius, laneRise } from './deckProfile';
import { groundPitch } from '../../art/town/projection';
import { cityScale } from '../../art/town/cityScale';
import { bridgeLabelSide } from './bridgeTraffic';
import { crossingDepth } from './yielding';
import { expect,it } from 'vitest';
import { throughCrossings, pedestrianBridges } from './bridgeTraffic';
import { directions,walking } from './harbor';
import { advanceWalker,queueWalkers } from './yielding';

for(const [x,y,u,v] of throughCrossings){
  it('passes opposing walkers on the right at '+x+','+y,()=>{
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    for(const bike of [false,true]){
      const pair=[[x,y,u,v],[u,v,x,y]].map(([a,b,c,d])=>({
        x:a*2,y:b*2,route:directions(a*2,b*2,c*2,d*2,bike),
      }));
      for(const [i,p] of pair.entries()){
        const side=i?-1:1;
        for(let j=0;j<p.route.length-2;j+=2){
          const a=p.route[j],b=p.route[j+1];
          expect(walking.walkable(a/8,b/8)).toBe(true);
          expect((b-2*y)*dx-(a-2*x)*dy).toBe(side*8);
        }
      }
      let closest=Infinity;
      for(let tick=0;tick<600 && pair.some(p=>p.route.length);tick++){
        const held=queueWalkers(pair);
        for(const p of pair)if(p.route.length&&!held.has(p))advanceWalker(p,1/30);
        closest=Math.min(closest,Math.hypot(pair[0].x-pair[1].x,pair[0].y-pair[1].y));
      }
      expect(closest).toBeGreaterThanOrEqual(16);
      expect(pair[0]).toMatchObject({x:2*u,y:2*v,route:[]});
      expect(pair[1]).toMatchObject({x:2*x,y:2*y,route:[]});
    }
  });
}

it('reserves an occupied final step even when the fast follower is processed first',()=>{
  const front={x:156,y:-80,route:[160,-80]};
  const behind={x:112,y:-80,route:[120,-80,128,-80,136,-80,144,-80,152,-80,160,-80]};
  const opposing={x:160,y:-96,route:[152,-96,144,-96]};
  for(const order of [[front,behind,opposing],[opposing,behind,front]]){
    expect([...queueWalkers(order,behind)]).toEqual([behind]);
    expect(queueWalkers(order).size).toBe(0);
  }
  expect(queueWalkers([behind,opposing],behind).size).toBe(0);
});

for(const [x,y,u,v] of throughCrossings){
  it('clears two groups with a fast follower and staggered updates at '+x+','+y,()=>{
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    const group=[1,-1].flatMap(sign=>[0,1,2].map(rank=>{
      const a=sign>0?x:u,b=sign>0?y:v;
      const start=(2-rank)*32*sign,end=-rank*32*sign;
      const sx=2*a+dx*start-dy*8*sign,sy=2*b+dy*start+dx*8*sign;
      const tx=2*(x+u-a)+dx*end-dy*8*sign,ty=2*(y+v-b)+dy*end+dx*8*sign;
      return {x:sx,y:sy,tx,ty,route:directions(sx,sy,tx,ty)};
    }));
    for(let i=0;i<600&&group.some(p=>p.route.length);i++){
      const held=queueWalkers(i%2?group:[...group].reverse(),group[2]);
      for(const p of group)if(!held.has(p)&&p.route.length)
        advanceWalker(p,[.25,1/30,1/60][i%3],p===group[2]);
      for(let j=0;j<group.length;j++)for(const p of group.slice(j+1)){
        expect(Math.hypot(group[j].x-p.x,group[j].y-p.y)).toBeGreaterThanOrEqual(15.99);
      }
    }
    for(const p of group)expect([p.x,p.y,...p.route]).toEqual([p.tx,p.ty]);
  });
}

for(const [a,b,u,v] of throughCrossings){
  it('keeps projected feet, sorting and captions inside the deck at '+a,()=>{
    const vertical=a===u;
    const feet=(x:number,y:number)=>crossingDepth({x,y,route:[]});
    if(vertical){
      expect(feet(a*2+8,b+v)).toBe(b+v);
      expect(bridgeLabelSide(a*2-8,b+v)).toBe('left');
      expect(bridgeLabelSide(a*2+8,b+v)).toBe('right');
      return;
    }
    const rear=feet(a+u,b*2-8),front=feet(a+u,b*2+8);
    expect((front-rear)*groundPitch).toBeGreaterThan(cityScale.standingHeight);
    expect(bridgeLabelSide(a+u,rear)).toBe('above');
    expect(bridgeLabelSide(a+u,front)).toBe('below');
    for(const dir of [-1,1]){
      const y=b*2+dir*8;
      for(const [end,sign] of [[2*a,-1],[2*u,1]]){
        let previous=laneRise;
        for(let d=0;d<=2*apronLength;d+=.25){
          const x=end+sign*d;
          const rise=dir*(feet(x,y)-2*b);
          expect(rise).toBeLessThanOrEqual(previous);
          expect(previous-rise).toBeLessThan(.25);
          expect(bridgeLabelSide(x,feet(x,y))).toBe(dir<0?'above':'below');
          previous=rise;
        }
        expect(previous).toBe(8);
      }
      for(let x=2*a;x<=2*u;x++){
        const depth=feet(x,y);
        expect(depth).toBe(b*2+dir*laneRise);
        expect(depth).toBe(crossingDepth({x,y,route:[x+dir*8,y]}));
        expect(Math.abs(depth-b*2)).toBeLessThan(2*deckRadius(false)-4);
        expect(Math.abs(depth-feet(x+1,y))).toBeLessThan(1);
      }
      expect(feet(a+u,y)).toBe(b*2+dir*laneRise);
    }
  });
}

it('keeps both lanes through the fairground thresholds to the north and south junctions',async()=>{
  const {fairAccess:[x,north,,south]}=await import('./hillPlan');
  for(const sign of [-1,1]){
    const [from,to]=sign>0?[north,south]:[south,north];
    const route=directions(x*2,from*2,x*2,to*2);
    expect(route.slice(-2)).toEqual([x*2,to*2]);
    for(let i=0;i<route.length;i+=2){
      const y=route[i+1];
      if(y!==from*2&&y!==to*2)expect(route[i]).toBe(x*2-sign*8);
    }
  }
});

it('reserves the same posts and tapered approaches from both banks',async()=>{
  const {deckBounds,landingRun}=await import('./deckProfile');
  for(const [x,y,u,v] of pedestrianBridges){
    const vertical=x===u;
    const bounds=deckBounds([x,y,u,v]);
    expect(bounds).toEqual(deckBounds([u,v,x,y]));
    expect(bounds[vertical?2:3]).toBe(2*(deckRadius(vertical)+2));
    expect(bounds[vertical?3:2]).toBe(Math.hypot(x-u,y-v)+2*landingRun(vertical));
  }
});

import { expect,it } from 'vitest';
import { pedestrianBridges } from './bridgeTraffic';
import { directions,walking } from './harbor';
import { advanceWalker,queueWalkers } from './yielding';

for(const [x,y,u,v] of pedestrianBridges){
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

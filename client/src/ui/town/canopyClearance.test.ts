import {expect,it} from 'vitest';
import {canopyClearance} from './canopyClearance';

it('protects the middle of a crown on translated and scaled terrain tiles',()=>{
  const path={} as Path2D;
  const c={
    lineWidth:3,
    getTransform:()=>({a:3,b:0,c:0,d:2,e:-60,f:30}),
    isPointInStroke:(_:Path2D,x:number,y:number)=>x===60&&Math.abs(y-80)<6,
    isPointInPath:()=>false
  };
  const clear=canopyClearance(c as unknown as CanvasRenderingContext2D,[{path,radius:8}]);
  expect(clear(40,40,18,30)).toBe(false);
  expect(clear(54,40,18,30)).toBe(true);
  expect(c.lineWidth).toBe(3);
  c.isPointInPath=()=>true;
  expect(canopyClearance(c as unknown as CanvasRenderingContext2D,[{path,radius:1,solid:true}])(54,40,18,30)).toBe(false);
});

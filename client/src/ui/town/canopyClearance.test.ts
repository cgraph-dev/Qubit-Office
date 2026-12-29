import {expect,it} from 'vitest';
import {canopyClearance,fitsPlant} from './canopyClearance';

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

it('accounts for asymmetric anchors and the part below the trunk',()=>{
  let bounds:number[]=[];
  fitsPlant((...args)=>{bounds=args;return true},{width:48,height:60,ax:19,ay:56},10,12,.5);
  expect(bounds).toEqual([12.5,14,24,30]);
});

it('reserves rounded trail ends without changing the next drawing pass',()=>{
  const c={
    lineWidth:3,lineCap:'butt',lineJoin:'bevel',
    getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),
    isPointInStroke:()=>c.lineCap==='round'&&c.lineJoin==='round'
  };
  const clear=canopyClearance(c as unknown as CanvasRenderingContext2D,[{path:{} as Path2D,radius:8}]);
  expect(clear(0,0,10,20)).toBe(false);
  expect([c.lineWidth,c.lineCap,c.lineJoin]).toEqual([3,'butt','bevel']);
});

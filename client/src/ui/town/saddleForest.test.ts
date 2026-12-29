import {it,expect} from 'vitest';
import {saddleOwner,stemClearance} from './saddleForest';

const tree={width:36,height:48,ax:18,ay:45};
const tile={x:1780,y:-1380,w:1080,h:1368};
const entry={tree,x:2020,y:-1000,k:1};

it('transfers upper and lower seam crowns outside the former trunk cutoffs',()=>{
  let seam=-1042;
  const c={
    lineWidth:3,
    getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:3848}),
    isPointInPath:()=>false,
    isPointInStroke:(_:Path2D,_x:number,y:number)=>Math.abs(y-3848-2*seam)<c.lineWidth,
  };
  const owner=saddleOwner(c as unknown as CanvasRenderingContext2D,{} as Path2D,tile);
  expect(owner(entry)).toBe('saddle');
  expect(owner({...entry,y:-920})).toBe('summit');
  seam=-570;
  expect(owner({...entry,y:-535})).toBe('saddle');
  expect(owner({...entry,x:1790,y:-535})).toBe('edge');
  expect(c.lineWidth).toBe(3);
});

it('keeps new trunks clear across negative row boundaries but allows crown overlap',()=>{
  const free=stemClearance([entry]);
  expect(free(2020,-1002,30)).toBe(false);
  expect(free(2031,-996,30)).toBe(false);
  expect(free(2040,-1002,30)).toBe(true);
  expect(free(2020,-980,36)).toBe(true);
});

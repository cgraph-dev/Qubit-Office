import {it,expect} from 'vitest';
import {waveTile} from './seaSurface';

function strokes(index:number){
  const marks:number[][]=[];
  waveTile({fillRect:(...args:number[])=>marks.push(args)} as CanvasRenderingContext2D,index);
  return marks;
}

it('wraps crest ends and loops the sea without a seam',()=>{
  expect(strokes(0)).toEqual(strokes(24));
  expect(strokes(1)).not.toEqual(strokes(0));
  for(let frame=0;frame<24;frame++){
    const lines=strokes(frame);
    for(const [i,[x,y,n]] of lines.entries()){
      if(x+n>288)expect(lines[i+1]).toEqual([0,y,x+n-288,1]);
    }
  }
});

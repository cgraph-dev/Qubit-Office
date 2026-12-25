import {afterEach, expect, it, vi} from 'vitest';
import {aquatics} from './aquatics';
import type {AgentInfo} from '../../../../shared/types';
afterEach(()=>{vi.unstubAllGlobals()});

it('keeps pool guests selectable outside both glazed wings without moving room seats',()=>{
  vi.stubGlobal('Path2D', class {});
  const canvas = new Proxy({}, {get:()=>()=>{}}) as CanvasRenderingContext2D;
  const guests = ['Luna','Nova'].map(name=>({name,id:name,seed:1} as AgentInfo));
  for (const exterior of [false,true]) {
    const marks: number[]=[];
    aquatics(canvas,'pool',2,guests,(_,x)=>marks.push(x),false,[1,1],exterior);
    expect(marks).toEqual(exterior ? [24,360] : [84,276]);
  }
});

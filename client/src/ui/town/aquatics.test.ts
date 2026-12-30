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

it('keeps patrols, rescues and bystanders inside their own lanes across cycles',()=>{
  vi.stubGlobal('Path2D', class {});
  const canvas = new Proxy({}, {get:()=>()=>{}}) as CanvasRenderingContext2D;
  const guests=['Rio','Skye','Leo'].map(name=>({name,id:name,seed:1} as AgentInfo));
  for(let tick=0;tick<1920;tick++){
    const positions=new Map<string,number>();
    aquatics(canvas,'pool',tick/10,guests,(id,x,y)=>{
      if(x<46||x>338|| (id==='Leo'?y<170:y>164)) throw Error('Swimmer outside lane '+[id,tick,x,y]);
      positions.set(id,x);
    },false,[1,1],true);
    if(positions.get('Skye')!-positions.get('Rio')!<35.99) throw Error('Crowded lane '+tick);
  }
});

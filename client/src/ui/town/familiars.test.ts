import { expect,it } from 'vitest';
import { companionMotion, familiar, familiars } from './familiars';

it('turns around the feet at the same speed across frame rates',()=>{
  for(const fps of [12,30,60,120]){
    const follow=companionMotion();
    expect(follow(1,'right',true,0,false).x).toBe(-20);
    for(let i=1;i<=fps/3;i++){
      const {x,y}=follow(1,'left',true,i/fps,false);
      expect(Math.hypot(x,y)).toBeGreaterThan(16);
      if(i===fps/6)expect([Math.abs(x),y]).toEqual([0,17]);
    }
    expect(follow(1,'up',true,.4,false)).toEqual({x:20,y:4,left:true});
    expect(follow(1,'right',true,.42,true).x).toBe(-20);
    expect(follow(1,'left',false,2,false).x).toBe(18);
    expect(follow(2,'down',false,2.1,false).x).toBe(-18);
  }
});

it('gives each companion a unique still and motion, with stable reduced motion',()=>{
  const pose=(id:number,time:number,still:boolean)=>{
    const pixels:number[][]=[];
    const c={save(){},restore(){},scale(...v:number[]){pixels.push(v)},translate(...v:number[]){pixels.push(v)},fillRect(...v:number[]){pixels.push(v)}};
    familiar(c as unknown as CanvasRenderingContext2D,id,0,0,time,still,time,true);
    return JSON.stringify(pixels);
  };
  const stills=new Set<string>();
  for(let i=1;i<familiars.length;i++){
    stills.add(pose(i,0,true));
    expect(pose(i,0,true)).toBe(pose(i,.24,true));
    expect(pose(i,0,false)).not.toBe(pose(i,.24,false));
    expect(pose(i,1,false)).not.toBe(pose(i,1.12,false));
  }
  expect(stills.size).toBe(10);
});

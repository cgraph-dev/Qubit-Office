import { ScreenObstacles, obstruction } from './screenObstacles';
import { bridgeLabelSide, pedestrianBridges } from "./bridgeTraffic";
import { expect, it } from 'vitest';
import { layoutCaptions, type StreetCaption } from './captionLayout';

const name = {x: 40, y: 80, text: 'Aya', width: 40, speaking: true, alpha: 1};

it.each([.5, 1, 1.25])('clears a later walker and its pin at %sx', unit => {
  const person = {left: 100+55*unit, right: 100+74*unit, top: 20+60*unit, bottom: 20+100*unit};
  const [label] = layoutCaptions([name], [person], 100, 20, unit);
  expect(label.y).toBe(32);
  expect(20 + (label.y+15)*unit).toBeLessThan(person.top);
});

it('limits stacks at entrances and ignores hidden speakers', () => {
  const labels = layoutCaptions([{...name, alpha: 0}, ...Array(6).fill(name)], [], 0, 0, 1);
  expect(labels.map(l => l.y)).toEqual([80,64,48,32]);
  expect(labels[0].alpha).toBe(1);
});

it('suppresses a caption trapped between the viewport and a sign', () => {
  expect(layoutCaptions([name], [{left: 0, right: 50, top: 5, bottom: 50}], 0, -70, 1)).toEqual([]);
});


for(const [a,b,u,v] of pedestrianBridges){
  it('keeps six names clear of walkers on the bridge at '+a,()=>{
    const vertical=a===u;
    const people=[-8,8].flatMap(d=>[-32,0,32].map(step=>{
      const x=a+u+(vertical?d:step), y=b+v+(vertical?step:d);
      const side=bridgeLabelSide(x,y)!;
      expect(side).toBe(vertical?(d<0?'left':'right'):(d<0?'above':'below'));
      const feet=(y-b-v)*1.6+180;
      return {...name,width:86,x:(x-a-u)*2+240,y:feet-90,lane:{side,feet,size:2}} satisfies StreetCaption;
    }));
    const obstacles=people.map(({x,lane:{feet}})=>({left:x-20,right:x+20,top:feet-62,bottom:feet+4}));
    const labels=layoutCaptions(people,obstacles,0,0,1,480,360);
    expect(labels).toHaveLength(6);
    for(const [i,l] of labels.entries()){
      expect(l.y).toBeGreaterThan(0);
      expect(obstacles.some(o=>o.left<l.x+43 && o.right>l.x-43 && o.top<l.y+15 && o.bottom>l.y)).toBe(false);
      expect(labels.slice(i+1).some(o=>Math.abs(o.x-l.x)<86&&Math.abs(o.y-l.y)<16)).toBe(false);
    }
  });
}

it('keeps bridge names in the viewport when the outer lane is at the edge',()=>{
  const [label]=layoutCaptions([{...name,lane:{side:'left',feet:120,size:1}}],[],0,0,1,160,160);
  expect(label.x).toBe(name.x);
  expect(label.pointer).toBeUndefined();
});

it('skips distant labels while keeping edge pixels and the last available row',()=>{
  const visible=(x:number,y:number)=>layoutCaptions([{...name,x,y}],[],0,0,1,100,100);
  expect(visible(-22,40)).toHaveLength(0);
  expect(visible(122,40)).toHaveLength(0);
  expect(visible(40,150)).toHaveLength(0);
  expect(visible(-19,40)).toHaveLength(1);
  expect(visible(119,40)).toHaveLength(1);
  expect(visible(40,147)[0]?.y).toBe(99);
});

it('matches ordered obstacle scans across rows, viewport changes and pooled frames',()=>{
  const grid=new ScreenObstacles();
  for(const height of [900,260,740,0]){
    grid.reset(height);
    expect(grid.first(-200,-200,2000,2000)).toBeUndefined();
    const boxes=Array.from({length:350},(_,i)=>{
      const left=i*181%1200-40, top=i*137%1000-60;
      const right=left+10+i%75, bottom=top+5+i%85;
      grid.add(left,top,right-left,bottom-top);
      return {left,top,right,bottom};
    });
    for(let i=0;i<500;i++){
      const x=i*59%1300-50,y=i*193%1100-90;
      const match=obstruction(boxes,x,y,x+80,y+46);
      expect(grid.first(x,y,x+80,y+46)?.order).toBe(match?boxes.indexOf(match):undefined);
    }
    const names=Array.from({length:20},(_,i)=>({...name,x:30+i*50,y:28+i*33}));
    expect(layoutCaptions(names,grid,0,0,1)).toEqual(layoutCaptions(names,boxes,0,0,1));
  }
});

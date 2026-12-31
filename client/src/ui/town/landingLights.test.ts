import { expect, it } from 'vitest';
import { ferrySignal, landingLights } from './landingLights';
import { gangway, landings, voyage } from './yacht';

const fixtures = landingLights();
function frame(x:number, time:number) {
  const tones:string[] = [];
  const flag:number[][] = [];
  const c = {
    fillStyle:'',
    fillRect(){ tones.push(this.fillStyle); },
    quadraticCurveTo(...points:number[]){ flag.push(points); },
    save(){},restore(){},translate(){},scale(){},beginPath(){},moveTo(){},
    lineTo(){},closePath(){},stroke(){},fill(){},
  };
  fixtures.find(layer=>layer.x===2*x)!.paint(c as unknown as CanvasRenderingContext2D,time,new Map(),1);
  return {tones,flag};
}

it('displays boarding green only at a deployed gangway throughout a round trip',()=>{
  for (const [x] of landings) {
    for(let i=0;i<2*voyage*8;i++){
      const time=i/8;
      const {tones}=frame(x,time);
      expect(tones.includes('#6affc0')).toBe(gangway(time)?.x===x);
      expect(tones.includes('#ff995d')).toBe(gangway(time)?.x!==x);
    }
  }
});

it('animates the entrance pennant from the city clock and holds it when paused',()=>{
  expect(frame(508,0).flag).not.toEqual(frame(508,.5).flag);
  expect(frame(508,.5)).toEqual(frame(508,.5));
});

it('runs ferry guides shoreward on arrival and outward only at departure',async()=>{
  const {ferryDecks}=await import('./quayPlan');
  for(const deck of ferryDecks){
    const arrival=deck.dir>0?28:12;
    expect(ferrySignal(deck.x,arrival+.5)).toBe(-1);
    expect(ferrySignal(deck.x,arrival+2)).toBe(0);
    expect(ferrySignal(deck.x,arrival+3.5)).toBe(1);
    for(const y of deck.guides){
      expect((y-deck.shore)*deck.dir).toBeGreaterThan(4);
      expect((deck.lightY-y)*deck.dir).toBeGreaterThan(2);
    }
  }
});

it('keeps warning lenses on the cargo divider outside the passenger lanes',async()=>{
  const {dividerLights,freightBays,quayWalks}=await import('./quayPlan');
  expect(dividerLights).toHaveLength(8);
  for(const {lane,x,y} of dividerLights){
    expect(freightBays.find(b=>b.lane===lane)?.divider).toBe(x);
    expect(quayWalks.every(u=>Math.abs(u-x)>=7)).toBe(true);
    expect(fixtures.some(f=>f.x===2*x&&f.y===2*y&&f.glow)).toBe(true);
  }
});

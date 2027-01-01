import { expect, it, vi } from 'vitest';
import { actionTiming, speaker, conversations } from './conversation';

it('lets the first speaker finish before the reply and stops at departure', () => {
  expect([-1, 0, 1, 1.36, 1.4, 2.6, 2.8].map((t) => speaker(t, 1.4))).toEqual([0, -1, -1, 0, 1, 1, 0]);
});

it('limits dialogue to visible pairs and keeps nearby speech boxes apart', () => {
  const fillText = vi.fn();
  const c = new Proxy(
    { fillText, measureText: () => ({ width: 90 }) },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  for (const enabled of [false, true]) {
    const chat = conversations(c, 1, 0, 0, 300, 240, enabled);
    chat.say('court', 0, 30, 80);
    chat.say('park', 1, 360, 80);
    chat.say('garden', -1, 70, 80);
    chat.say('football', 1, 75, 90);
    chat.say('bench', 1, 120, 190);
    chat.paint();
    expect(fillText).toHaveBeenCalledTimes(enabled ? 2 : 0);
  }
  expect(fillText.mock.calls[0][0]).not.toBe(fillText.mock.calls[1][0]);
});

it('keeps the same trip quiet after its initial caption until the next activity or recall', () => {
  const state = actionTiming();
  expect(state.alpha('a', 'walking', 10, false)).toBe(0);
  expect(state.alpha('a', 'walking', 11, false)).toBe(1);
  expect(state.alpha('a', 'walking', 14, false)).toBe(0);
  expect(state.alpha('a', 'walking', 14, true)).toBe(1);
  expect(state.alpha('a', 'reading', 15, false)).toBe(0);
  expect(state.alpha('a', 'reading', 16, false)).toBe(1);
  state.forget('a');
  expect(state.alpha('a', 'reading', 17, false)).toBe(0);
});

it('prioritizes the followed speaker and keeps action captions off name tags', () => {
  const fillText = vi.fn();
  const c = new Proxy(
    { fillText, measureText: () => ({ width: 90 }) },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  const chat = conversations(c, 1, 0, 0, 300, 240, true);
  chat.add('walking', 90, 90, false);
  chat.add('talking', 90, 90, true);
  chat.add('reply', 90, 90, true, true);
  chat.add('hidden by name', 200, 190, false);
  chat.paint([{x: 200, y: 160, width: 80}]);
  expect(fillText.mock.calls.map(([text]) => text)).toEqual(['reply']);
});

it('projects stage lines without baking any speech into the low-resolution texture',async()=>{
  const {sceneLines}=await import('../../world/render/officeBubble');
  const canvas={} as HTMLCanvasElement;
  sceneLines.set(canvas,[]);
  const chat=conversations({canvas} as CanvasRenderingContext2D,1,0,0,384,224,true);
  chat.add('Penthouse pitch',192,110,false);
  chat.add('Hello',150,100,true);
  chat.paint();
  expect(sceneLines.get(canvas)).toMatchObject([{text:'Penthouse pitch',x:192,y:110,speech:false},{text:'Hello',speech:true}]);
});

it('lifts speech clear of a projected gate without moving it to a different speaker', () => {
  const roundRect = vi.fn();
  const c = new Proxy(
    { roundRect, measureText: () => ({width:80}) },
    {get:(obj,key)=>Reflect.get(obj,key) ?? (()=>{})},
  ) as unknown as CanvasRenderingContext2D;
  const gate = {left:120,right:180,top:130,bottom:175} as DOMRect;
  for (const [scale,pitch] of [[1,1],[.5,.75],[2,.75]]) {
    roundRect.mockClear();
    const chat=conversations(c,scale,-35,12,320,240,true,scale*pitch);
    chat.add('Hello',185/scale,130/(scale*pitch),true);
    chat.paint([],1,[gate]);
    expect(roundRect).toHaveBeenCalledOnce();
    const [x,y,w,h]=roundRect.mock.calls[0];
    expect(x+w/2-35).toBe(150);
    expect(y+h+12+9).toBeLessThanOrEqual(gate.top);
    roundRect.mockClear();
    chat.paint([],1,[{...gate,top:60} as DOMRect]);
    expect(roundRect).not.toHaveBeenCalled();
  }
});

it('reuses fitted dialogue until the font or available width changes', () => {
  const measureText=vi.fn((text:string)=>({width:Array.from(text).length*9}));
  const fillText=vi.fn();
  const c=new Proxy({measureText,fillText},{
    get:(obj,key)=>Reflect.get(obj,key) ?? (()=>{}),
  }) as unknown as CanvasRenderingContext2D;
  function paint(width:number,speech:boolean,x:number){
    const dialogue=conversations(c,1,0,0,width,240,true);
    dialogue.add('Conversation at the waterfront',x,110,speech);
    dialogue.paint();
    return fillText.mock.calls.at(-1)!;
  }
  const first=paint(420,true,90);
  expect(first[0]).toMatch(/…$/);
  measureText.mockClear();
  const second=paint(420,true,220);
  expect(second[0]).toBe(first[0]);
  expect(second[1]).not.toBe(first[1]);
  expect(measureText).not.toHaveBeenCalled();
  expect(paint(120,true,90)[0].length).toBeLessThan(first[0].length);
  expect(paint(420,false,90)[0].length).toBeGreaterThan(first[0].length);
});

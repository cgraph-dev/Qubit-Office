import { drawElevation, glassMote } from './windows';
import {expect, it} from 'vitest';
import {paintedLights,frameGrid,frameProfile,windowFrame} from './windowFrame';

it.each(['tower','tech','exchange','homes','suburb','hospital','police','station'])(
  'keeps the %s frame and clear opening inside each surveyed bay',id=>{
    for(const [w,h] of [[4,7],[8,24],[32,19],[90,30]]){
      const draws:number[][]=[];
      const c={fillRect:(...r:number[])=>draws.push(r),clearRect(){} } as unknown as CanvasRenderingContext2D;
      const pane=windowFrame(c,id,10,20,w,h);
      expect(pane.x).toBeGreaterThan(10);
      expect(pane.y).toBeGreaterThan(20);
      expect(pane.x+pane.w).toBeLessThan(10+w);
      expect(pane.y+pane.h).toBeLessThan(20+h);
      expect(pane.w*pane.h).toBeGreaterThan(w*h*.5);
      for(const [x,y,a,b] of draws){
        expect(x).toBeGreaterThanOrEqual(10);
        expect(y).toBeGreaterThanOrEqual(20);
        expect(x+a).toBeLessThanOrEqual(10+w+.0001);
        expect(y+b).toBeLessThanOrEqual(20+h+.0001);
      }
    }
  });

it('keeps rails aligned under uniform sprite scaling and omits splits in narrow lights',()=>{
  for(const id of ['tower','homes','police']){
    const profile=frameProfile(id);
    const small=frameGrid(profile,6,16),large=frameGrid(profile,24,64);
    expect(small.columns).toBe(1);
    expect(small.rail).toBe(large.rail);
    expect(large.edge).toBeCloseTo(small.edge*4);
    expect(frameGrid(profile,36,12).columns).toBe(3);
  }
});

it.each(['tower','shop','farm'])('keeps painted %s lights opaque and behind the frame bars',id=>{
  const order:string[]=[];
  const c={fillRect(){order.push('frame')}} as unknown as CanvasRenderingContext2D;
  const pane=windowFrame(c,id,2,7,19,17,(x,y,w,h)=>{
    expect(x).toBeGreaterThan(2);
    expect(y).toBeGreaterThan(7);
    expect(x+w).toBeLessThan(21);
    expect(y+h).toBeLessThan(24);
    order.push('glass');
  });
  expect(order.filter(pass=>pass==='glass')).toHaveLength(1);
  // Two reveals, horizontal bar and vertical bar, with their highlights.
  expect(order.slice(order.indexOf('glass')+1)).toEqual(Array(6).fill('frame'));
  expect(pane.meetingRail).toBe(0);
});

it.each([[14,13],[10,8],[13,14],[26,6],[26,16]])(
  'keeps late lighting inside every %dx%d painted opening',(w,h)=>{
    const bars:number[][]=[];
    let glazed=false;
    const c={fillRect:(...r:number[])=>{if(glazed)bars.push(r)}} as unknown as CanvasRenderingContext2D;
    const glass=windowFrame(c,'shop',0,0,w,h,()=>{glazed=true});
    const lights=paintedLights('shop',w,h);
    const {columns,rail}=frameGrid('recess',w,h);
    expect(lights).toHaveLength(columns*(rail?2:1));
    for(const light of lights){
      expect(light.x).toBeGreaterThanOrEqual(glass.x);
      expect(light.y).toBeGreaterThanOrEqual(glass.y);
      expect(light.x+light.w).toBeLessThanOrEqual(glass.x+glass.w+.0001);
      expect(light.y+light.h).toBeLessThanOrEqual(glass.y+glass.h+.0001);
      expect(Math.min(light.w,light.h)).toBeGreaterThan(0);
      // The first two strokes are the inset shadows on the glass.
      for(const [x,y,a,b] of bars.slice(2)){
        const overlapX=Math.min(light.x+light.w,x+a)-Math.max(light.x,x);
        const overlapY=Math.min(light.y+light.h,y+b)-Math.max(light.y,y);
        expect(Math.min(overlapX,overlapY)).toBeLessThan(.0001);
      }
    }
  });

it('matches the animated residential sash to the four clear lights at sprite scale',()=>{
  const scale=6*.36;
  const lights=paintedLights('homes',17,23);
  expect(lights).toHaveLength(4);
  const c={fillRect(){},clearRect(){}} as unknown as CanvasRenderingContext2D;
  const pane=windowFrame(c,'homes',0,0,17*scale,23*scale);
  const centre=pane.y+pane.h*pane.meetingRail;
  for(const [top,bottom] of [[lights[0],lights[1]],[lights[2],lights[3]]]){
    expect((top.y+top.h)*scale).toBeCloseTo(centre-pane.railDepth/2);
    expect(bottom.y*scale).toBeCloseTo(centre+pane.railDepth/2);
    expect(bottom.w).toBeGreaterThanOrEqual(5);
    expect(bottom.h).toBeGreaterThanOrEqual(7);
  }
});

it('keeps drifting light inside the opening throughout the cycle',()=>{
  for(const phase of [0,.5,12.6,35.8]){
    for(let i=0;i<200;i++){
      const {u,v,alpha}=glassMote(i/20,phase);
      expect(Math.min(u,1-u,v,1-v)).toBeGreaterThan(.03);
      expect(alpha).toBeGreaterThanOrEqual(0);
      expect(alpha).toBeLessThanOrEqual(1);
    }
  }
});

it('uses crisp magnified art and restores the caller filter after each elevation',()=>{
  const seen:boolean[]=[];
  const ctx={imageSmoothingEnabled:true,getTransform:()=>({a:2,d:2}),
    drawImage(){seen.push(this.imageSmoothingEnabled)}};
  for(const width of [40,100,200]){
    drawElevation(ctx as unknown as CanvasRenderingContext2D,
      {width:200,height:200} as HTMLCanvasElement,0,0,width,width);
    expect(ctx.imageSmoothingEnabled).toBe(true);
  }
  expect(seen).toEqual([true,false,false]);
});

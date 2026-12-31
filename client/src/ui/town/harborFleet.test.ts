import { expect, it } from 'vitest';
import { cabinGrid, model } from './harborFleet';

it.each([8,12,15,20,34])('keeps projected cabin frames inside the %i unit wall', span => {
  const bays = cabinGrid(span);
  expect(bays[0].left).toBeCloseTo(1.4);
  const last = bays[bays.length-1];
  expect(last.left + last.width).toBeCloseTo(span-1.4);
  for (const [i, bay] of bays.entries()) {
    expect(bay.width).toBeGreaterThan(2);
    if (i) expect(bay.left - bays[i-1].left - bays[i-1].width).toBeCloseTo(.8);
    for (let step=0; step<32; step++) {
      const at = model(step * Math.PI / 16);
      for (const side of [true,false]) {
        const point = (u:number) => side ? at(u,6,16) : at(15,u,16);
        const start = point(0), finish = point(span);
        for (const edge of [bay.left, bay.left + bay.width]) {
          for (const axis of [0,1]) {
            expect(start[axis]+(finish[axis]-start[axis])*edge/span).toBeCloseTo(point(edge)[axis]);
          }
        }
      }
    }
  }
});

it('takes the through ferry to open sea and back under both elevated decks',async()=>{
  const {sailingAt,sailings}=await import('./harborFleet');
  const {fairway,highDecks}=await import('./harborChannel');
  const ferry=sailings[2];
  const crossed=new Set<string>();
  let ocean=false,basin=false,margin=Infinity;
  for(let i=0;i<4096;i++){
    const t=i*ferry.period/4096;
    const p=sailingAt(ferry,t);
    ocean ||= p.x < -100;
    basin ||= p.x > 1500;
    for(const {x,half} of highDecks){
      if(Math.abs(p.x-x)>half+27*ferry.scale)continue;
      crossed.add(x+'/'+Math.sign(Math.cos(p.angle)));
      margin=Math.min(margin,p.y-fairway.north,fairway.south-p.y);
    }
  }
  expect(ocean&&basin).toBe(true);
  expect(crossed.size).toBe(2*highDecks.length);
  expect(margin).toBeGreaterThan(8*ferry.scale+7);
  expect(fairway.clearance).toBeGreaterThan(33*ferry.scale);
});

it('separates all eight hulls for a full timetable, including passing and turns',async()=>{
  const {sailingAt,sailings,outline,tideCycle}=await import('./harborFleet');
  // Separating-axis test on the projected hulls, allowing for bobbing and
  // motion between samples. Project onto edge normals of both hulls.
  type Hull = number[][];
  function separated(a:Hull,b:Hull){
    return [a,b].some(hull=>hull.some(([x,y],i)=>{
      const [u,v]=hull[(i+1)%hull.length];
      const project=([px,py]:number[])=>px*(v-y)-py*(u-x);
      const left=a.map(project),right=b.map(project);
      const margin=3*Math.hypot(u-x,v-y);
      return Math.max(...left)+margin<Math.min(...right)||
        Math.max(...right)+margin<Math.min(...left);
    }));
  }
  const {skiAt}=await import('./outdoorCrew');
  // The ski has its own clock. Protect its entire swept envelope, even
  // on future cycles when its phase differs from the tug's.
  const path=Array.from({length:360},(_,i)=>skiAt(i*Math.PI/180/.43));
  const l=Math.min(...path.map(p=>p.x))-15,r=Math.max(...path.map(p=>p.x))+15;
  const top=Math.min(...path.map(p=>p.y))-6,bottom=Math.max(...path.map(p=>p.y))+6;
  const ski=[[l,top],[r,top],[r,bottom],[l,bottom]];
  const sea=new Set<number>();
  for(let tick=0;tick<tideCycle*30;tick++){
    const t=tick/30;
    const fleet=sailings.map((route,i)=>{
      const {x,y,angle}=sailingAt(route,t);
      if(x<-100)sea.add(i);
      const at=model(angle);
      const hull=outline.map(([u,v])=>{
        const [dx,dy]=at(u,v);
        return [x+dx*route.scale,y+dy*route.scale];
      });
      if(x>l-42&&x<r+42&&y>top-25&&y<bottom+25&&!separated(hull,ski))
        throw Error('Ski conflict '+i+' at '+t);
      return {x,y,hull};
    });
    for(const [i,a] of fleet.entries())for(let j=0;j<i;j++){
      const b=fleet[j];
      if(Math.abs(a.x-b.x)>86||Math.abs(a.y-b.y)>50)continue;
      if(!separated(a.hull,b.hull))throw Error('Hull conflict '+i+' / '+j+' at '+t);
    }
  }
  expect(sea.size).toBe(sailings.length);
});

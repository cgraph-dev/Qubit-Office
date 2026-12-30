import { terminalAccess, transferGate, transferRows, transferLoop } from './expansion';
import { campusDashes, campusPairs, campusZebras } from './campusMarkings';
import { circuitDividers } from './expansion';
import { expressY, terminalCrossings } from './terminalPlan';
import { cycleSections } from './cycleways';
import { expect, it } from 'vitest';
import { track } from './streetTrack';
import { roads, turningBays, crossings, junctions, verticalCrossings } from './geography';
import { laneArrows, expressArrows, roadDashes, roadTransitGuides } from './roadMarkings';

const stripes = roadDashes();

it('fits full-length centre stripes even on the short FX and police links', () => {
  for (const {kind, points} of stripes) {
    let length = 0;
    for (let i=1; i<points.length; i++) {
      length += Math.hypot(points[i].x-points[i-1].x, points[i].y-points[i-1].y);
    }
    expect(length).toBeCloseTo(kind==='primary' ? 9 : 7, 1);
  }
  for(const x of [798,962]){
    const link=stripes.filter(d=>d.points[0].x===x && d.points[0].y>325 && d.points[0].y<405);
    expect(link.length).toBeGreaterThanOrEqual(2);
  }
});

it('keeps paint off junction centres, zebra stripes and approach bars', () => {
  const conflicts = stripes.flatMap(d=>d.points).filter(({x,y})=>
    junctions.some(([u,v])=>Math.abs(x-u)<=16 && Math.abs(y-v)<=16) ||
    crossings.some(([u,v])=>Math.abs(x-u)<=9 && Math.abs(y-v)<=20) ||
    verticalCrossings.some(([u,v])=>Math.abs(x-u)<=16 && Math.abs(y-v)<=9)
  );
  expect(conflicts).toEqual([]);
});

it('keeps cyan transit guides aligned to the civic avenue and outside junctions', () => {
  const guides = roadTransitGuides();
  expect(guides.length).toBeGreaterThan(20);
  expect(guides.every(points => points.length >= 2)).toBe(true);
  expect(guides.flat().some(({ x, y }) => insideBand(x, y))).toBe(false);
});

function insideBand(x: number, y: number) {
  return junctions.some(([u, v]) => Math.abs(x - u) <= 16 && Math.abs(y - v) <= 16) ||
    crossings.some(([u, v]) => Math.abs(x - u) <= 9 && Math.abs(y - v) <= 20) ||
    verticalCrossings.some(([u, v]) => Math.abs(x - u) <= 16 && Math.abs(y - v) <= 9);
}

it('keeps both guide lanes on asphalt and clear of centre paint', () => {
  const centre = roads.flatMap(road => road.split(/(?=M)/).flatMap(track));
  const guides = roadTransitGuides().flat();
  for (const y of [297,319]) expect(guides.some(p=>p.y===y)).toBe(true);
  for (const {x,y} of guides) {
    let nearest = Infinity;
    for (const p of centre) nearest = Math.min(nearest,(x-p.x)**2+(y-p.y)**2);
    expect(nearest).toBeLessThan(12**2);
    expect(nearest).toBeGreaterThan(3**2);
  }
});

it('reserves both transfer mouths even where the south arm is offset', () => {
  const approach = stripes.flatMap(d=>d.points).filter(p=>p.y===165);
  for (const x of [2158,2219]) {
    expect(approach.filter(p=>Math.abs(p.x-x)<=10)).toEqual([]);
  }
});

it('keeps cycle paths outside motor lanes, turning bays and pedestrian stripes', () => {
  const edges = [...roads,...turningBays].map(path=>path.split(/(?=M)/).flatMap(track));
  const sections=cycleSections();
  expect(sections.reduce((sum,s)=>sum+s.right-s.left,0)).toBeGreaterThan(1200);
  for(const {left,right,y} of sections){
    for(const [i,lane] of edges.entries()){
      const clearance=i===4?24:20;
      const conflict=lane.find(p=>Math.hypot(p.y-y,Math.max(left-p.x,p.x-right,0))<clearance+4);
      expect(conflict, left+','+y+' road '+i).toBeUndefined();
    }
  }
});

it('fits equal transit stripes along the inside and outside of bends',()=>{
  for(const stripe of roadTransitGuides()){
    const length=stripe.slice(1).reduce((sum,p,i)=>
      sum+Math.hypot(p.x-stripe[i].x,p.y-stripe[i].y),0);
    expect(length).toBeCloseTo(10,1);
  }
});

it('directs arriving vehicles along the reversed loop and keeps the zebras clear',()=>{
  const arrows=expressArrows();
  expect(arrows.filter(p=>p.y===expressY).length).toBeGreaterThan(4);
  for(const {x,y,angle} of arrows){
    if(y===expressY)expect(Math.cos(angle)).toBeCloseTo(-1);
    if(x===2612)expect(Math.sin(angle)).toBeCloseTo(1);
    if(x===3948)expect(Math.sin(angle)).toBeCloseTo(-1);
    for(const [u,v] of [[2612,-468],[2612,-348],[3948,-348],...terminalCrossings.map(u=>[u,expressY])]){
      expect(Math.hypot(x-u,y-v)).toBeGreaterThanOrEqual(34);
    }
  }
});

it('slides paired arrows together and retains every pair when the street is hidden',()=>{
  const base=laneArrows();
  const blocked=laneArrows([{left:0,right:2400,top:-10,bottom:1000}]);
  expect(blocked).toEqual(base);
  const x=base[0].x,y=base[0].y;
  const shifted=laneArrows([{left:x-1,right:x+1,top:y-1,bottom:y+1}]);
  expect(shifted).toHaveLength(base.length);
  for(let i=0;i<shifted.length;i+=2){
    const a=shifted[i],b=shifted[i+1];
    expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeCloseTo(16);
    expect(insideBand(a.x,a.y)||insideBand(b.x,b.y)).toBe(false);
  }
});

it('preserves both lanes and all junction setbacks under staggered rooflines',()=>{
  const base=laneArrows();
  const wings=base.filter((_,i)=>i%4===0).map(({x,y})=>({
    left:x-9,right:x+9,top:y-9,bottom:y+9,
  }));
  const shifted=laneArrows(wings);
  expect(shifted).toHaveLength(base.length);
  expect(shifted).not.toEqual(base);
  for(let i=0;i<shifted.length;i+=2){
    const a=shifted[i],b=shifted[i+1];
    expect(a.angle).toBe(base[i].angle);
    expect(b.angle).toBe(base[i+1].angle);
    expect(a.x-b.x).toBeCloseTo(base[i].x-base[i+1].x);
    expect(a.y-b.y).toBeCloseTo(base[i].y-base[i+1].y);
    expect(insideBand(a.x,a.y)||insideBand(b.x,b.y)).toBe(false);
  }
});

it('fits the north pair between the preceding arrows and the suburban zebra',()=>{
  const north=laneArrows([
    {left:677,right:747,top:6,bottom:104},
    {left:739,right:786,top:21,bottom:104},
  ]).filter(p=>p.x>600 && p.x<780 && p.y<30);
  expect(north).toHaveLength(2);
  for(const arrow of north){
    expect(arrow.x+6).toBeLessThan(664-14);
    expect(arrow.x-530).toBeGreaterThanOrEqual(112);
  }
});

it('centres eastern markings on actual straight lanes and keeps arrows clear of crossings',()=>{
  const centre=circuitDividers.split(/(?=M)/).flatMap(track);
  expect(campusZebras).toHaveLength(24);
  expect(campusPairs).toHaveLength(29);
  for(const p of [...campusPairs,...campusZebras]){
    for(const delta of [-7,0,7]){
      const x=p.x+(p.vertical?0:delta),y=p.y+(p.vertical?delta:0);
      expect(centre.some(q=>Math.hypot(q.x-x,q.y-y)<1),[x,y].join(',')).toBe(true);
    }
  }
  for(const p of campusPairs){
    for(const q of campusZebras)expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeGreaterThan(30);
    for(const q of campusPairs)if(q!==p)expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeGreaterThanOrEqual(112);
  }
  expect(centre.filter(p=>Math.abs(p.x-4532)<1 && p.y>=270 && p.y<300)).toHaveLength(30);
});

it('fits whole dashes outside each eastern crosswalk and approach bar',()=>{
  expect(campusDashes.length).toBeGreaterThan(300);
  for(const run of campusDashes){
    expect(run).toHaveLength(10);
    expect(run.some(p=>campusZebras.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<=13))).toBe(false);
  }
});

it('joins the transfer aisle at both ends and crosses the walking spine twice',async()=>{
  const {network}=await import('./harbor');
  const loop=track(transferLoop);
  const links=terminalAccess.filter(p=>p!==transferLoop).flatMap(track);
  for(const p of [loop[0],loop[loop.length-1]])
    expect(links.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<2)).toBe(true);
  for(const y of transferRows)expect([...loop,...links].some(p=>Math.abs(p.x-transferGate)<1 && p.y===y)).toBe(true);
  for(let y=28;y<=144;y+=4)expect(network.walkable(transferGate/4,y/4)).toBe(true);
});

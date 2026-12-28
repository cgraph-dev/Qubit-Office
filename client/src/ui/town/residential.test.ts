import { expect, it } from 'vitest';
import { directions, lots, walking } from './harbor';
import { porchEnd, flueOutlet, terraceFloor, residences, porchLights, terraceGardens } from './residential';
import { groundPitch } from '../../art/town/projection';

for (const district of ['suburb', 'homes'] as const) {
  it('links every new ' + district + ' threshold without running paths under houses', () => {
    const group = residences.filter((h) => h.district === district);
    expect(group.length).toBeGreaterThanOrEqual(7);
    const [startX, startY] = lots[district];
    for (const { x, y, width, height } of group) {
      expect(directions(startX, startY, x * 2, y * 2).slice(-2), String([x, y])).toEqual([x * 2, y * 2]);
      for (let u = Math.ceil((x - width / 2) / 4); u <= (x + width / 2) / 4; u++) {
        for (let v = Math.ceil((y - height / groundPitch) / 4); v < y / 4; v++) {
          expect(walking.walkable(u, v), String([x, y, u * 4, v * 4])).toBe(false);
        }
      }
    }
  });
}

it('uses one habitable cottage module without overlapping the next yard', async () => {
  const { planMetres, cityScale, metres } = await import('../../art/town/cityScale');
  expect(metres(1.8)).toBe(cityScale.standingHeight);
  expect(cityScale.doorHeight).toBeCloseTo(metres(2.1));
  for (const [i, home] of residences.entries()) {
    expect(home.width).toBeCloseTo(planMetres(4.8));
    expect(home.height).toBeCloseTo(cityScale.floor + planMetres(1.8));
    for (const other of residences.slice(i+1)) {
      expect(Math.abs(home.x-other.x) >= home.width ||
        Math.abs(home.y-other.y) >= home.height/groundPitch).toBe(true);
    }
  }
});

it('links the two eastern rows around the spring without crossing the water', () => {
  for (const [x,y] of [[1284,240],[1244,304]]) {
    const route = directions(x*2,y*2,1296*2,268*2);
    expect(route.slice(-2)).toEqual([1296*2,268*2]);
    for(let i=0;i<route.length;i+=2){
      const u=route[i]/2, v=route[i+1]/2;
      if(v>248 && v<296)expect(u).toBe(1296);
    }
  }
});

it('steps upper floors below the preceding public lane and preserves the spring sightline',()=>{
  const stepped=residences.filter(h=>h.upper>0);
  expect(stepped).toHaveLength(4);
  for(const home of stepped){
    const lane=home.y===420 ? 328 : 252;
    expect(home.y-(home.height+home.upper)/groundPitch).toBeGreaterThan(lane+6);
    expect(home.x+home.width/2).toBeLessThan(1216-6);
  }
  expect(residences.filter(h=>h.x>1216).every(h=>!h.upper)).toBe(true);
});

it('links the east terraces to the spring without putting gardens on the walk grid', () => {
  for (const [x,y,w,h] of terraceGardens) {
    for(let u=Math.ceil(x/4);u<=(x+w)/4;u++)
      for(let v=Math.ceil(y/4);v<=(y+h)/4;v++)
        expect(walking.walkable(u,v), [u*4,v*4].join(',')).toBe(false);
  }
  for(let x=1120;x<=1244;x+=4) expect(walking.walkable(x/4,82), 'x='+x).toBe(true);
  for(let y=304;y<=328;y+=4) expect(walking.walkable(311,y/4), 'y='+y).toBe(true);
});

it('projects both residential lights onto the wall outside the moving door',()=>{
  expect(porchLights).toHaveLength(2*residences.length);
  for(const [i,home] of residences.entries()){
    const [left,right]=porchLights.slice(i*2,i*2+2);
    expect((left.x+right.x)/2).toBeCloseTo(home.x);
    expect(left.y).toBe(right.y);
    expect((home.y-left.y)*groundPitch/home.height).toBeCloseTo(.355);
    expect(right.x-home.x).toBeGreaterThan(home.width*.13);
  }
});

it('reserves the balcony before sizing every occupied terrace floor',()=>{
  for(const house of residences.filter(h=>h.upper)){
    const pitch=100*house.upper/house.height/(house.upper>20?2:1);
    const open=terraceFloor(pitch,false);
    const balcony=terraceFloor(pitch,true);
    expect(balcony.head).toBe(open.head);
    expect(balcony.height).toBeGreaterThanOrEqual(15);
    expect(balcony.head+balcony.height+1).toBeLessThan(balcony.rail);
    expect(open.head+open.height).toBeLessThanOrEqual(pitch-3);
    expect(open.height).toBeGreaterThan(balcony.height);
  }
});

it('vents only from chimney caps and follows the stepped east roofline', () => {
  residences.forEach((house, variant) => {
    const outlet = flueOutlet(house, variant);
    if (house.district === 'suburb') {
      expect(outlet?.x).toBeCloseTo(23.5);
      expect(outlet?.y).toBeCloseTo(4.3);
    } else if (variant % 3 === 1) {
      expect(outlet?.x).toBeCloseTo(10.5);
      expect(outlet!.y + house.upper * 100 / house.height).toBeCloseTo(0);
    } else expect(outlet).toBeNull();
  });
});

it('keeps paired casements symmetric and clear of the porch and shop doors', async () => {
  const { bay, casements } = await import('./residential');
  const { paintedLights } = await import('./windowFrame');
  const { gardenBays } = await import('./conservatory');
  for (const id of ['homes', 'suburb'] as const) {
    expect(paintedLights(id, bay.width, bay.height)).toHaveLength(4);
  }
  expect(casements[0] + bay.width).toBeLessThan(30);
  expect(casements[1]).toBeGreaterThan(70);
  expect(casements[0] + casements[1] + bay.width).toBe(100);
  expect(gardenBays[0] + 13).toBeLessThan(-7.5);
  expect(gardenBays[1]).toBeGreaterThan(7.5);
});

it('leaves clearance between neighboring waterfront displays', async () => {
  const { quayStalls } = await import('./quayMarket');
  expect(new Set(quayStalls.map(s => s.goods)).size).toBe(12);
  for (const [i, stall] of quayStalls.entries()) {
    const next = quayStalls[i + 1];
    if (next?.y === stall.y) expect(next.x - stall.x).toBeGreaterThan(36);
  }
});

it('picks the item drawn in each produce tray and removes it independently',async()=>{
  const {trayGoods,toggleTray}=await import('./quayMarket');
  expect([0,1,2].map(i=>trayGoods('carrot',i))).toEqual(['radish','carrot','pepper']);
  expect(toggleTray(toggleTray(toggleTray(0,0),2),0)).toBe(4);
});

it('centres both dormer arrangements over the terrace window piers',async()=>{
  const {dormerStarts}=await import('./residential');
  const centres=(pair:boolean)=>dormerStarts(pair).map(u=>u+11);
  expect(centres(false)).toEqual([20.5,48.5,76.5]);
  expect(centres(true)).toEqual([20.5,76.5]);
});

it('routes each cottage to its own gate and keeps the upper path clear of roofs',async()=>{
  const {cottages}=await import('./residential');
  expect(cottages.filter(h=>h.lane===-80)).toHaveLength(2);
  expect(cottages.filter(h=>h.lane===-12)).toHaveLength(6);
  for(const {x,y,lane} of cottages){
    for(let v=y;v<=lane;v+=4)expect(walking.walkable(x/4,v/4),[x,v].join(',')).toBe(true);
    for(const side of [-1,1])expect(walking.walkable(x/4+side*6,(lane-8)/4),[x+side*24,lane-8].join(",")).toBe(false);
  }
  for(let x=548;x<=652;x+=4)expect(walking.walkable(x/4,-20),String(x)).toBe(true);
});

it('ends northern porch boards at the sidewalk while keeping every entrance walkable',async()=>{
  const {valleyHomes}=await import('./valley');
  const {hillHomes}=await import('./hillPlan');
  for(const homes of [valleyHomes,hillHomes,cottages]){
    for(const home of homes){
      const {x,y,lane}=home;
      expect(porchEnd(home)).toBe(lane-(homes===valleyHomes?8.5:7));
      expect(porchEnd(home)).toBeGreaterThan(y);
      for(let v=y;v<=lane;v+=4)expect(walking.walkable(x/4,v/4),[x,v].join(',')).toBe(true);
    }
  }
});

import { it, expect } from 'vitest';
import { benchWalks, gardenPath, joggerAt, gardenSeats, parkBenchPath } from '../../art/town/gardenPaths';

for (const site of ['garden', 'farm', 'park']) {
  it(site + ' uses both approach lanes and both visitors return to their bench walk', () => {
    const lead = (t: number) => gardenPath(site, t);
    expect(lead(0)).toMatchObject({ x: 185, y: 208 });
    expect(lead(3)).toMatchObject(
      site === 'park' ? { x: 95, y: 95, stopped: true } : { x: 105, y: 149, stopped: true },
    );
    expect(lead(6)).toMatchObject({ x: 185, y: 208 });
    for (const delay of [0, 0.65, 1.99]) {
      const guest = (t: number) => gardenPath(site, t, true, delay);
      expect(guest(delay)).toMatchObject({ x: 199, y: 208 });
      expect(guest((6 + delay) / 2)).toMatchObject({
        x: site === 'farm' ? 257 : 288,
        y: site === 'park' ? 110 : site === 'farm' ? 149 : 129,
        stopped: true,
      });
      expect(guest(6)).toMatchObject({ x: 199, y: 208 });
      for (let frame = 1; frame <= 180; frame++) {
        const t = frame / 30;
        const a = lead(t),
          b = guest(t);
        if (b.x - a.x < 14) throw Error('shared position at ' + t);
        for (const walk of [lead, guest]) {
          const p = walk(t),
            q = walk(t - 1 / 30);
          if (Math.hypot(p.x - q.x, p.y - q.y) > 5) throw Error('jump at ' + t);
          if (p.y > 149 && p.x !== 185 && p.x !== 199) throw Error('left entrance path at ' + t);
          if (p.y < 149 && ![95, 288].includes(p.x)) throw Error('walked into garden bed or pond at ' + t);
        }
      }
    }
  });
}

it('reaches all four park seats along the front walk without cutting through planters', () => {
  for (const seat of gardenSeats) {
    expect(parkBenchPath(seat, 0)).toMatchObject({ x: 192, y: 208 });
    expect(parkBenchPath(seat, 3)).toMatchObject({ x: seat, y: 186 });
    expect(parkBenchPath(seat, 6)).toMatchObject({ x: 192, y: 208 });
    for (let frame = 0; frame < 180; frame++) {
      const { x, y } = parkBenchPath(seat, frame / 30);
      if (y < 196) expect(x).toBe(seat);
      if (y > 196) expect(x).toBe(192);
    }
  }
});

it('keeps runners moving continuously around the outside of the pond and stage', () => {
  expect(joggerAt(15, 0)).toEqual(joggerAt(0, 0));
  for (let frame = 1; frame <= 450; frame++) {
    const { x, y } = joggerAt(frame / 30, 0);
    const prev = joggerAt((frame - 1) / 30, 0);
    const stride = Math.hypot(x - prev.x, y - prev.y);
    expect(stride).toBeGreaterThan(1.6);
    expect(stride).toBeLessThan(2);
    if (y > 65 && y < 130) expect(x < 35 || x > 353).toBe(true);
  }
});

it('varies walking time by distance and resident while preserving lanes and the return gate', () => {
  for (const dest of gardenSeats) {
    for (const lane of [-7, 0, 7]) {
      const walk = (time: number) => parkBenchPath(dest, time, 7, lane);
      expect(walk(0)).toMatchObject({ x: 192 + lane, y: 208, seated: false });
      expect(walk(3)).toMatchObject({ x: dest + lane, y: 186, seated: true });
      expect(walk(6)).toMatchObject({ x: 192 + lane, y: 208, seated: false });
      for (let frame = 0; frame <= 180; frame++) {
        const { x, y } = walk(frame / 30);
        if (x !== 192 + lane && x !== dest + lane) expect(y).toBe(196);
      }
    }
  }
  expect(parkBenchPath(26, 1, 1).x).not.toBe(parkBenchPath(26, 1, 2).x);
  expect(parkBenchPath(26, 1.5).seated).toBe(false);
  expect(parkBenchPath(76, 1.5).seated).toBe(true);
});

it('keeps both companions on the painted bench walks from arrival to departure',()=>{
  for(const seat of gardenSeats)for(const lane of [-7,7])for(let tick=0;tick<=360;tick++){
    const {x,y}=parkBenchPath(seat,tick/60,0,lane);
    expect(benchWalks.some(([a,b,u,v,width])=>a===u
      ? Math.abs(x-a)<=width/2 && y>=v && y<=b
      : Math.abs(y-b)<=width/2 && x>=a && x<=u)).toBe(true);
  }
});

it('sorts courtyard monuments by their bases and clears the four seating approaches',async()=>{
  const {estateArt,monuments}=await import('./estateArt');
  const {estateCourts}=await import('./expansion');
  const layers=estateArt();
  expect(layers).toHaveLength(5);
  for(const [i,{x,y}] of monuments.entries()){
    expect(layers[i]).toMatchObject({x:2*x,y:2*y});
    for(const court of estateCourts){
      if(x<court.left||x>court.right)continue;
      expect(Math.abs(y-court.aisle)).toBeGreaterThan(22);
      expect(Math.abs(y-(court.aisle-12))).toBeGreaterThan(16);
    }
  }
});

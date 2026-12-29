import { expect, it } from 'vitest';
import { aridity, snowDepth, snowfield, paving } from './biomes';

it('keeps the snowfield continuous across the headlands and off the football field', () => {
  for (let x = 720; x <= 2080; x += 2)
    expect(Math.abs(snowDepth(x, 0.1) - snowDepth(x, -0.1))).toBeLessThan(1);
  expect(snowDepth(636, 80)).toBeLessThan(-100);
  expect(snowDepth(1124, -1660)).toBeGreaterThan(30);
  for(const y of [-780,-440,-260,-100,0,86])
    expect(snowDepth(1124,y)).toBeLessThan(-100);
  expect(snowDepth(1464, 260)).toBeLessThan(-70);
  expect(snowDepth(832, 110)).not.toBe(snowDepth(832, 10));
});

it('tapers the dry coast through the eastern blocks and beyond the airport road', () => {
  expect(aridity(1464, 372)).toBe(0);
  expect(aridity(1696, 136)).toBe(0);
  const road = [190, 320, 420, 540, 628].map((y) => aridity(2076, y));
  expect(road).toEqual([...road].sort((a, b) => a - b));
  expect(road.at(-1)).toBe(1);
  expect(Math.abs(aridity(2323, 560) - aridity(2325, 560))).toBeLessThan(0.02);
  expect(paving(2076, 544)).not.toEqual(paving(1124, 86));
});

it('paints the ridge above the former snow cutoff without missing rows',()=>{
  const rows=new Set<number>();
  const surface={
    fillStyle:'',
    fillRect(x:number,y:number,w:number,h:number){
      if(x<=1124 && x+w>1124 && h===4)rows.add(y);
    },
    beginPath(){},ellipse(){},fill(){},
  };
  snowfield(surface,-1924);
  for(let y=-1820;y<=-1300;y+=4)expect(rows.has(y)).toBe(true);
});

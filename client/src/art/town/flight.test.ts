import { expect, it } from 'vitest';
import { flightScale, flight, jetBounds } from './flight';

it.each([[390, 720, 62.4], [844, 266, 61.18], [1800, 980, 150]])(
  'limits overflight occlusion on %i x %i and leaves parked jets at full scale',
  (width, height, limit) => {
    for (const zoom of [.5, 1, 2]) {
      const size = (altitude: number) => flightScale(4, altitude, zoom, width, height);
      expect(size(0)).toBe(4);
      expect(size(1) * 90 * 1.18 * zoom).toBeCloseTo(limit);
      expect(size(.5)).toBeCloseTo((4 + size(1)) / 2);
      expect(flightScale(.1, 1, zoom, width, height)).toBe(.1);
    }
  },
);

it('keeps projected wing tips, nose and tail inside the label exclusion throughout both flights',()=>{
  const pitch=.86;
  for(let t=0;t<70;t+=.25){
    const p=flight(t,[6568,256,2960,656],9184);
    for(const zoom of [.45,1.8]){
      const r=jetBounds(p,zoom,pitch,844,390);
      const k=flightScale(p.scale,p.height,zoom,844,390)*(1+p.height*.18);
      for(const [x,y] of [[-21,-23],[-21,23],[36,0],[-38,-2]]){
        const u=(p.x+k*(x*Math.cos(p.angle)-y*Math.sin(p.angle)))*zoom;
        const v=(p.y+k*(y*Math.cos(p.angle)+x*Math.sin(p.angle)))*zoom*pitch;
        expect(u>=r.x && u<=r.x+r.width && v>=r.y && v<=r.y+r.height).toBe(true);
      }
    }
  }
});

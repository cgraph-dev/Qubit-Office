import { districtStyle, type Finish } from '../../world/layout/roomStyle';
import type { Lot } from '../../world/town/catalog';

// Resolve finishes in undoubled map units. Measure to the footprint so long
// buildings such as the terminal also own the paths beside their outer gates.
export function exteriorDistrict(doors: Record<string, Lot>) {
  const plots = Object.entries(doors).map(([id, [x, y, w, h]]) => ({
    finish: districtStyle(id), x, y, half: w / 2, h,
  }));
  return (x: number, y: number) => {
    let best = Infinity, style: Finish = 'civic';
    for (const p of plots) {
      const dx = Math.max(0, Math.abs(x - p.x) - p.half);
      const dy = Math.max(0, y - p.y, p.y - p.h - y);
      const distance = dx * dx + dy * dy;
      if (distance < best) {
        best = distance;
        style = p.finish;
      }
    }
    return style;
  };
}

// Light exterior stone and timber complement the stronger interior trim.
export const pavingStone: Record<Finish, [string,string]> = {
  civic: ['#e7d8bd','#f2e6cf'], transit: ['#aebac1','#c4cbd0'],
  studio: ['#a8b7cc','#bfcde0'], theatre: ['#c49398','#dcacaa'],
  coast: ['#8bbcc2','#aed2d2'], hearth: ['#d89d72','#efbd8e'],
  crystal: ['#b2a1c8','#cec0da'], grove: ['#bfab79','#dfcc98'],
};

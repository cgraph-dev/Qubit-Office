import { cityWidth } from './geography';
import { terrainMaterialTile } from './terrainWebGL';

/** A cached, world-space material pass for the map land mask.
 * It is deliberately painted below roads and lots, so it cannot change paths
 * or hit testing. The fixed seed keeps captures and camera movement stable.
 */
export function meadowMaterial(c: CanvasRenderingContext2D, shore: Path2D): void {
  c.save();
  c.clip(shore);
  const gpu = terrainMaterialTile();
  if (gpu) {
    c.globalAlpha = .72;
    c.fillStyle = c.createPattern(gpu, 'repeat')!;
    c.fill(shore);
    c.globalAlpha = 1;
  }
  let seed = 42817;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  c.lineCap = 'round';
  for (let i = 0; i < 4200; i++) {
    const x = next() * cityWidth;
    const y = 16 + next() * 735;
    const h = 2.2 + next() * 7.5;
    const lean = (next() - .5) * 2.2;
    c.strokeStyle = i % 11 === 0 ? '#e5cf7d9e' : i % 4 ? '#315e46a0' : '#9dca6790';
    c.lineWidth = i % 7 === 0 ? 1.3 : .85;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+lean,y-h); c.stroke();
    if (i % 37 === 0) {
      c.fillStyle = i % 2 ? '#f2a5b8c0' : '#ffd36dbb';
      c.fillRect(x-1,y-h-1,2,2);
    }
  }
  for (let i = 0; i < 180; i++) {
    const x = next() * cityWidth, y = 20 + next() * 730;
    c.fillStyle = i % 2 ? '#274d3d24' : '#f5dc8e22';
    c.beginPath(); c.ellipse(x,y,10+next()*18,3+next()*6, next()*Math.PI,0,Math.PI*2); c.fill();
  }
  c.restore();
}

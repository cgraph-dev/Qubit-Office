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
    // The enhanced atlas is the primary meadow material. Keep it strong
    // enough to be visibly different from the legacy turf at map zoom.
    c.globalAlpha = .9;
    c.fillStyle = c.createPattern(gpu, 'repeat')!;
    c.fill(shore);
    c.globalAlpha = 1;
  }
  // The material pass is deliberately authored at world resolution. The
  // previous sparse blade pass disappeared under the camera's downsample and
  // left the island reading as a flat green fill.
  let seed = 42817;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  c.lineCap = 'round';
  for (let i = 0; i < 5200; i++) {
    const x = next() * cityWidth;
    const y = 16 + next() * 735;
    const h = 2.5 + next() * 10;
    const lean = (next() - .5) * 3.2;
    c.strokeStyle = '#173b2a52'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x - 1.5, y + 1.5); c.quadraticCurveTo(x + lean * .2, y - h * .25, x + lean, y - h + 1); c.stroke();
    c.strokeStyle = i % 13 === 0 ? '#e9d889d0' : i % 4 ? '#2b6848c0' : '#8dbd61c8';
    c.lineWidth = i % 7 === 0 ? 1.25 : .78;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x + lean * .35, y - h * .58, x + lean,y-h); c.stroke();
    if (i % 3 === 0) {
      c.strokeStyle = '#c9e78b84'; c.lineWidth = .55;
      c.beginPath(); c.moveTo(x + 1.2,y); c.quadraticCurveTo(x + lean * .5 + 2,y - h * .5,x + lean + 2,y - h * .78); c.stroke();
    }
    if (i % 31 === 0) {
      c.fillStyle = i % 2 ? '#ff9fb8e0' : '#ffe37de0';
      c.beginPath(); c.arc(x + lean, y - h - 1, 1.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff6c8c0'; c.fillRect(x + lean - .4, y - h - 1.4, .8, .8);
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = next() * cityWidth, y = 20 + next() * 730;
    c.fillStyle = i % 3 ? '#274d3d32' : '#f5dc8e38';
    c.beginPath(); c.ellipse(x,y,10+next()*18,3+next()*6, next()*Math.PI,0,Math.PI*2); c.fill();
  }
  c.restore();
}

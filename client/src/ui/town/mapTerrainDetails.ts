import { groundFinish } from '../../art/town/surfaces';
import { mulberry32 } from '../../../../shared/hash';
import { finishes } from '../../world/layout/roomStyle';
import { terrainMaterialTile } from './terrainWebGL';

// Bake the fine leaf clusters at the same density as the mainland cache.
// World-space patterns join across the headlands and the central map.
let meadow: CanvasPattern | undefined;
function meadowPattern(c: CanvasRenderingContext2D) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 1152;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  const rand = mulberry32(42817);
  const [ink, jade, gold, lime] = finishes.grove;
  for (let i = 0; i < 1750; i++) {
    const x = 4 + rand() * 376, y = 4 + rand() * 376;
    const h = .5 + rand() * 1.8;
    g.fillStyle = ink + '40';
    g.beginPath();
    g.ellipse(x, y, h, h * .29, 0, 0, Math.PI * 2);
    g.fill();
    for (const d of [-1, 1, 0]) {
      const u = x + d * h * .85, v = y - h * (d ? .68 : 1.25);
      g.fillStyle = d === 1 ? jade : d ? '#497b47' : '#659a4a';
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(u - .7, v, u, v);
      g.quadraticCurveTo(u + .7, v, x, y);
      g.fill();
      g.fillStyle = i % 4 ? lime : '#f3e7a1';
      g.fillRect(u - .25, v, .52, .45);
    }
    if (i % 22 === 0) {
      g.fillStyle = i % 3 ? '#fffae5' : '#ffb8cb';
      g.fillRect(x - 1.3, y - 2.4, 2.6, .9);
      g.fillRect(x - .5, y - 3.2, 1, 2.6);
      g.fillStyle = gold;
      g.fillRect(x - .5, y - 2.4, 1, .9);
    }
  }
  const pattern = c.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / 3));
  return pattern;
}

export function meadowMaterial(c: CanvasRenderingContext2D, shore: Path2D) {
  c.save();
  c.fillStyle = groundFinish(c,'grass');
  c.fill(shore);
  const gpu = terrainMaterialTile();
  if (gpu) {
    const texture = c.createPattern(gpu, 'repeat')!;
    texture.setTransform(new DOMMatrix().scale(192 / gpu.width));
    c.globalAlpha = .045;
    c.fillStyle = texture;
    c.fill(shore);
    c.globalAlpha = 1;
  }
  meadow ??= meadowPattern(c);
  c.globalAlpha = .42;
  c.fillStyle = meadow;
  c.fill(shore);
  c.restore();
}

import { groundFinish } from '../../art/town/surfaces';
import { mulberry32 } from '../../../../shared/hash';
import { finishes } from '../../world/layout/roomStyle';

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
  // Overlapping patches use a periodic repeat so no tile edge cuts the light.
  const shade=mulberry32(376);
  for(let i=0;i<50;i++){
    const x=shade()*384,y=shade()*384,r=12+shade()*64;
    for(const u of [x-384,x,x+384])for(const v of [y-384,y,y+384]){
      if(u+r<0||u-r>384||v+r<0||v-r>384)continue;
      const light=g.createRadialGradient(u,v,0,u,v,r);
      light.addColorStop(0,i%3?'#285c3644':'#e9ef8055');
      light.addColorStop(1,'#659a4a00');g.fillStyle=light;g.fillRect(u-r,v-r,r*2,r*2);
    }
  }
  for (let i = 0; i < 1750; i++) {
    const x = Math.floor(4 + rand() * 376),
      y = Math.floor(4 + rand() * 376);
    const h = 2 + Math.floor(rand() * 5);
    g.fillStyle = ink + '66';
    g.fillRect(x - 1, y, 3, 1 / 3);
    for (const d of [-1, 1, 0]) {
      const u = x + (d * 2) / 3,
        v = y - (d ? h : h + 2) / 3;
      g.fillStyle = d === 1 ? jade : d ? '#497b47' : '#659a4a';
      g.fillRect(u, v, 2 / 3, y - v);
      g.fillStyle = i % 4 ? lime : '#f3e7a1';
      g.fillRect(u, v, 2 / 3, 1 / 3);
    }
    if (i % 22 === 0) {
      g.fillStyle = i % 3 ? '#fffae5' : '#ffb8cb';
      g.fillRect(x - 1.3, y - 2.4, 2.6, 0.9);
      g.fillRect(x - 0.5, y - 3.2, 1, 2.6);
      g.fillStyle = gold;
      g.fillRect(x - 0.5, y - 2.4, 1, 0.9);
    }
  }
  const pattern = c.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / 3));
  return pattern;
}

export function meadowMaterial(c: CanvasRenderingContext2D, shore: Path2D) {
  c.save();
  c.imageSmoothingEnabled = false;
  c.fillStyle = groundFinish(c, 'grass');
  c.fill(shore);
  meadow ??= meadowPattern(c);
  c.globalAlpha = 0.42;
  c.fillStyle = meadow;
  c.fill(shore);
  // Firefly Woods straddles the city and headland caches. Shade the
  // meadow in world space before paths, water and vegetation are drawn.
  const shade=c.createRadialGradient(54,130,22,54,130,172);
  shade.addColorStop(0,'#1c563acc');
  shade.addColorStop(1,'#23623c00');
  c.globalAlpha=1;
  c.fillStyle=shade;
  c.clip(shore);
  c.fillRect(-118,-42,344,344);
  c.restore();
}

// Applied to cached ground layers only. Repeating patterns stay in world
// coordinates so intersections, slopes and camera tile boundaries join up.
type C = CanvasRenderingContext2D;

function texture(c: C, paint: (tile: C) => void) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 96;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  paint(g);
  const pattern = c.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / 3));
  return pattern;
}

// Opaque, world-aligned asphalt makes an overlap identical to one coat.
// The ridge trail uses the same flecks without the asphalt underneath.
export function asphalt(c: C) {
  return roadGrain(c, true);
}

export function roadGrain(c: C, paved = false) {
  return texture(c, (g) => {
    if (paved) {
      g.fillStyle = '#42475d';
      g.fillRect(0, 0, 32, 32);
    }
    let n = 773;
    function random() {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    }
    for (let i = 0; i < 150; i++) {
      g.fillStyle = i % 5 === 0 ? '#ffe4a438' : i % 2 ? '#17142930' : '#bed1d92b';
      g.beginPath();
      g.roundRect(random() * 32, random() * 32, .23 + random() * .52, .35, .16);
      g.fill();
    }
  });
}

export function ridgePaving(c: C, trail: Path2D) {
  c.save();
  // The woodland path has a soft gravel shoulder, with a tighter brick
  // bond and brass inlays where it widens into the midway.
  c.beginPath();
  c.roundRect(174, -84, 265, 68, 23);
  c.clip();
  c.strokeStyle = '#79514a';
  c.lineWidth = 12;
  c.stroke(trail);
  c.strokeStyle = '#f6d395';
  c.lineWidth = 11;
  c.stroke(trail);
  c.strokeStyle = texture(c, (g) => {
    g.fillStyle = '#9b624c';
    g.fillRect(0, 0, 32, 32);
    const colors = ['#e7b075', '#eebd83', '#dfa271', '#f0c484', '#dea372'];
    for (let j = 0; j < 8; j++) {
      for (let i = -1; i < 4; i++) {
        const x = i * 8 + (j % 2) * 4, y = 4 * j;
        g.fillStyle = colors[((i + 4) % 4 + j * 3) % colors.length];
        g.fillRect(x, y, 7.6, 3.6);
        g.fillStyle = '#ffe5ae';
        g.fillRect(x, y, 7.3, .4);
        g.fillRect(x, y, .4, 3.3);
      }
    }
  });
  c.lineWidth = 9;
  c.stroke(trail);
  for (const [x, y] of [[224, -56], [276, -24], [336, -32], [364, -60], [404, -32]]) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    for (const [r, color] of [[4, '#885245'], [3.4, '#ffdc8c'], [2.7, '#388288'], [1.4, '#fff3ba']] as const) {
      c.fillStyle = color;
      c.fillRect(-r, -r, r * 2, r * 2);
    }
    c.restore();
  }
  c.restore();
}

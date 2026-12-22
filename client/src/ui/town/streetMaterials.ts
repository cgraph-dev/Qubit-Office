// Applied to cached ground layers only. Repeating patterns stay in world
// coordinates so intersections, slopes and camera tile boundaries join up.
type C = CanvasRenderingContext2D;

function texture(c: C, paint: (tile: C) => void, span = 32) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = span * 3;
  const g = tile.getContext('2d')!;
  g.scale(3, 3);
  paint(g);
  const pattern = c.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / 3));
  return pattern;
}

// World-aligned, opaque materials. Use the same origin at every approach.
export function asphalt(c: C) {
  return texture(c,g=>{
    g.fillStyle='#41465a';
    g.fillRect(0,0,64,64);
    // Fine, low-contrast aggregate at the native cache resolution.
    const pixels=g.getImageData(0,0,192,192);
    let seed=127;
    for(let i=0;i<pixels.data.length;i+=4){
      seed=(seed*16807)%2147483647;
      const grain=(seed%9)-4;
      for(let j=0;j<3;j++) pixels.data[i+j]+=grain;
    }
    g.putImageData(pixels,0,0);
  },64);
}

export function sidewalkStone(c:C) {
  return texture(c,g=>{
    const slabs=['#e5d6be','#e8dac5','#e3d4bc','#e7d8c0','#e2d2ba'];
    g.fillStyle='#bba98f';
    g.fillRect(0,0,96,96);
    for(let row=0;row<12;row++) for(let col=-1;col<6;col++){
      const x=16*col+(row%2)*8,y=row*8;
      const i=(col+6)%6;
      g.fillStyle=slabs[(i*3+row*7+row*i*i)%slabs.length];
      g.fillRect(x,y,15+2/3,7+2/3);
      g.fillStyle='#fff4dc99';
      g.fillRect(x,y,15+2/3,1/3);
      g.fillRect(x,y,1/3,7+2/3);
      g.fillStyle='#8c76542b';
      g.fillRect(x,y+7+1/3,15+2/3,1/3);
    }
  },96);
}

export function roadGrain(c: C) {
  return texture(c, (g) => {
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

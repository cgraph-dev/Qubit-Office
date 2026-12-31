// Plan coordinates shared by terrain, wildlife, moving glints and the minimap.
const reaches = [
  [78, -20, 43, 52, 98, 77],
  [98, 77, 116, 101, 61, 150],
  [61, 150, 18, 218, 51, 228],
] as const;
export const channel =
  'M' + reaches[0].slice(0, 2).join(' ') + reaches.map((r) => ' Q' + r.slice(2).join(' ')).join('');
export function streamPoint(index: 0 | 1 | 2, t: number, offset = 0) {
  const [x, y, a, b, u, v] = reaches[index],
    s = 1 - t;
  const dx = s * (a - x) + t * (u - a),
    dy = s * (b - y) + t * (v - b);
  const k = offset / Math.hypot(dx, dy);
  return {
    x: x * s * s + 2 * s * t * a + t * t * u - dy * k,
    y: y * s * s + 2 * s * t * b + t * t * v + dx * k,
  };
}
export function fallsAt(y: number) {
  // Invert the first quadratic's y coordinate at the two stone shelves.
  return streamPoint(0, (144 - Math.sqrt(144 * 144 - 188 * (y + 20))) / 94).x;
}
export const shelves = [42, 59].map((y) => ({
  y,
  x: Array.from({ length: 19 }, (_, i) => Math.round(fallsAt(Math.min(77, y + i)))),
}));

type C = CanvasRenderingContext2D;

// One continuous rock shelf on each side. Follow the surveyed centre
// through the turn instead of stacking square sprites on the falling water.
export const shelfEdges=Array.from({length:36},(_,i)=>{
  const y=shelves[0].y+i;
  const centre=Math.round(fallsAt(y));
  const width=10+Math.round(Math.sin(i*.48));
  return {y,centre,width};
});

export function cascadeBanks(c:C){
  c.save();
  for(const side of [-1,1]){
    for(const [i,{centre,y,width}] of shelfEdges.entries()){
      // Tuck the top courses against the masonry and narrow the toe
      // into the bend instead of ending in a horizontal slab.
      const taper=Math.max(0,i-24)/11;
      // Keep neighbouring courses tied to the same contour. The
      // downhill toe narrows into the pool rather than cutting it off.
      const ledge=Math.round((8+1.6*Math.sin(i*.27+side))*(1-.82*taper));
      const lip=centre+side*width+(side>0?1:0);
      const run=(offset:number,w:number,color:string)=>{
        if(w<=0)return;
        c.fillStyle=color;
        c.fillRect(lip+side*offset,y,side*w,1);
      };
      const layer=(i+(side>0?3:0))%9;
      run(0,ledge,'#243b50');
      run(1,ledge-2,layer===8?'#344759':layer<3?'#8799a6':'#56677d');
      run(0,1,layer<3?'#84cbd6':'#275e73');
      if(layer===1)run(2,ledge-4,'#c6d9d3');
      if(layer>=3&&layer<7&&ledge>=6)run(2,layer-2,'#405369');
      if(ledge>=5){
        run(ledge-2,2,layer<4?'#60864b':'#364e39');
        if(layer===1)run(ledge-3,2,'#b4c868');
      }
    }
  }
  c.restore();
}

// The two edges of the bridge belong to different terrain tiles.
export function bridgeKerb(c:C,span:readonly number[],side:-1|1){
  const [west,mid,east]=span;
  const length=east-west;
  c.save();
  c.translate(west,mid+side*20);
  c.scale(1,side);
  c.fillStyle='#19273f';
  c.fillRect(0,0,length,3.5);
  c.fillStyle='#556780';
  c.fillRect(0,.5,length,2);
  c.fillStyle='#e3b476';
  c.fillRect(0,1,length,.7);
  for(let i=0;i<=length;i+=10){
    c.fillStyle='#202c46';c.fillRect(i-1.6,0,3.2,4.2);
    c.fillStyle='#b9c9cb';c.fillRect(i-1,.5,2,2.7);
    c.fillStyle='#fff3c4';c.fillRect(i-1,.5,2,1.2);
  }
  c.restore();
}

export function riverBed(c: C, water: Path2D) {
  c.save();
  c.lineCap = 'round';
  const pool = streamPoint(2, 1);
  // Complete each contour before insetting the next. The shelf cannot
  // cut through the mouth of the pool even when the approach turns.
  for (const [width, radius, color] of [
    [35, 27, '#496749'],
    [32, 25, '#88975d'],
    [29, 24, '#8bdac8'],
    [26, 22, '#4ab6bc'],
    [22, 20, '#3199b7'],
    [15, 16, '#287fa7'],
  ] as const) {
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(water);
    c.beginPath();
    c.arc(pool.x, pool.y, radius, 0, Math.PI * 2);
    c.fill();
  }
  // Cast from the southern lip onto the stream, inside the banks.
  c.save();c.beginPath();c.rect(0,39,150,13);c.clip();
  const shade=c.createLinearGradient(0,39,0,52);
  shade.addColorStop(0,'#142d5699');
  shade.addColorStop(1,'#142d5600');
  c.strokeStyle=shade;c.lineWidth=24;c.stroke(water);c.restore();
  for (const reach of [1, 2] as const) {
    for (let i = 1; i < 17; i++) {
      const seed = (i * 73 + reach * 29 + i * i * 7) % 97;
      if (seed < 21) continue;
      const side = i % 2 ? 1 : -1;
      const { x, y } = streamPoint(reach, (i + seed / 145) / 18, side * (13 + seed % 4));
      if (y < 85 || y > 201) continue;
      c.save();
      c.translate(Math.round(x), Math.round(y));
      if (seed > 47) {
        c.fillStyle = '#19465588';
        c.fillRect(-3, 1, 7, 2);
        c.fillStyle = '#354156';
        c.fillRect(-3, -1, 6, 3);
        c.fillRect(-2, -2, 4, 1);
        c.fillStyle = '#888b82';
        c.fillRect(-2, -2, 4, 3);
        c.fillStyle = '#c9c4a0';
        c.fillRect(-2, -2, 3, 1);
      }
      for (let j = 0; j < (seed % 5); j++) {
        const h = 2 + ((seed + j * 3) % 5);
        c.fillStyle = '#22594d';
        c.fillRect(j - 1, -h, 1, h);
        c.fillStyle = j % 2 ? '#a1bd61' : '#64964e';
        c.fillRect(j - 1, -h, 1, h - 2);
        if (!j && seed % 3) {
          c.fillStyle = '#e7b46b';
          c.fillRect(j - 1, -h - 1, 1, 2);
        }
      }
      c.restore();
    }
  }
  c.restore();
}
export function riverCurrent(c: C, t: number) {
  for (const reach of [1, 2] as const) {
    for (let i = 0; i < 12; i++) {
      const u = (i / 12 + t * 0.065) % 1;
      const p = streamPoint(reach, u, ((i * 7) % 15) - 7);
      if (p.y < 81 || p.y > 210) continue;
      c.fillStyle = i % 3 ? '#a2efea73' : '#e0fffcbd';
      c.fillRect(Math.round(p.x) - 2, Math.round(p.y), 2 + (i % 4), 1);
    }
  }
}

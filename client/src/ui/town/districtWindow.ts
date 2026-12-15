type District = 'lantern' | 'alpine' | 'quay' | 'oasis';
const views = new Map<string, District>();
for (const [district, venues] of [
  ['lantern', 'school station theatre'],
  ['alpine', 'suburb homes airport'],
  ['quay', 'port depot fire cafe restaurant'],
  ['oasis', 'island redstreet cabaret alley arcade borough cinema studio trailers vice'],
] as const) {
  for (const venue of venues.split(' ')) views.set(venue, district);
}

// Each pair of windows looks onto the same street. Keep moving scenery
// clipped to the glass, with near objects in front of the distant skyline.
export function districtWindow(c: CanvasRenderingContext2D, id: string, centre: number, t: number, hour = 13) {
  const view = views.get(id);
  if (!view) return false;
  const right = centre > 192;
  const ink = '#221f38';
  const trim = view === 'lantern' ? '#d36b48' : view === 'quay' ? '#488690' : '#c48b51';
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  c.save();
  c.translate(centre - 20, 10);
  fill(-4, -5, 48, 38, ink);
  fill(-3, -4, 46, 36, trim);
  fill(-1, -1, 42, 30, ink);
  c.save();
  c.beginPath();
  c.rect(0, 0, 40, 28);
  c.clip();
  const night = hour < 6 || hour >= 20;
  const dusk = hour >= 17 || hour < 8;
  const sky = c.createLinearGradient(0, 0, 0, 28);
  sky.addColorStop(0, night ? '#161d48' : dusk ? '#90579c' : { lantern: '#b88fca', alpine: '#74add3', quay: '#5495be', oasis: '#6b508c' }[view]);
  sky.addColorStop(0.7, night ? '#524075' : dusk ? '#ff9468' : view === 'alpine' || view === 'quay' ? '#ffebcd' : '#ffae78');
  c.fillStyle = sky;
  c.fillRect(0, 0, 40, 28);
  if (night) for (let i=0;i<8;i++) fill(2+i*5, 2+i*7%11, 1, 1, '#ffe4ae');
  if (right) {
    fill(26, 5, 6, 8, '#fff1c1');
    fill(25, 6, 8, 6, '#fff1c1');
  }
  if (view === 'alpine') {
    for (let x = 0; x < 40; x++) {
      const dy = Math.abs(x - (right ? 12 : 28));
      const y = 4 + Math.floor(dy * 0.86);
      fill(x, y, 1, 25, x < (right ? 12 : 28) ? '#8593b2' : '#546589');
      fill(x, y, 1, 3 + ((x * 7) % 5), '#f4fcff');
    }
    fill(0, 24, 40, 4, '#e1f4ff');
    for (const x of right ? [2, 7, 23, 36] : [6, 13, 16, 35]) {
      const h = 7 + (x % 9);
      for (let j = 0; j < h; j++) {
        const d = Math.floor(((j % 5) + j * 0.35) / 2);
        fill(x - d, 25 - h + j, 1 + 2 * d, 1, j % 5 === 1 ? '#93c4d2' : '#254758');
      }
    }
    for (let j = 0; j < 20; j++) fill((j * 13 + t * 3) % 40, (j * 17 + t * 6) % 28, 1, 1, '#fffaff');
  } else if (view === 'lantern') {
    const x = right ? 11 : 29;
    fill(x - 5, 10, 10, 18, '#8d3942');
    for (let j = 0; j < 3; j++) {
      const y = 8 + j * 7;
      fill(x - 4, y + 2, 8, 4, '#ffb65c');
      for (const dx of [-3, 0, 3]) fill(x + dx, y + 2, 1, 4, ink);
      for (let u = -6 - j; u <= 6 + j; u++)
        fill(
          x + u,
          y + Math.min(3, Math.floor(Math.abs(u) * 0.6)) - (Math.abs(u) === 6 + j ? 1 : 0),
          1,
          3,
          ink,
        );
    }
    const l = right ? 32 : 6;
    fill(l, 0, 1, 9, ink);
    fill(l - 2, 7, 5, 12, ink);
    fill(l - 3, 8, 7, 9, '#eb4341');
    fill(l - 2, 10, 5, 5, '#ffc251');
    fill(l, 19, 1, 4, '#bd3343');
    for (let j = 0; j < 8; j++) fill((j * 11 + t * 4) % 40, (j * 17 + t * 5) % 28, 2, 1, '#ffe4f2');
  } else if (view === 'oasis') {
    for (let x = 0; x < 40; x++) {
      fill(x, 17 + Math.sin((x + centre) / 7) * 3, 1, 18, '#b56350');
      fill(x, 22 + Math.cos((x + centre) / 9) * 2, 1, 14, '#754256');
    }
    const x = right ? 7 : 31;
    for (let j = 0; j < 16; j++) fill(x + Math.sin(j * 0.24) * 2, 12 + j, 2, 1, ink);
    for (const d of [-1, 1])
      for (let j = 0; j <= 10; j++) {
        fill(x + d * j, 10 + (j - 4) ** 2 / 8, 2, 2, '#204854');
        fill(x + d * j * 0.7, 13 + (j * j) / 14, 2, 2, ink);
      }
    for (let j = 0; j < 4; j++) fill((j * 13 + 2 * t) % 40, 18 + j * 3, 5, 1, '#ffdf9266');
  } else {
    fill(0, 16, 40, 12, '#377b9d');
    for (let j = 0; j < 16; j++) fill((j * 13 + t * 3) % 40, 17 + ((j * 7) % 11), 4, 1, '#99d6dc');
    if (night) for (let i=0;i<8;i++) fill(2+i*5, 2+i*7%11, 1, 1, '#ffe4ae');
  if (right) {
      fill(28, 6, 5, 12, '#fff0c8');
      fill(28, 11, 5, 3, '#ba4740');
      fill(27, 5, 7, 3, ink);
      fill(29, 6, 3, 1, '#ffdc59');
      fill(24, 17, 14, 2, ink);
    }
    const x = ((t * 3 + (right ? 4 : 32)) % 56) - 8;
    fill(x - 6, 21, 13, 2, ink);
    fill(x - 4, 23, 9, 1, ink);
    for (let j = 0; j < 8; j++) fill(x - Math.floor(j * 0.6), 12 + j, 1 + Math.floor(j * 0.6), 1, '#ffefd3');
  }
  c.restore();
  fill(19, 0, 2, 28, ink);
  fill(0, 4, 40, 1, ink);
  fill(-5, 29, 50, 3, ink);
  fill(-4, 29, 48, 1, '#ffe7aa');
  fill(-2, -4, 44, 1, '#ffe7aa');
  c.restore();
  return true;
}

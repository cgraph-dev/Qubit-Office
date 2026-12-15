import type { StreetLayer } from './frontage';

// The footing, lantern and tide share one origin, in half-scale coast units.
export function beacon(x: number, y: number): StreetLayer {
  const sprite = document.createElement('canvas');
  sprite.width = 216;
  sprite.height = 276;
  const g = sprite.getContext('2d')!;
  g.scale(3, 3);
  g.translate(36, 66);
  const ink = '#28334a';
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function shape(color: string, ...points: number[]) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.closePath();
    g.fill();
  }
  // Faceted granite stacks with a tide mark below the grass line.
  shape('#164866', -27, -5, -12, -15, 14, -14, 29, -1, 25, 11, 7, 21, -12, 18, -26, 10);
  shape('#599153', -26, -7, -13, -16, 10, -16, 26, -6, 26, 6, 8, 16, -14, 12, -26, 4);
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24;
    const u = Math.round(Math.cos(a) * (23 + Math.sin(i * 17) * 3)),
      v = Math.round(Math.sin(a) * 15);
    const h = 4 + ((i * 7) % 5);
    shape(ink, u - 5, v + 2, u - 5, v - h + 3, u - 2, v - h, u + 4, v - h + 1, u + 5, v + 3, u, v + 5);
    shape('#586383', u - 4, v + 2, u - 4, v - h + 3, u, v - h + 2, u + 4, v - h + 1, u + 4, v + 2, u, v + 4);
    shape('#8d96a7', u - 4, v + 2, u - 4, v - h + 3, u, v - h + 2, u - 1, v + 2);
    shape('#c9c4b0', u - 4, v - h + 3, u - 2, v - h + 1, u + 3, v - h + 1, u, v - h + 3);
  }
  for (const u of [-15, 15]) {
    for (let i = 0; i < 9; i++) {
      const v = Math.floor(3 * Math.sin(i * 5));
      rect(u + i - 4, v, 1, 5, '#275646');
      rect(u + i - 4, v, 1, 2, i % 3 ? '#a4c852' : '#f69365');
    }
  }
  shape('#252a4866', -8, 3, 7, -4, 19, 3, 14, 9, 0, 10);
  for (let i = 0; i < 5; i++) {
    rect(-5 - i / 2, 4 + i * 2, 10 + i, 2, ink);
    rect(-5 - i / 2, 4 + i * 2, 10 + i, 1, '#e1caa3');
  }
  // Timber gangway over the last rocks to the shared pier at y + 20.
  for (let v = 14; v < 22; v += 2) {
    rect(-5, v, 10, 2, '#955834');
    rect(-5, v, 10, 1, '#edbb77');
  }
  for (const u of [-6, 5]) {
    rect(u, 11, 1, 10, ink);
    rect(u - 1, 10, 3, 3, '#83412e');
    rect(u - 1, 10, 3, 1, '#ffe29c');
  }
  // Shadowed brick courses narrow toward the gallery.
  for (let i = 0; i < 42; i++) {
    const w = 10 - Math.floor(i / 9),
      v = 4 - i;
    const stripe = Math.floor(i / 9) % 2;
    rect(-w - 1, v, 2 * w + 2, 1.1, ink);
    rect(-w, v, 2 * w, 1.1, stripe ? '#9b3341' : '#8694a7');
    rect(-w, v, w * 1.35, 1.1, stripe ? '#dc463a' : '#efdfc3');
    rect(-w + 1, v, 3, 1.1, stripe ? '#ff7950' : '#fff8e4');
    if (i % 3 === 0) rect((i % 7) - 3, v, 3, 0.6, '#442e4333');
  }
  for (const v of [-31, -16, -7]) {
    const w = v === -7 ? 4 : 2;
    rect(-w, v, 2 * w, v === -7 ? 12 : 6, ink);
    rect(1 - w, v - 1, 2 * w - 2, 1, ink);
    rect(1 - w, v + 1, 2 * w - 2, 4, '#ffb746');
    rect(1 - w, v + 1, 1, 3, '#fff3ae');
    if (v === -7) rect(-3, -4, 6, 8, '#764439');
    else rect(-3, v + 6, 6, 1, ink);
  }
  for (const [dy, color] of [[-36, ink], [-38, '#748da5'], [-39, '#e5c688']] as const) {
    g.beginPath();
    g.ellipse(0, dy, 12, 3, 0, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  rect(-7, -50, 14, 11, ink);
  rect(-6, -49, 12, 9, '#eb8331');
  rect(-4, -49, 8, 9, '#ffe479');
  rect(-2, -48, 4, 7, '#ffffe4');
  for (const u of [-10, -7, -4, 4, 7, 10]) rect(u, -44, 0.9, 6, ink);
  rect(-11, -44, 22, 1, ink);
  shape(ink, -10, -49, -8, -53, -3, -57, 3, -57, 8, -53, 10, -49);
  shape('#c83c3b', -8, -51, -3, -56, 2, -56, 7, -51);
  shape('#fa8651', -7, -51, -3, -56, -1, -56, -3, -51);
  rect(-1, -62, 2, 6, ink);
  rect(-1, -62, 2, 2, '#ffde65');
  return {
    y: 2 * y + 36,
    paint(c, t, _, night = 0) {
      c.save();
      c.translate(x * 2, y * 2);
      c.scale(2, 2);
      c.strokeStyle = '#bafafc';
      c.lineWidth = 0.8;
      for (let i = 0; i < 9; i++) {
        const f = (t * 0.52 + i * 0.35) % 1;
        c.globalAlpha = 0.7 * Math.sin(Math.PI * f);
        c.beginPath();
        c.ellipse(0, 0, 29 + f * 5, 19 + f * 5, 0, i * 0.7, i * 0.7 + 0.55);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.drawImage(sprite, -36, -66, 72, 92);
      c.translate(0, -45);
      const angle = t * 0.86;
      const dx = Math.cos(angle) * 86,
        dy = Math.sin(angle) * 29;
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, 15);
      glow.addColorStop(0, '#ffffbb');
      glow.addColorStop(1, '#ffb92200');
      c.globalAlpha = 0.36 + 0.64 * night;
      c.fillStyle = glow;
      c.fillRect(-15, -15, 30, 30);
      c.rotate(Math.atan2(dy, dx));
      const distance = Math.hypot(dx, dy);
      const ray = c.createLinearGradient(0, 0, distance, 0);
      ray.addColorStop(0, '#fff29bae');
      ray.addColorStop(1, '#ffffc900');
      c.fillStyle = ray;
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(distance, -11);
      c.lineTo(distance, 11);
      c.lineTo(0, 1);
      c.fill();
      c.restore();
    },
  };
}

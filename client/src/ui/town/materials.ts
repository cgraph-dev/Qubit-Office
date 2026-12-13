type C = CanvasRenderingContext2D;
// Draw courses in the local coordinates of either the street study or city facade.
export function masonry(c: C, x: number, y: number, w: number, h: number, unit: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let row = 0; row * unit < h; row++) {
    const v = y + row * unit;
    for (let u = x - (row % 2) * unit * 1.35; u < x + w; u += unit * 2.7) {
      c.fillStyle = '#45283c44';
      c.fillRect(u, v, unit * 2.7, unit * 0.16);
      c.fillRect(u, v, unit * 0.15, unit);
      c.fillStyle = '#fff4c530';
      c.fillRect(u + unit * 0.18, v + unit * 0.16, unit * 2.3, unit * 0.15);
    }
  }
  const shade = c.createLinearGradient(x, y, x + w, y);
  shade.addColorStop(0, '#fff2bd36');
  shade.addColorStop(0.48, '#ffffff00');
  shade.addColorStop(0.98, '#301d3945');
  c.fillStyle = shade;
  c.fillRect(x, y, w, h);
  c.restore();
}

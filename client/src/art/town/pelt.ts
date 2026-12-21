// Use the same stepped edges as the office sprites. Cache scanline shapes
// in local space so leg, wing and head movements stay continuous.
const stamps = new Map<string, Path2D>();
export function pixelOval(c: CanvasRenderingContext2D) {
  return (x: number, y: number, rx: number, ry: number, color: string, edge = '') => {
    const w = Math.max(1, Math.round(rx * 2)),
      h = Math.max(1, Math.round(ry * 2));
    const key = w + 'x' + h;
    let path = stamps.get(key);
    if (!path) {
      path = new Path2D();
      const side: number[] = [];
      for (let i = 0; i < 2 * h; i++) {
        const v = (i + 0.5 - h) / h;
        side.push(Math.max(1, Math.round(w * Math.sqrt(1 - v * v))));
      }
      path.moveTo(-side[0] / 2, -h / 2);
      for (const d of [1, -1]) {
        for (let j = 0; j < 2 * h; j++) {
          const u = (d * side[d === 1 ? j : 2 * h - j - 1]) / 2;
          path.lineTo(u, (d * (j - h)) / 2);
          path.lineTo(u, (d * (j + 1 - h)) / 2);
        }
      }
      path.closePath();
      if (stamps.size < 256) stamps.set(key, path);
    }
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.fill(path);
    if (edge) {
      c.lineWidth = 0.55;
      c.strokeStyle = edge;
      c.stroke(path);
    }
    c.restore();
  };
}

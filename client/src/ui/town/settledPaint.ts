type C = CanvasRenderingContext2D;

// A single device-pixel stamp per fixture. Only cache after the camera settles.
// Preserve fractional placement and use the original vectors at street zoom.
export function settledPaint(x: number, y: number, width: number, height: number, paint: (c: C) => void, padding = 1) {
  let stamp: C | undefined;
  let previous = '', cached = '';
  return (c: C, revision = '') => {
    const m = c.getTransform();
    if (c.globalAlpha !== 1 || m.b || m.c || m.a <= 0 || m.d <= 0 || m.a > 1 || m.d > 1) return paint(c);
    const left = Math.floor(m.a * x + m.e) - padding;
    const top = Math.floor(m.d * y + m.f) - padding;
    const key = [m.a, m.d, m.e - left, m.f - top, c.imageSmoothingEnabled].join('/');
    if (key !== previous) {
      previous = key;
      return paint(c);
    }
    if (!stamp) {
      const tile = document.createElement('canvas');
      stamp = tile.getContext('2d') ?? undefined;
      if (!stamp) return paint(c);
      tile.addEventListener('contextrestored', () => { cached = ''; });
    }
    if (stamp.isContextLost?.()) return paint(c);
    const version = key + '/' + revision;
    if (version !== cached) {
      const w = Math.ceil(width * m.a) + 2 * padding + 1, h = Math.ceil(height * m.d) + 2 * padding + 1;
      if (stamp.canvas.width !== w) stamp.canvas.width = w;
      if (stamp.canvas.height !== h) stamp.canvas.height = h;
      stamp.resetTransform();
      stamp.clearRect(0, 0, w, h);
      stamp.setTransform(m.a, 0, 0, m.d, m.e - left, m.f - top);
      stamp.imageSmoothingEnabled = c.imageSmoothingEnabled;
      paint(stamp);
      cached = version;
    }
    c.save();
    c.resetTransform();
    c.drawImage(stamp.canvas, left, top);
    c.restore();
  };
}

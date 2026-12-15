type C = CanvasRenderingContext2D;

// A glide interrupts each burst of wingbeats. The shoulder stays fixed
// and the tips trail the elbows, even on the return stroke.
export function gull(c: C, x: number, y: number, phase: number, scale = 1) {
  const flap = Math.max(0, Math.min(1, 2 * Math.sin(phase * 0.21) + 0.5));
  const lift = flap * Math.sin(phase);
  c.save();
  c.translate(x, y - lift * 0.8);
  c.scale(scale, scale);
  function shape(color: string, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function wing(d: number) {
    const elbow = d * 4 - 4 * lift,
      tip = d * 6 - flap * 7 * Math.sin(phase - 0.65);
    const reach = 10 - 2 * Math.abs(lift);
    shape(d > 0 ? '#edf8ff' : '#96aecb', -3, 0, -6, elbow, -reach, tip, -2, elbow - 1, 2, 0);
    shape('#334668', -reach, tip, -6, elbow, -4, elbow + (tip - elbow) * 0.6);
  }
  wing(-1);
  shape('#48677d', -9, 2, -7, -1, 4, 0, 2, 3);
  shape('#fffdf3', -9, 0, -8, -2, 0, -1, 3, -4, 6, -3, 6, 0, 1, 2);
  c.fillStyle = '#192a49';
  c.fillRect(4, -3, 1, 1);
  shape('#ffb537', 6, -2, 10, 0, 6, 0);
  wing(1);
  c.restore();
}

export const buoys = [
  [431, 753],
  [983, 779],
  [1268, 773],
  [1565, 763],
  [2244, 757],
] as const;

export function marker(c: C, x: number, y: number, t: number) {
  const phase = 2 * t + x;
  c.save();
  c.translate(x, y + 1.4 * Math.sin(phase));
  c.fillStyle = '#10547599';
  c.beginPath();
  c.ellipse(1, 2, 8, 2.5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#b9ffff';
  c.fillRect(-10 + Math.sin(phase), 2, 7, 1);
  c.fillRect(3 - Math.cos(phase), 3, 6, 1);
  c.rotate(0.09 * Math.cos(phase));
  for (const [z, w, color] of [
    [-2, 7, '#162843'],
    [-3, 6, '#ad3941'],
    [-5, 5, '#ff6249'],
    [-7, 4, '#fff2dc'],
    [-9, 3, '#ec4740'],
    [-11, 2, '#203559'],
  ] as const) {
    c.fillStyle = color;
    c.fillRect(-w, z, w * 2, 3);
  }
  c.fillStyle = '#ffcb95';
  c.fillRect(-4, -5, 2, 3);
  const flash = Math.max(0, Math.cos(t * 3 + x)) ** 8;
  c.fillStyle = '#ffaa4344';
  c.beginPath();
  c.arc(0, -12, 6 * flash, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = flash > 0.5 ? '#ffffd4' : '#ffb833';
  c.fillRect(-1.5, -13, 3, 2.5);
  c.restore();
}

// The terminal artwork uses a 544 × 132 grid, with runway 09 at y=28.
// Position and velocity match at both ends of a rolling touch-and-go.
export function flight(t: number, [cx, bottom, w, h]: readonly number[], width: number) {
  const scale = w / 544;
  const left = cx - w / 2;
  const speed = 96;
  const inbound = (left / scale + 100 + 92) / speed;
  const outbound = ((width - left) / scale + 100 - 452) / speed;
  const cycle = inbound + 6 + outbound;
  const phase = ((t + 3) % cycle) - inbound - 3;
  const u = Math.max(-3, Math.min(3, phase));
  const x = 272 + 24 * u + 12 * u * Math.abs(u) + speed * (phase - u);
  const approach = Math.max(0, -x);
  const distance = Math.max(0, Math.abs(x - 272) - 180);
  const height = Math.min(1, distance / 430);
  // Align with the threshold before touchdown. The shadow meets the wheels.
  const bend = (approach * approach) / (1100 + approach);
  return {
    x: left + x * scale,
    y: bottom - (104 * h) / 132 + bend * scale * 0.6,
    angle: -Math.atan(0.6 * (1 - (1100 / (1100 + approach)) ** 2)),
    height,
    scale,
  };
}

export function fly(c: CanvasRenderingContext2D, t: number, airport: readonly number[], width: number) {
  const { x, y, angle, scale, height } = flight(t, airport, width);
  const view = c.getTransform();
  const margin = 96 * scale * view.a;
  const px = x * view.a + view.e,
    py = y * view.d + view.f;
  if (px < -margin || px > c.canvas.width + margin || py < -margin || py > c.canvas.height + margin) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.save();
  c.translate(2 + 23 * height, 2 + 45 * height);
  c.rotate(angle);
  c.fillStyle = '#122139';
  c.globalAlpha *= 0.45 - height * 0.33;
  c.beginPath();
  c.ellipse(0, 0, 33, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillRect(-10, -16, 8, 32);
  c.restore();

  c.rotate(angle);
  c.scale(1 + height * 0.65, 1 + height * 0.65);
  const ink = '#233752';
  function panel(color: string, ...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.8;
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    panel('#d0e0e9', -10, 4, -18, 18, -13, 18, 10, 4);
    panel('#257cb4', -34, 1, -37, 10, -33, 10, -22, 2);
    panel('#207dab', -9, 8, 0, 8, 1, 12, -9, 12, -12, 10);
    c.fillStyle = '#93e4eb';
    c.fillRect(-8, 9, 7, 1);
    c.fillStyle = ink;
    c.fillRect(-1, 9, 2, 3);
    c.fillStyle = side < 0 ? '#ff5550' : '#5dffa8';
    c.fillRect(-17, 16, 4, 2);
    if (t % 1.2 < 0.12) {
      c.fillStyle = '#ffffd3';
      c.fillRect(-16, 16, 2, 2);
    }
    c.restore();
  }
  panel('#faffff', -35, 0, -19, -5, 21, -5, 30, -3, 35, 0, 30, 3, 21, 5, -19, 5);
  c.fillStyle = '#aac2d4';
  c.fillRect(-19, 2, 40, 2);
  c.fillStyle = '#167cb6';
  c.fillRect(-20, -1, 43, 2);
  for (let i = -16; i <= 20; i += 4) {
    c.fillStyle = ink;
    c.fillRect(i, -3, 2, 1.5);
    c.fillRect(i, 2, 2, 1.5);
  }
  panel('#286283', 24, -3, 28, -2, 30, 0, 28, 2, 24, 3, 26, 0);
  panel('#ec5944', -35, 0, -29, -2, -18, 0, -29, 2);
  c.restore();
}

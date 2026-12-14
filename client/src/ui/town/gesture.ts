type Feet = { x: number; y: number };
export function nearbyTarget(
  origin: Feet,
  feet: Map<string, Feet>,
  click: Feet,
  pitch: number,
  idle: (id: string) => boolean,
) {
  let nearest = Infinity,
    chosen: string | undefined;
  for (const [id, p] of feet) {
    const dx = click.x - p.x;
    const dy = (p.y - click.y) * pitch;
    if (
      Math.abs(dx) > 11 ||
      dy < 0 ||
      dy > 30 ||
      Math.hypot(p.x - origin.x, p.y - origin.y) > 48 ||
      !idle(id)
    )
      continue;
    const dist = Math.hypot(dx, dy - 15);
    if (dist < nearest) {
      nearest = dist;
      chosen = id;
    }
  }
  return chosen;
}

// One local emote. No messages, movement commands, damage or simulation events.
export function ribbonWhip(
  c: CanvasRenderingContext2D,
  from: Feet,
  to: Feet,
  pitch: number,
  age: number,
  quiet: boolean,
) {
  if (age < 0 || age >= 0.54) return;
  c.save();
  c.translate(from.x, from.y);
  c.scale(1, 1 / pitch);
  const x = to.x - from.x,
    y = (to.y - from.y) * pitch - 16;
  const dir = x < 0 ? -1 : 1;
  const f = Math.min(1, age / 0.23);
  const end = quiet ? 1 : Math.sin(f * Math.PI * 0.5);
  c.globalAlpha = quiet ? 1 : Math.min(1, (0.54 - age) * 5);
  if (!quiet && age < 0.36) {
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    c.moveTo(dir * 7, -19);
    c.bezierCurveTo(
      -dir * 15,
      -48,
      dir * (8 + Math.abs(x) * 0.68),
      y - 38 * (1 - f),
      x * end,
      y * end - 21 * (1 - end),
    );
    for (const [w, col] of [
      [4, '#291939'],
      [2.2, '#ff4895'],
      [1, '#ffefa9'],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    }
  }
  if (age > 0.18 || quiet) {
    c.translate(x, y);
    const k = quiet ? 1 : 1 - (age - 0.18) / 0.36;
    for (let i = 0; i < 7; i++) {
      c.rotate((Math.PI * 2) / 7);
      c.fillStyle = i % 2 ? '#ffcd42' : '#fffbe7';
      c.beginPath();
      c.moveTo(9, -1.7);
      c.lineTo(12 + k * 7, 0);
      c.lineTo(9, 1.7);
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}

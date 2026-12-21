import { thresholdSeconds } from './gateQueue';

// Start a fraction of a stride before arrival and hold while crossing.
export function apertureAt(delta: number) {
  const p = Math.min(1, Math.max(0, (Math.abs(delta) - thresholdSeconds * 0.55) / 0.34));
  return 1 - p * p * (3 - 2 * p);
}
export function openAt(doors: Map<string, number>, id: string, delta: number) {
  const value = apertureAt(delta);
  if (value > (doors.get(id) ?? 0)) doors.set(id, value);
}

export function slidingDoors(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  half: number,
  height: number,
  open: number,
) {
  if (open <= 0) return;
  c.save();
  c.translate(x, y);
  const gap = half * Math.min(1, open);
  const light = c.createLinearGradient(0, -height, 0, 0);
  light.addColorStop(0, '#19152d');
  light.addColorStop(0.68, '#68404a');
  light.addColorStop(1, '#ffd688');
  c.fillStyle = light;
  c.fillRect(-gap, -height, gap * 2, height);
  c.fillStyle = '#ffdc904d';
  c.beginPath();
  c.moveTo(-gap, 0);
  c.lineTo(gap, 0);
  c.lineTo(gap * 1.45, 5);
  c.lineTo(-gap * 1.45, 5);
  c.fill();
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.beginPath();
    c.rect(0, -height, half, height);
    c.clip();
    c.translate(gap, -height);
    for (const [x, y, w, h, col] of [
      [0, 0, 1, 1, '#241f35'],
      [0.09, 0.05, 0.86, 0.89, '#245467'],
      [0.16, 0.11, 0.73, 0.4, '#80c9d3'],
      [0.22, 0.12, 0.12, 0.38, '#fffedb'],
      [0.1, 0.55, 0.88, 0.04, '#ffcc7b'],
      [0.18, 0.56, 0.09, 0.19, '#fff0ad'],
      [0.02, 0, 0.06, 1, '#f5ba66'],
    ] as const) {
      c.fillStyle = col;
      c.fillRect(x * half, y * height, w * half, h * height);
    }
    c.restore();
  }
  c.restore();
}

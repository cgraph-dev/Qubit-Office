type C = CanvasRenderingContext2D;
export const teamColors = ['#ffda63', '#63edff'];

export function scoreBoard(c: C, x: number, y: number, scores: readonly number[], scale = 1, pitch = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale / pitch);
  c.fillStyle = '#17203a';
  c.fillRect(-24, -10, 48, 20);
  c.font = 'bold 13px monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const i of [0, 1]) {
    c.fillStyle = teamColors[i];
    c.fillRect(-23 + i * 24, -9, 22, 2);
    c.fillText(String(scores[i]), i ? 12 : -12, 2);
  }
  c.restore();
}

// Taper the streak along the recent flight vector, even after a camera cut.
export function streak(c: C, x: number, y: number, dx: number, dy: number, width: number, team: number) {
  const length = Math.hypot(dx, dy);
  if (length < 1) return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(dy, dx));
  for (const side of [-1, 0, 1]) {
    c.fillStyle = side ? teamColors[team] : '#fff8d8';
    c.globalAlpha = side ? .68 : .92;
    c.beginPath();
    c.moveTo(0, width * (side - .38));
    c.lineTo(-length * (side ? .68 : 1), side * width * 1.4);
    c.lineTo(0, width * (side + .38));
    c.fill();
  }
  c.restore();
}

// A three-beat strike arc: fast ink cut, coloured edge, then a thinning tip.
// Drive from the shot clock, never a timer that could outlive a hidden court.
export function strike(c: C, x: number, y: number, angle: number, age: number, team: number) {
  if (age < 0 || age >= .26) return;
  const u = age / .26;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  for (const [i, color] of ['#271b43', teamColors[team], '#fff8d8'].entries()) {
    c.fillStyle = color;
    const h = (9 - 3 * i) * (1 - u);
    const reach = 16 + 28 * u;
    c.beginPath();
    c.moveTo(-2, -reach * .7);
    c.quadraticCurveTo(reach + h, 0, 0, reach * .64);
    c.quadraticCurveTo(reach - h, 0, -2, -reach * .7);
    c.fill();
  }
  c.restore();
}

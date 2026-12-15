type C = CanvasRenderingContext2D;

export function contact(c: C, x: number, y: number, radius = 9) {
  c.fillStyle = '#16234435';
  c.beginPath();
  c.ellipse(x + radius * .3, y - 1, radius * 1.24, radius * .37, -.11, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#21183555';
  c.beginPath();
  c.ellipse(x, y, radius * .76, radius * .22, 0, 0, Math.PI * 2);
  c.fill();
}

// Project rotor wash onto the landing surface, independent of aircraft pitch.
export function downwash(c: C, x: number, y: number, t: number, strength: number, tint: string) {
  if (strength <= 0) return;
  c.save();
  c.translate(x, y);
  c.strokeStyle = tint;
  for (let i = 0; i < 22; i++) {
    const u = (t * 1.35 + i * .618) % 1;
    const theta = i * 2.4 + u * .65;
    const radius = 12 + u * 42;
    c.globalAlpha = strength * .7 * Math.sin(Math.PI * u);
    c.lineWidth = i % 3 ? 1 : 2;
    c.beginPath();
    c.ellipse(0, -u * u * (i % 5) * 3, radius, radius * .22, 0, theta, theta + (i % 3 ? .23 : .065));
    c.stroke();
  }
  c.restore();
}

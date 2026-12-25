import { tools } from '../../world/render/drawingTools';
import type { StreetLayer } from './frontage';
type C = CanvasRenderingContext2D;

export function basin(c: C, x: number, y: number) {
  const { oval } = tools(c);
  for (const [r, dy, hue] of [
    [21, 3, '#2c27445c'],
    [20, 2, '#432d44'],
    [19, 2, '#b57650'],
    [20, 0, '#463346'],
    [19, 0, '#ffe9b7'],
    [17, 0, '#bf8759'],
    [16, 0, '#4e435b'],
    [15, 0, '#156781'],
    [14, 1, '#219ca8'],
    [12, 1, '#48cbc5'],
  ] as const)
    oval(x, y + dy, r, r * 0.74, hue);
  c.save();
  c.lineWidth=.65;
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    c.strokeStyle='#98684e';
    c.beginPath();
    c.moveTo(x+17*Math.cos(a),y+12.6*Math.sin(a));
    c.lineTo(x+19*Math.cos(a),y+14.1*Math.sin(a));
    c.stroke();
  }
  for(const a of [.3,2.1,3.8,5.1]){
    c.strokeStyle='#adffff';
    c.beginPath();
    c.ellipse(x,y+1,12,8.5,0,a,a+.48);
    c.stroke();
  }
  c.restore();
  for (let i = 0; i < 24; i++) {
    const a = (i + .5) * Math.PI / 12;
    oval(x + 18 * Math.cos(a), y + 13.3 * Math.sin(a), 0.78, 0.6, i % 3 ? '#ae7958' : '#19576a');
  }
}

export function fountain(c: C, t: number, night: number) {
  const { box, oval } = tools(c);
  c.save();
  c.lineCap = 'round';
  if (night > 0) {
    c.globalAlpha = night * 0.8;
    const glow = c.createRadialGradient(0, -4, 1, 0, -4, 21);
    glow.addColorStop(0, '#bcffff');
    glow.addColorStop(0.55, '#62f5ff99');
    glow.addColorStop(1, '#25eaff00');
    c.fillStyle = glow;
    c.fillRect(-21, -25, 42, 42);
    c.globalAlpha = 1;
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.2;
    const x = 12 * Math.cos(a),
      y = 8 * Math.sin(a);
    const p = (t * 1.35 + i * 0.37) % 1;
    c.strokeStyle = '#c1ffff';
    c.lineWidth = 0.42;
    c.beginPath();
    c.ellipse(x, y, 1 + p * 1.5, 0.4 + p * 0.7, 0, 0, 2 * Math.PI);
    c.stroke();
    c.beginPath();
    c.moveTo(0, -9);
    c.quadraticCurveTo(x * 0.7, -15 + y * 0.45 + Math.sin(t * 3 + i), x, y);
    c.strokeStyle = '#e2ffffa8';
    c.lineWidth = 0.65;
    c.stroke();
    oval(
      x * p * (1.4 - 0.4 * p),
      -9 * (1 - p) ** 2 + 2 * p * (1 - p) * (-15 + y * 0.45) + p * p * y,
      0.72,
      0.84,
      '#fff',
    );
  }
  oval(0, 0, 6, 3, '#19607f');
  oval(0, -1, 5, 2, '#ffdea2');
  box(-2.6, -10, 5.2, 9, '#694456');
  box(-2, -9, 3.8, 8, '#cd8959');
  box(-1.6, -8, 1, 7, '#fff3b9');
  for (const [r, v, col] of [
    [5, -8, '#553c50'],
    [6, -9, '#d69964'],
    [7, -10, '#fff0bb'],
    [6, -10, '#3abec6'],
  ] as const)
    oval(0, v, r, 1.9, col);
  for (let i = -2; i <= 2; i++) {
    const h = 10 - 2 * Math.abs(i) + Math.sin(t * 4 + i);
    box(i - 0.5, -10 - h, 1, h, i % 2 ? '#8ee9ff' : '#fff');
    const p = (t * 1.4 + i * 0.23 + 2) % 1;
    oval(i * (1.1 + p), -10 - h - 3 * Math.sin(p * Math.PI), 0.52, 0.8, 'white');
  }
  const k = Math.floor(t * 2) % 5;
  const x = Math.sin(8 * k) * 10,
    y = -3 + Math.cos(k * 11) * 4;
  const q = 1.6 * Math.sin(Math.PI * ((t * 2) % 1));
  box(x - q, y - 0.25, 2 * q, 0.5, 'white');
  box(x - 0.25, y - q, 0.5, 2 * q, 'white');
  c.restore();
}
export function fountainLayer(a: number, b: number): StreetLayer {
  return {
    x: a * 2,
    y: b * 2,
    paint(c, t, _doors, night = 0) {
      c.save();
      c.translate(a * 2, b * 2);
      c.scale(2, 2);
      fountain(c, t + a, night);
      c.restore();
    },
  };
}

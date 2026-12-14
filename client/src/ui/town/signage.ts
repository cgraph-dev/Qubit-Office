type C = CanvasRenderingContext2D;

// One type treatment for the enamel sign and its neon pass. Measure at a
// constant em so browser font hinting at small sizes does not squeeze glyphs.
export const signFace = '900 64px "DejaVu Sans",Arial,sans-serif';
export function lettering(c: C, label: string, size: number, y: number, color: string) {
  c.save();
  c.translate(0, y);
  c.scale(size / 64, size / 64);
  c.font = signFace;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(label, 0, 23);
  c.restore();
}

// Front-facing signs use a 32-unit square independent of roof pitch.
export function insignia(c: C, id: string, x: number, y: number, r: number, aspect: number) {
  c.save();
  c.translate(x, y);
  c.scale((r / 16) * Math.min(1, 1 / aspect), (r / 16) * Math.min(1, aspect));
  const gold = '#ffc655',
    cream = '#fff1bc',
    ink = '#191831',
    cyan = '#73f7ff',
    pink = '#ff438d';
  const neon = ['cinema', 'cabaret', 'arcade', 'alley', 'redstreet'].includes(id);
  const trim = ['tech', 'studio', 'arcade', 'alley'].includes(id) ? cyan : neon ? pink : gold;
  function paint(d: string, fill: string, stroke?: string, width = 1) {
    const p = new Path2D(d);
    c.fillStyle = fill;
    c.fill(p);
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function dot(u: number, v: number, radius: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(u, v, radius, 0, 2 * Math.PI);
    c.fill();
  }
  c.lineJoin = 'round';
  const rim = c.createLinearGradient(-8, -16, 7, 16);
  rim.addColorStop(0, cream);
  rim.addColorStop(0.33, trim);
  rim.addColorStop(0.68, '#884155');
  rim.addColorStop(1, trim);
  const edge = new Path2D('M-16 -9L-9 -16H9L16 -9V9L9 16H-9L-16 9Z');
  c.fillStyle = ink;
  c.fill(edge);
  c.strokeStyle = rim;
  c.lineWidth = 1.6;
  c.stroke(edge);
  c.scale(0.95, 0.95);
  c.fillStyle = neon ? '#391535' : '#183355';
  c.fill(edge);
  for (const a of [-1, 1]) for (const b of [-1, 1]) dot(a * 11.5, b * 10.5, 1, cream);
  if (id === 'tower') {
    paint('M-10 -6L-6 -10H6L10 -6V5L6 9H-6L-10 5Z', cyan);
    paint('M-6 -4L-4 -6H4L6 -4V3L4 5H-4L-6 3Z', '#17415d');
    paint('M0 1H5L13 11H7Z', gold);
  } else if (id === 'cinema') {
    paint('M-11 -4H11V10H-11Z', '#b4275a', cream);
    paint('M-12 -6L10 -13L11 -9L-11 -2Z', cream);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(-10 + 5.5 * i, -6 - 1.75 * i);
      paint('M0 0L2 -0.65L5 2.5L3 3Z', ink);
      c.restore();
    }
    paint('M-3 -1L5 3L-3 7Z', cream);
  } else if (id === 'arcade') {
    paint('M0 -7V-11H6L10 -14', 'transparent', pink, 1.8);
    paint('M-9 -6Q-13 -2 -13 8Q-12 13 -6 7L-4 5H4L7 8Q13 13 13 7L11 -3Q11 -7 7 -7H-7Z', '#318bd8', cyan, 1.8);
    paint('M-8 -4H-5V-1H-2V2H-5V5H-8V2H-11V-1H-8Z', ink);
    dot(5, 2, 2, gold);
    dot(9, -2, 2, pink);
  } else if (id === 'cabaret') {
    // A fan of feathered plumes above the stage.
    for (let i = -2; i <= 2; i++) {
      c.save();
      c.translate(0, 9);
      c.rotate(i * 0.47);
      paint('M0 0Q-7 -16 0 -22Q7 -16 0 0', i % 2 ? pink : '#b558cb', cream, 0.8);
      paint('M0 -17L1 -3H-1Z', cream);
      c.restore();
    }
    dot(0, 9, 3, gold);
    dot(0, 8, 1.4, cream);
  } else if (id === 'studio') {
    paint('M-12 -5H4V8H-12ZM5 -1L12 -5V8L5 4Z', cyan);
    for (const a of [-8, 0]) {
      dot(a, -8, 4, cream);
      dot(a, -8, 2, ink);
    }
    dot(-5, 1.5, 4, ink);
    dot(-5, 1.5, 2, pink);
  } else if (id === 'tech') {
    c.strokeStyle = cyan;
    c.lineWidth = 1.55;
    for (let i = 0; i < 3; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath();
      c.ellipse(0, 0, 13, 5, 0, 0, 2 * Math.PI);
      c.stroke();
    }
    dot(0, 0, 3, gold);
    dot(0, -13, 1.8, cream);
  } else if (id === 'fire') {
    paint('M0 -14Q2 -6 -5 -4L-6 -9C-21 17 18 18 9 -5L6 0Q6 -8 0 -14', '#ff512e', gold);
    paint('M0 -4C-1 1 -10 8 0 11C8 8 4 3 0 -4', cream);
  } else if (id === 'police') {
    paint('M0 -13L11 -9L9 4L6 9L0 13L-6 9L-9 4L-11 -9Z', '#2654a0', gold, 2);
    paint('M0 -9L2 -3L9 -2L4 2L5 8L0 5L-5 8L-4 2L-9 -2L-2 -3Z', cream);
  } else if (id === 'hospital') {
    paint('M-4 -12H4V-4H12V4H4V12H-4V4H-12V-4H-4Z', '#e93849', cream, 1.5);
    paint('M-11 0H-5L-3 -3L0 5L3 -5L5 0H11', 'transparent', cream, 1.3);
  } else if (id === 'prison') {
    paint('M-7 0V-5A7 7 0 0 1 7 -5V0', 'transparent', cream, 3);
    paint('M-10 -2H10V11H-10Z', gold);
    dot(0, 3, 2.4, ink);
    paint('M-1 4H1L2 8H-2Z', ink);
  } else if (id === 'depot') {
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.fillStyle = gold;
      c.fillRect(-2, -13, 4, 6);
    }
    dot(0, 0, 10, gold);
    dot(0, 0, 6, ink);
    dot(0, 0, 3, cream);
  } else if (id === 'alley') {
    paint('M2 -13L-10 2H-2L-6 13L10 -4H3L8 -13Z', pink, cream);
  } else if (id === 'theatre' || id === 'tragedy') {
    paint('M-11 -9Q0 -5 11 -9Q12 8 0 13Q-12 8 -11 -9', id === 'theatre' ? gold : cream);
    dot(-5, -1, 2, ink);
    dot(5, -1, 2, ink);
    paint(id === 'theatre' ? 'M-6 4Q0 6 6 4Q0 13 -6 4' : 'M-6 8Q0 -2 6 8Q0 5 -6 8', ink);
  } else if (id === 'school') {
    paint('M-12 -9L0 -6L12 -9V8L0 11L-12 8Z', cream);
    paint('M-1 -6H1V11H-1Z', ink);
    for (const u of [-10, 3])
      for (const v of [-4, 0, 4]) {
        c.fillStyle = '#986344';
        c.fillRect(u, v, 7, 1);
      }
  } else {
    paint('M-13 -4L0 -12L13 -4ZM-12 8H12V11H-12Z', gold);
    for (const u of [-9, -3, 3, 9]) {
      c.fillStyle = cream;
      c.fillRect(u - 1.4, -2, 2.8, 9);
    }
  }
  c.restore();
}

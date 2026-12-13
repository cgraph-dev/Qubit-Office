// Both headings use the same fleet index, paint and axle length.
export const paint = ['#ffc542', '#62bcc7', '#ea674f', '#dce9ff', '#a185db', '#479cdc'];
export function sideCar(
  c: CanvasRenderingContext2D,
  k: number,
  left: boolean,
  phase: number,
  braking: boolean,
) {
  const bus = k === 5,
    van = k === 3,
    tall = bus || van,
    taxi = k === 0;
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const dark = '#17223b',
    body = paint[k],
    silver = '#ccdbeb';
  c.save();
  c.scale(left ? -0.25 : 0.25, 0.25);
  const a = bus ? 55 : van ? 48 : k === 4 ? 33 : 39;
  const rear = tall ? -a + 2 : -a + (k === 2 || k === 4 ? 5 : 12);
  const front = bus ? a - 2 : van ? a - 15 : a - 12;
  const roof = tall ? -20 : k === 2 ? -18 : -15;
  r(-a + 2, 10, a * 2 - 2, 7, '#19233c70');
  r(-a, -4, 2 * a, 15, dark);
  r(1 - a, -6, a * 2 - 4, 17, dark);
  r(2 - a, -4, 2 * a - 6, 13, body);
  r(2 - a, 6, 2 * a - 5, 3, '#24274c5c');
  r(3 - a, -4, 2 * a - 6, 2, '#ffffffaa');
  for (let y = roof; y < 0; y++) {
    const u = rear + Math.round((tall ? 0.12 : 0.42) * -y),
      v = front - Math.round((bus ? 0.15 : 0.6) * -y);
    r(u, y, v - u, 1, dark);
    if (y >= roof + 2) r(u + 2, y, v - u - 4, 1, y < roof + 6 ? body : '#365272');
    if (y === roof + 2 || y === roof + 7) r(u + 3, y, v - u - 6, 1, y === roof + 2 ? '#ffffffba' : '#83c8e5');
    if (y >= roof + 7) r(v - 6, y, 3, 1, '#93cbe1');
  }
  if (van) {
    r(rear, roof, 57, 29, dark);
    r(rear + 2, roof + 2, 53, 24, '#edf4ff');
    r(rear + 2, roof + 3, 53, 4, '#c6daea');
    r(rear + 2, 0, 53, 4, '#498ac6');
    for (let i = 0; i < 6; i++) r(rear + 21 + i, -11 + i, 18 - i * 2, 1, '#507aa4');
  } else {
    for (let x = rear + 14; x < front - 7; x += bus ? 14 : 18) {
      r(x, roof + 5, 2, -roof - 5, dark);
      r(x - 4, 2, 4, 1, dark);
      r(x - 7, roof + 8, 2, 3, '#c6efff88');
    }
    if (bus) r(2 - a, 3, 2 * a - 5, 3, '#ffb93d');
    if (taxi) {
      r(-7, -20, 14, 6, dark);
      r(-5, -19, 10, 4, '#fff6b8');
      for (let x = -10; x < 10; x += 4) r(x, 2, 2, 2, dark);
    }
  }
  r(-a, 7, 7, 3, silver);
  r(a - 7, 7, 7, 3, silver);
  r(-a, 0, 5, 4, braking ? '#ff382e' : '#c53c46');
  r(a - 6, -2, 5, 4, '#fff5b4');
  for (const x of [10 - a, a - 12]) {
    for (const [radius, col] of [
      [8, dark],
      [5, silver],
      [3, '#526686'],
    ] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, 10, radius, 0, Math.PI * 2);
      c.fill();
    }
    r(x + Math.round(2 * Math.cos(phase)) - 1, 9 + Math.round(2 * Math.sin(phase)), 2, 2, '#ffffff');
  }
  c.restore();
}

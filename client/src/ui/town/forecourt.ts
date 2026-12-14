// Depth in harbor units. The two vehicle bays and bespoke plots have their
// own drives. The public gate stays on the sidewalk when the facade moves.
const depths: Record<string, number> = {
  tower: 16,
  market: 12,
  hall: 14,
  hotel: 14,
  police: 12,
  hospital: 12,
  theatre: 10,
  station: 10,
  cafe: 12,
  school: 11,
  cinema: 18,
  cabaret: 18,
  arcade: 12,
  alley: 18,
  exchange: 11,
  brokerage: 11,
  bank: 12,
  tech: 14,
  studio: 18,
  restaurant: 6,
  suburb: 12,
  homes: 10,
  prison: 12,
};
export function setback(id: string) {
  return depths[id] ?? 0;
}
export function forecourt(c: CanvasRenderingContext2D, id: string, x: number, y: number, w: number) {
  const d = setback(id);
  if (!d) return;
  c.save();
  c.translate(x, y);
  const half = Math.floor(w * 0.46);
  const tile = (u: number, v: number, width: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(u, v, width, h);
  };
  const cool = ['studio', 'cabaret', 'alley', 'cinema', 'tower', 'castle'].includes(id);
  tile(-half, -d, 2 * half, d + 2, cool ? '#73657b' : '#9c8979');
  for (let i = 0; i < d + 2; i += 3)
    for (let j = -half; j < half; j += 6) {
      const fill = (i * 17 + j) % 5 === 0;
      tile(
        j,
        -d + i,
        Math.min(5.8, half - j),
        Math.min(2.8, d + 2 - i),
        cool ? (fill ? '#ae9a9d' : '#bfaeac') : fill ? '#d7c6a9' : '#e5d4ba',
      );
    }
  for (const side of [-1, 1]) {
    const left = side < 0 ? -half : half - 8;
    tile(left, -d + 1, 8, d - 3, '#493847');
    tile(left + 0.6, -d + 1, 6.8, d - 4, '#e7c780');
    tile(left + 1, -d + 1.6, 6, d - 5, '#345c42');
    for (let i = 0; i < d - 6; i++) {
      const u = left + 1 + ((i * 7) % 5),
        v = -d + 2 + i;
      tile(u, v, 2, 1.5, i % 2 ? '#84af55' : '#5a924c');
      if (i % 2 === 0) tile(u + 0.3, v - 0.4, 1.3, 1.2, i % 4 ? '#ffe478' : cool ? '#fa8abb' : '#ff8466');
    }
    tile(side * 9, -d, 1, d + 2, cool ? '#eed69c' : '#ac8161');
  }
  c.restore();
}

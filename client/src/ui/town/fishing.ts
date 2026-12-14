import { tr } from '../../../../shared/i18n';

// Fictional two-tide city day. Use the same clock as the waterfront lighting.
export function catchAt(site: string, hour: number) {
  const high = hour % 12 >= 3 && hour % 12 < 9;
  return {
    high,
    species: site === 'beach' ? (high ? 'bream' : 'mullet') : high ? 'bass' : 'sardine',
  } as const;
}

export function catchLabel(site: string, hour: number) {
  const { high, species } = catchAt(site, hour);
  const name = {
    bream: tr('Dourada'),
    mullet: tr('Tainha'),
    bass: tr('Robalo'),
    sardine: tr('Sardinha'),
  }[species];
  return (high ? tr('Maré alta') : tr('Maré baixa')) + ' · ' + name;
}

export function drawCatch(
  c: CanvasRenderingContext2D,
  site: string,
  hour: number,
  x: number,
  y: number,
  t: number,
) {
  const { species } = catchAt(site, hour);
  const palette = {
    bass: [5, '#377876', '#9ac16d'],
    sardine: [3, '#4573be', '#86c8f4'],
    bream: [6, '#997044', '#ffbc42'],
    mullet: [4, '#60718a', '#b6bedd'],
  } as const;
  const [depth, color, accent] = palette[species];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  const ink = '#253250';
  for (let i = 0; i < 6; i++) {
    const n = Math.round(i * 0.7);
    c.fillStyle = i === 0 ? ink : accent;
    c.fillRect(-13 + i, -5 + n + Math.round(Math.sin(t * 7)), 1, 10 - 2 * n);
  }
  for (let i = -8; i <= 8; i++) {
    const h = Math.round(depth * Math.sqrt(1 - (i * i) / 81));
    c.fillStyle = ink;
    c.fillRect(i, -h - 1, 1, 2 * h + 2);
    c.fillStyle = color;
    c.fillRect(i, -h, 1, h);
    c.fillStyle = '#ffedcd';
    c.fillRect(i, 0, 1, h);
  }
  c.fillStyle = accent;
  c.fillRect(-4, -depth - 2, 5, 2);
  c.fillRect(-3, 0, 4, 2);
  c.fillStyle = ink;
  c.fillRect(4, -2, 2, 2);
  c.restore();
}

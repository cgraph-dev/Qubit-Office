import { mix } from '../../art/core/color';
import type { FurnitureKind, Sprite } from '../../art/api';
import type { SeasonalTheme } from '../api';
import { finishes, type Finish } from '../layout/roomStyle';
import { motif } from './districtArt';

// Bottom-centred relative to the existing seat. All artwork stays on the
// native sheet, so sit poses, clipping, hit tests and sorting keep their anchors.
export function salon(
  base: Sprite,
  kind: FurnitureKind,
  variant: string | undefined,
  house: Finish,
  dye: string,
  theme: SeasonalTheme,
  seed: number,
) {
  const sideways = kind === 'armchair' && (variant === 'left' || variant === 'right');
  if (!sideways && kind !== 'beanbag' && kind !== 'coffee_table' && kind !== 'trash_bin') return base;
  if (variant?.includes(':')) return base;
  const canvas = document.createElement('canvas');
  canvas.width = base.canvas.width;
  canvas.height = base.canvas.height;
  const c = canvas.getContext('2d')!;
  c.translate(base.ax, base.ay);
  const [ink, mid, brass, accent] = finishes[house];
  const local = '#' + dye.slice(0, 6);
  const gold = theme === 'halloween' ? '#ff9b40' : theme === 'christmas' ? '#ffe9a8' : brass;
  const stone = theme === 'christmas' ? '#b9264b' : theme === 'halloween' ? '#713696' : local;
  const velvet = mix(stone, mid, 0.22);
  const shadow = mix(velvet, '#170e2f', 0.55),
    silk = mix(velvet, '#fff5fb', 0.38);
  const jewel = theme === 'christmas' ? '#77f9b9' : theme === 'halloween' ? '#edff81' : '#' + dye.slice(7);
  const edge = '#1a1229',
    ivory = '#fff3cd';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const gem = (x: number, y: number, color: string) => {
    r(x - 1, y, 3, 1, gold);
    r(x, y - 1, 1, 3, gold);
    r(x, y, 1, 1, color);
  };
  if (sideways) {
    if (variant === 'left') c.scale(-1, 1);
    // Curved lacquer back, rolled cushion and floor-facing carved legs.
    r(-8, -3, 16, 4, '#17092943');
    for (const x of [-7, 4]) {
      r(x, -6, 3, 6, edge);
      r(x + 1, -5, 1, 4, '#bd7042');
      r(x, -2, 2, 1, gold);
    }
    r(-8, -23, 7, 20, edge);
    r(-7, -25, 5, 3, edge);
    r(-6, -26, 3, 2, gold);
    r(-7, -23, 5, 17, shadow);
    r(-6, -24, 3, 16, velvet);
    r(-4, -22, 2, 12, silk);
    r(-7, -22, 1, 14, gold);
    r(-6, -24, 3, 1, ivory);
    if (house === 'grove' || house === 'hearth') {
      for (const y of [-20, -17, -14]) {
        r(-6, y, 2, 1, jewel);
        r(-4, y - 1, 1, 2, brass);
      }
    } else if (house === 'transit' || house === 'studio') {
      r(-6, -21, 3, 9, ink);
      r(-5, -20, 1, 7, accent);
    } else {
      r(-6, -21, 3, 10, ink);
      gem(-5, -18, jewel);
      r(-5, -15, 1, 3, gold);
    }
    r(-6, -14, 13, 11, edge);
    r(6, -13, 2, 9, edge);
    r(-5, -13, 11, 9, velvet);
    r(-5, -13, 10, 2, silk);
    r(-4, -10, 10, 1, shadow);
    r(-5, -6, 11, 2, shadow);
    r(-6, -5, 12, 1, gold);
    r(-6, -11, 3, 6, mid);
    r(4, -11, 3, 6, mid);
    for (const x of [-6, 4]) {
      r(x, -11, 3, 1, gold);
      r(x, -10, 2, 1, ivory);
    }
    gem(0, -8, jewel);
  } else if (kind === 'beanbag') {
    // Segmented brocade, pinched at a covered button. Alternate two fabrics.
    const cloth = seed % 2 ? velvet : mix(velvet, jewel, 0.42);
    const rim = mix(cloth, '#fff5e3', 0.48);
    for (let i = 0; i < 13; i++) {
      const n = [4, 6, 7, 7, 8, 8, 8, 8, 8, 7, 7, 6, 4][i];
      const y = i - 14;
      r(-n, y, n * 2, 1, edge);
      if (i > 0 && i < 12) r(1 - n, y, n * 2 - 2, 1, i < 3 ? rim : i > 8 ? shadow : cloth);
    }
    r(-5, -5, 10, 1, gold);
    r(-7, -6, 2, 1, gold);
    r(5, -6, 2, 1, gold);
    for (const x of [-5, 3]) {
      r(x, -11, 2, 1, rim);
      r(x, -7, 2, 2, shadow);
      r(x, -5, 1, 2, gold);
    }
    r(-3, -10, 6, 2, shadow);
    r(-2, -11, 4, 1, rim);
    gem(-1, -9, jewel);
    if (house === 'theatre' || house === 'crystal') r(-1, -4, 2, 2, gold);
  } else if (kind === 'coffee_table') {
    r(-15, -4, 30, 4, '#1b112941');
    for (const x of [-14, 11]) {
      r(x, -8, 3, 7, edge);
      r(x + 1, -6, 1, 4, '#bd764c');
      r(x, -3, 3, 1, gold);
    }
    r(-16, -14, 32, 8, edge);
    r(-15, -16, 30, 11, edge);
    r(-15, -14, 30, 7, gold);
    r(-14, -15, 28, 8, gold);
    r(-14, -14, 28, 6, ink);
    r(-13, -14, 26, 1, silk);
    r(-13, -8, 26, 1, '#a96444');
    r(-5, -15, 10, 10, velvet);
    r(-5, -15, 1, 10, gold);
    r(4, -15, 1, 10, gold);
    motif(c, house, -4, -14, ivory);
    r(-4, -6, 8, 1, shadow);
    for (const x of [-4, -1, 2]) r(x, -5, 1, 2, gold);
    if (house === 'studio' || house === 'transit' || house === 'civic') {
      r(-12, -14, 6, 5, '#abcad9');
      r(-11, -13, 4, 3, mid);
      r(-10, -12, 3, 1, accent);
      r(7, -14, 5, 5, ivory);
      r(8, -13, 3, 1, shadow);
      r(8, -11, 2, 1, shadow);
    } else {
      for (const x of [-10, 9]) {
        r(x - 3, -11, 6, 2, gold);
        r(x - 2, -14, 4, 4, ivory);
        r(x - 1, -14, 2, 1, '#984032');
        r(x + 2, -13, 1, 2, ivory);
      }
    }
  } else {
    r(-4, -10, 8, 10, edge);
    r(-3, -9, 6, 8, ink);
    r(-2, -8, 2, 6, mid);
    r(-5, -11, 10, 3, edge);
    r(-4, -12, 8, 1, gold);
    r(-4, -9, 8, 1, gold);
    r(-3, -2, 6, 1, gold);
    r(-2, -11, 3, 2, ivory);
    gem(0, -6, jewel);
  }
  return { ...base, canvas };
}

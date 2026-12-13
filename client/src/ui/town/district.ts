import { tr } from '../../../../shared/i18n';
import { width } from './streets';
export function district(
  c: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  c.save();
  c.translate(x - w / 2, y - h);
  function r(a: number, b: number, d: number, e: number, color: string) {
    c.fillStyle = color;
    c.fillRect(a, b, d, e);
  }
  const ink = '#222337',
    lit = '#ffd493',
    neon = ['alley', 'cabaret', 'arcade', 'cinema'].includes(id),
    bank = ['exchange', 'brokerage'].includes(id);
  const accent = neon ? (id === 'cabaret' ? '#ff648b' : '#9e94ff') : bank ? '#5fedda' : '#ffc77a';
  const base = neon ? '#48344f' : bank ? '#435c72' : '#be7153';
  if (id === 'garden' || id === 'suburb') {
    for (const a of [5, 83]) {
      r(a, 29, 67, 48, '#493847');
      r(a + 2, 30, 63, 45, '#f5cb92');
      for (let j = 0; j < 18; j++) {
        r(a - 4 + j, 33 - j, 75 - 2 * j, 2, '#683a4c');
        r(a - 3 + j, 34 - j, 73 - 2 * j, 2, j % 4 ? '#b75348' : '#da7961');
      }
      for (const dx of [6, 43]) {
        r(a + dx, 41, 15, 20, ink);
        r(a + dx + 2, 43, 11, 12, '#98c2cc');
        r(a + dx + 7, 42, 1, 16, '#ffefcc');
        r(a + dx - 1, 59, 17, 5, '#4b8f5b');
      }
      r(a + 26, 48, 13, 28, '#584449');
      r(a + 28, 49, 9, 25, '#934b42');
      r(a + 34, 62, 2, 2, lit);
    }
  } else if (id === 'marina') {
    for (let j = 0; j < 4; j++) {
      const a = j * 47 + 7;
      r(a, 2, 6, 68, '#705a4a');
      r(a + 8, 15, 29, 42, '#347994');
      r(a + 10, 19, 25, 32, '#f5ead6');
      r(a + 14, 21, 17, 20, '#33567e');
      r(a + 14, 44, 17, 3, '#ea795a');
    }
  } else {
    r(6, 14, w - 4, h - 11, ink);
    r(9, 17, w - 11, h - 22, base);
    r(8, 12, w - 14, 12, '#798391');
    for (let i = 14; i < w - 32; i += 48) {
      r(i, 4, 27, 15, ink);
      r(i + 1, 5, 25, 12, '#a8a5a2');
      for (let j = 2; j < 24; j += 3) r(i + j, 7, 1, 8, '#596676');
    }
    for (let a = 15; a < w - 18; a += 16)
      for (let b = 28; b < h - 36; b += 17) {
        r(a, b, 13, 15, ink);
        r(a + 1, b + 1, 11, 11, (a + b) % 5 === 0 ? lit : bank ? '#74abc5' : '#675877');
        r(a + 1, b + 2, 10, 2, '#ffffff55');
      }
    for (let a = 10; a < w - 20; a += 24) {
      r(a, h - 27, 21, 24, ink);
      r(a + 2, h - 25, 17, 16, '#41647c');
      r(a + 4, h - 25, 3, 14, '#aedfdc');
    }
    r(w / 2 - 14, h - 28, 28, 28, ink);
    r(w / 2 - 11, h - 24, 22, 23, '#417384');
    r(w / 2, h - 24, 1, 23, lit);
    r(3, h - 43, w - 6, 16, ink);
    r(3, h - 43, w - 6, 2, accent);
    r(3, h - 29, w - 6, 1, accent);
    const names: Record<string, string> = {
      alley: 'N E O N',
      cabaret: 'STRIPTEASE',
      arcade: 'ARCADE',
      cinema: tr('Cinema'),
      station: 'Ⓜ ' + tr('Estação central'),
      exchange: 'QX  ▲  01',
      brokerage: 'BANK',
      restaurant: 'RAMEN',
    };
    c.font = 'bold 11px monospace';
    c.textAlign = 'center';
    c.fillStyle = accent;
    c.fillText(names[id], w / 2, h - 32, w - 10);
    if (neon || bank) {
      r(0, 19, 14, 46, ink);
      r(2, 21, 10, 42, accent);
      for (let a = 24; a < 62; a += 9) r(5, a, 4, 5, ink);
    }
    if (id === 'alley') {
      r(58, 3, 40, h - 3, ink);
      for (let i = 0; i < 5; i++) {
        r(58 + i * 3, 11 + i * 12, 6, 7, accent);
        r(90 - i * 3, 11 + i * 12, 6, 7, '#f85969');
      }
    }
  }
  c.restore();
}
export function train(c: CanvasRenderingContext2D, t: number) {
  const cycle = t % 32;
  const x = Math.round(cycle < 20 ? -250 + cycle * 85 : cycle < 24 ? 1450 : 1450 + (cycle - 24) * 90);
  for (let i = 0; i < 4; i++) {
    const a = x - i * 74;
    c.fillStyle = '#283952';
    c.fillRect(a, 127, 73, 28);
    c.fillStyle = '#f0eadc';
    c.fillRect(a + 1, 128, 71, 23);
    c.fillStyle = '#298c84';
    c.fillRect(a + 1, 145, 71, 4);
    for (let j = 0; j < 6; j++) {
      c.fillStyle = j === 1 || j === 4 ? '#657884' : '#3e5a74';
      c.fillRect(a + 5 + j * 11, 132, 9, j === 1 || j === 4 ? 16 : 10);
    }
    if (cycle >= 20 && cycle < 24) {
      c.fillStyle = '#27283b';
      c.fillRect(a + 17, 132, 6, 17);
    }
  }
  c.fillStyle = '#d5fff3';
  c.fillRect(0, 152, width, 1);
}

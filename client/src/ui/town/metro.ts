import { appearanceFromSeed, characterSprite } from '../../art';
import { tr } from '../../../../shared/i18n';
type Station = [string, number, number];

export function metro(
  parent: HTMLDialogElement,
  stations: Station[],
  quiet: HTMLInputElement,
  office: () => void,
  arrive: (x: number, y: number) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'town subway';
  const title = document.createElement('strong');
  title.textContent = tr('Estação central');
  const screen = document.createElement('canvas');
  screen.width = 384;
  screen.height = 180;
  screen.setAttribute('aria-label', title.textContent);
  const list = document.createElement('section'),
    cancel = document.createElement('button');
  cancel.textContent = '← ' + tr('Voltar à cidade');
  cancel.onclick = () => panel.close();
  const desk = document.createElement('button');
  desk.textContent = tr('Escritórios');
  desk.onclick = () => {
    panel.close();
    office();
  };
  panel.append(title, screen, list, desk, cancel);
  parent.append(panel);
  let frame = 0,
    departure = 0,
    destination: Station | undefined;
  const c = screen.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const ink = '#21253b',
    gold = '#ffcd62',
    teal = '#2a9197';
  function draw(now: number) {
    if (!panel.open) return;
    const seconds = destination ? (now - departure) / 1000 : 0;
    if (destination && (quiet.checked || seconds >= 2.6)) {
      const [, x, y] = destination;
      panel.close();
      arrive(x, y);
      return;
    }
    r(0, 0, 384, 180, ink);
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 24; x++) r(x * 16, 6 + y * 14, 15, 13, y < 2 ? '#7b849a' : '#d7cbd0');
    for (let x = 8; x < 384; x += 64) {
      r(x, 5, 45, 5, '#fff2c3');
      r(x, 12, 45, 1, '#bcdcef');
    }
    r(0, 34, 384, 5, teal);
    for (let i = 0; i < 8; i++) {
      r(12, 21 + 6 * i, 57, 6, ink);
      r(14, 22 + 6 * i, 53, 4, i % 2 ? '#9294ab' : '#b0a7b3');
    }
    for (const x of [83, 109, 135]) {
      r(x, 27, 22, 38, ink);
      r(x + 2, 29, 18, 33, '#697490');
      r(x + 4, 32, 14, 9, '#a4eded');
      r(x + 6, 46, 8, 2, gold);
      r(x + 5, 55, 12, 3, ink);
    }
    for (let i = 0; i < 3; i++) {
      r(265 + i * 25, 39, 12, 32, ink);
      r(266 + i * 25, 40, 9, 27, '#78869a');
      r(268 + i * 25, 44, 5, 4, '#67f0ab');
    }
    r(180, 18, 66, 21, ink);
    c.fillStyle = gold;
    c.font = 'bold 11px monospace';
    c.fillText('M  01 →', 190, 32);
    for (const x of [340, 359]) {
      r(x, 28, 18, 39, ink);
      for (let j = 0; j < 4; j++) r(x + 2, 31 + j * 6, 14, 4, j % 2 ? '#ec7164' : gold);
    }
    r(0, 72, 384, 4, gold);
    for (const y of [92, 120]) r(0, y, 384, 3, '#82879b');
    const offset = Math.round(Math.max(0, seconds - 1.1) ** 2 * 210);
    for (let i = -1; i < 5; i++) {
      const x = i * 106 + offset;
      r(x, 83, 104, 50, '#c7d7e1');
      r(x, 86, 104, 3, '#f8f2d5');
      r(x, 118, 104, 8, teal);
      for (let j = 0; j < 4; j++) r(x + j * 24 + 5, 94, 17, 18, '#39465f');
      const gap = seconds < 0.85 ? 9 : 0;
      r(x + 29, 93, 23, 37, ink);
      r(x + 30 - gap, 94, 10, 35, '#687891');
      r(x + 41 + gap, 94, 10, 35, '#687891');
    }
    r(0, 136, 384, 44, '#c6c1cb');
    r(0, 138, 384, 4, gold);
    for (let x = 0; x < 384; x += 16) r(x, 144, 1, 36, '#a7a4b8');
    if (seconds < 0.8) {
      const s = characterSprite({
        appearance: appearanceFromSeed(224),
        dir: 'up',
        pose: seconds ? 'walk' : 'stand',
        frame: Math.floor(seconds * 10),
      });
      c.drawImage(s.canvas, 146 - s.ax, Math.round(171 - seconds * 52) - s.ay);
    }
    if (destination) frame = requestAnimationFrame(draw);
  }
  function ride(i?: number) {
    cancelAnimationFrame(frame);
    destination = i === undefined ? undefined : stations[i];
    departure = performance.now();
    title.textContent = destination ? 'Ⓜ  →  ' + destination[0] : tr('Estação central');
    list.hidden = !!destination;
    if (!panel.open) panel.showModal();
    draw(departure);
  }
  stations.forEach(([name], i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => ride(i);
    list.append(b);
  });
  panel.onkeydown = (e) => e.stopPropagation();
  panel.onclose = () => cancelAnimationFrame(frame);
  return {
    ride,
    dispose() {
      cancelAnimationFrame(frame);
      panel.remove();
    },
  };
}

import { roomView } from './roomView';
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
  screen.height = 264;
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
  panel.append(title, roomView(screen), list, desk, cancel);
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
    const t = quiet.checked ? 0 : now / 1000;
    r(0, 0, 384, 264, ink);
    function passenger(seed: number, x: number, y: number, walk = false) {
      const sprite = characterSprite({
        appearance: appearanceFromSeed(seed),
        dir: walk ? 'right' : 'down',
        pose: walk ? 'walk' : 'stand',
        frame: Math.floor(t * 8),
      });
      c.drawImage(sprite.canvas, Math.round(x) - sprite.ax, y - sprite.ay);
    }
    // Local platform with a separate tunnel and an express service on the lower level.
    r(5, 3, 374, 27, '#494c67');
    for (let i = 0; i < 24; i++) r(6 + i * 16, 31, 15, 12, '#c7c1d9');
    for (let i = 0; i < 4; i++) {
      const x = 10 + i * 92;
      r(x, 5, 45, 2, '#fff6d0');
      r(x + 4, 11, 30, 17, ink);
      r(x + 6, 13, 26, 13, i % 2 ? '#687eb6' : '#b96d91');
      for (let j = 0; j < 5; j++) r(x + 8 + j * 4, 15 + (j % 3), 3, 8 - j, '#fff0c1');
      r(x + 40, 22, 32, 12, ink);
      r(x + 41, 23, 30, 6, '#46afa2');
      r(x + 41, 30, 30, 2, gold);
      passenger(52 + i, x + 65, 40);
    }
    r(0, 43, 384, 3, gold);
    for (let x = 0; x < 384; x += 6) r(x, 48, 3, 26, '#414660');
    for (const y of [51, 70]) r(0, y, 384, 2, '#989bab');
    for (let j = 0; j < 4; j++) {
      const x = 394 - ((t * 58 + 82 + j * 83) % 760);
      r(x, 42, 82, 32, ink);
      r(x + 1, 43, 80, 28, '#767f98');
      r(x + 1, 44, 80, 5, '#cbd1de');
      r(x + 1, 66, 80, 4, '#356dc0');
      r(x + 1, 65, 80, 1, gold);
      for (const vent of [12, 52]) {
        r(x + vent, 42, 18, 6, ink);
        r(x + vent + 1, 42, 16, 5, '#a8bcd0');
        for (let k = 2; k < 16; k += 3) r(x + vent + k, 43, 1, 3, '#637090');
      }
      for (const bogie of [8, 62]) r(x + bogie, 71, 12, 2, '#464a58');
      if (j === 3) r(x + 1, 61, 3, 4, '#fff6b8');
      for (let n = 0; n < 4; n++) {
        const u = x + 5 + n * 19;
        r(u, 51, 15, 13, ink);
        r(u + 1, 52, 13, 10, '#86abc7');
        r(u + 4, 55, 6, 6, '#ebbc98');
        r(u + 4, 54, 6, 3, ink);
        r(u + 3, 60, 8, 3, teal);
        r(u + 2, 52, 2, 9, '#e0f6ff99');
        r(u + 1, 52, 13, 1, '#fff5cf');
      }
    }
    r(0, 75, 384, 8, '#626781');
    r(0, 75, 384, 2, gold);
    c.save();
    c.translate(0, 84);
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
    passenger(71, 205, 67);
    passenger(85, 241, 68);
    r(0, 72, 384, 4, gold);
    for (const y of [92, 120]) r(0, y, 384, 3, '#82879b');
    const offset = Math.round(Math.max(0, seconds - 1.1) ** 2 * 210);
    for (let i = -1; i < 5; i++) {
      const x = i * 106 + offset;
      r(x, 83, 104, 50, '#c7d7e1');
      r(x, 86, 104, 3, '#f8f2d5');
      r(x, 118, 104, 8, teal);
      r(x + 1, 126, 102, 3, '#485575');
      for (const u of [9, 74]) {
        r(x + u, 80, 22, 6, ink);
        r(x + u + 1, 80, 20, 4, '#93a5b7');
        for (let j = 3; j < 20; j += 3) r(x + u + j, 81, 1, 3, '#52617d');
        r(x + u, 130, 21, 5, ink);
        r(x + u + 4, 131, 12, 2, '#707e99');
      }
      for (let j = 0; j < 4; j++) {
        const u = x + j * 24 + 5;
        r(u, 94, 17, 18, '#39465f');
        r(u + 1, 95, 15, 15, '#5b87a4');
        r(u + 3, 95, 3, 14, '#87bbc6');
        r(u + 1, 95, 15, 2, '#d2f3fc');
        r(u + 1, 108, 15, 2, '#364c6a');
      }
      const gap = Math.round(9 * Math.max(0, Math.min(1, (1.08 - seconds) / 0.28)));
      r(x + 29, 93, 23, 37, ink);
      r(x + 30 - gap, 94, 10, 35, '#687891');
      r(x + 41 + gap, 94, 10, 35, '#687891');
      for (const u of [x + 30 - gap, x + 41 + gap]) {
        r(u + 1, 97, 8, 14, ink);
        r(u + 2, 98, 6, 11, '#8dc6dd');
        r(u + 1, 116, 8, 2, gold);
      }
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
    passenger(72, 40, 164);
    passenger(74, 330, 173);
    passenger(118, 10 + ((t * 21) % 360), 179, true);
    c.restore();
    if (!quiet.checked) frame = requestAnimationFrame(draw);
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

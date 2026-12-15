import { railCalls, railLines } from './railSchedule';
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
  visitor: () => ReturnType<typeof appearanceFromSeed>,
  cityClock?: () => number,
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
    approachAt = 0,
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
  // Local performers are station scenery, never entries in the agent roster.
  const duo = [341, 782].map(seed => characterSprite({
    appearance: appearanceFromSeed(seed), dir: 'down', pose: 'stand', frame: 0,
  }));
  function platformMusic(t: number) {
    for (const [i, sprite] of duo.entries()) {
      const x = 183 + 39 * i, beat = Math.sin(t * 7 + i);
      r(x - 9, 168, 19, 3, '#34324a55');
      c.drawImage(sprite.canvas, x - sprite.ax, 169 - sprite.ay + Math.round(beat));
      if (!i) {
        // Acoustic guitar, angled neck, tuning pegs and strumming hand.
        r(x - 8, 156, 12, 9, ink);
        r(x - 7, 157, 10, 7, '#c56b36');
        r(x - 5, 158, 7, 5, gold);
        r(x - 2, 159, 3, 3, ink);
        for (let j = 0; j < 5; j++) r(x + 2 + 2*j, 158 - j, 3, 3, '#653f36');
        r(x + 11, 152, 4, 4, gold);
        r(x - 4, 158 + beat * 2, 3, 3, '#ffbe88');
      } else {
        r(x - 7, 158, 14, 8, ink);
        r(x - 6, 159, 12, 6, '#bd474e');
        r(x - 6, 159, 12, 2, '#fff3c1');
        for (const side of [-1,1]) r(x + side*4, 153 + side*beat*3, 1, 6, ink);
      }
    }
    for (let j = 0; j < 3; j++) {
      const y = 158 - ((t * 13 + 8*j) % 24), x = 201 + 3*Math.sin(y*.35);
      r(x,y,4,3,ink);
      r(x+3,y-5,1,6,ink);
      r(x+4,y-5,2,2,ink);
    }
  }
  function draw(now: number) {
    if (!panel.open) return;
    const approach = quiet.checked ? 1 : Math.min(1, Math.max(0, (now - approachAt) / 1000));
    const seconds = destination ? Math.max(0, (now - departure) / 1000) : 0;
    const phase = approach < 1 ? 'arriving' : !destination ? 'ready' : seconds < 1.85 ? 'boarding' : 'departing';
    if (panel.dataset.phase !== phase) panel.dataset.phase = phase;
    if (destination && (quiet.checked || seconds >= 3.35)) {
      const [, x, y] = destination;
      panel.close();
      arrive(x, y);
      return;
    }
    const t = quiet.checked ? 0 : now / 1000;
    r(0, 0, 384, 264, ink);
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
    for (const side of [0,1]) {
      const x = 10 + side * 31;
      r(x, 19, 29, 51, ink);
      r(x + 2, 21, 25, 47, '#505873');
      for (let i = 0; i < 8; i++) {
        const y = 21 + i * 6 + ((side ? 1 : -1) * Math.floor(t * 12) % 6 + 6) % 6;
        if (y < 21 || y > 64) continue;
        r(x + 3, y, 23, 4, '#a2acc4');
        r(x + 3, y, 23, 1, gold);
      }
      r(x, 19, 2, 50, teal);
      r(x + 27, 19, 2, 50, teal);
    }
    // Painted sound wave across the tiled wall behind the gates.
    for (let i = 0; i < 29; i++) {
      const y = 23 + Math.sin(i*.72)*5;
      r(254+i*3, y+1, 4, 6, ink);
      r(253+i*3, y, 4, 4, i%6 < 3 ? '#ff799b' : '#52e7e1');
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
      r(268 + i * 25, 44, 5, 4, i === 0 && seconds > 0 && seconds < .32 ? '#67f0ab' : gold);
    }
    r(180, 18, 66, 21, ink);
    c.fillStyle = gold;
    c.font = 'bold 11px monospace';
    if (cityClock && !quiet.checked) {
      const { period, code } = railLines[0];
      const remaining = Math.ceil((railCalls[0][0].departure - cityClock() % period + period) % period);
      if (remaining <= 2) c.fillStyle = '#67f0ab';
      c.fillText(code + '  ' + remaining + ' s', 186, 32);
    } else c.fillText('M  01 →', 190, 32);
    // The first turnstile opens for the traveller's ticket.
    const gate = Math.round(13 * (1 - Math.sin(Math.PI * Math.min(1, seconds / .32))));
    r(277, 56, gate, 3, ink);
    r(277, 56, gate, 1, gold);
    for (const x of [340, 359]) {
      r(x, 28, 18, 39, ink);
      for (let j = 0; j < 4; j++) r(x + 2, 31 + j * 6, 14, 4, j % 2 ? '#ec7164' : gold);
    }
    r(0, 72, 384, 4, gold);
    for (const y of [92, 120]) r(0, y, 384, 3, '#82879b');
    const offset = Math.round(240 * Math.max(0, seconds - 1.85) ** 2 - 530 * Math.max(0, 1 - approach / .8) ** 2);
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
      const gap = Math.round(9 * Math.max(0, Math.min(1, (approach - .8) * 5, (1.83 - seconds) / 0.28)));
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
    platformMusic(t);
    // A footbridge crosses above the tracks. Keep the centre line of the
    // bridge on the open gate and turn left on the platform to reach door 3.
    r(272, 76, 29, 82, '#17162d66');
    r(270, 72, 26, 82, ink);
    for (let i = 0; i < 16; i++) {
      const y = 73 + i * 5;
      r(272, y, 22, 4, i < 5 || i > 10 ? '#888aa2' : '#b5b6c8');
      r(272, y, 22, 1, '#e1dfea');
    }
    for (const x of [270, 294]) {
      r(x, 71, 2, 82, gold);
      for (let y = 71; y <= 151; y += 16) r(x - 1, y, 4, 3, ink);
    }
    if (seconds < 1.55) {
      const down = seconds < 1;
      const across = !down && seconds < 1.28;
      const x = Math.round(down ? 283 : across ? 283 - (seconds - 1) * 110 : 252);
      const y = Math.round(down ? 49 + seconds * 112 : across ? 161 : 161 - (seconds - 1.28) * 117);
      const s = characterSprite({
        appearance: visitor(),
        dir: down ? 'down' : across ? 'left' : 'up',
        pose: seconds ? 'walk' : 'stand',
        frame: Math.floor(seconds * 10),
      });
      r(x - 5, y - 2, 11, 3, '#20213b55');
      c.drawImage(s.canvas, x - s.ax, y - s.ay);
    }
    c.restore();
    if (!quiet.checked) frame = requestAnimationFrame(draw);
  }
  function ride(i?: number) {
    cancelAnimationFrame(frame);
    destination = i === undefined ? undefined : stations[i];
    const now = performance.now();
    if (!panel.open) approachAt = now;
    departure = Math.max(now, approachAt + 1000);
    title.textContent = destination ? 'Ⓜ  →  ' + destination[0] : tr('Estação central');
    list.hidden = !!destination;
    if (!panel.open) panel.showModal();
    screen.setAttribute('aria-label', title.textContent);
    draw(now);
  }
  stations.forEach(([name], i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => ride(i);
    list.append(b);
  });
  panel.onkeydown = (e) => e.stopPropagation();
  panel.onclose = () => { if (!panel.open) cancelAnimationFrame(frame); };
  return {
    ride,
    dispose() {
      cancelAnimationFrame(frame);
      panel.remove();
    },
  };
}

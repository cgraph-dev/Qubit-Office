import { tr } from '../../../../shared/i18n';
import { carSprite } from '../../world/render/props';
import type { StreetLayer } from './frontage';

type Station = [string, number, number];
type C = CanvasRenderingContext2D;

function shelter(c: C, x: number, y: number) {
  const ink = '#182a42';
  const r = (u: number, v: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x + u, y + v, w, h);
  };
  r(-20, -2, 42, 4, '#24345266');
  r(-18, -21, 28, 19, '#77dbec99');
  for (const u of [-18, -5, 9, 16]) r(u, -21, 2, 21, ink);
  r(-20, -23, 33, 5, ink);
  r(-19, -22, 31, 2, '#4acdc5');
  for (const u of [-15, 2]) r(u, -6, 2, 6, ink);
  r(-16, -7, 21, 3, ink);
  r(-16, -7, 21, 1, '#ffc76b');
  r(11, -24, 12, 12, ink);
  r(12, -23, 10, 10, '#2973bd');
  r(14, -21, 6, 6, '#fff3cb');
  r(15, -20, 4, 2, ink);
  for (const u of [14, 19]) r(u, -16, 1, 2, ink);
}

export function roadTransit(
  parent: HTMLDialogElement,
  menu: HTMLSelectElement,
  stations: Station[],
  quiet: HTMLInputElement,
  arrive: (x: number, y: number) => void,
) {
  const modes = [
    ['bus', tr('Ônibus'), 3],
    ['taxi', tr('Táxi'), 0],
    ['sedan', tr('Uber'), 4],
    ['hatch', tr('Bolt'), 6],
  ] as const;
  const group = document.createElement('optgroup');
  group.label = tr('Viagem simulada');
  for (const [kind, label] of modes) group.append(new Option(label, kind));
  menu.append(group);

  function choose(kind: string) {
    const mode = modes.find(([id]) => id === kind);
    if (!mode) return false;
    const [vehicle, label, color] = mode;
    const dialog = document.createElement('dialog');
    dialog.className = 'town subway';
    const title = document.createElement('strong');
    title.textContent = label + ' · ' + tr('Viagem simulada');
    dialog.setAttribute('aria-label', title.textContent);
    const screen = document.createElement('canvas');
    screen.width = 384;
    screen.height = 192;
    const c = screen.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    const options = document.createElement('section');
    const cancel = document.createElement('button');
    cancel.textContent = '← ' + tr('Voltar à cidade');
    cancel.onclick = () => dialog.close();
    dialog.append(title, screen, options, cancel);
    parent.append(dialog);
    let frame = 0;
    let start = 0;
    let destination: Station | undefined;
    function draw(now: number) {
      if (!dialog.open) return;
      const progress = destination ? (quiet.checked ? 1 : Math.min(1, (now - start) / 2400)) : 0;
      if (destination && progress >= 1) {
        dialog.close();
        arrive(destination[1], destination[2]);
        return;
      }
      const distance = 320 * (1 - Math.cos(progress * Math.PI));
      const r = (x: number, y: number, w: number, h: number, color: string) => {
        c.fillStyle = color;
        c.fillRect(Math.round(x), y, w, h);
      };
      r(0, 0, 384, 192, '#91d7ef');
      for (let i = 0; i < 13; i++) {
        const x = i * 40 - distance * 0.21;
        const y = 16 + (i * 43) % 70;
        r(x, y, 39, 130, i % 2 ? '#447d9b' : '#557293');
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 4; k++)
            r(x + 4 + k * 9, y + j * 13 + 5, 5, 8, (i + j + k) % 4 ? '#abd6df' : '#ffe5a0');
      }
      r(0, 114, 384, 20, '#d6c6ab');
      r(0, 134, 384, 58, '#394359');
      r(0, 134, 384, 3, '#202e44');
      for (let j = 0; j < 20; j++) r(j * 56 - distance, 180, 33, 3, '#ffe4a0');
      c.save();
      c.scale(2, 2);
      for (let j = 0; j < 5; j++) shelter(c, Math.round(41 + j * 80 - distance / 2), 64);
      const sprite = carSprite(vehicle, color, false, Math.floor(distance / 6));
      c.drawImage(sprite.canvas, 96 - sprite.ax, 82 - sprite.ay);
      c.restore();
      r(0, 189, 384 * progress, 3, '#4acdc5');
      if (destination) frame = requestAnimationFrame(draw);
    }
    for (const stop of stations) {
      const button = document.createElement('button');
      button.textContent = stop[0];
      button.onclick = () => {
        destination = stop;
        title.textContent = label + ' → ' + stop[0];
        options.style.display = 'none';
        cancel.focus();
        start = performance.now();
        draw(start);
      };
      options.append(button);
    }
    dialog.onkeydown = (e) => e.stopPropagation();
    dialog.onclose = () => {
      cancelAnimationFrame(frame);
      dialog.remove();
    };
    dialog.showModal();
    draw(0);
    return true;
  }

  function stops(world: HTMLElement, layers: StreetLayer[], width: number, height: number) {
    // Airport, trailer park, east precinct and the southern boulevard.
    for (const [x, y] of [[1754, 145], [1680, 349], [1930, 349], [1750, 581], [1866, 581]]) {
      layers.push({ x: x * 2, y: y * 2, paint: (c) => shelter(c, x * 2, y * 2) });
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.setAttribute('aria-label', tr('Ônibus'));
      Object.assign(stop.style, {
        left: ((2 * x - 22) * 100) / width + '%',
        top: ((2 * y - 25) * 100) / height + '%',
        width: 4600 / width + '%',
        height: 2800 / height + '%',
      });
      stop.onclick = () => choose('bus');
      world.append(stop);
    }
    for (const [from, to, y] of [[1680, 1930, 368], [1750, 1866, 600]]) {
      layers.push({
        y: y * 2,
        paint(c, t) {
          const cycle = (t + y) % 20;
          const leg = cycle % 10;
          const u = (1 - Math.cos(Math.min(1, leg / 8) * Math.PI)) / 2;
          const x = Math.round(2 * (from + (to - from) * (cycle < 10 ? u : 1 - u)));
          const sprite = carSprite('bus', 3, cycle >= 10, Math.floor(x / 3));
          c.drawImage(sprite.canvas, x - sprite.ax, y * 2 - sprite.ay + 6);
        },
      });
    }
    layers.sort((a, b) => a.y - b.y);
  }
  return { choose, stops };
}

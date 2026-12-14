import { lamp } from './lamplight';
import type { StreetVehicle } from './vehicles';
import { lines, timetable, vehicleAt, type Journey } from './journeys';
import { tr } from '../../../../shared/i18n';
import { carSprite } from '../../world/render/props';
import type { StreetLayer } from './frontage';

type Station = [string, number, number];
type C = CanvasRenderingContext2D;

// Shelter seats share their anchors with the pedestrian reservation system.
const shelters = [...new Map(lines.flatMap(({ stops }) =>
  stops.map(([x, y]) => [x + ',' + y, [x, y]] as const),
)).values()];
export const stopBenches = shelters.map(([x, y]) => [x * 2 - 6, y * 2] as const);
function shelter(c: C, x: number, y: number, night = 0) {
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
  if (night > 0) {
    r(-16, -19, 22, 1, '#fff2bd');
    lamp(c, -5 + x, y - 17, 15, night * 0.72);
    lamp(c, 17 + x, y - 18, 8, 0.7 * night, 'ice');
  }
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
        const y = 16 + ((i * 43) % 70);
        r(x, y, 39, 130, i % 2 ? '#447d9b' : '#557293');
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 4; k++)
            r(x + 4 + k * 9, y + j * 13 + 5, 5, 8, (i + j + k) % 4 ? '#abd6df' : '#ffe5a0');
      }
      for (let j = 0; j < 12; j++) {
        const x = j * 52 - ((distance * 0.45) % 52);
        r(x, 84, 48, 30, '#202940');
        r(x + 1, 85, 46, 3, '#fbd08a');
        for (let k = 0; k < 4; k++) {
          r(x + 2 + k * 11, 89, 10, 24, k === 1 ? '#465576' : '#779aac');
          r(x + 2 + k * 11, 90, 9, 2, '#b2dae9');
        }
        const color = j % 2 ? '#b65046' : '#397374';
        for (let k = 0; k < 8; k++) r(x + 6 * k, 91, 6, 6, k % 2 ? color : '#f9edc9');
      }
      r(0, 114, 384, 20, '#d6c6ab');
      for (let j = 0; j < 40; j++) r(j * 14 - (distance % 14), 115, 1, 18, '#aa9480');
      for (let j = 0; j < 9; j++) {
        const u = j * 70 - ((distance * 0.8) % 70);
        r(u, 70, 2, 58, '#27324a');
        r(u - 1, 65, 4, 9, '#292438');
        r(u, 65, 2, 7, '#ffe7a4');
        r(u + 5, 118, 20, 10, '#785044');
        r(u + 6, 115, 18, 6, '#387055');
        for (let k = 0; k < 6; k++) r(u + 7 + k * 3, 115 + (k % 2), 2, 2, k % 2 ? '#ff9792' : '#ffce60');
      }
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

  const passengers = new Map<string, Journey>();
  function stops(world: HTMLElement, layers: StreetLayer[], width: number, height: number) {
    for (const [x, y] of shelters) {
      layers.push({ x: x * 2, y: y * 2, paint: (c, _t, _doors, night) => shelter(c, x * 2, y * 2, night) });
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
    layers.sort((a, b) => a.y - b.y);
  }
  // Merge this short moving list with the static street layers by depth.
  // A passenger and their vehicle use exactly the same circuit and clock.
  const models = { bus: 5, taxi: 0, sedan: 4, hatch: 1 };
  function fleet(t: number): StreetVehicle[] {
    const vehicles = [];
    for (const line of lines.keys()) {
      const { count } = timetable(line);
      for (let vehicle = 0; vehicle < count; vehicle++) {
        const pose = vehicleAt(line, t, vehicle);
        let kind: Journey['service'] = 'bus';
        for (const j of passengers.values()) {
          if (j.line === line && j.vehicle === vehicle && j.departure! - 2 <= t && t < j.arrival!) {
            kind = j.service;
            break;
          }
        }
        vehicles.push({ ...pose, model: models[kind] });
      }
    }
    return vehicles;
  }
  return { choose, stops, passengers, modes, fleet };
}

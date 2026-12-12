import { tr } from '../../../../shared/i18n';

export const landmarks = () =>
  [
    ['exchange', tr('Bolsa de valores')],
    ['brokerage', tr('Rua financeira')],
    ['cabaret', tr('Cabaré')],
    ['arcade', tr('Fliperama')],
    ['station', tr('Estação central')],
    ['alley', tr('Beco neon')],
    ['suburb', tr('Subúrbio')],
    ['garden', tr('Jardins')],
    ['restaurant', tr('Restaurante')],
    ['cinema', tr('Cinema')],
    ['marina', tr('Marina')],
    ['forest', tr('Bosque dos vaga-lumes')],
    ['zoo', tr('Zoológico')],
    ['farm', tr('Fazenda')],
    ['cave', tr('Caverna de cristal')],
    ['castle', tr('Castelo assombrado')],
    ['cemetery', tr('Cemitério')],
    ['dungeon', tr('Masmorra')],
    ['football', tr('Campo de futebol')],
    ['court', tr('Quadra de basquete')],
    ['school', tr('Escola')],
    ['hall', tr('Prefeitura')],
    ['hospital', tr('Hospital')],
    ['police', tr('Polícia')],
    ['prison', tr('Prisão')],
    ['hotel', tr('Hotel')],
    ['cafe', tr('Café da praça')],
    ['square', tr('Praça central')],
    ['bank', tr('Banco')],
    ['studio', tr('Estúdio')],
    ['tech', tr('Tecnologia')],
    ['fire', tr('Bombeiros')],
    ['depot', tr('Garagem')],
    ['market', tr('Mercado')],
    ['homes', tr('Residências')],
    ['port', tr('Porto')],
    ['beach', tr('Praia')],
    ['tower', tr('Qubit Office')],
    ['park', tr('Parque')],
    ['pool', tr('Piscina')],
    ['theatre', tr('Teatro')],
  ] as const;

import { appearanceFromSeed, characterSprite, type Dir } from '../../art';
import type { UiContext } from '../context';
import { width, height, network, lots, directions } from './streets';
import { sky } from './sky';
import { sports } from './sports';
import { landscape, benches } from './landscape';

export function cityMap(
  parent: HTMLDialogElement,
  enter: (id: string, name: string) => void,
  ctx: UiContext,
  quiet: HTMLInputElement,
) {
  const map = document.createElement('div');
  map.className = 'town-map';
  parent.append(map);
  const world = document.createElement('div');
  world.className = 'town-terrain';
  map.append(world);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  world.append(canvas);
  const c = canvas.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  let terrain = landscape();
  const sheet = new Image();
  sheet.onload = () => {
    terrain = landscape(sheet);
  };
  sheet.src = '/assets/city/venues.png';
  const sites = landmarks();
  const buttons = sites.map(([id, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.place = id;
    const label = document.createElement('span');
    label.textContent = name;
    b.append(label);
    const [x, y, w, h] = lots[id];
    Object.assign(b.style, {
      left: ((x - w / 2) * 100) / width + '%',
      top: ((y - h) * 100) / height + '%',
      width: (w * 100) / width + '%',
      height: (h * 100) / height + '%',
    });
    b.onclick = () => enter(id, name);
    b.onfocus = () => {
      if (b.matches(':focus-visible') && zoom > 1) {
        cx = lots[id][0];
        cy = lots[id][1];
        camera();
      }
    };
    world.append(b);
    return b;
  });
  const tools = document.createElement('div');
  tools.className = 'town-tools';
  map.append(tools);
  function control(label: string, run: () => void) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = run;
    tools.append(b);
    return b;
  }
  let zoom = 1,
    scale = 1,
    cx = 640,
    cy = 432,
    ox = 0,
    oy = 0;
  function camera() {
    const w = map.clientWidth,
      h = map.clientHeight;
    if (!w || !h) return;
    scale = Math.min(w / width, h / height) * zoom;
    const clamp = (n: number, v: number, max: number) => Math.min(max - v / 2, Math.max(v / 2, n));
    cx = width * scale <= w ? width / 2 : clamp(cx, w / scale, width);
    cy = height * scale <= h ? height / 2 : clamp(cy, h / scale, height);
    ox = w / 2 - cx * scale;
    oy = h / 2 - cy * scale;
    Object.assign(world.style, {
      width: width * scale + 'px',
      height: height * scale + 'px',
      transform: 'translate(' + ox + 'px,' + oy + 'px)',
    });
    world.classList.toggle('close-up', scale >= 0.78);
  }
  function magnify(f: number, x = map.clientWidth / 2, y = map.clientHeight / 2) {
    const px = (x - ox) / scale,
      py = (y - oy) / scale;
    const old = zoom;
    zoom = Math.max(1, Math.min(10, zoom * f));
    cx = px + ((cx - px) * old) / zoom;
    cy = py + ((cy - py) * old) / zoom;
    camera();
  }
  control('−', () => magnify(1 / 1.5));
  control('+', () => magnify(1.5));
  control(tr('Visão geral'), () => {
    zoom = 1;
    camera();
  });
  control(tr('Nomes'), () => world.classList.toggle('labels'));
  const transit = document.createElement('select');
  transit.setAttribute('aria-label', tr('Metrô'));
  const stations: [string, number, number][] = [
    [tr('Centro urbano'), 640, 560],
    [tr('Estação central'), 1440, 288],
    [tr('Rua financeira'), 1400, 560],
    [tr('Beco neon'), 1720, 560],
    [tr('Subúrbio'), 1432, 104],
    [tr('Caverna de cristal'), 592, 104],
    [tr('Praia'), 1192, 760],
  ];
  transit.add(new Option('Ⓜ ' + tr('Metrô'), ''));
  stations.forEach(([name], i) => transit.add(new Option(name, String(i))));
  transit.onchange = () => {
    if (!transit.value) return;
    const [, x, y] = stations[Number(transit.value)];
    seat = undefined;
    me.x = cx = x;
    me.y = cy = y;
    me.route = [];
    zoom = Math.min(9, Math.max(2, 1.4 / Math.min(map.clientWidth / width, map.clientHeight / height)));
    camera();
    transit.selectedIndex = 0;
  };
  tools.append(transit);
  const ro = new ResizeObserver(camera);
  ro.observe(map);
  map.onwheel = (e) => {
    e.preventDefault();
    const bounds = map.getBoundingClientRect();
    magnify(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - bounds.left, e.clientY - bounds.top);
  };
  let drag: { x: number; y: number; cx: number; cy: number } | undefined,
    moved = false;
  map.onpointerdown = (e) => {
    moved = false;
    if (tools.contains(e.target as Node)) return;
    drag = { x: e.clientX, y: e.clientY, cx, cy };
  };
  map.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) {
      moved = true;
      map.setPointerCapture(e.pointerId);
      cx = drag.cx - dx / scale;
      cy = drag.cy - dy / scale;
      camera();
    }
  };
  map.onpointercancel = map.onpointerup = () => {
    drag = undefined;
  };
  map.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  function walker(x: number, y: number, seed: number) {
    return { x, y, seed, route: [] as number[], dir: 'down' as Dir, pause: 0, walk: false };
  }
  const me = walker(640, 560, 224),
    crowd = new Map<string, ReturnType<typeof walker>>();
  let seat: readonly [number, number] | undefined;
  function go(x: number, y: number) {
    seat = undefined;
    const p = network.nearestWalkable(Math.round(x / 8), Math.round(y / 8), 18);
    if (!p) return;
    const a = me.route[0] ?? me.x,
      b = me.route[1] ?? me.y;
    const path = directions(a, b, p.x * 8, p.y * 8);
    me.route = [a, b, ...path];
  }
  canvas.onclick = (e) => {
    const x = e.offsetX / scale,
      y = e.offsetY / scale;
    for (const [id, a] of crowd)
      if (Math.abs(a.x - x) < 10 && y < a.y && y > a.y - 30 && ctx.agent(id)?.status === 'idle') {
        parent.close();
        ctx.select({ type: 'agent', id }, { focus: true });
        return;
      }
    const bench = benches.find(([u, v]) => Math.abs(u - x) < 15 && y > v - 16 && y < v + 4);
    if (bench) {
      go(...(bench as readonly [number, number]));
      seat = bench;
      return;
    }
    go(x, y);
  };
  const key = (e: KeyboardEvent) => {
    if (map.hidden || e.target === transit) return;
    const delta: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      s: [0, 1],
      a: [-1, 0],
      d: [1, 0],
    };
    const dir = delta[e.key];
    if (!dir) return;
    e.preventDefault();
    const x = me.route[0] ?? me.x,
      y = me.route[1] ?? me.y;
    if (network.walkable(x / 8 + dir[0], y / 8 + dir[1])) go(x + dir[0] * 8, y + dir[1] * 8);
  };
  parent.addEventListener('keydown', key);
  let last = 0,
    frame = 0,
    clock = 0;
  const field = document.createElement('canvas');
  field.width = 384;
  field.height = 304;
  const fc = field.getContext('2d')!;
  const playing = new Map<string, { id: string; start: number }>();
  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (map.hidden || document.hidden || now - last < (quiet.checked ? 300 : 33)) return;
    const dt = Math.min(0.09, (now - last) / 1000);
    last = now;
    if (!quiet.checked) clock += dt;
    terrain(c, clock);
    const agents = ctx.store.replaying
      ? []
      : (ctx.store.snapshot?.agents.filter(
          (a) => a.status === 'idle' && !a.background && !ctx.dismissed.has(a.id),
        ) ?? []);
    const idle = new Map(agents.map((a) => [a.id, a]));
    for (const id of crowd.keys()) if (!idle.has(id)) crowd.delete(id);
    for (const a of agents) if (!crowd.has(a.id)) crowd.set(a.id, walker(640, 528, a.seed));
    for (const sport of ['court', 'football']) {
      const [x, y, w, h] = lots[sport];
      const match = playing.get(sport);
      if (match && (!idle.has(match.id) || clock - match.start >= 6)) {
        playing.delete(sport);
        const leaving = crowd.get(match.id);
        if (leaving) leaving.route = directions(x, y, 640, 528);
      }
      if (!playing.has(sport)) {
        const arrived = agents.find((a) => {
          const p = crowd.get(a.id);
          return p && p.x === x && p.y === y && !p.route.length;
        });
        if (arrived) playing.set(sport, { id: arrived.id, start: clock });
      }
      const game = playing.get(sport);
      sports(
        fc,
        sport === 'football',
        game ? clock - game.start : (clock + (sport === 'court' ? 2 : 0)) % 6,
        game ? idle.get(game.id) : undefined,
      );
      c.save();
      c.imageSmoothingEnabled = true;
      c.drawImage(field, x - Math.floor(w / 2), y - h, w, h);
      c.restore();
    }
    const destinations = Object.values(lots);
    const residents = Array.from(people.entries());
    for (const [id, p] of [...residents, ...crowd, ['', me] as const]) {
      if (playing.get('court')?.id === id || playing.get('football')?.id === id) continue;
      if (p !== me && !p.route.length && clock >= p.pause) {
        const [x, y] = destinations[((p.seed + Math.floor(clock * 3)) >>> 0) % destinations.length];
        p.route = directions(p.x, p.y, x, y);
        p.pause = clock + 2 + p.route.length * 0.12;
      }
      p.walk = false;
      if (p.route.length && (!quiet.checked || p === me)) {
        if (quiet.checked) {
          p.x = p.route.at(-2)!;
          p.y = p.route.at(-1)!;
          p.route = [];
        } else {
          const dx = p.route[0] - p.x,
            dy = p.route[1] - p.y;
          const speed = dt * (p === me ? 96 : 39);
          if (Math.abs(dx) + Math.abs(dy) <= speed) {
            p.x = p.route.shift()!;
            p.y = p.route.shift()!;
          } else {
            p.x += Math.sign(dx) * speed;
            p.y += Math.sign(dy) * speed;
          }
          p.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down';
          p.walk = true;
        }
      }
      const a = idle.get(id);
      const resting = p === me && !p.route.length ? seat : undefined;
      const sprite = characterSprite({
        appearance: appearanceFromSeed(p.seed, { look: a?.look, parts: a?.parts, sub: a?.kind === 'sub' }),
        dir: resting ? 'down' : p.dir,
        pose: resting ? 'sit' : p.walk ? 'walk' : 'stand',
        frame: Math.floor(clock * (p.walk ? 9 : 2)),
      });
      const x = resting?.[0] ?? Math.round(p.x),
        y = resting?.[1] ?? Math.round(p.y);
      c.fillStyle = '#19234456';
      c.fillRect(x - 7, y - 2, 15, 4);
      c.drawImage(sprite.canvas, x - sprite.ax, y - sprite.ay);
      if (a) {
        c.font = 'bold 11px system-ui';
        c.textAlign = 'center';
        const w = c.measureText(a.name).width + 8;
        c.fillStyle = '#16253f';
        c.fillRect(x - w / 2, y - 39, w, 14);
        c.fillStyle = '#8cffe7';
        c.fillText(a.name, x, y - 28);
      }
      if (p === me) {
        c.fillStyle = '#ffcb48';
        for (let j = 0; j < 5; j++) c.fillRect(x - 5 + j, y - 34 + j, 11 - 2 * j, 1);
      }
    }
    sky(c, clock);
    if (me.walk && zoom > 1) {
      cx = me.x;
      cy = me.y;
      camera();
    }
  }
  const people = new Map(
    Object.values(lots)
      .filter((_, i) => i % 2 === 0)
      .map(([x, y], j) => ['@' + j, walker(x, y, j * 7 + 2)]),
  );
  frame = requestAnimationFrame(render);
  return {
    map,
    buttons,
    dispose: () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      parent.removeEventListener('keydown', key);
    },
  };
}

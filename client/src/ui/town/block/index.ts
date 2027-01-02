import {readVisitor} from '../visitor';
import { advanceStreet } from './clock';
import { delivery } from './delivery';
import { tr } from '../../../../../shared/i18n';
import type { AgentInfo } from '../../../../../shared/types';
import { appearanceFromSeed, paintCharacter, characterSprite, poseFrameDuration, type Pose } from '../../../art';
import type { UiContext } from '../../context';
import { coffeePhase, nearbyUse, usePoint, type ObjectAt, actor, feet, maps, step, T, walk, type Actor, type Point, type Scene } from './world';
import { ground, paintObject } from './art';

type Mode = 'street' | 'district' | 'overview' | 'follow';
export function officeBlock(ctx: UiContext, harbor: () => void) {
  const d = document.createElement('dialog');
  d.className = 'town overview office-block';
  const header = document.createElement('header'),
    title = document.createElement('strong'),
    tools = document.createElement('nav'),
    stage = document.createElement('div'),
    cvs = document.createElement('canvas');
  const c = cvs.getContext('2d')!;
  const van = delivery();
  const player = actor('street', 22, 18);
  const visitor=readVisitor(appearanceFromSeed(224));
  let meeting: Point | undefined, leisure: 'drink' | 'read' | undefined;
  let using: ObjectAt | undefined, elapsed = 0;
  function destination(dest: Scene, p: Point) {
    if (!walk(player, dest, p)) return false;
    using = meeting = leisure = undefined;
    elapsed = 0;
    return true;
  }
  const surfaces = { street: ground('street'), office: ground('office') };
  const staff = new Map<string, { a: Actor; seat: number; info: AgentInfo; away: boolean; rest: number }>();
  const seats = maps.office.objects.filter((o) => o.kind === 'seat' && o.x < 19);
  const routes: [Scene, number, number][][] = [
    [
      ['street', 11, 25],
      ['street', 11, 17],
      ['street', 22, 17],
      ['street', 22, 25],
    ],
    [
      ['street', 33, 18],
      ['street', 34, 25],
      ['street', 22, 26],
      ['street', 22, 18],
    ],
    [
      ['street', 12, 4],
      ['street', 32, 4],
      ['street', 32, 17],
      ['street', 12, 17],
    ],
    [
      ['office', 14, 14],
      ['office', 20, 10],
      ['office', 25, 13],
      ['office', 15, 14],
      ['street', 25, 18],
    ],
    [
      ['office', 9, 14],
      ['office', 8, 8],
      ['office', 12, 8],
      ['office', 13, 14],
    ],
  ];
  const locals = routes.map((path, i) => ({
    a: actor(...path[0]),
    index: 0,
    delay: i * 0.65,
    path,
    seed: 71 + i * 127,
  }));
  let mode: Mode = 'street',
    zoom = 2,
    x = 360,
    y = 185,
    scale = 1,
    ox = 0,
    oy = 0,
    frame = 0,
    last = 0,
    t = 0,
    ended = false,
    manual = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = () => player.scene;
  function button(parent: HTMLElement, label: string, fn: () => void) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function close() {
    size.disconnect();
    ended = true;
    cancelAnimationFrame(frame);
    d.close();
    d.remove();
  }
  header.append(title);
  button(header, tr('Mapa completo'), () => {
    close();
    harbor();
  }).dataset.harbor = '';
  button(header, tr('Voltar ao escritório'), close);
  function view(next: Mode) {
    mode = next;
    manual = false;
    x = scene() === 'office' ? 248 : 360;
    y = scene() === 'office' ? 160 : 185;
    zoom = scene() === 'office' && innerHeight >= 880 ? 3 : 2;
    for (const [id, b] of modes) b.setAttribute('aria-pressed', String(mode === id));
  }
  const modes = new Map<Mode, HTMLButtonElement>();
  for (const [id, name] of [
    ['overview', tr('Visão geral')],
    ['district', tr('Distrito')],
    ['street', tr('Nível da rua')],
    ['follow', tr('Seguir')],
  ] as const) {
    const b = button(tools, name, () => view(id));
    b.dataset.camera = id;
    modes.set(id, b);
  }
  const portal = button(tools, '', () => travel());
  portal.dataset.portal = '';
  function travel() {
    const inside = scene() === 'office';
    destination(inside ? 'street' : 'office', inside ? { x: 22, y: 18 } : { x: 15, y: 16 });
  }
  function label() {
    d.dataset.scene = scene();
    title.textContent = scene() === 'street' ? tr('Cidade Qubit') : tr('Escritório');
    portal.textContent = scene() === 'street' ? tr('Entrar no prédio') : tr('Voltar à cidade');
    cvs.setAttribute('aria-label', title.textContent + ' · ' + tr('Clique para andar') + ' · ' + tr('Espaço para usar ou levantar'));
  }
  label();
  view(mode);
  stage.append(cvs);
  stage.className = 'block-stage';
  cvs.tabIndex = 0;
  d.append(header, stage, tools);
  ctx.root.append(d);
  d.show();
  const off = document.createElement('canvas'),
    g = off.getContext('2d')!;
  function camera() {
    const map = maps[scene()],
      w = map.w * T,
      h = map.h * T,
      W = cvs.width,
      H = cvs.height;
    const fit = Math.min(W / w, H / h);
    scale =
      mode === 'overview' ? fit : mode === 'district' ? Math.max(fit, Math.min(W / 560, H / 350)) : zoom;
    if (mode === 'street' && !manual && H < 250 && !player.goal) {
      const f = feet(player);
      x = f.x;
      y = f.y - 12;
    }
    if (mode === 'follow') {
      const p = feet(player);
      x = p.x;
      y = p.y - 22;
    }
    if (mode === 'overview') {
      x = w / 2;
      y = h / 2;
    }
    const clamp = (a: number, size: number, n: number) =>
      Math.round(
        n * scale <= size
          ? (size - n * scale) / 2
          : Math.min(0, Math.max(size - n * scale, size / 2 - a * scale)),
      );
    ox = clamp(x, W, w);
    oy = clamp(y, H, h);
  }
  function locate(e: MouseEvent) {
    const b = cvs.getBoundingClientRect();
    return { x: (e.clientX - b.left - ox) / scale, y: (e.clientY - b.top - oy) / scale };
  }
  let drag: { x: number; y: number; origin: Point } | undefined,
    moved = false;
  cvs.onpointerdown = (e) => {
    cvs.setPointerCapture(e.pointerId);
    moved = false;
    drag = { x: e.clientX, y: e.clientY, origin: { x, y } };
  };
  cvs.onpointermove = (e) => {
    if (!drag || mode === 'overview') return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5 && !moved) return;
    moved = true;
    manual = true;
    if (mode === 'follow') {
      view('street');
      manual = true;
    }
    x = drag.origin.x + (drag.x - e.clientX) / scale;
    y = drag.origin.y + (drag.y - e.clientY) / scale;
  };
  cvs.onlostpointercapture = () => {
    drag = undefined;
  };
  cvs.onwheel = (e) => {
    e.preventDefault();
    const p = locate(e),
      prev = scale;
    view('street');
    zoom = Math.min(5, Math.max(1, e.deltaY < 0 ? Math.floor(prev) + 1 : Math.ceil(prev) - 1));
    x = p.x + (cvs.width / 2 - ox - p.x * prev) / zoom;
    y = p.y + (cvs.height / 2 - oy - p.y * prev) / zoom;
    manual = true;
  };
  const places = () => maps[scene()].objects;
  const hq = maps.street.objects.find((o) => o.kind === 'hq')!;
  const entrance = maps.street.entrance;
  function select(info: AgentInfo) {
    close();
    ctx.select({ type: 'agent', id: info.id }, { focus: true });
  }
  function use(o: ObjectAt, col: number) {
    if (using === o) {
      using = meeting = leisure = undefined;
      if (player.goal) destination(scene(), player.path[0] ?? player.at);
      return;
    }
    const p = usePoint(scene(), o, col);
    if (!p || !destination(scene(), p)) return;
    using = o;
    if (o.kind === 'seat' || o.kind === 'bench') meeting = { x: p.x, y: o.y };
    if (o.kind === 'coffee') leisure = 'drink';
    if (o.kind === 'bookshelf') leisure = 'read';
  }
  cvs.onclick = (e) => {
    if (moved) return;
    const p = locate(e),
      u = Math.floor(p.x / T),
      v = Math.floor(p.y / T);
    const item = places().find((o) => u >= o.x && u < o.x + o.w && v >= o.y && v < o.y + o.h);
    if (
      scene() === 'street' &&
      p.x >= hq.x * T &&
      p.x < (hq.x + hq.w) * T &&
      p.y >= hq.y * T - 90 &&
      p.y < (hq.y + hq.h) * T
    ) {
      travel();
      return;
    }
    if (scene() === 'street' && Math.abs(entrance.x - u) <= 2 && v >= entrance.y && v < entrance.y + 2) {
      travel();
      return;
    }
    if (scene() === 'office' && Math.abs(u - maps.office.entrance.x) <= 1 && v >= 17 && v < 20) {
      travel();
      return;
    }
    for (const s of staff.values()) {
      if (
        scene() === 'office' &&
        item?.kind === 'desk' &&
        item.x === seats[s.seat].x - 1 &&
        item.y === seats[s.seat].y + 1
      ) {
        select(s.info);
        return;
      }
      if (s.a.scene !== scene()) continue;
      const f = feet(s.a);
      if (!s.away && !s.a.goal) f.y += T;
      if (Math.abs(p.x - f.x) < 10 && p.y <= f.y && p.y >= f.y - 29) {
        select(s.info);
        return;
      }
    }
    if (item && usePoint(scene(), item, u)) {
      use(item, u);
      return;
    }
    if (item?.kind === 'desk' || item?.kind === 'table') {
      const map = maps[scene()];
      const approaches = [
        { x: u, y: item.y + item.h },
        { x: u, y: item.y - 1 },
        { x: item.x - 1, y: v },
        { x: item.x + item.w, y: v },
      ];
      const at = approaches.find((p) => map.grid.walkable(p.x, p.y));
      if (at) destination(scene(), at);
      return;
    }
    destination(scene(), { x: u, y: v });
  };
  d.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (scene() === 'office') travel();
      else close();
      return;
    }
    if (e.target !== cvs) return;
    if (e.key === ' ') {
      e.preventDefault();
      const item = using ?? nearbyUse(player);
      if (item && !e.repeat) use(item, player.at.x);
      return;
    }
    if (e.key === 'Enter') {
      travel();
      return;
    }
    const dir: Record<string, number[]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    const delta = dir[e.key];
    if (!delta) return;
    e.preventDefault();
    const src = player.path[0] ?? player.at;
    destination(scene(), { x: src.x + delta[0], y: src.y + delta[1] });
  };
  function sync() {
    const agents = ctx.store.replaying
      ? []
      : (ctx.store.snapshot?.agents ?? [])
          .filter((a) => !a.background && !ctx.dismissed.has(a.id) && a.status !== 'offline')
          .slice(0, seats.length);
    for (const id of staff.keys()) if (!agents.some((a) => a.id === id)) staff.delete(id);
    for (const info of agents) {
      let s = staff.get(info.id);
      if (!s) {
        const seat = seats.findIndex((_, i) => ![...staff.values()].some((a) => a.seat === i)),
          o = seats[seat];
        s = { seat, info, a: actor('office', o.x, o.y - 1), away: false, rest: 0 };
        staff.set(info.id, s);
      }
      s.info = info;
      if (s.away && !s.a.goal && s.a.scene === 'street' && !s.rest) s.rest = t + 5;
      if (info.status !== 'idle') s.rest = 0;
      const away = info.status === 'idle' && !reduced.matches && (!s.rest || t < s.rest);
      if (!away && s.rest && t > s.rest + 15 && !s.a.goal) s.rest = 0;
      if (away !== s.away) {
        s.away = away;
        const o = seats[s.seat];
        if (away) walk(s.a, 'street', { x: 17 + s.seat * 2, y: 18 });
        else walk(s.a, 'office', { x: o.x, y: o.y - 1 });
      }
    }
  }
  const size = new ResizeObserver(() => {
    cvs.width = stage.clientWidth;
    cvs.height = stage.clientHeight;
  });
  size.observe(stage);
  const resetClock = () => { last = 0; };
  document.addEventListener("visibilitychange", resetClock);
  d.onclose = () => {
    document.removeEventListener("visibilitychange", resetClock);
    ended = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    d.remove();
  };
  function render(now: number) {
    if (ended || !d.open) return;
    frame = requestAnimationFrame(render);
    if (document.hidden || now - last < 16) return;
    const elapsedMs = last ? now - last : 1000 / 60;
    last = now;
    sync();
    const previous = scene();
    const walkers = [player, ...locals.map(m => m.a), ...Array.from(staff.values(), s => s.a)];
    const dt = advanceStreet(elapsedMs, dt => {
      if (!reduced.matches) t += dt;
      if (!reduced.matches) van.advance(dt, walkers);
      const blocked = reduced.matches ? undefined : van.blocked;
      step(player, dt, blocked);
      if (using && !player.goal) {
        elapsed += dt;
        if (leisure) player.dir = 'up';
        if (leisure === 'drink' && !coffeePhase(elapsed)) using = leisure = undefined;
      }
      if (!player.goal && player.at.x === maps[scene()].entrance.x && player.at.y === maps[scene()].entrance.y)
        travel();
      for (const s of staff.values()) step(s.a, dt, blocked);
      for (const m of locals) {
        if (reduced.matches) break;
        if (m.a.goal) step(m.a, dt, blocked);
        else if ((m.delay -= dt) <= 0) {
          m.index = (m.index + 1) % m.path.length;
          const [dest, x, y] = m.path[m.index];
          walk(m.a, dest, { x, y });
          m.delay = 1.5;
        }
      }
    });
    if (previous !== scene()) {
      d.classList.toggle('inside', scene() === 'office');
      label();
      view(mode);
    }
    const coord = player.at.x + ',' + player.at.y;
    if (cvs.dataset.tile !== coord) cvs.dataset.tile = coord;
    const surface = surfaces[scene()];
    if (off.width !== surface.width) {
      off.width = surface.width;
      off.height = surface.height;
    }
    g.drawImage(surface, 0, 0);
    const queue: { y: number; paint: () => void }[] = [];
    if (!reduced.matches && van.outside) walkers.push(van.courier);
    const present = walkers.filter(
      (a) => a.scene === scene(),
    );
    const open = present.some(
      (a) =>
        Math.abs(feet(a).x - (entrance.x + 0.5) * T) < 17 &&
        Math.abs(feet(a).y - (entrance.y + 0.5) * T) < 19,
    )
      ? 8
      : 0;
    if (scene() === 'street') {
      g.fillStyle = '#b8f5e1';
      for (let i = 0; i < 30; i++)
        g.fillRect(39 + ((i * 19) % 64), 120 + ((i * 17) % 90) + Math.round(2 * Math.sin(i + t * 2)), 4, 1);
    }
    for (const o of places()) {
      const active =
        o.kind === 'desk' &&
        [...staff.values()].some(
          (s) => !s.away && !s.a.goal && seats[s.seat].x === o.x + 1 && seats[s.seat].y === o.y - 1,
        );
      queue.push({
        y: (o.y + o.h) * T - (o.kind === 'seat' || o.kind === 'bench' ? 5 : 1),
        paint: () => paintObject(g, o, open, t, active),
      });
    }
    function person(a: Actor, seed: number, info?: AgentInfo, seated = false) {
      if (a.scene !== scene()) return;
      const f = feet(a);
      if (seated) f.y += T;
      if (a === player && meeting && !a.goal) {
        seated = true;
        f.y = meeting.y * T + 14;
        f.x = meeting.x * T + 8;
      }
      const cup = a === player && !a.goal && leisure === 'drink' ? coffeePhase(elapsed) : undefined;
      const activity = a !== player || a.goal ? undefined : cup && cup !== 'sip' ? 'use' : leisure;
      const pose: Pose =
        activity ??
        (a.goal
          ? 'walk'
          : seated
            ? info?.status === 'working'
              ? 'type'
              : info?.status === 'waiting'
                ? 'raise_hand'
                : 'sit'
            : 'stand');
      queue.push({
        y: f.y,
        paint: () => {
          const sprite = characterSprite({
            appearance: a===player?visitor.look:appearanceFromSeed(seed, {
              look: info?.look,
              parts: info?.parts,
              sub: info?.kind === 'sub',
            }),
            dir: seated ? (a === player && meeting?.y === 10 ? 'up' : 'down') :
              activity === 'drink' || activity === 'read' ? 'down' : a.dir,
            pose,
            held: cup === 'sip' || (cup === 'return' && elapsed < 4.15) ? 'coffee' : activity === 'read' ? 'book' : 'none',
            seated,
            frame: Math.floor((t * 1000) / poseFrameDuration(pose)),
          });
          g.fillStyle = '#22283d50';
          g.fillRect(f.x - 7, f.y - 2, 14, 4);
          paintCharacter(g,sprite,f.x,f.y);
          if (a === player) {
            g.fillStyle = '#ffdc78';
            for (let i = 0; i < 4; i++) g.fillRect(f.x - 3 + i, f.y - 37 + i, 7 - 2 * i, 1);
          }
        },
      });
    }
    if (!reduced.matches && scene() === 'street') {
      queue.push({ y: 342, paint: () => van.paint(g) });
      if (van.outside) {
        person(van.courier, 713);
        queue.push({ y: feet(van.courier).y, paint: () => van.parcel(g) });
      }
    }
    person(player, 224);
    for (const l of locals) person(l.a, l.seed);
    for (const s of staff.values()) person(s.a, s.info.seed, s.info, !s.away && !s.a.goal);
    queue.sort((a, b) => a.y - b.y).forEach((item) => item.paint());
    const nearby = using ?? (document.activeElement === cvs ? nearbyUse(player) : undefined);
    if (nearby) {
      const px = nearby.x * T, py = nearby.y * T;
      g.strokeStyle = using ? '#73f2cc' : '#ffe689';
      g.lineWidth = 1;
      g.strokeRect(px + .5, py + .5, nearby.w * T - 1, nearby.h * T - 1);
      if (using === nearby && !player.goal && leisure === 'drink') {
        if (elapsed < 1.2) {
          g.fillStyle = '#7b3924';
          g.fillRect(px + 13, py - 10, 2, 5);
        }
        g.fillStyle = '#ffdb72';
        g.fillRect(px, py + T, Math.round(nearby.w * T * elapsed / 4.7), 2);
      }
    }
    if (!manual && mode === 'street' && player.goal) {
      const p = feet(player);
      x += (p.x - x) * Math.min(1, dt * 12);
      y += (p.y - 22 - y) * Math.min(1, dt * 12);
    }
    camera();
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#1b263b';
    c.fillRect(0, 0, cvs.width, cvs.height);
    c.drawImage(off, ox, oy, Math.round(off.width * scale), Math.round(off.height * scale));
  }
  frame = requestAnimationFrame(render);
}

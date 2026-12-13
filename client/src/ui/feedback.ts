import { VfxCanvas } from '../vendor/vfx-engine';
import { prefersReducedMotion } from './dom';

type Stroke = (x: number, y: number, options: Record<string, string | number>) => void;
type Effects = Record<'ticks' | 'ring' | 'shards' | 'kira' | 'slash' | 'puff' | 'lines', Stroke> & {
  sfx(name: string, x: number, y: number, options: Record<string, string | number | boolean>): void;
  animeBolt(x: number, y: number, x1: number, y1: number, options: Record<string, string | number>): void;
};
const effects = () => (window as Window & { SakugaFX?: Effects }).SakugaFX;
const rose = '#ff659f',
  gold = '#ffd276';

function quiet(el: Element) {
  return prefersReducedMotion() || !!el.closest('.town')?.querySelector('.town-reduce:checked');
}

// A single bounded Aura surface follows the most recent interaction. Reuse it
// in the browser top layer so popovers do not hide effects behind the backdrop.
let layer: HTMLElement | undefined;
let aura: VfxCanvas | undefined;
let cleanup: number | undefined;
const cx = 160,
  cy = 80;
function stage(host: HTMLElement, x: number, y: number) {
  if (!layer) {
    layer = document.createElement('span');
    layer.className = 'city-flare';
    layer.setAttribute('aria-hidden', 'true');
    // Town styles size every descendant canvas as a world viewport.
    const surface = document.createElement('span');
    surface.style.cssText = 'display:block;width:100%;height:100%';
    layer.attachShadow({ mode: 'open' }).append(surface);
    aura = new VfxCanvas(surface);
    aura.dark = true;
  }
  if (layer.parentElement !== host) host.append(layer);
  layer.style.left = x - cx + 'px';
  layer.style.top = y - cy + 'px';
  // A transformed dialog can establish its own containing block.
  if (host !== document.body) {
    const bounds = layer.getBoundingClientRect();
    layer.style.left = x - cx + (x - cx - bounds.x) + 'px';
    layer.style.top = y - cy + (y - cy - bounds.y) + 'px';
  }
  window.clearTimeout(cleanup);
  cleanup = window.setTimeout(() => layer?.remove(), 850);
  aura!.clear();
  return aura!;
}

export function noticeImpact(el: HTMLElement) {
  if (quiet(el)) return;
  requestAnimationFrame(() => {
    if (!el.isConnected || !el.offsetWidth || quiet(el)) return;
    // Measure the stack instead of the translating card. Keep the entire
    // effect surface in the viewport, including on narrow touch screens.
    const { top, height } = el.getBoundingClientRect();
    const stack = el.parentElement!.getBoundingClientRect();
    const anchor = Math.max(cx, Math.min(innerWidth - cx, stack.left + el.offsetLeft + 30));
    const y = Math.max(cy, Math.min(innerHeight - cy, top + height / 2));
    const left = anchor - 30;
    const local = stage(document.body, anchor, y);
    local.speedLines(305, cy, 100, cy, { n: 10, color: rose, dur: 360 });
    local.glint(cx, cy, { r: 30, dur: 420, color: gold });
    const fx = effects();
    fx?.sfx('zuza', left + 64, y - 36, { size: 96, life: 0.74, dots: true, col: gold, edge: '#170e29' });
    fx?.puff(left + 14, y + height / 2, { n: 5, size: 10, life: 0.45 });
    fx?.slash(left + 14, y, {
      len: 76,
      ang: -0.92,
      life: 0.42,
      thick: 8,
      col: rose,
    });
    fx?.shards(left + 12, y, {
      n: 9,
      speed: 94,
      dir: Math.PI,
      arc: 2.6,
      life: 0.54,
      size: 4,
      grav: 85,
    });
    fx?.kira(left + 10, y, { r: 14, life: 0.48, col: gold });
  });
}

// Native dialogs and popovers paint above body canvases. Put their local
// effects inside the top layer, with no change to layout or input handling.
function strike(el: HTMLElement, panel = false, charge = false) {
  const host = el.closest<HTMLElement>('dialog[open],:popover-open') ?? document.body;
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const x = panel ? box.left + 24 : box.left + box.width / 2;
  const y = panel ? box.top + 18 : box.top + box.height / 2;
  const fxCanvas = stage(host, x, y);
  const reach = Math.min(105, box.width / 2 + 12);
  if (charge) {
    fxCanvas.compressRings(cx, cy, {
      hw: reach,
      hh: 18,
      dur: 320,
      pri: rose,
      sec: gold,
    });
    return;
  }
  if (panel || el.matches('[role=radio],[role=tab],.ui-agent,.ui-room__head')) {
    fxCanvas.speedLines(cx + reach, cy, cx - reach, cy, {
      n: 7,
      dur: 240,
      color: rose,
    });
    fxCanvas.slash(cx - reach, cy + 10, cx + reach, cy - 10, {
      width: 7,
      bend: -10,
      dur: 350,
      color: rose,
      midColor: gold,
    });
  } else if (el.matches('.ui-btn-town,.ui-spawn__go,.ui-btn--primary')) {
    fxCanvas.impactFrame(cx, cy, { rMax: 47, spikes: 17, dur: 300 });
    fxCanvas.bolt(cx - 66, cy + 18, cx + 66, cy - 18, { dur: 270, width: 2 });
  } else {
    fxCanvas.ring(cx, cy, {
      r0: 8,
      r1: reach,
      aspect: 0.55,
      tilt: -0.26,
      width: 4,
      color: gold,
      outerColor: rose,
      dur: 360,
    });
  }
  fxCanvas.sparks(cx, cy, {
    n: 10,
    dur: 470,
    speed: 122,
    size: 3,
    colors: [rose, gold, '#fff', '#ae94ff'],
  });
  fxCanvas.glint(cx + reach * 0.65, cy - 10, { r: 14, dur: 350, color: gold });
  if (host !== document.body) return;
  const fx = effects();
  if (el.matches('.ui-btn-town,.ui-spawn__go,.ui-btn--primary,.ui-topbar .ui-icon-btn')) {
    fx?.sfx(
      'don',
      Math.max(55, Math.min(window.innerWidth - 55, x)),
      y < 90 ? box.bottom + 28 : box.top - 22,
      { size: 84, life: 0.62, col: gold, edge: '#1a0b27' },
    );
  }
  fx?.ring(x, y, {
    rx: Math.min(62, box.width * 0.64),
    ry: 17,
    rot: -0.22,
    life: 0.38,
    w: 3,
    col: rose,
  });
  fx?.ticks(box.right - 5, box.top + 4, {
    n: 4,
    r: 8,
    len: 13,
    life: 0.32,
    col: gold,
  });
  if (panel || el.matches('.ui-agent,.ui-spawn__go,.ui-btn-town,[role=tab]'))
    fx?.slash(x, y, {
      len: Math.min(box.width + 18, 146),
      ang: -0.24,
      life: 0.34,
      thick: 6,
      col: rose,
    });
}

// Use real activity changes only. The gallery's simulated Run Turn never runs here.
export function agentImpact(label: HTMLElement, status: string) {
  const before = label.dataset.phase;
  if (before === status) return;
  label.dataset.phase = status;
  if (!before || quiet(label) || !label.isConnected || !label.closest('.ui-drawer.is-open')) return;
  const { left, top, width, height } = label.getBoundingClientRect();
  if (!width || !height) return;
  const fx = effects();
  if (status === 'shell') fx?.animeBolt(left, top, left + width, top + height, { width: 6, life: 0.38 });
  if (status === 'working')
    fx?.lines(left + width, top + height / 2, { n: 8, len: 44, life: 0.34, col: rose });
  if (status === 'done') fx?.kira(left + width, top, { r: 25, life: 0.64, col: gold });
  if (status === 'working' || status === 'shell' || status === 'done')
    fx?.sfx(status === 'done' ? 'kira' : status === 'shell' ? 'bachi' : 'gogo', left + width / 2, top - 16, {
      size: 74,
      life: 0.6,
      col: gold,
      edge: '#150d20',
    });
}

export function installFeedback(root: HTMLElement, play?: (cue: import('../audio/scheduler').InterfaceCue) => void) {
  if (typeof matchMedia === 'undefined' || !root.animate) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  function prepare() {
    if (media.matches || document.querySelector('script[data-city-fx]')) return;
    const script = document.createElement('script');
    script.src = '/assets/sakuga-core.js';
    script.dataset.cityFx = '';
    script.onerror = () => script.remove();
    document.head.append(script);
  }
  prepare();
  media.addEventListener('change', () => {
    if (media.matches) layer?.remove();
    else prepare();
  });
  root.addEventListener('animationstart', (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement) || quiet(el)) return;
    if (event.animationName === 'hud-charge' || event.animationName === 'hud-busy') {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const host = el.closest<HTMLElement>('dialog[open],:popover-open') ?? document.body;
      const fx = stage(host, box.left + box.width / 2, box.top + box.height / 2);
      fx.speedLines(cx - 100, cy, cx + 100, cy, { color: rose, dur: 420, n: 9, spreadY: 8 });
      fx.glint(cx + 90, cy, { r: 16, dur: 340, color: gold, delay: 260 });
    }
    if (event.animationName === 'hud-edge' && el.matches('.ui-sidebar,.ui-feed,.ui-drawer')) {
      const head = el.querySelector<HTMLElement>('.ui-side__head,.ui-feed__head,.ui-drawer__bar');
      if (head) strike(head, true);
    }
  });
  root.addEventListener(
    'toggle',
    (event) => {
      const el = event.target;
      if (el instanceof HTMLElement && el.matches('dialog[open],:popover-open') && !quiet(el))
        requestAnimationFrame(() => {
          if (el.isConnected && el.offsetWidth) strike(el, true);
        });
    },
    true,
  );
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      if (event.target.matches('select:enabled')) play?.('openList');
      const button = event.target.closest<HTMLElement>('button:not(:disabled):not([data-place]),select:not(:disabled)');
      if (button && !quiet(button)) strike(button, false, true);
    },
    true,
  );
  root.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>(
        'button,[role=button],[role=switch],[role=tab],summary,input[type=checkbox],input[type=radio],a[href]',
      );
      if (!el || el.matches(':disabled,[aria-disabled=true],[data-place],[data-cue],[data-challenge]')) {
        if (el?.matches('[data-cue],[data-challenge]') && !quiet(el)) strike(el);
        return;
      }
      play?.(el.matches('[role=switch],[role=checkbox],input[type=checkbox],.ui-switch,[aria-pressed]') ? 'switch' : 'tap');
      if (quiet(el)) return;
      prepare();
      strike(el);
      if (el.offsetWidth < 340)
        el.animate(
          [
            { scale: '1' },
            { scale: '1.045 .87', offset: 0.17 },
            { scale: '.98 1.07', offset: 0.47 },
            { scale: '1' },
          ],
          { duration: 295, easing: 'ease-out' },
        );
    },
    true,
  );
  root.addEventListener(
    'change',
    (event) => {
      if (event.target instanceof HTMLSelectElement && !quiet(event.target)) strike(event.target);
    },
    true,
  );
}

// Screen coordinates keep the hit marker legible at any camera zoom.
export function cityPulse(surface: HTMLElement, x: number, y: number, success = false) {
  if (quiet(surface)) return;
  const fx = effects();
  fx?.ring(x, y, { rx: success ? 34 : 18, ry: success ? 24 : 9, life: .42, w: 2, col: gold });
  fx?.kira(x, y - 10, { r: success ? 22 : 10, life: .55, col: '#82f5ed' });
  if (success) fx?.shards(x, y, { n: 12, speed: 88, dir: -1.57, arc: 3, grav: 120, size: 4, life: .68 });
}

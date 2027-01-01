import { tr } from '../../../../shared/i18n';
import { expedition } from './vaultRoute';

const empty = () => ({ version: 1, crystal: 0, stone: 0, plume: false });
type Pack = ReturnType<typeof empty>;
const max = 9999;
export function restorePack(raw: string | null): Pack {
  if (!raw) return empty();
  try {
    const p = JSON.parse(raw);
    if (
      p?.version === 1 &&
      [p.crystal, p.stone].every((n) => Number.isInteger(n) && n >= 0 && n <= max) &&
      typeof p.plume === 'boolean' &&
      (!p.plume || (p.crystal && p.stone))
    ) {
      return { version: 1, crystal: p.crystal, stone: p.stone, plume: p.plume };
    }
  } catch {
    /* A damaged local save never prevents opening the city. */
  }
  return empty();
}
export const gems = (p: Pack) => p.crystal * 3 + p.stone * 5 - (p.plume ? 8 : 0);

// Local city collectible. This never stores session identifiers or project data.
export function relics(tools: HTMLElement, isDemo: () => boolean, bag?:HTMLButtonElement) {
  const key = () => 'qubit-city.relics.v1.' + (isDemo() ? 'demo' : 'local');
  let scope = key(),
    pack = empty(),
    temporary = false,
    preview = false;
  const memory = new Map<string, Pack>();
  function load() {
    scope = key();
    temporary = memory.has(scope);
    preview = false;
    try {
      pack = memory.get(scope) ?? restorePack(localStorage.getItem(scope));
    } catch {
      temporary = true;
      pack = empty();
    }
  }
  const panel = document.createElement('details');
  panel.className = 'town-wildlife town-relics';
  const summary = document.createElement('summary');
  const counts = document.createElement('div'),
    status = document.createElement('div');
  const image = document.createElement('canvas');
  image.width = 36;
  image.height = 26;
  image.style.width = '72px';
  const trade = document.createElement('button'),
    cancel = document.createElement('button');
  trade.type = cancel.type = 'button';
  cancel.textContent = tr('Cancelar');
  panel.append(summary, counts, image, status, trade, cancel);
  if(bag)panel.append(bag);
  tools.append(panel);
  const unlocked = () => pack.crystal > 0 && pack.stone > 0;
  function render() {
    summary.textContent = tr('Inventário local') + ' · ♦ ' + gems(pack);
    counts.textContent =
      tr('Dragão de cristal') + ' × ' + pack.crystal + ' · ' + tr('Guardião de pedra') + ' × ' + pack.stone;
    status.textContent = [
      !unlocked()
        ? tr('Vença os dois guardiões para chamar a fênix.')
        : pack.plume
          ? tr('Fênix · Pluma azul')
          : tr('Fênix'),
      temporary ? tr('Somente nesta sessão') : '',
    ]
      .filter(Boolean)
      .join(' · ');
    trade.hidden = !unlocked() || pack.plume;
    trade.textContent = preview ? tr('Confirmar troca · 8 gemas') : tr('Ver pluma azul · 8 gemas');
    cancel.hidden = !preview;
    image.hidden = !unlocked();
    const c = image.getContext('2d');
    if (c) {
      c.clearRect(0, 0, 36, 26);
      phoenix(c, 18, 18, 0, true, preview || pack.plume);
    }
  }
  function save() {
    try {
      localStorage.setItem(scope, JSON.stringify(pack));
      memory.delete(scope);
      temporary = false;
    } catch {
      memory.set(scope, pack);
      temporary = true;
    }
    render();
  }
  function sync() {
    if (scope !== key()) {
      load();
      render();
      return false;
    }
    return true;
  }
  function refreshPack() {
    // Another tab may have claimed a chest or already equipped this plume.
    const pending = preview;
    load();
    preview = pending && !pack.plume && unlocked();
  }
  // The other tab may clear progress or equip the plume while this panel
  // is open. Never carry a pending confirmation across a balance change.
  function changed(event: StorageEvent) {
    if (event.key !== null && event.key !== key()) return;
    if (event.storageArea !== localStorage || temporary) return;
    load();
    render();
  }
  window.addEventListener('storage', changed);
  trade.onclick = () => {
    if (!sync()) return;
    refreshPack();
    if (pack.plume || !unlocked() || gems(pack) < 8) {
      render();
      return;
    }
    if (!preview) {
      preview = true;
      render();
      return;
    }
    preview = false;
    pack.plume = true;
    save();
  };
  cancel.onclick = () => {
    preview = false;
    render();
  };
  panel.ontoggle = () => {
    load();
    render();
  };
  load();
  render();
  // Each walk owns a fresh visit token. Rendering a frame never grants loot.
  const paid = new WeakSet<object>();
  return {
    sync,
    dispose: () => window.removeEventListener('storage', changed),
    visit(token: object, dragon: boolean, age: number) {
      if (paid.has(token) || age < 8 || !expedition(dragon, age).collected) return;
      paid.add(token);
      refreshPack();
      const kind = dragon ? 'crystal' : 'stone';
      pack[kind] = Math.min(max, pack[kind] + 1);
      save();
    },
    // A snapshot can outlive the outdoor map without retaining its DOM.
    plume:()=>unlocked()?pack.plume:undefined,
  };
}

// Side view. Feet fold in during lift, wing and tail beats ease back into a perch.
export function phoenix(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  still: boolean,
  blue: boolean,
) {
  const t = still ? 0 : time % 9;
  const flight = Math.max(0, Math.min(1, t - 2, 8 - t));
  const lift = flight * flight * (3 - 2 * flight);
  const beat = Math.sin(t * 16) * lift;
  const ink = '#421f42',
    gold = '#ffe27a',
    fire = blue ? '#42dafe' : '#ff7434';
  c.save();
  c.translate(Math.round(x - 5 * lift), Math.round(y - lift * (9 + Math.sin(t * 4) * 2)));
  function r(u: number, v: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(u), Math.round(v), w, h);
  }
  if (lift < 0.45) {
    r(-2, -1, 2, 2, gold);
    r(1, -1, 2, 2, gold);
  }
  for (let i = 0; i < 8; i++) {
    const v = -3 + i * 0.65 + Math.sin(i * 0.65 - t * 6) * lift;
    r(-5 - i, v, 2, 4, ink);
    r(-5 - i, v + 1, 2, 2, i > 4 ? gold : fire);
  }
  r(-6, -8, 11, 8, ink);
  r(-5, -7, 9, 6, '#dd3845');
  r(1, -6, 3, 4, gold);
  r(0, -12, 7, 8, ink);
  r(1, -11, 5, 6, fire);
  r(4, -10, 2, 2, ink);
  r(6, -8, 3, 2, gold);
  r(0, -14, 2, 4, fire);
  r(3, -15, 2, 4, gold);
  for (let i = 0; i < 6; i++) {
    const v = -6 + ((beat * 7 - 3 * lift) * i) / 5;
    r(-2 - i, v - 1, 2, 5, ink);
    r(-2 - i, v, 2, 3, i > 3 ? gold : fire);
  }
  r(4,-10,1,1,'#fffdec');
  r(1,-5,2,1,'#fffdec');
  for(let i=0;i<3;i++){
    const phase=(t*1.3+i/3)%1;
    const px=-11-i*2+Math.sin(phase*6+i),py=-3-phase*9;
    r(px,py,1,2,fire);
    r(px,py,1,1,gold);
  }
  c.restore();
}

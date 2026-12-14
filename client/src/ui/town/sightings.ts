import { tr } from '../../../../shared/i18n';
import { wildlifeSprite, type Species } from './riverWildlife';

const animals = ['fox', 'otter', 'owl'] as const;
const key = (demo: boolean, species: Species) =>
  'qubit-city.wildlife.v1.' + (demo ? 'demo.' : 'local.') + species;

// One independent entry per species so a second tab cannot erase other discoveries.
function read(demo: boolean) {
  const records = new Map<Species, string>();
  for (const animal of animals) {
    try {
      const value = localStorage.getItem(key(demo, animal));
      if (value && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) records.set(animal, value);
    } catch {
      break;
    }
  }
  return records;
}

function portrait(species: Species, seen: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 40;
  canvas.height = 32;
  canvas.setAttribute('aria-hidden', 'true');
  const c = canvas.getContext('2d')!;
  c.translate(20, species === 'otter' ? 19 : species === 'fox' ? 24 : 29);
  wildlifeSprite(c, species, 1);
  if (!seen) {
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#9587ac';
    c.fillRect(-20, -32, 40, 64);
  }
  return canvas;
}

export function fieldGuide(tools: HTMLElement, map: HTMLElement, isDemo: () => boolean, visit: () => void) {
  const guide = document.createElement('details');
  guide.className = 'town-wildlife';
  const summary = document.createElement('summary');
  const list = document.createElement('ul');
  const focus = document.createElement('button');
  focus.type = 'button';
  focus.textContent = tr('Bosque dos vaga-lumes');
  focus.onclick = visit;
  guide.append(summary, list, focus);
  tools.append(guide);
  let demo = isDemo(),
    records = read(demo);
  // Keep unsaved discoveries separate when the same map switches between
  // demo and live snapshots while persistent storage is unavailable.
  const scopes = new Map([[demo, records]]);
  function switchScope() {
    demo = isDemo();
    records = new Map([...scopes.get(demo) ?? [], ...read(demo)]);
    scopes.set(demo, records);
  }
  const names = { fox: tr('Raposa'), otter: tr('Lontra'), owl: tr('Coruja') };
  const hints = {
    fox: tr('Ao amanhecer ou entardecer'),
    otter: tr('Durante o dia'),
    owl: tr('Durante a noite'),
  };
  function render() {
    summary.textContent = tr('Diário da fauna') + ' · ' + records.size + '/' + animals.length;
    list.replaceChildren();
    for (const species of animals) {
      const time = records.get(species);
      const li = document.createElement('li');
      const info = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = time ? names[species] : '???';
      info.append(label, document.createTextNode(time ? focus.textContent + ' · ' + time : hints[species]));
      li.append(portrait(species, !!time), info);
      list.append(li);
    }
  }
  render();
  tools.addEventListener('toggle', () => {
    if (!tools.matches(':popover-open')) return;
    switchScope();
    render();
  });
  let next = 0;
  return (
    animal: { kind: Species; x: number; y: number },
    hour: number,
    now: number,
    ctx: CanvasRenderingContext2D,
  ) => {
    if (demo !== isDemo()) {
      next = 0;
      switchScope();
      render();
    }
    if (now < next) return;
    next = now + 350;
    const { kind, x, y } = animal;
    if (records.has(kind)) return;
    const m = ctx.getTransform();
    if (m.a < 0.78) return;
    const u = m.e + 2 * x * m.a,
      v = m.f + 2 * y * m.d;
    if (u < 15 * m.a || u > ctx.canvas.width - 15 * m.a || v < 26 * m.d || v > ctx.canvas.height - 6 * m.d)
      return;
    const bounds = map.getBoundingClientRect();
    const hit = document.elementFromPoint(bounds.left + u, bounds.top + v - 6 * m.d);
    if (!hit || !map.contains(hit) || tools.contains(hit)) return;
    const time = [Math.floor(hour), Math.floor(hour * 60) % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
    const first = read(demo).get(kind) ?? time;
    records.set(kind, first);
    try {
      localStorage.setItem(key(demo, kind), first);
    } catch {
      /* Memory only in private mode. */
    }
    render();
  };
}

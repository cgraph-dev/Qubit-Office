import { groupProjects, type ProjectSize } from '../../../../shared/projects';
import { tr } from '../../../../shared/i18n';
import {
  drawStreet,
  streetBuildings,
  streetWidth,
  STREET_H,
  type StreetHit,
} from '../../world/projects/street';
import { parseProjectSizes } from '../project-city';
import type { UiContext } from '../context';

export function district(ctx: UiContext, dialog: HTMLDialogElement, quiet: HTMLInputElement) {
  const street = document.createElement('div'),
    canvas = document.createElement('canvas'),
    list = document.createElement('div');
  street.className = 'town-district';
  street.hidden = true;
  street.append(canvas, list);
  dialog.append(street);
  canvas.height = STREET_H;
  canvas.setAttribute('aria-label', tr('Cidade dos projetos'));
  const hint = document.createElement('p');
  hint.textContent = tr(
    'Um prédio por projeto: mais commits, mais andares. Cada janela acesa é uma sessão. Clique num prédio para ver só as salas dele.',
  );
  street.prepend(hint);
  let sizes: ProjectSize[] = [],
    hits: StreetHit[] = [],
    key = '',
    timer = 0,
    tick = 0;
  function enter(root: string | null) {
    ctx.world.setProject?.(root);
    dialog.close();
  }
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect(),
      x = ((e.clientX - b.left) * canvas.width) / b.width,
      y = ((e.clientY - b.top) * canvas.height) / b.height;
    const hit = hits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (hit) enter(hit.root);
  };
  function draw() {
    const buildings = streetBuildings(groupProjects(ctx.store.snapshot ?? { rooms: [], agents: [] }), sizes);
    const next = JSON.stringify(buildings);
    if (next !== key) {
      key = next;
      list.replaceChildren();
      for (const b of buildings) {
        const btn = document.createElement('button');
        btn.textContent = b.name + ' · ' + b.windows.length;
        btn.title = b.root;
        btn.onclick = () => enter(b.root);
        list.append(btn);
      }
      const all = document.createElement('button');
      all.textContent = tr('Todos os projetos');
      all.onclick = () => enter(null);
      list.append(all);
    }
    const w = streetWidth(buildings, Math.max(384, Math.floor(street.clientWidth / 2)));
    if (canvas.width !== w) canvas.width = w;
    hits = drawStreet(canvas.getContext('2d')!, buildings, {
      hover: null,
      tick: quiet.checked ? 0 : tick++,
      selected: ctx.world.getProject?.() ?? null,
      accent: '#76e3ca',
    });
  }
  function hide() {
    clearInterval(timer);
    street.hidden = true;
  }
  return {
    hide,
    show() {
      hide();
      street.hidden = false;
      draw();
      timer = window.setInterval(draw, 250);
      if (!ctx.store.mock)
        void fetch('/api/projects')
          .then((r) => (r.ok ? r.json() : null))
          .then((raw) => {
            sizes = parseProjectSizes(raw);
          })
          .catch(() => {
            sizes = [];
          });
    },
  };
}

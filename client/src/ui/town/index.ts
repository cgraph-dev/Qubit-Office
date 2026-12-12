import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';
import { trail } from './effects';
import { paint, stops } from './scene';
import './town.css';
import { cityMap } from './map';
import { business } from './business';

export function openTown(ctx: UiContext) {
  if (document.querySelector('dialog.town')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'town';
  const title = tr('Cidade Qubit');
  dialog.setAttribute('aria-label', title);
  const group = (parent: HTMLElement, tag = 'div') => {
    const el = document.createElement(tag);
    parent.append(el);
    return el;
  };
  const button = (parent: HTMLElement, label: string, click: () => void) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.onclick = click;
    parent.append(el);
    return el;
  };
  const header = group(dialog, 'header');
  const heading = group(header, 'strong');
  heading.textContent = title;
  button(header, tr('Voltar ao escritório'), () => dialog.close());
  const nav = group(dialog, 'nav'),
    places = group(dialog, 'section');
  const stage = document.createElement('canvas');
  stage.width = 384;
  stage.height = 224;
  stage.setAttribute('role', 'img');
  dialog.append(stage);
  const canvas = stage.getContext('2d');
  if (!canvas) return;
  const foot = group(dialog, 'footer'),
    name = group(foot, 'span');
  const open = button(foot, tr('Abrir agente'), () => {
    if (agentId && eligible()?.id === agentId) {
      dialog.close();
      ctx.select({ type: 'agent', id: agentId }, { focus: true });
    }
  });
  const action = button(foot, '', () => {
    start = performance.now();
    update();
  });
  const prefs = group(dialog, 'aside');
  const hint = group(prefs, 'small');
  hint.textContent = tr('Animação local · sem executar tarefas');
  const label = group(prefs, 'label'),
    check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  label.append(check, tr('Movimento reduzido'));
  const names = [
    tr('Café da praça'),
    tr('Praça central'),
    tr('Quadra de basquete'),
    tr('Zoológico'),
    tr('Bosque dos vaga-lumes'),
    tr('Caverna de cristal'),
    tr('Castelo assombrado'),
    tr('Cemitério'),
    tr('Masmorra'),
    tr('Praia'),
    tr('Piscina'),
    tr('Marina'),
    tr('Parque'),
    tr('Jardins'),
    tr('Fazenda'),
  ];
  let football = false;
  let index = 0,
    start = -Infinity,
    agentId: string | undefined,
    timer = 0;
  function eligible() {
    if (ctx.store.replaying) return undefined;
    const agents =
      ctx.store.snapshot?.agents.filter(
        (a) => a.status === 'idle' && !ctx.dismissed.has(a.id) && !a.background,
      ) ?? [];
    const selected = ctx.selection();
    return (
      agents.find((a) => a.id === agentId) ??
      agents.find((a) => selected?.type === 'agent' && a.id === selected.id) ??
      agents[0]
    );
  }
  function update() {
    clearTimeout(timer);
    if (!dialog.open || local.hidden) return;
    const a = eligible();
    if (agentId !== a?.id) {
      start = -Infinity;
      agentId = a?.id;
    }
    const text = a?.name ?? tr('Visitante local');
    if (name.textContent !== text) name.textContent = text;
    open.hidden = !a;
    const now = performance.now(),
      elapsed = (now - start) / 1000;
    paint(
      canvas!,
      stops[index],
      check.checked ? 0 : now / 1000,
      index === 2
        ? check.checked
          ? elapsed < 2
            ? 4
            : 1.6
          : Number.isFinite(elapsed)
            ? elapsed
            : now / 1000
        : check.checked
          ? elapsed < 2
            ? 0.26
            : Infinity
          : elapsed,
      a,
      football,
      index === 2 && !ctx.store.replaying
        ? ctx.store.snapshot?.agents.find(
            (b) => b.id !== a?.id && b.status === 'idle' && !b.background && !ctx.dismissed.has(b.id),
          )
        : undefined,
    );
    timer = window.setTimeout(update, check.checked || document.hidden ? 500 : 1000 / 24);
  }
  const work = business(ctx, dialog, check);
  const local = group(dialog, 'div');
  dialog.insertBefore(local, stage);
  local.append(stage, foot);
  let focus: HTMLButtonElement | undefined;
  const back = button(header, title, overview);
  const activities = button(header, tr('Atividades'), () => show(index));
  const offices = button(header, tr('Escritórios'), () =>
    football ? visit('football', tr('Campo de futebol'), true) : visit(stops[index], names[index], true),
  );
  let { map, buttons, dispose } = cityMap(dialog, visit, ctx, check);
  const instruction = group(dialog, 'p');
  instruction.className = 'town-help';
  instruction.textContent = tr(
    'Clique no chão para andar. Arraste para explorar. Entre na torre para abrir o Qubit Office.',
  );
  function mode(view: 'map' | 'office' | 'activity') {
    clearTimeout(timer);
    work.hide();
    dialog.classList.toggle('overview', view === 'map');
    map.hidden = instruction.hidden = view !== 'map';
    local.hidden = nav.hidden = places.hidden = offices.hidden = hint.hidden = view !== 'activity';
    prefs.hidden = view === 'map';
    back.hidden = view === 'map';
    activities.hidden = view === 'activity';
    dialog.scrollTop = 0;
  }
  function overview() {
    mode('map');
    heading.textContent = title;
    focus?.focus({ preventScroll: true });
  }
  function visit(id: string, name: string, office = false) {
    if (id === 'classic' || id === 'harbor') {
      dispose();
      ({ map, buttons, dispose } = cityMap(dialog, visit, ctx, check, id === 'classic'));
      dialog.insertBefore(map, instruction);
      focus = undefined;
      overview();
      return;
    }
    if (id === 'tower') {
      dialog.close();
      return;
    }
    focus = buttons.find((b) => b.dataset.place === id);
    if (id === 'football' && !office) {
      show(2, true);
      return;
    }
    const i = stops.findIndex((s) => s === id);
    if (
      i >= 0 &&
      !office &&
      (i >= 9 || ['court', 'square', 'zoo', 'forest', 'cave', 'cemetery', 'dungeon'].includes(id))
    ) {
      show(i);
      return;
    }
    if (i >= 0) index = i;
    mode('office');
    heading.textContent = name;
    activities.hidden = i < 0;
    work.show(id, name);
    back.focus({ preventScroll: true });
  }
  function show(i: number, pitch = false) {
    football = pitch;
    stage.height = i === 2 ? 304 : 224;
    mode('activity');
    heading.textContent = pitch ? tr('Campo de futebol') : names[i];
    offices.hidden = false;
    index = i;
    start = -Infinity;
    stage.setAttribute('aria-label', heading.textContent);
    action.textContent = [
      tr('Tomar café'),
      tr('Jogar moeda'),
      pitch ? tr('Chutar ao gol') : tr('Arremessar'),
      tr('Alimentar pinguins'),
      tr('Chamar vaga-lumes'),
      tr('Iluminar cristais'),
      tr('Ativar portal'),
      tr('Chamar o fantasma'),
      tr('Abrir a grade'),
      tr('Sacar a bola'),
      tr('Nadar'),
      tr('Navegar'),
      tr('Passear pelo parque'),
      tr('Regar flores'),
      tr('Colher frutas'),
    ][i];
    for (const [j, el] of [...places.children].entries()) {
      el.textContent = pitch && j === 2 ? tr('Campo de futebol') : names[i - (i % 3) + j];
      el.setAttribute('aria-pressed', String(j === i % 3));
    }
    for (const [j, el] of [...nav.children].entries())
      el.setAttribute('aria-pressed', String(j === Math.floor(i / 3)));
    update();
  }
  const tabs = [tr('Centro urbano'), tr('Natureza'), tr('Além'), tr('Litoral'), tr('Passeios')].map((s, j) =>
    button(nav, s, () => {
      if (!check.checked) trail(tabs[Math.floor(index / 3)], tabs[j]);
      show(j * 3);
    }),
  );
  for (let j = 0; j < 3; j++) button(places, '', () => show(index - (index % 3) + j, football && j === 2));
  stage.onclick = () => action.click();
  dialog.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape' && map.hidden) {
      e.preventDefault();
      overview();
    }
  };
  dialog.oncancel = (e) => {
    if (map.hidden) {
      e.preventDefault();
      overview();
    }
  };
  check.onchange = update;
  dialog.onclose = () => {
    clearTimeout(timer);
    dispose();
    dialog.remove();
  };
  ctx.root.append(dialog);
  overview();
  dialog.showModal();
}

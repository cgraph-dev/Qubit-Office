import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';
import { trail } from './effects';
import { paint, stops } from './scene';
import './town.css';
import { business } from './business';

export function openTown(ctx: UiContext) {
  if (document.querySelector('dialog.town')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'town';
  const title = tr('Cidade local · prévia');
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
  group(header, 'strong').textContent = title;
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
  ];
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
      check.checked ? (elapsed < 2 ? 0.26 : Infinity) : elapsed,
      a,
    );
    timer = window.setTimeout(update, check.checked || document.hidden ? 500 : 1000 / 24);
  }
  const work = business(ctx, dialog, check);
  const local = group(dialog, 'div');
  dialog.insertBefore(local, stage);
  local.append(stage, foot);
  const offices = button(header, tr('Escritórios'), () => {
    if (local.hidden) {
      show(index);
      return;
    }
    hint.hidden = true;
    local.hidden = true;
    clearTimeout(timer);
    offices.textContent = tr('Voltar ao local');
    work.show(stops[index], names[index]);
  });
  const hotel = button(header, tr('Hotel'), () => {
    hint.hidden = true;
    local.hidden = true;
    clearTimeout(timer);
    offices.textContent = tr('Voltar ao local');
    work.show('hotel', tr('Hotel'));
    hotel.setAttribute('aria-pressed', 'true');
  });
  function show(i: number) {
    work.hide();
    hint.hidden = false;
    local.hidden = false;
    offices.textContent = tr('Escritórios');
    hotel.setAttribute('aria-pressed', 'false');
    index = i;
    start = -Infinity;
    stage.setAttribute('aria-label', names[i]);
    action.textContent = [
      tr('Tomar café'),
      tr('Jogar moeda'),
      tr('Arremessar'),
      tr('Alimentar pinguins'),
      tr('Chamar vaga-lumes'),
      tr('Iluminar cristais'),
      tr('Ativar portal'),
      tr('Chamar o fantasma'),
      tr('Abrir a grade'),
    ][i];
    for (const [j, el] of [...places.children].entries()) {
      el.textContent = names[i - (i % 3) + j];
      el.setAttribute('aria-pressed', String(j === i % 3));
    }
    for (const [j, el] of [...nav.children].entries())
      el.setAttribute('aria-pressed', String(j === Math.floor(i / 3)));
    update();
  }
  const tabs = [tr('Centro urbano'), tr('Natureza'), tr('Além')].map((s, j) =>
    button(nav, s, () => {
      if (!check.checked) trail(tabs[Math.floor(index / 3)], tabs[j]);
      show(j * 3);
    }),
  );
  for (let j = 0; j < 3; j++) button(places, '', () => show(index - (index % 3) + j));
  stage.onclick = () => action.click();
  dialog.onkeydown = (e) => e.stopPropagation();
  check.onchange = update;
  dialog.onclose = () => {
    clearTimeout(timer);
    dialog.remove();
  };
  ctx.root.append(dialog);
  dialog.showModal();
  show(0);
}

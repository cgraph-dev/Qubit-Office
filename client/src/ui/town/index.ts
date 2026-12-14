import { missionControl } from './mission';
import { zooTour } from './excursions';
import { sceneAt, beachAt } from './idle';
import { zooActions, habitatAt } from './zoo';
import { beachVisit } from './beachVisit';
import { isService } from './serviceBay';
import { exchange } from './dialogue';
import { roomRoster, visitors } from './presence';
import { roomView } from './roomView';
import { cityPulse } from '../feedback';
import { officeBlock } from './block';
import { encounters } from './encounter';
import { district } from './skyline';
import { perform, timing } from './performances';
import { repertoire, type Cue } from './repertoire';
import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';

import { paint, stops } from './scene';
import './town.css';
import { cityMap } from './map';
import { business } from './business';

export function openTown(ctx: UiContext) {
  const existing = ctx.root.querySelector<HTMLDialogElement>('dialog.town.overview[open]');
  if (existing) {
    const returnMap = existing.querySelector<HTMLButtonElement>('[data-harbor]');
    if (returnMap) returnMap.click();
    else existing.close();
    return;
  }
  if (ctx.root.querySelector('dialog.town')) return;
  openHarbor(ctx);
}
function openHarbor(ctx: UiContext) {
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
  let enteringBlock = false;
  const destinations = document.createElement('select');
  destinations.className = 'town-destinations';
  destinations.setAttribute('aria-label', tr('Destinos'));
  destinations.add(new Option(tr('Destinos'), ''));
  header.append(destinations);
  const street = button(header, tr('Rua da sede'), () => {
    enteringBlock = true;
    dialog.close();
  });
  street.dataset.hqStreet = '';
  const hq = button(header, tr('Voltar ao escritório'), () => dialog.close());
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
  const battle = encounters(foot, check, update);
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
  let zooChoice = 0;
  let football = false;
  let index = 0,
    start = -Infinity,
    agentId: string | undefined,
    timer = 0;
  function present() {
    if (ctx.store.replaying || (!ctx.store.mock && ctx.store.connection !== 'open')) return [];
    return visitors(ctx.store.snapshot?.agents ?? [], occupants(venue), ctx.dismissed);
  }
  function eligible() {
    const agents = present();
    return agents.find((a) => a.id === agentId) ?? agents[0];
  }
  const catalog = repertoire();
  let venue = '',
    venueTitle = '',
    cue: Cue | undefined,
    partners = '';
  const options = group(foot);
  options.className = 'town-cues';
  let score = -1,
    challengeStart = 0,
    lastHit = 0;
  const challenge = button(foot, tr('Jogar no ritmo'), () => {
    const now = performance.now();
    if (score === -1 || score === 3) {
      challengeStart = now;
      score = 0;
      lastHit = 0;
    } else if (now - lastHit >= 300) {
      lastHit = now;
      const hit = timing((now - challengeStart) / 1000, check.checked).hit;
      score = hit ? score + 1 : Math.max(0, score - 1);
      ctx.citySound?.(score === 3 ? 'reward' : hit ? 'sparkle' : 'tap');
      if (hit && !check.checked) {
        const rect = stage.getBoundingClientRect();
        cityPulse(stage, rect.left + rect.width / 2, rect.top + rect.height / 2, score === 3);
      }
    }
    update();
  });
  challenge.dataset.challenge = '';
  function update() {
    clearTimeout(timer);
    if (!dialog.open || local.hidden) return;
    const visitor = eligible();
    const live = visitor && !check.checked ? visitAt(venue, visitor.id) : undefined;
    if (venue === 'beach' && !cue) beach.follow(live ? beachAt(live.age, visitor!.seed).action : undefined);
    const awareness = beach.awareness() && !live;
    if (!cue && venue === 'beach') action.hidden = awareness || !!live;
    if (cue || venue === 'zoo') options.hidden = !!live;
    name.hidden = awareness;
    const a = awareness ? undefined : visitor;
    if (!awareness && agentId !== a?.id) {
      start = a ? performance.now() : -Infinity;
      agentId = a?.id;
    }
    const text = a?.name ?? tr('Visitante local');
    if (name.textContent !== text) name.textContent = text;
    open.hidden = !a;
    const now = performance.now();
    let elapsed = live?.age ?? (now - start) / 1000;
    if (live && !cue && venue === 'zoo') {
      const scene = zooTour(live.age);
      zooChoice = scene?.index ?? -1;
      elapsed = scene?.elapsed ?? 4;
      for (const [i, b] of Array.from(options.children).entries())
        b.setAttribute('aria-pressed', String(i === zooChoice));
    }
    if (!live && !cue && !check.checked && elapsed >= 9) start = now;
    if (cue) {
      const team = present()
        .filter((b) => b.id !== a?.id)
        .slice(0, 2);
      const key = [a?.id, ...team.map((b) => b.id)].join('|');
      if (key !== partners) {
        partners = key;
        score = -1;
        start = now;
      }
      const cast = a ? [a, ...team] : [];
      let dt = (now - start) / 1000;
      const choices = catalog.filter((item) => item[0] === venue);
      if (live) {
        const scene = sceneAt(live.age, choices.length, live.duration);
        cue = choices[scene.index];
        dt = scene.elapsed;
        score = -1;
      } else if (dt >= 10 && !check.checked && score === -1) {
        cue = choices[(choices.indexOf(cue) + 1) % choices.length];
        start = now;
        dt = 0;
      }
      const message =
        venue === 'vice'
          ? cue[4] === 'deal'
            ? tr('Transação simulada. Você não sabe o que há no pacote.')
            : tr('Você recusou a oferta e saiu com um amigo.')
          : venue === 'cabaret'
            ? cue[4] === 'dance'
              ? tr('O ingresso paga pelo show. Não toque na artista nem a filme sem permissão.')
              : tr('Insistir em sexo depois de uma recusa é assédio. Respeite o não e dê espaço.')
            : venue === 'redstreet'
              ? cue[4] === 'talk'
                ? tr(
                    'Pagar por sexo não compra consentimento. Qualquer pessoa pode parar a qualquer momento.',
                  )
                : tr(
                    'Alguém retém seus documentos ou ameaça você para obrigar você a fazer sexo? Procure apoio em segurança.',
                  )
              : ctx.prefs.bubbles === 'none' || check.checked
                ? ''
                : exchange(venue, dt, cue[4]);
      if (insight.textContent !== message) insight.textContent = message;
      // Keep space for the pause after a line so the camera never jumps.
      const scripted = ctx.prefs.bubbles !== 'none' && !check.checked && !!exchange(venue, 0, cue[4]);
      insight.hidden = !message && !scripted;
      insight.style.visibility = scripted && !message ? 'hidden' : '';
      for (const b of options.children) b.setAttribute('aria-pressed', String(b.textContent === cue[5]));
      challenge.hidden = !!live || !['cave', 'dungeon', 'pool', 'marina', 'beach', 'arcade'].includes(venue);
      const seconds = (now - challengeStart) / 1000;
      const playTime = score >= 0 ? 1.55 + score * 1.51 : check.checked ? 4 : dt;
      perform(canvas!, cue, check.checked ? 0 : now / 1000, playTime, cast);
      if (!challenge.hidden) {
        const label =
          score < 0
            ? tr('Jogar no ritmo')
            : score === 3
              ? tr('Conseguiu!') + ' 3/3'
              : tr('Toque no verde') + ' ' + score + '/3';
        if (challenge.textContent !== label) challenge.textContent = label;
        if (score >= 0 && score < 3) {
          const { position } = timing(seconds, check.checked);
          canvas!.fillStyle = '#261e38';
          canvas!.fillRect(112, 188, 160, 14);
          canvas!.fillStyle = '#32c895';
          canvas!.fillRect(112 + 160 * 0.32, 190, 160 * 0.36, 10);
          canvas!.fillStyle = '#fff4bc';
          canvas!.fillRect(110 + 160 * position, 186, 4, 18);
        }
      }
    } else {
      const speak = ctx.prefs.bubbles !== 'none' && !check.checked;
      const beachLine = beach.message();
      const line = beachLine || (speak ? exchange(venue, elapsed) : '');
      insight.hidden = !beachLine && (!speak || !exchange(venue, 0));
      insight.style.visibility = line ? '' : 'hidden';
      if (insight.textContent !== line) insight.textContent = line;
      paint(
        canvas!,
        stops[index],
        check.checked ? 0 : now / 1000,
        stops[index] === 'zoo' && check.checked ? 2 : index === 2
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
            : Number.isFinite(elapsed)
              ? elapsed
              : (now / 1000) % 9,
        a,
        football,
        index === 2 || venue === 'beach' ? present().find((b) => b.id !== a?.id) : undefined,
        zooChoice,
      );
      if (venue === 'beach' && !live) beach.draw(canvas!, now, check.checked);
    }
    battle.draw(canvas!, now);
    timer = window.setTimeout(update, check.checked || document.hidden ? 500 : 1000 / 24);
  }
  const work = business(ctx, dialog, check, present);
  const local = group(dialog, 'div');
  local.className = 'town-play';
  dialog.insertBefore(local, stage);
  const insight = group(local, 'p');
  insight.className = 'town-awareness';
  local.append(roomView(stage), insight, foot);
  const notice = document.createElement('dialog');
  notice.className = 'town-advisory';
  const topic = group(notice, 'strong');
  topic.id = 'town-age-title';
  notice.setAttribute('aria-labelledby', topic.id);
  const warning = group(notice, 'p');
  const adultNotice = tr(
    'Apenas para adultos. Estas cenas abordam striptease, prostituição, assédio e exploração sexual.',
  );
  const leave = button(notice, tr('Voltar'), () => notice.close());
  leave.autofocus = true;
  const confirmAge = button(notice, tr('Tenho 18 anos ou mais'), () => {});
  notice.onkeydown = (e) => e.stopPropagation();
  ctx.root.append(notice);
  const beach = beachVisit(foot, (title, message, confirm) => {
    topic.textContent = title;
    warning.textContent = message;
    confirmAge.onclick = () => {
      notice.close();
      confirm();
    };
    notice.showModal();
  }, update);

  let focus: HTMLButtonElement | undefined;
  const back = button(header, '← ' + tr('Voltar à cidade'), overview);
  back.dataset.cityBack = '';
  header.prepend(back);
  const activities = button(header, tr('Atividades'), () => show(index, football));
  const offices = button(header, tr('Escritórios'), openOffice);
  function openOffice() {
    mode('native');
    heading.textContent = venueTitle;
    work.native(venue, venueTitle);
    back.focus({ preventScroll: true });
  }
  const desks = button(header, tr('Mesas de trabalho'), () => {
    enterSite(venue, venueTitle, true);
    work.inspect();
  });
  desks.dataset.desks = '';
  offices.dataset.offices = '';
  const explore = button(header, tr('Explorar'), playVenue);
  explore.dataset.explore = '';
  function playVenue() {
    mode('activity');
    explore.hidden = action.hidden = true;
    options.hidden = false;
    stage.height = 224;
    stage.setAttribute('aria-label', venueTitle);
    heading.textContent = venueTitle;
    const choices = catalog.filter((item) => item[0] === venue);
    options.replaceChildren();
    for (const choice of choices) {
      const b = button(options, choice[5], () => {
        score = -1;
        ctx.citySound?.('arcade');
        cue = choice;
        start = performance.now();
        update();
      });
      b.dataset.cue = choice[4];
    }
    cue = venue === 'vice' ? choices[1] : choices[0];
    start = performance.now();
    back.focus({ preventScroll: true });
    update();
  }
  let { map, buttons, dispose, occupants, visitAt, allowVisit } = cityMap(dialog, visit, ctx, check, work.rooms);
  // Resolve the current button at selection time, including after switching maps.
  const districts: [string, string][] = [
    [
      tr('Centro e finanças'),
      'tower market exchange brokerage bank tech square restaurant cafe pingpong arcade',
    ],
    [tr('Distrito cívico'), 'hall hotel hospital police school football suburb'],
    [tr('Parque oeste'), 'forest park zoo pool court station theatre'],
    [tr('Serra e vale'), 'cave homes castle dungeon cemetery garden farm'],
    [tr('Orla sul'), 'port marina beach prison fire depot'],
    [tr('Bairros do aeroporto'), 'airport trailers base borough'],
    [tr('Avenida neon e ilhas'), 'cinema studio alley cabaret redstreet vice island'],
  ];
  const remaining = new Map(buttons.map((b) => [b.dataset.place!, b.textContent!]));
  for (const [name, ids] of districts) {
    const group = document.createElement('optgroup');
    group.label = name;
    for (const id of ids
      .split(' ')
      .filter((id) => remaining.has(id))
      .sort((a, b) => remaining.get(a)!.localeCompare(remaining.get(b)!))) {
      group.append(new Option(remaining.get(id)!, id));
      remaining.delete(id);
    }
    if (group.childElementCount) destinations.append(group);
  }
  for (const [id, label] of remaining) destinations.add(new Option(label, id));
  destinations.onchange = () => {
    const site = buttons.find((b) => b.dataset.place === destinations.value);
    destinations.value = '';
    site?.click();
  };
  const instruction = group(dialog, 'p');
  instruction.className = 'town-help';
  instruction.textContent = tr(
    'Clique no chão para andar. Arraste para explorar. Entre na torre para abrir o Qubit City.',
  );
  // The map shares the Office shell. Only entered scenes own the full viewport.
  const skyline = district(ctx, dialog, check);
  const projects = button(header, tr('Cidade dos projetos'), () => {
    mode('district');
    heading.textContent = projects.textContent;
    skyline.show();
    back.focus();
  });
  projects.dataset.projects = '';
  const roster = roomRoster(dialog, header, present, work.assigned, (id) => {
    dialog.close();
    ctx.select({ type: 'agent', id }, { focus: true });
  });
  const mission = button(header, tr('Central de operações'), () => {
    const places = new Map(buttons.map(b => [b.dataset.place!, b.textContent!]));
    missionControl(ctx, work.rooms, places, id => {
      enterSite(id, places.get(id)!, true);
      work.inspect();
    }, id => {
      dialog.close();
      ctx.select({ type: 'agent', id }, { focus: true });
    });
  });
  mission.dataset.mission = '';
  mission.hidden = true;
  let switches = 0;
  function mode(view: 'map' | 'office' | 'activity' | 'district' | 'native') {
    mission.hidden = venue !== 'hall' || view === 'map';
    beach.hide();
    insight.removeAttribute('aria-live');
    battle.hide();
    skyline.hide();
    destinations.hidden = street.hidden = projects.hidden = view !== 'map';
    clearTimeout(timer);
    work.hide();
    roster.show(view === 'activity' || view === 'native');
    score = -1;
    challenge.hidden = true;
    insight.hidden = true;
    insight.style.visibility = '';
    cue = undefined;
    options.hidden = true;
    action.hidden = false;
    explore.hidden = view === 'map' || view === 'district';
    dialog.classList.toggle('overview', view === 'map');
    map.hidden = instruction.hidden = view !== 'map';
    dialog.classList.toggle('scene', view !== 'map');
    hq.hidden = view !== 'map';
    local.hidden = hint.hidden = view !== 'activity';
    offices.hidden = view !== 'activity' && view !== 'office';
    desks.hidden = view !== 'native' && view !== 'activity';
    prefs.hidden = view === 'map';
    back.hidden = view === 'map';
    activities.hidden = true;
    if (dialog.open && dialog.matches(':modal') !== (view !== 'map')) {
      switches++;
      dialog.close();
      if (view === 'map') dialog.show();
      else dialog.showModal();
    }
    ctx.world.setCovered?.(true);
    dialog.scrollTop = 0;
  }
  function overview() {
    mode('map');
    heading.textContent = title;
    if (focus) {
      focus.dataset.returning = '';
      focus.focus({ preventScroll: true });
      delete focus.dataset.returning;
    }
  }
  function visit(id: string, name: string, office = false) {
    if (
      (id === 'cabaret' || id === 'redstreet' || id === 'vice') &&
      !(office && venue === id && !local.hidden)
    ) {
      warning.textContent =
        id === 'vice'
          ? tr('Apenas para adultos. Mercado fictício de drogas. Nenhuma compra real.')
          : adultNotice;
      topic.textContent = name;
      confirmAge.onclick = () => {
        notice.close();
        allowVisit(id, name);
        enterSite(id, name, office);
      };
      notice.showModal();
      return;
    }
    enterSite(id, name, office);
  }
  function enterSite(id: string, name: string, office: boolean) {
    if (id === 'classic' || id === 'harbor') {
      dispose();
      ({ map, buttons, dispose, occupants, visitAt, allowVisit } = cityMap(
        dialog,
        visit,
        ctx,
        check,
        work.rooms,
        id === 'classic',
      ));
      dialog.insertBefore(map, instruction);
      focus = undefined;
      overview();
      return;
    }
    if (id === 'tower') {
      dialog.close();
      return;
    }
    ctx.citySound?.('door');
    agentId = occupants(id).values().next().value;
    venue = id;
    venueTitle = name;
    focus = buttons.find((b) => b.dataset.place === id);
    if (!office && ['tech', 'studio', 'hall', 'bank', 'exchange', 'brokerage'].includes(id)) {
      openOffice();
      return;
    }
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
    football = id === 'football';
    if (i >= 0) index = i;
    else if (football) index = 2;
    if (
      !office &&
      !isService(id) &&
      !['hotel', 'restaurant', 'cinema', 'theatre', 'cafe', 'station'].includes(id)
    ) {
      playVenue();
      return;
    }
    mode('office');
    heading.textContent = name;
    activities.hidden = i < 0 && !football;
    work.show(id, name);
    roster.show(true);
    back.focus({ preventScroll: true });
  }
  function show(i: number, pitch = false) {
    football = pitch;
    stage.height = i === 2 ? 304 : 224;
    mode('activity');
    if (stops[i] === 'cave' || stops[i] === 'dungeon') battle.show(stops[i] === 'cave');
    heading.textContent = pitch ? tr('Campo de futebol') : names[i];
    offices.hidden = false;
    index = i;
    start = performance.now();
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
    back.focus({ preventScroll: true });
    if (stops[i] === 'zoo') {
      zooChoice = 0;
      action.hidden = true;
      options.hidden = false;
      options.replaceChildren();
      for (const [id, label] of zooActions().entries()) {
        const b = button(options, label, () => {
          zooChoice = id;
          start = performance.now();
          for (const entry of options.children) entry.setAttribute('aria-pressed', String(entry === b));
          update();
        });
        b.setAttribute('aria-pressed', String(id === zooChoice));
      }
    }
    if (stops[i] === 'beach') {
      insight.setAttribute('aria-live', 'polite');
      beach.show();
    } else update();
  }
  stage.onclick = (e) => {
    if (!cue) {
      if (venue === 'zoo') {
        const id = habitatAt(e.offsetX * stage.width / stage.clientWidth, e.offsetY * stage.height / stage.clientHeight);
        (options.children[id] as HTMLButtonElement).click();
        return;
      }
      if (
        venue === 'beach' &&
        beach.tap(e.offsetX * stage.width / stage.clientWidth, e.offsetY * stage.height / stage.clientHeight)
      ) return;
      action.click();
      return;
    }
    const k = Math.min(stage.clientWidth / stage.width, stage.clientHeight / stage.height);
    const dx = e.offsetX - stage.clientWidth / 2;
    if (
      Math.abs(dx) > (k * stage.width) / 2 ||
      Math.abs(e.offsetY - stage.clientHeight / 2) > (k * stage.height) / 2
    )
      return;
    if (score >= 0) {
      challenge.click();
      return;
    }
    const i = dx > 0 ? options.children.length - 1 : 0;
    (options.children[i] as HTMLButtonElement).click();
  };
  dialog.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape' && map.querySelector(':popover-open')) return;
    if (e.key === 'Escape' && !map.hidden) {
      dialog.close();
      return;
    }
    if (e.key === 'Escape' && map.hidden) {
      e.preventDefault();
      if (!roster.back() && !work.back()) overview();
    }
  };
  dialog.oncancel = (e) => {
    if (map.hidden) {
      e.preventDefault();
      if (!roster.back() && !work.back()) overview();
    }
  };
  check.onchange = update;
  dialog.onclose = () => {
    if (switches) {
      switches--;
      return;
    }
    clearTimeout(timer);
    work.hide();
    ctx.world.setCovered?.(false);
    roster.show(false);
    dispose();
    skyline.hide();
    battle.dispose();
    notice.remove();
    dialog.remove();
    if (enteringBlock) officeBlock(ctx, () => openHarbor(ctx));
  };
  ctx.root.append(dialog);
  overview();
  dialog.show();
}

import { roomWalker } from './walker';
import type { visitorEditor } from './visitor';
import { services } from './serviceDesks';
import { verticalNav, paintDeck } from './vertical';
import { cityAmbient } from './weather';
import { civicDirectory, ensureFloors, floorAssignments, floorVisitors } from './floors';
import { bindAgentButton } from './agentButton';
import { mainSessions } from './signals';
import { venueWorld } from './venueWorld';
import { serviceCue } from './serviceBay';
import type { AgentInfo } from '../../../../shared/types';
import { roomView } from './roomView';
import { lounge } from './lounge';
import { repertoire } from './repertoire';
import { palettes } from './performances';
import { loungeSeats, loungeTurns } from './loungeSeats';
import { deskAt, workroom, journey, type Routine } from './routes';
import { trail } from './effects';
import { tr } from '../../../../shared/i18n';
import { access } from '../../net/access';
import { MessageComposer } from '../composer';
import type { UiContext } from '../context';
import { aggregateTasks, statusLabel } from '../model';
import { safeLocalStorage } from '../prefs';
import { localRooms, syncProjects, assign, restore, room, session, type Rooms } from './desks';
import { desks, interior } from './interior';

const composers = new WeakMap<UiContext, MessageComposer>();
export function business(
  ctx: UiContext,
  dialog: HTMLDialogElement,
  motion: HTMLInputElement,
  sceneGuests: () => AgentInfo[],
  enteringVenue: (id: string) => boolean,
  identity: ReturnType<typeof visitorEditor>["identity"],
) {
  const storage = access().remote ? null : safeLocalStorage(),
    key = 'qubit-office:workrooms:v1' + (ctx.store.mock ? ':demo' : '');
  let rooms: Rooms = new Map(),
    raw: string | null = null,
    damaged = false;
  try {
    raw = storage?.getItem(key) ?? null;
    rooms = restore(raw);
  } catch {
    damaged = true;
  }
  const native = document.createElement('canvas');
  native.hidden = true;
  native.className = 'town-native';
  dialog.append(native);
  const office = venueWorld(ctx, native, sceneGuests, rooms, enteringVenue);
  const visitors = () => sceneGuests().filter(a => !a.id.startsWith("resident/"));
  const catalog = repertoire();
  let theme: (typeof catalog)[number] = catalog[0];
  const root = document.createElement('div');
  root.className = 'town-work';
  root.hidden = true;
  dialog.append(root);
  function add<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement = root, text = '') {
    const e = document.createElement(tag);
    e.textContent = text;
    parent.append(e);
    return e;
  }
  function btn(parent: HTMLElement, label: string, fn: () => void) {
    const e = add('button', parent, label);
    e.onclick = fn;
    return e;
  }
  const line = () => add('div');
  const header = line(),
    title = add('strong', header),
    list = add('select', header);
  list.setAttribute('aria-label', tr('Sala de trabalho'));
  const create = add('form'),
    input = add('input', create);
  input.placeholder = tr('Nome do novo escritório');
  input.setAttribute('aria-label', input.placeholder);
  input.maxLength = 60;
  input.required = true;
  add('button', create, tr('Criar escritório'));
  const stage = add('canvas');
  stage.width = 384;
  stage.height = 160;
  const walker = roomWalker(stage, motion);
  const actions = line();
  actions.className = 'town-actions';
  const player = add('small', actions);
  const keys: Routine[] = ['coffee', 'snack', 'show', 'wash', 'water', 'sit', 'read'];
  const choices = [
    tr('Pausa para café'),
    tr('Fazer um lanche'),
    tr('Assistir à ópera'),
    tr('Ir ao banheiro'),
    tr('Beber água'),
    tr('Sentar-se'),
    tr('Lendo'),
  ];
  const row = line(),
    buttons = desks.map((_, i) =>
      btn(row, '', () => {
        selected = i;
        refresh();
      }),
    );
  const controls = line(),
    pick = add('select', controls);
  pick.setAttribute('aria-label', tr('Agente nesta mesa'));
  const open = add('button', controls, tr('Abrir agente'));
  const term = add('button', controls, tr('Abrir o terminal'));
  const info = add('p');
  info.className = 'town-info';
  const composer = composers.get(ctx) ?? new MessageComposer(ctx, 'town');
  composers.set(ctx, composer);
  composer.el.classList.add('ui-msg--drawer');
  root.append(composer.el);
  const remember = add('label');
  const retain = add('input', remember);
  retain.type = 'checkbox';
  retain.checked = composer.keepDeskText;
  retain.onchange = () => {
    composer.keepDeskText = retain.checked;
    retain.checked = composer.keepDeskText;
  };
  remember.append(tr('Guardar rascunhos de texto nesta aba até fechá-la'));
  const tabs = line(),
    labels = [tr('Ideias'), tr('Plano de trabalho'), tr('Relatórios')];
  const notebook = labels.map((label, j) =>
    btn(tabs, label, () => {
      if (!motion.checked) trail(notebook[page], notebook[j]);
      page = j;
      loadNote();
    }),
  );
  tabs.className = 'town-actions';
  const report = add('div');
  const totals = add('p', report),
    tasks = add('ul', report);
  report.className = 'town-info';
  const notes = add('textarea');
  notes.rows = 3;
  notes.maxLength = 12000;
  const bottom = line(),
    saved = add('small', bottom);
  saved.setAttribute('role', 'status');
  const draft = btn(bottom, tr('Preparar mensagem'), () => {
    const a = currentAgent();
    if (!a || !composer.ready) return;
    const text = [title.textContent, list.selectedOptions[0].text, labels[page], notes.value].join('\n');
    if (!composer.prepareDraft(a.id, text))
      saved.textContent = tr('Verifique o rascunho existente ou reduza o texto.');
  });
  const deskView = document.createElement('div');
  deskView.className = 'town-desk-ui';
  deskView.hidden = true;
  const closeDesk = btn(deskView, '← ' + tr('Voltar à sala'), back);
  for (const el of [...root.children]) if (el !== stage && el !== actions) deskView.append(el);
  const scene = add('div');
  scene.className = 'town-room';
  scene.append(roomView(stage), actions);
  const toolbar = add('div', scene);
  toolbar.className = 'town-room-tools';
  const inspect = btn(toolbar, tr('Mesas de trabalho'), () => {
    scene.hidden = true;
    deskView.hidden = false;
    closeDesk.focus();
  });
  let deck = '';
  const bookmarks = new Map<string, { selected: number; page: number; token: string }>();
  const lift = verticalNav(list, key => {
    if (!deck) bookmarks.set(list.value, { selected, page, token: here().desks[selected] });
    ctx.citySound?.('elevator');
    if (key === 'basement' || key === 'roof') {
      deck = key;
      automatic = undefined;
      toolbar.hidden = true;
      stage.height = 336;
      stage.setAttribute('aria-label', lift.label());
      draw();
    } else {
      list.value = key;
      enter(true);
    }
  });
  scene.insertBefore(lift.panel, toolbar);
  toolbar.append(actions);
  root.append(deskView);
  const dismiss=btn(root,'Close work desks',()=>hide(true));
  dismiss.className='close-work-desks';
  root.prepend(dismiss);
  function back() {
    if (root.hidden) return false;
    if (deskView.hidden){
      if(lift.back())return true;
      hide(true);
      return true;
    }
    deskView.hidden = true;
    scene.hidden = false;
    inspect.focus({ preventScroll: true });
    return true;
  }
  let deskRow = workroom();
  let place = '',
    selected = 0,
    page = 0,
    signature = '',
    timer = 0;
  let assignments = new Map<string, string>();
  const here = () => rooms.get(list.value)!;
  const live = () => mainSessions(ctx);
  function currentAgent() {
    const id = here().desks[selected];
    return live().find((a) => session(a) === id && id === pick.value);
  }
  function canTerminal(qubit: boolean) {
    return (
      !!ctx.terminals?.available &&
      access().terminal &&
      (!qubit || (!access().remote && !!ctx.store.snapshot?.meta.terminal))
    );
  }
  bindAgentButton(open, () => currentAgent() && pick.value, token => launch(false, token));
  bindAgentButton(term, () => currentAgent() && pick.value, token => launch(true, token));
  function launch(terminal: boolean, token: string) {
    const a = currentAgent();
    if (!a || session(a) !== token || (terminal && !canTerminal(a.provider === 'qubit'))) return;
    dialog.close();
    ctx.select({ type: 'agent', id: a.id }, { focus: true });
    if (terminal) ctx.terminals?.open(a.id);
  }
  let unsaved = false;
  function save() {
    office.invalidate();
    try {
      if (!storage || damaged || storage.getItem(key) !== raw) throw Error();
      const next = JSON.stringify(localRooms(rooms));
      storage.setItem(key, next);
      raw = next;
      unsaved = false;
      saved.textContent = tr('Salvo neste navegador');
    } catch {
      unsaved = true;
      saved.textContent = tr('Não foi possível salvar. Copie suas notas antes de sair.');
    }
  }
  function loadNote() {
    notebook.forEach((b, j) => b.setAttribute('aria-pressed', String(j === page)));
    notes.value = here().notes[page];
    notes.setAttribute('aria-label', labels[page]);
    notes.placeholder = [
      tr('Perguntas, hipóteses e oportunidades'),
      tr('Objetivo, responsável, prazo e orçamento'),
      tr('Resultados, evidências e próximos passos'),
    ][page];
    report.hidden = page !== 2;
    if (page === 2) refresh();
    draft.disabled = !notes.value.trim();
  }
  notes.oninput = () => {
    here().notes[page] = notes.value;
    draft.disabled = !notes.value.trim();
    save();
  };
  function attendance(guests: AgentInfo[]) {
    return JSON.stringify(guests.map(a => [session(a), a.roomId, a.name]));
  }
  function projectFloors() {
    const present = visitors();
    guestKey = attendance(present);
    const names = new Map((ctx.store.snapshot?.rooms ?? []).map((r) => [r.id, r.name]));
    syncProjects(rooms, place, present, names);
    assignments = floorAssignments(rooms, place);
    const prefix = 'live:' + place + '/';
    const options = new Map(Array.from(list.options, (o) => [o.value, o]));
    for (const [k, r] of rooms) {
      if (!k.startsWith(prefix)) continue;
      if (r.desks.some(Boolean) || r.notes.some(Boolean) || list.value === k) {
        const option = options.get(k);
        const label = '● ' + r.title;
        if (!option) list.add(new Option(label, k));
        else if (option.text !== label) option.text = label;
      } else {
        options.get(k)?.remove();
        rooms.delete(k);
      }
    }
  }
  function refresh() {
    if (root.hidden || !dialog.open) return;
    projectFloors();
    lift.sync();
    pick.disabled = list.value.startsWith('live:');
    const roster = live(),
      agents = here().desks.map((id) => roster.find((a) => session(a) === id));
    const newSig = JSON.stringify(roster.map((a) => [session(a), a.name, a.roomId]).concat([here().desks]));
    if (signature !== newSig) {
      signature = newSig;
      pick.replaceChildren(new Option(tr('Mesa livre'), ''));
      for (const a of roster) {
        const project = ctx.store.snapshot?.rooms.find((r) => r.id === a.roomId)?.name;
        pick.add(
          new Option([a.name, a.provider ?? 'claude', project].filter(Boolean).join(' · '), session(a)),
        );
      }
      for (const id of here().desks)
        if (id && !roster.some((a) => session(a) === id)) pick.add(new Option(tr('Sessão indisponível'), id));
    }
    pick.value = here().desks[selected];
    buttons.forEach((b, j) => {
      const a = agents[j];
      b.textContent =
        j +
        1 +
        ' · ' +
        (a
          ? a.name + ' · ' + statusLabel(a.status)
          : here().desks[j]
            ? tr('Sessão indisponível')
            : tr('Mesa livre'));
      b.setAttribute('aria-pressed', String(j === selected));
    });
    const a = agents[selected];
    open.hidden = !a;
    term.hidden = !a || !canTerminal(a.provider === 'qubit');
    info.textContent = a
      ? [a.model, a.activity?.text ?? a.waitingFor ?? statusLabel(a.status)].filter(Boolean).join(' · ')
      : tr('Selecione uma sessão para trabalhar aqui.');
    composer.el.hidden = composer.render(a) === 'off';
    remember.hidden = !composer.ready || access().remote;
    draft.hidden = !composer.ready;
    const active = agents.flatMap((a) => (a ? [a] : [])),
      progress = aggregateTasks(active);
    totals.textContent = tr('Ao vivo · {0} agentes · {1}/{2} tarefas concluídas · {3} em andamento', [
      active.length,
      progress.completed,
      progress.total,
      progress.inProgress,
    ]);
    if (page === 2) {
      tasks.replaceChildren();
      for (const member of active) {
        for (const task of member.tasks) {
          const marker = task.status === 'completed' ? '✓' : task.status === 'in_progress' ? '▶' : '○';
          add('li', tasks, marker + ' ' + member.name + ' · ' + task.title);
        }
      }
    }
    draw();
  }
  const seating = loungeSeats();
  let guestKey = '';
  let automatic: { play: ReturnType<typeof journey>; action: Routine; start: number; id: string; desk: number; column?: number } | undefined;
  const turns = loungeTurns();
  function draw() {
    const c = stage.getContext('2d');
    if (!c) return;
    walker.enter(deck ? 'deck' : actions.hidden ? 'office' : 'desks', identity, place + '/' + list.value + '/' + deck + '/' + stage.height, deskRow);
    if (deck) {
      paintDeck(c, deck === 'roof', motion.checked ? 0 : performance.now() / 1000,
        cityAmbient(ctx.prefs.daylight).night, place);
      walker.draw(c);
      return;
    }
    const floor = [0, 1, 2].findIndex((_, i) => (i > 0 || place === 'hotel') && list.value === place + ':' + i);
    const roster = floorVisitors(visitors(), place, list.value, assignments),
      agents = here().desks.map((id) => roster.find((a) => session(a) === id));
    const a = agents[selected],
      id = here().desks[selected];
    const now = performance.now();
    if (motion.checked || actions.hidden) automatic = undefined;
    const onFloor = roster;
    const unassigned = onFloor.filter(g => !agents.some(desk => desk?.id === g.id));
    const seats = seating.sync(list.value, place, unassigned.map(g => g.id));
    const waiting = seating.standing;
    const queue = unassigned.filter(g => !seats.has(g.id) && !waiting.has(g.id));
    const available = onFloor.filter(g => seats.has(g.id) || waiting.has(g.id) || agents.some(d => d?.id === g.id));
    turns.sync(available.map(g => g.id));
    if (
      automatic &&
      (!available.some((g) => g.id === automatic?.id) ||
        automatic.desk !== agents.findIndex(g => g?.id === automatic?.id) ||
        automatic.column !== seats.get(automatic.id) ||
        !automatic.play(now - automatic.start))
    ) {
      turns.finish(automatic.id);
      automatic = undefined;
    }
    if (!automatic && !motion.checked && !actions.hidden && available.length) {
      const next = turns.first();
      const guest = available.find(g => g.id === next)!;
      const desk = agents.findIndex((g) => g?.id === guest.id);
      const routine = keys.filter(
        (key) => key !== 'show' || !['hotel', 'restaurant', 'cafe'].includes(place),
      );
      // Rotate the host and the routine independently for groups of any size.
      const round = turns.round(guest.id);
      const action = routine[((guest.seed >>> 0) + round) % routine.length];
      automatic = {
        id: guest.id,
        action,
        start: now,
        desk,
        column: seats.get(guest.id),
        play: journey(seating.home(guest.id, desk), action, seats.has(guest.id), desk, deskRow),
      };
    }
    const actor = automatic ? onFloor.find((g) => g.id === automatic?.id) : a;
    const active = automatic;
    const step = active?.play(now - active.start);
    if (!actions.hidden) {
      const current =
        automatic && actor
          ? actor.name + ' · ' + choices[keys.indexOf(automatic.action)]
          : (a?.name ?? (id ? tr('Sessão indisponível') : tr('Sem visitantes')));
      const status = queue.length ? current + ' · ' + tr('Aguardando na fila') + ' · ' + queue.length : current;
      const names = queue.map(g => g.name).join(', ');
      if (player.title !== names) player.title = names;
      if (player.textContent !== status) player.textContent = status;
    }
    const t = motion.checked ? 0 : now;
    const behindDesk = step && active && active.desk >= 0 && step.y * 16 + 175 <= 106;
    interior(
      c,
      agents.map((a) => (active && a && a.id === actor?.id && !motion.checked ? undefined : a)),
      selected,
      floor < 0 ? 3 : floor,
      t,
      floor < 0 ? palettes[theme[1]] : undefined,
      behindDesk && actor ? { desk: active.desk, actor, x: step.x * 16 + 8, y: step.y * 16 + 175, dir: step.dir } : undefined,
      deskRow,
    );
    if (!actions.hidden) {
      const guests = unassigned.filter(guest => guest.id !== active?.id && (seats.has(guest.id) || waiting.has(guest.id)));
      lounge(
        c,
        place,
        t,
        motion.checked || behindDesk ? null : (step ?? null),
        active?.action,
        actor,
        theme,
        guests,
        keys[2] === 'service',
        seats,
        waiting,
        !motion.checked && ctx.prefs.bubbles !== 'none',
        ctx.prefs.bubbles === 'all',
      );
    }
    const targets=deskRow.filter((_,i)=>agents[i] && (motion.checked||agents[i]?.id!==active?.id));
    if(step && actor && !motion.checked)targets.push({x:step.x*16+8,y:step.y*16+175});
    walker.draw(c,targets);
  }
  function enter(navigating = false) {
    deskRow = workroom(place);
    deck = '';
    toolbar.hidden = false;
    if (!navigating) lift.reset();
    automatic = undefined;
    turns.clear();
    const section = civicDirectory().find(s => list.value === s.place + ':' + s.level);
    const site = catalog.find(cue => cue[0] === place && (!section || section.action === cue[4]));
    if (site) theme = site;
    actions.hidden = !site;
    const service = list.value === place + ':0' ? serviceCue(place, catalog) : undefined;
    keys[2] = service ? 'service' : 'show';
    choices[2] = service
      ? service[5]
      : place === 'cinema'
        ? tr('Cinema')
        : place === 'theatre'
          ? tr('Assistir à ópera')
          : tr('Ver a apresentação');
    stage.height = actions.hidden ? 160 : 336;
    const prior = navigating && bookmarks.get(list.value);
    const valid = prior && prior.token === here().desks[prior.selected] ? prior : undefined;
    selected = valid?.selected ?? 0;
    page = valid?.page ?? 0;
    signature = '';
    stage.setAttribute('aria-label', list.selectedOptions[0].text);
    loadNote();
    refresh();
  }
  list.onchange = () => enter();
  pick.onchange = () => {
    if (pick.disabled) return;
    if (pick.value && !live().some((a) => session(a) === pick.value)) {
      refresh();
      return;
    }
    assign(rooms, list.value, selected, pick.value);
    save();
    refresh();
  };
  stage.onclick = (e) => {
    const scale = Math.min(stage.clientWidth / stage.width, stage.clientHeight / stage.height);
    const x = (e.offsetX - stage.clientWidth / 2) / scale + stage.width / 2,
      y = (e.offsetY - stage.clientHeight / 2) / scale + stage.height / 2;
    if (x < 0 || x >= stage.width || y < 0 || y >= stage.height) return;
    if (deck || y >= 160) return walker.go(x, y);
    const i = deskAt(deskRow, x, y);
    if (i >= 0) {
      buttons[i].click();
      inspect.click();
    } else walker.go(x, y);
  };
  function openDeskRoom(id:string,name:string) {
    if (!rooms.has(id)) {
      rooms.set(id,room(place,name));
      list.add(new Option(name,id));
      save();
    }
    list.value=id;
    enter();
  }

  function newOffice(name:string) {
    const id = place + ':custom:' + crypto.getRandomValues(new Uint32Array(4)).join('-');
    openDeskRoom(id,name);
  }
  create.onsubmit = (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return;
    const existing = [...list.options].find((o) => o.text === name);
    if (existing) openDeskRoom(existing.value,name);
    else newOffice(name);
    input.value = '';
  };
  const expand = btn(header,'+ 3 · '+tr('Mesas de trabalho'),()=>{
    const base = list.selectedOptions[0].text.replace(/ · #\d+$/, '').slice(0,50);
    const titles = new Set([...list.options].map(o=>o.text));
    let n=2;
    while (titles.has(base+' · #'+n)) n++;
    newOffice(base+' · #'+n);
  });
  expand.dataset.expandDesks='';

  function tick() {
    clearTimeout(timer);
    if (root.hidden || !dialog.open || document.hidden) return;
    if (attendance(visitors()) !== guestKey) refresh();
    else draw();
    timer = window.setTimeout(tick, motion.checked ? 1000 : !actions.hidden ? 50 : 150);
  }
  // Other tabs on this origin can create rooms and move reservations. Keep
  // this tab's visitors and active project seats, never replace an unsaved draft.
  function receive(event: StorageEvent) {
    if (!storage || event.storageArea !== storage || (event.key !== key && event.key !== null)) return;
    if (unsaved || damaged) return;
    try {
      // Read the latest value, as a second write may have overtaken the event.
      const current = storage.getItem(key);
      if (current === raw) return;
      const incoming = restore(current);
      for (const [k, r] of rooms) {
        if (k.startsWith('live:')) {
          const updated = incoming.get(k);
          if (updated) updated.desks = r.desks;
          else if (r.desks.some(Boolean) || list.value === k) {
            incoming.set(k, { ...r, notes: ['', '', ''] });
          }
        } else if (!r.title && !incoming.has(k)) incoming.set(k, room(r.place));
      }
      rooms.clear();
      for (const [k, r] of incoming) rooms.set(k, r);
      raw = current;
      office.invalidate();
      if (root.hidden || !list.options.length) return;
      const previous = list.value;
      // Clearing browser storage must not leave the active floor selector empty.
      ensureFloors(rooms, place);
      for (const option of [...list.options]) if (!rooms.has(option.value)) option.remove();
      const keys = new Set([...list.options].map((o) => o.value));
      for (const [k, r] of rooms) {
        if (r.place === place && r.title && !k.startsWith('live:') && !keys.has(k))
          list.add(new Option(r.title, k));
      }
      if (list.value !== previous) enter();
      else {
        if (notes.value !== here().notes[page]) loadNote();
        refresh();
      }
      saved.textContent = tr('Notas e mesas locais · sem envio automático');
    } catch {
      damaged = true;
      saved.textContent = tr('Não foi possível salvar. Copie suas notas antes de sair.');
    }
  }
  if (storage) window.addEventListener('storage', receive);
  const off = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
  function hide(keepWorld=false) {
    walker.reset();
    document.removeEventListener('visibilitychange', tick);
    automatic = undefined;
    bookmarks.clear();
    seating.clear();
    turns.clear();
    if(!keepWorld)office.hide();
    if (root.hidden) return;
    root.hidden = true;
    scene.hidden = false;
    deskView.hidden = true;
    clearTimeout(timer);
    composer.render(undefined);
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    walker.clear();
    hide();
    window.removeEventListener('storage', receive);
    off.forEach((f) => f());
  });
  return {
    hide,
    back,
    rooms,
    native: office.show,
    cast: office.cast,
    seats:office.seats,
    preferAssistant: office.preferAssistant,
    selectedVisitor: office.selected,
    present() {
      const guests = visitors();
      return root.hidden ? guests : deck ? [] : floorVisitors(guests, place, list.value, assignments);
    },
    roomDesks(id:string,title:string) {
      const prefix='venue/'+place;
      const key=id===prefix ? place+':0' : id.slice(prefix.length+1);
      const direct=id.startsWith(prefix) && [...list.options].some(o=>o.value===key);
      openDeskRoom(direct ? key : place+':custom:'+encodeURIComponent(id),
        title.slice(0,36)+' · '+tr('Escritório'));
      inspect.click();
    },
    inspectService(site: string) {
      const key = place + ':service:' + site;
      if (root.hidden || !rooms.has(key) || services[site]?.host !== place) return;
      list.value = key;
      enter();
      inspect.click();
    },
    inspect: (level?: number) => {
      if (level !== undefined) {
        const key = place + ':' + level;
        if (rooms.has(key)) {
          list.value = key;
          enter();
        }
      }
      inspect.click();
    },
    assigned() {
      if (root.hidden || !list.value) return [];
      return visitors().filter((a) => here().desks.includes(session(a)));
    },
    show(id: string, label: string, followed?: string) {
      place = id;
      title.textContent = services[id] ? label + ' · ' + services[id].label() : label;
      root.hidden = false;
      document.addEventListener('visibilitychange', tick);
      saved.textContent =
        damaged || unsaved
          ? tr('Não foi possível salvar. Copie suas notas antes de sair.')
          : tr('Notas e mesas locais · sem envio automático');
      list.replaceChildren();
      for (const floor of ensureFloors(rooms, place)) list.add(new Option(floor.name, floor.key));
      for (const [k, r] of rooms)
        if (r.place === place && r.title && !k.startsWith('live:')) list.add(new Option(r.title, k));
      projectFloors();
      const firstLive = Array.from(list.options).find(
        (o) => o.value.startsWith('live:') && rooms.get(o.value)?.desks.some(Boolean),
      );
      const guest = visitors().find(a => a.id === followed);
      const target = guest && assignments.get(session(guest));
      if (target && [...list.options].some(o => o.value === target)) list.value = target;
      else if (firstLive && place === 'tech') list.value = firstLive.value;
      enter();
      if (guest && target === list.value) {
        selected = Math.max(0, here().desks.indexOf(session(guest)));
        refresh();
      }
      tick();
    },
  };
}

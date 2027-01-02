import { venueKeys } from './venueWorld';
import {sceneLines} from '../../world/render/officeBubble';
import {fairground} from '../../art/town/greenway';
import { cityTeam } from './city-team';
import { activityPlan, activityTiles, type Footprint } from './walkways';
import { roomWalker } from './walker';
import { services } from './serviceDesks';
import { connected } from './signals';
import { aquatics } from './aquatics';
import { visitorHits } from './visitorHits';
import type { AgentInfo } from '../../../../shared/types';
import { session as visitorSession } from './desks';
import { trailAt } from './fantasyRoute';
import { paintTrail } from './fantasy';
import { councilNote } from './councilNote';
import { bindAgentButton } from './agentButton';
import { stopLine } from './yardBreak';
import { zooActions } from './zoo';
import { coffeeLabel, paintCafe } from './cafeFloor';
import { matchSeed, courtLine, finalWhistle, lockerAt, matchAt } from './match';
import { sports } from './sports';
import { arenaTime, doorwayShade, galleryAt, vaultDuration } from './vaultRoute';
import { galleryRemark, galleryTitle, paintGallery } from './vaultGallery';
import { conversations } from './conversation';
import { catchLabel } from './fishing';
import { cityAmbient } from './weather';
import { missionControl } from './mission';
import { zooTour } from './excursions';
import { beachAt, beachDuration, volleyDuration } from './idle';
import { beachMessage } from './beachVisit';
import { hasWorkrooms, programme, stayLength, venueSequence } from './venueLife';
import { hash32 } from '../../../../shared/hash';
import { exchange } from './dialogue';
import { roomRoster, visitors } from './presence';
import { roomView } from './roomView';
import { officeBlock } from './block';
import { encounters } from './encounter';
import { district } from './skyline';
import { perform } from './performances';
import { repertoire } from './repertoire';
import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';

import { paint, stops } from './scene';
import './town.css';
import { cityMap, prepareMap } from './map';
import { business } from './business';

const returningToOffice = new WeakMap<UiContext, () => void>();

export async function openTown(ctx: UiContext) {
  const resume = returningToOffice.get(ctx);
  if (resume) return resume();
  const existing = ctx.root.querySelector<HTMLDialogElement>('dialog.town:is(.overview,.native-view)[open]');
  if (existing) {
    const returnMap = existing.querySelector<HTMLButtonElement>('[data-harbor]');
    if (returnMap) returnMap.click();
    else if (!existing.classList.contains('overview')) existing.dispatchEvent(new Event('city-map'));
    return;
  }
  if (ctx.root.querySelector('dialog.town')) return;
  if (ctx.root.hasAttribute('data-preparing-map')) return;
  ctx.root.setAttribute('data-preparing-map','');
  ctx.world.setSuspended?.(true);
  try {
    const prepared = await prepareMap(ctx);
    if (!ctx.root.isConnected || ctx.root.querySelector('dialog.town')) {
      prepared?.disposeForest();
      return;
    }
    openHarbor(ctx, prepared);
  } finally {
    ctx.root.removeAttribute('data-preparing-map');
    ctx.invalidate();
  }
}
function openHarbor(ctx: UiContext, prepared?: Awaited<ReturnType<typeof prepareMap>>) {
  const dialog = document.createElement('dialog');
  dialog.className = 'town';
  dialog.addEventListener('contextmenu',e=>{
    if(dialog.classList.contains('scene') && !(e.target as Element).closest('input,textarea,[contenteditable]')) e.preventDefault();
  });
  const title = tr('Cidade Qubit');
  dialog.setAttribute('aria-label', title);
  const group = (parent: HTMLElement, tag = 'div') => {
    const el = document.createElement(tag);
    parent.append(el);
    return el;
  };
  const button = (parent: HTMLElement, label: string, click: (() => void) | null) => {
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
  const open = button(foot, tr('Abrir agente'), null);
  let displayedSession: string | undefined;
  function showAgent(a?: AgentInfo) {
    displayedSession = a && visitorSession(a);
    open.hidden = !a;
    const action = a?.id.startsWith('resident/') ? tr('Visitante') : tr('Abrir agente');
    if (open.textContent !== action) open.textContent = action;
    const label = a ? action + ' · ' + a.name : tr('Abrir agente');
    if (open.getAttribute('aria-label') !== label) open.setAttribute('aria-label', label);
  }
  function inspectSession(token: string) {
    const guest = [...present(),...work.cast()].find(a => visitorSession(a) === token) ??
      (!local.hidden && ['pool','beach'].includes(venue) ? resort().guests.get(venue)?.find(a => visitorSession(a) === token) : undefined);
    if (!dialog.open || !guest || (local.hidden && work.selectedVisitor() !== guest.id)) return;
    if (guest.id.startsWith('resident/')||guest.id.startsWith('venue-host/')) return team?.select(guest.id);
    inspectAgent(guest.id);
  }
  bindAgentButton(open, () => displayedSession, inspectSession);
  const prefs = group(dialog, 'aside');
  const hint = group(prefs, 'small');
  hint.textContent = tr('Animação local · sem executar tarefas');
  const label = group(prefs, 'label'),
    check = document.createElement('input');
  check.type = 'checkbox';
  const walker = roomWalker(stage, check);
  const hits = visitorHits(stage, inspectSession, walker.go);
  stage.addEventListener('scene-pick',event=>{
    const {x,y}=(event as CustomEvent).detail;
    if(hits.inspectAt(x,y))event.preventDefault();
  });
  const osMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion() {
    check.disabled = osMotion.matches;
    check.checked = osMotion.matches;
    try { check.checked ||= localStorage.getItem('city.reduce') === '1'; } catch { /* private mode */ }
  }
  syncMotion();
  osMotion.addEventListener('change', syncMotion);
  check.addEventListener('change', () => {
    try { localStorage.setItem('city.reduce', check.checked ? '1' : '0'); } catch { /* session only */ }
  });
  label.append(check, tr('Movimento reduzido'));
  const battle = encounters(foot, check);
  let lastChime = '';
  let agentId: string | undefined,
    timer = 0;
  let team:ReturnType<typeof cityTeam>|undefined;
  function present() {
    const staff=connected(ctx)?visitors(ctx.store.snapshot?.agents??[],occupants(venue),ctx.dismissed):[];
    const people=staff.length?staff:localGuests(venue);
    if(!team)return people;
    const hired=[...team.assigned.values()].filter(m=>m.office===venue && (m.id.startsWith('resident/')||m.id.startsWith('venue-host/')));
    const saved=hired.map(m=>({...team!.profile(m),role:m.role,roomId:'venue/'+venue}));
    return [...team.agents(venue),...saved,...people.filter(a=>!team?.placement(a))];
  }
  const catalog = repertoire();
  let venue = '',
    venueTitle = '';
  let choices = catalog.slice();
  let primary = -1;
  const showTimes=new Map<string,number>();
  function startScene(id:string){
    const key='office.scene.start.'+id;
    const now=performance.now();
    try{
      const saved=Number(localStorage.getItem(key));
      if(saved>0&&saved<=Date.now())return now-(Date.now()-saved);
      localStorage.setItem(key,String(Date.now()));
    }catch{/* Fall back to the open city session. */}
    return now;
  }
  let entered = 0;
  function update() {
    clearTimeout(timer);
    if (!dialog.open || local.hidden || document.hidden) return;
    sceneLines.set(stage,[]);
    const guests=present();
    const here=guests.length ? guests : work.cast();
    const a = here.find((candidate) => candidate.id === agentId) ?? here[0];
    const now = performance.now();
    if (!showTimes.has(venue)) showTimes.set(venue,startScene(venue));
    entered=showTimes.get(venue)!;
    agentId = a?.id;
    const live = a && visitAt(venue, a.id);
    const vault = venue === 'cave' || venue === 'dungeon';
    const duration = live?.duration ?? (vault ? vaultDuration : venue === 'zoo' ? 32 : venue === 'beach' ? beachDuration : stayLength(venue, 9 * choices.length));
    const clock = !a ? 0 : check.checked ? 3 : (now - entered) / 1000;
    const game = live?.match;
    const age = !a ? 0 : live && (game || vault) ? live.age : check.checked ? 3 : (live?.age ?? clock % duration);
    const phase = venue === 'beach' && age < volleyDuration ? {index:-1,elapsed:age} : game ? {index: age < lockerAt ? -1 : 0, elapsed: age < lockerAt ? age : age - lockerAt} : programme(venue, age, duration, choices) ?? venueSequence(
      age,
      duration,
      primary >= 0,
      choices.length,
      live?.visit ?? Math.floor(clock / duration),
      hash32(venue),
    );
    // A frozen clock cannot reach the second scene on a dedicated waterfront stage.
    const stillCatch = check.checked && (venue === 'marina' || venue === 'beach')
      ? choices.find(choice => choice[4] === 'fish')
      : undefined;
    const tour = venue === 'zoo' && a ? zooTour(age) : undefined;
    const habitatLabel = tour?.index !== undefined ? zooActions()[tour.index] : '';
    const session = venue === 'hall' && a ? councilAt() : undefined;
    const pair = session?.speakers.map(id => here.find(guest => guest.id === id));
    const board = session && a && session.speakers.includes(a.id) && pair?.[0] && pair[1]
      ? { cast: [pair[0], pair[1]], elapsed: check.checked ? 3 : session.elapsed } : undefined;
    const cue = board ? choices[0] : tour ? undefined : stillCatch ?? choices[phase.index];
    const gallery = vault && !cue && a
      ? galleryAt(a.seed + Math.floor((live?.visit ?? 0) / 2), venue === 'cave', phase.elapsed, duration)
      : undefined;
    const others = here.filter((b) => b.id !== agentId);
    const time = check.checked ? 0 : now / 1000;
    const trail = trailAt(venue, cue?.[4], live?.visit ?? Math.floor(clock / duration), phase.elapsed, duration, check.checked, !!others.length);
    const bell = trail?.room === 'chapel' && trail.contact > 0;
    const note = trail?.room === 'notes' && trail.p >= .32 && trail.p < .6;
    const chime = a && (bell || note) ? a.id + '/' + trail.room : '';
    if (chime && chime !== lastChime && !check.checked && !ctx.store.replaying && !document.hidden)
      ctx.citySound?.(bell ? 'elevator' : 'sparkle');
    lastChime = chime;
    const fishing = cue?.[4] === 'fish' || cue?.[4] === 'release';
    const hour = cityAmbient(ctx.prefs.daylight).hour;
    const football = venue === 'football';
    const match = game && matchAt(age, football, matchSeed(game));
    const score = match && game?.partner ? tr('Ouro {0} · Azul {1}', match.score) : '';
    const coffee = venue === 'cafe' ? here.flatMap(agent => {
      const current = visitAt(venue, agent.id);
      if (!current?.coffee) return [];
      return [{ agent, trip: current.coffee, age: check.checked ? 10 : current.age }];
    }) : [];
    const selectedGuest = coffee.find(g => g.agent.id === agentId);
    const text = !a ? tr('Sem visitantes') : [a.name, score, habitatLabel,
      board ? tr('Reunião na prefeitura') + ' · ' + board.cast.map(g => g.name).join(' + ') :
      selectedGuest ? coffeeLabel(selectedGuest.trip, selectedGuest.age) : trail?.title ?? (gallery ? galleryTitle(gallery) : cue?.[5]), fishing ? catchLabel(venue, hour) : ''].filter(Boolean).join(' · ');
    if (name.textContent !== text) name.textContent = text;
    if(!dialog.classList.contains('native-view')) showAgent(a);
    const height = !cue && primary === 2 ? 304 : 224;
    if (stage.height !== height) stage.height = height;
    const activity = board ? 'council' : selectedGuest ? (selectedGuest.age < 8 ? 'brew' : selectedGuest.age < 23 ? 'tea' : 'return')
      : gallery?.theme ?? cue?.[4] ?? venue;
    if (stage.dataset.present !== String(here.length)) stage.dataset.present = String(here.length);
    if (stage.dataset.activity !== activity) stage.dataset.activity = activity;
    // Anchor to the rendered actor, including moving performers. Paint after
    // foreground scenery and clipping, and keep advisory text in the footer.
    const speak = !!a && ctx.prefs.bubbles !== 'none' && !check.checked;
    const heads: {x: number; y: number}[] = [];
    hits.frame();
    walker.begin();
    const participants = board?.cast ?? (a ? [a, ...others] : []);
    stage.dataset.cast = JSON.stringify(participants.map(person => person.id));
    stage.dataset.title = board ? tr('Reunião na prefeitura') : trail?.title ?? cue?.[5] ?? '';
    const mark = (index: number, x: number, y: number) => {
      heads[index] = { x, y };
      const guest = participants[index];
      if (guest) hits.mark(guest, x, y);
    };
    function bubble(elapsed: number, action = '', key?: string) {
      if (!a || !speak || !heads[0]) return;
      const line = others.length ? exchange(venue, elapsed, key) : '';
      const turn = elapsed < 4 ? 0 : 1;
      const speech = !!line && !!heads[turn] && (turn === 0 || others.length > 0);
      const head = heads[speech ? turn : 0];
      const text = speech ? line : action;
      if (!text || (!speech && elapsed > 3.4 && ctx.prefs.bubbles !== 'all')) return;
      const chat = conversations(canvas!, 1, 0, 0, stage.width, stage.height, true);
      const time = speech ? elapsed % 4 : elapsed;
      chat.add(text, head.x, head.y, speech, false, Math.min(1, time / .12, speech ? (4 - time) / .3 : 1));
      chat.paint();
    }
    let plan = venue;
    let sceneKey = venue + '/base/' + stage.height;
    let obstacles: Footprint[] | undefined;
    if(venue==='fair'){
      battle.hide();
      insight.hidden=true;
      const c=canvas!;
      c.save();
      const sky=c.createLinearGradient(0,0,0,146);
      sky.addColorStop(0,'#2b2350');sky.addColorStop(.6,'#a04772');sky.addColorStop(1,'#ffb96a');
      c.fillStyle=sky;c.fillRect(0,0,384,224);
      for(let i=0;i<38;i++){
        c.fillStyle=i%3?'#fff5cd':'#ffc4c0';
        c.fillRect((i*73)%384,7+(i*19)%72,2,2);
      }
      for(let i=0;i<29;i++){
        c.fillStyle=i%2?'#56385b':'#66415e';
        c.fillRect(14*i,95+(i*17)%40,14,60);
      }
      c.fillStyle='#be826a';c.fillRect(0,140,384,84);
      for(let i=0;i<7;i++){
        c.fillStyle='#8c5958';c.fillRect(0,140+i*13,384,1);
        for(let x=i%2*13;x<384;x+=26)c.fillRect(x,140+i*13,1,13);
      }
      c.translate(-202,205);c.scale(1.28,1.36);fairground(c,time);c.restore();
    }else if (venue === 'cafe' && (coffee.length || !a)) {
      battle.hide();
      insight.hidden = true;
      paintCafe(canvas!, coffee, time, speak, ctx.prefs.bubbles === 'all', hits.mark);
    } else if (game && match && !cue) {
      // Preserve physical slots even if the viewer selected the other agent
      // or one player left the court to resume work.
      const first = game.soloSide === 1 ? undefined : here.find(player => player.id === game.id);
      const second = here.find(player => player.id === (game.soloSide === 1 ? game.id : game.partner));
      const chat = conversations(canvas!, 1, 0, 0, stage.width, stage.height, speak);
      const resting = age >= finalWhistle;
      const rest = resting ? {seat:game.bench ?? 0, time:age-finalWhistle, friend:second} : undefined;
      sports(canvas!, football, age, first, second, 1, rest,
        (side,x,y) => chat.say(courtLine(venue,age,matchSeed(game)), side, x, y-29), 1, false, (id, x, y) => {
          const player = here.find(guest => guest.id === id);
          if (player) hits.mark(player, x, y - 28);
        }, matchSeed(game), !football && !game.partner && !game.soloSide);
      battle.hide();
      insight.hidden = true;
      chat.paint();
    } else if (gallery && a) {
      battle.hide();
      insight.hidden = true;
      paintGallery(canvas!, gallery, a, time);
      hits.mark(a, gallery.x, gallery.y - 28);
      if (speak && (ctx.prefs.bubbles === 'all' || gallery.y > 85)) {
        const chat = conversations(canvas!, 1, 0, 0, stage.width, stage.height, true);
        const talking = gallery.back ? (a.seed & 1) !== gallery.index : (a.seed & 1) === gallery.index;
        const caption = talking ? galleryRemark(gallery) : gallery.back ? tr('Voltando à entrada') : tr('Explorando · {0}', [galleryTitle(gallery)]);
        const alpha = Math.min(1, gallery.fraction * 12, (1 - gallery.fraction) * 12);
        chat.add(caption, gallery.x, gallery.y - 28, talking, false, alpha);
        chat.paint();
      }
    } else if (trail) {
      battle.hide();
      insight.hidden = true;
      paintTrail(canvas!, trail, time, a, others[0], cityAmbient(ctx.prefs.daylight).night, mark);
      bubble(phase.elapsed, trail.title, cue?.[4]);
    } else if (cue) {
      const dt = board?.elapsed ?? phase.elapsed;
      const script = board ? 'council' : cue[4];
      const message = !a ? '' :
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
                : !others.length ? '' : exchange(venue, dt, script);
      if (insight.textContent !== message) insight.textContent = message;
      // Keep space for the pause after a line so the camera never jumps.
      const scripted = speak && !!others.length && !!exchange(venue, 0, script);
      insight.hidden = !message && !scripted;
      insight.style.visibility = scripted && !message ? 'hidden' : '';
      plan = activityPlan(venue, cue);
      sceneKey = venue + '/' + cue[4] + '/' + stage.height + (board ? '/board' : '');
      if (walker.changed(sceneKey)) obstacles = [];
      perform(canvas!, cue, venue === 'cinema' && !check.checked ? age : time, fishing && check.checked ? 4 : dt, participants, hour, check.checked, mark, !!board, obstacles);
      if (!['movie', 'sing'].includes(cue[4]) || age < 11 || age > 157) bubble(dt, board ? tr('Reunião na prefeitura') : cue[5], script);
      battle.hide();
    } else {
      const elapsed = vault ? arenaTime(phase.elapsed) : phase.elapsed;
      const beachLine = venue === 'beach' && a ? beachMessage(beachAt(age, a.seed).action) : '';
      const line = beachLine || (speak && !tour && others.length ? exchange(venue, elapsed) : '');
      insight.hidden = !!tour || (!beachLine && (!speak || !others.length || !exchange(venue, 0)));
      insight.style.visibility = line ? '' : 'hidden';
      if (insight.textContent !== line) insight.textContent = line;

      const habitat = a ? (tour?.index ?? -1) : Math.floor(elapsed / 8) % 4;
      paint(
        canvas!,
        stops[primary],
        time,
        venue === 'zoo' ? (a ? (tour?.elapsed ?? 4) : elapsed % 8) : elapsed,
        a,
        venue === 'football',
        others[0],
        habitat,
        mark,
        vault ? arenaTime(duration - phase.elapsed) : undefined,
      );
      if (venue === 'pool' || venue === 'beach') {
        const { guests, clock } = resort();
        const cast = guests.get(venue) ?? [];
        aquatics(canvas!, venue, clock, cast, (id,x,y) => {
          const person = cast.find(a => a.id === id);
          if (person) hits.mark(person,x,y-21);
        }, speak);
      }
      if (a && (venue === 'cave' || venue === 'dungeon'))
        battle.draw(canvas!, now, venue === 'cave', elapsed, a?.id);
      else battle.hide();
      if (!tour) bubble(elapsed);
      else if (speak && heads[0] && tour.index !== undefined && tour.elapsed > 0.25 && tour.elapsed < 2.95) {
        const chat = conversations(canvas!, 1, 0, 0, stage.width, stage.height, true);
        chat.add(stopLine('zoo', tour.index), heads[0].x, heads[0].y, true);
        chat.paint();
      }
    }
    for (const line of sceneLines.get(stage) ?? []) {
      let nearest = Infinity;
      heads.forEach((head, index) => {
        const distance = Math.hypot(line.x - head.x, line.y - head.y);
        if (distance < nearest) {
          line.speaker = participants[index]?.id;
          nearest = distance;
        }
      });
    }
    // A programme can replace the entire floor, including the shoreline.
    if(!dialog.classList.contains('native-view')){
      walker.enter(plan, visitorIdentity, sceneKey, undefined, obstacles && activityTiles(plan, obstacles));
      walker.draw(canvas!);
    }
    if (vault && !cue && a && !check.checked) {
      const shade = doorwayShade(phase.elapsed, duration);
      if (shade > 0) {
        canvas!.save();
        canvas!.globalAlpha = shade;
        canvas!.fillStyle = '#18162e';
        canvas!.fillRect(0, 0, stage.width, stage.height);
        canvas!.restore();
      }
    }
    timer = window.setTimeout(update, check.checked ? 500 : 1000 / 24);
  }
  const work = business(ctx, dialog, check, present, id => !check.checked && arrivingAt(venue, id), () => visitorIdentity());
  const local = group(dialog, 'div');
  local.className = 'town-play';
  const floor=group(dialog,'main');
  floor.className='venue-floor';
  const worldSlot=group(floor);
  worldSlot.className='venue-world';
  worldSlot.append(dialog.querySelector('canvas.town-native')!);
  floor.append(local);
  const insight = group(local, 'p');
  insight.className = 'town-awareness';
  const minute = councilNote();
  prefs.append(minute);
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
  const practice = document.createElement('details');
  notice.append(practice);
  group(practice, 'summary').textContent = tr('Treino de intervenção');
  group(practice, 'p').textContent = tr('Uma cliente diz “não”. Um homem insiste em segui-la. O que você faz?');
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  button(practice, tr('Filmar e publicar'), () => {
    feedback.textContent = tr('Isso pode expor a cliente. Respeite a privacidade dela e peça ajuda à equipe.');
  });
  button(practice, tr('Pedir apoio à equipe'), () => {
    feedback.textContent = tr('A equipe interrompe a perseguição. Pergunte à cliente que ajuda ela quer e respeite a decisão dela.');
  });
  practice.append(feedback);
  const leave = button(notice, tr('Voltar'), () => notice.close());
  leave.autofocus = true;
  const confirmAge = button(notice, tr('Tenho 18 anos ou mais'), () => {});
  notice.onkeydown = (e) => e.stopPropagation();
  ctx.root.append(notice);
  let focus: HTMLButtonElement | undefined;
  const back = button(header, '← ' + tr('Voltar à cidade'), () => {
    overview();
  });
  back.dataset.cityBack = '';
  back.setAttribute('aria-keyshortcuts', 'Escape');
  heading.setAttribute('aria-live', 'polite');
  function breadcrumb(place: string) {
    heading.textContent = title + ' › ' + place;
    dialog.setAttribute('aria-label', heading.textContent);
  }
  header.prepend(back);
  const platforms = button(header, tr('Metrô'), () => {
    overview();
    rideMetro();
  });
  platforms.dataset.platforms = '';
  const offices = button(header, tr('Escritórios'), openOffice);
  dialog.addEventListener('venue-select', (event) => {
    const id = (event as CustomEvent<string>).detail;
    if (!id) return showAgent();
    const guest = present().find(a => a.id === id);
    if (id !== work.selectedVisitor() || !guest) return;
    agentId = id;
    showAgent(guest);
    if(id.startsWith('resident/')||id.startsWith('venue-host/')) team?.select(id);
    else inspectAgent(id);
  });
  function openOffice() {
    mode('native');
    breadcrumb(venueTitle);
    const hasStage=stops.some(id=>id===venue)||catalog.some(c=>c[0]===venue)||['football','fair','cave','dungeon','zoo','beach','pool','hall'].includes(venue);
    delete stage.dataset.cast;
    delete stage.dataset.activity;
    stage.dataset.wing=hasStage?venue:'';
    work.native(venue, venueTitle, agentId, visitorIdentity());
    team?.room(venue,true);
    agentId=work.selectedVisitor() ?? agentId;
    playVenue();
    name.textContent = venueTitle;
    showAgent(present().find(a => a.id === work.selectedVisitor()));
  }
  const desks = button(header, tr('Mesas de trabalho'), () => {
    enterSite(venue, venueTitle, true);
    work.inspect();
  });
  dialog.addEventListener('room-desks',event=>{
    const {id,title}=(event as CustomEvent<{id:string,title:string}>).detail;
    enterSite(venue,venueTitle,true);
    work.roomDesks(id,title);
  });
  const serviceDesk = button(header, '', () => {
    const service = services[venue];
    const host = buttons.find(b => b.dataset.place === service?.host);
    if (!host || !service || service.host === venue) return;
    const site = venue;
    enterSite(service.host, host.textContent!, true);
    work.inspectService(site);
  });
  serviceDesk.hidden = true;
  const lift = button(header, tr('Andares'), () => {
    enterSite(venue, venueTitle, true);
    dialog.querySelector<HTMLSelectElement>('.town-lift select')?.focus({ preventScroll: true });
  });
  lift.dataset.floors = '';
  desks.dataset.desks = '';
  offices.dataset.offices = '';
  // The door switches rooms. The people inside choose their own activities.

  // A passage changes the observer's room. Occupants and encounters stay local.
  const passage = button(header, '', () => {
    const target = buttons.find(b => b.dataset.place === passage.dataset.tunnel);
    if (!target || passage.hidden) return;
    enterSite(target.dataset.place!, target.textContent!, false);
    if (!check.checked) {
      const surface = dialog.querySelector("canvas.town-native:not([hidden])") ?? stage;
      surface.getAnimations().filter(a => a.id === "city-tunnel").forEach(a => a.cancel());
      surface.animate([
        { clipPath: 'circle(0% at 50% 56%)', filter: 'brightness(.3)' },
        { clipPath: 'circle(78% at 50% 56%)', filter: 'brightness(1)' },
      ], { id: "city-tunnel", duration: 460, easing: 'ease-out' });
    }
  });
  passage.hidden = true;
  function playVenue() {
    agentId = work.selectedVisitor() ?? agentId;
    entered = showTimes.get(venue) ?? startScene(venue);
    showTimes.set(venue,entered);
    stage.dataset.started=String(entered);
    primary = venue === 'football' ? 2 : stops.findIndex((s) => s === venue);
    choices = catalog.filter((c) => c[0] === venue);
    stage.dataset.program = String(choices.length);
    stage.setAttribute('aria-label', venueTitle);
    local.hidden=primary<0 && !choices.length && !['fair','cave','dungeon','zoo','beach','pool','hall'].includes(venue);
    dialog.classList.toggle('has-performance',!local.hidden);
    update();
  }
  let { map, buttons, walkRoute, dispose, occupants, arrivingAt, localGuests, rideMetro, visitorIdentity, resort, visitAt, councilAt, allowVisit, finishInOffice, resumeMap } = cityMap(
    dialog,
    visit,
    ctx,
    check,
    work.rooms, undefined, prepared,
  );
  // Resolve the current button at selection time, including after switching maps.
  const districts: [string, string][] = [
    [
      tr('Centro e finanças'),
      'tower market exchange brokerage bank tech square restaurant cafe pingpong arcade',
    ],
    [tr('Distrito cívico'), 'hall hotel hospital police suburb'],
    [tr('Parque oeste'), 'forest fair station theatre'],
    [tr('Serra e vale'), 'cave homes castle dungeon cemetery garden'],
    [tr('Orla sul'), 'port marina beach prison fire depot'],
    [tr('Bairros do aeroporto'), 'airport school football court pool park zoo farm trailers base borough'],
    [tr('Avenida neon e ilhas'), 'cinema studio alley cabaret redstreet vice island'],
  ];
  const remaining = new Map(buttons.map((b) => [b.dataset.place!, b.textContent!]));
  remaining.set('fair', tr('Parque de diversões'));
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
    if (destinations.value === 'fair') visit('fair', tr('Parque de diversões'));
    const site = buttons.find((b) => b.dataset.place === destinations.value);
    destinations.value = '';
    site?.click();
  };
  team=cityTeam(ctx,dialog,destinations,present,()=>[...work.cast(),...work.seats()],work.rooms,()=>desks.click(),id=>{
    if(id==='city')return overview();
    const target=Array.from(destinations.options).find(o=>o.value===id);
    if(target)visit(id,target.text);
  },(id,bike)=>{if(map.hidden)overview();return walkRoute(id,bike);});
  const instruction = group(dialog, 'p');
  instruction.className = 'town-help';
  instruction.textContent = tr(
    'Clique no chão para andar. Arraste para explorar. Entre na torre para abrir o Qubit City.',
  );
  // The map shares the Office shell. Only entered scenes own the full viewport.
  const skyline = district(ctx, dialog, check);
  const projects = button(header, tr('Cidade dos projetos'), () => {
    mode('district');
    breadcrumb(projects.textContent!);
    skyline.show();
    back.focus();
  });
  projects.dataset.projects = '';
  dialog.querySelector('.town-tools')?.append(street, projects);
  function inspectAgent(id: string) {
    if (!dialog.classList.contains('native-view')) dialog.close();
    ctx.select({ type: 'agent', id }, { focus: true });
  }
  const roster = roomRoster(dialog, header, work.present, work.assigned, id => {
    roster.back();
    const guest = present().find(a => a.id === id);
    if (guest?.id.startsWith('resident/')||guest?.id.startsWith('venue-host/')) return team?.select(guest.id);
    inspectAgent(id);
  });
  function openHQ(section:'assistant'|'departments'|'meeting'){
    if(section==='departments')team?.people();
    else team?.assistant(section==='meeting');
  }
  const island = button(header,tr('Caixa de entrada'),()=>team?.shared());
  const rosterToggle = header.querySelector<HTMLButtonElement>('[data-roster]')!;
  const guide=document.createElement('details');
  guide.className='venue-tools';
  const summary=document.createElement('summary');
  summary.textContent='Floor tools';
  guide.append(summary);
  team.floorTools(guide);
  const guideItems=[serviceDesk,desks,lift,platforms,passage,island,prefs];
  rosterToggle.hidden=true;
  dialog.addEventListener('island-object', e => {
    if (venue !== 'island' || !dialog.classList.contains('native-view')) return;
    switch ((e as CustomEvent<string>).detail) {
      case 'meeting': openHQ('meeting'); break;
      case 'ledger': openHQ('assistant'); break;
      case 'board': openHQ('departments'); break;

    }
  });
  const mission = button(header, tr('Central de operações'), () => {
    const places = new Map(buttons.map((b) => [b.dataset.place!, b.textContent!]));
    missionControl(
      ctx,
      work.rooms,
      places,
      (id, level) => {
        enterSite(id, places.get(id)!, true);
        work.inspect(level);
      },
      inspectAgent,
    );
  });
  mission.dataset.mission = '';
  mission.hidden = true;
  let switches = 0;
  function mode(view: 'map' | 'office' | 'activity' | 'district' | 'native') {
    hits.reset();
    walker.reset();
    showAgent();
    (view==='native'?guide:foot).append(open);
    open.removeAttribute('aria-label');
    passage.hidden = (view !== 'activity' && view !== 'native') || (venue !== 'cave' && venue !== 'dungeon');
    if (!passage.hidden) {
      passage.dataset.tunnel = venue === 'cave' ? 'dungeon' : 'cave';
      passage.textContent = tr('Túnel') + ' → ' + (venue === 'cave' ? tr('Masmorra') : tr('Caverna de cristal'));
    } else delete passage.dataset.tunnel;

    guide.open=false;
    island.hidden = view === 'map' || venue !== 'hall';
    mission.hidden = venue !== 'hall' || view === 'map';
    insight.removeAttribute('aria-live');
    battle.hide();
    skyline.hide();
    destinations.hidden = street.hidden = projects.hidden = view !== 'map';
    clearTimeout(timer);
    team?.room('',false);
    work.hide();
    dialog.classList.remove('has-performance');
    guide.hidden=view!=='native';
    if(view==='native') guide.append(...guideItems,mission);
    else {
      header.append(island,mission,platforms,passage);
      dialog.append(prefs);
      guide.append(rosterToggle,serviceDesk,desks,lift);
    }
    roster.show(view === 'activity' || view === 'native');
    insight.hidden = true;
    insight.style.visibility = '';

    dialog.classList.toggle('overview', view === 'map');
    if (view === 'map') document.dispatchEvent(new Event('city-overview'));
    dialog.classList.toggle('native-view', view === 'native');
    floor.hidden=view!=='native';
    if(view!=='native')team?.room('',view==='map');
    map.hidden = instruction.hidden = view !== 'map';
    dialog.classList.toggle('scene', view !== 'map');
    hq.hidden = view !== 'map';
    local.hidden = hint.hidden = view !== 'activity';
    platforms.hidden = venue !== 'station' || view !== 'native';
    offices.hidden = view !== 'activity' && view !== 'office';
    desks.hidden = (view !== 'native' && view !== 'activity');
    lift.hidden = desks.hidden || !hasWorkrooms(venue);
    const service = services[venue];
    serviceDesk.hidden = !service || service.host === venue || (view !== 'activity' && view !== 'native');
    if (service && !serviceDesk.hidden) {
      serviceDesk.dataset.service = venue;
      serviceDesk.textContent = service.label() + ' → ' + buttons.find(b => b.dataset.place === service.host)?.textContent;
    } else delete serviceDesk.dataset.service;
    prefs.hidden = view === 'map';
    minute.hidden = venue !== 'hall' || view !== 'activity';
    back.hidden = view === 'map';
    const modal = view !== 'map' && view !== 'native';
    if (dialog.open && dialog.matches(':modal') !== modal) {
      switches++;
      dialog.close();
      if (!modal) dialog.show();
      else dialog.showModal();
    }
    ctx.world.setCovered?.(true);
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('city-map',()=>overview());
  function overview() {
    delete map.dataset.visiting;
    mode('map');
    dialog.setAttribute('aria-label', title);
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
      practice.hidden = id === 'vice';
      practice.open = false;
      feedback.textContent = '';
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
      ({ map, buttons, walkRoute, dispose, occupants, arrivingAt, localGuests, rideMetro, visitorIdentity, resort, visitAt, councilAt, allowVisit, finishInOffice, resumeMap } = cityMap(
        dialog,
        visit,
        ctx,
        check,
        work.rooms,
        id === 'classic',
      ));
      dialog.insertBefore(map, instruction);
      map.querySelector(".town-tools")?.append(street, projects);
      focus = undefined;
      overview();
      return;
    }
    if (id === 'tower') {
      const visitor=visitorIdentity();
      dialog.addEventListener('close',()=>ctx.world.enterCityVisitor?.(visitor,venueKeys),{once:true});
      dialog.close();
      return;
    }
    ctx.citySound?.('door');
    const inside = occupants(id);
    const sameRoom=venue===id&&dialog.classList.contains('native-view');
    const preferred = office && venue === id ? work.selectedVisitor() ?? agentId : undefined;
    agentId = preferred && inside.has(preferred) ? preferred : inside.values().next().value;
    venue = id;
    map.dataset.visiting = id;
    venueTitle = name;
    focus = buttons.find((b) => b.dataset.place === id);
    if(!office||!sameRoom)openOffice();
    if(office){
      guide.open=false;
      work.show(id,name,agentId);
      dialog.querySelector<HTMLButtonElement>('.close-work-desks')?.focus({preventScroll:true});
    }
  }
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
  document.addEventListener('visibilitychange', update);
  check.onchange = update;
  dialog.onclose = () => {
    walker.clear();
    if (switches) {
      switches--;
      return;
    }
    clearTimeout(timer);
    team?.room('',false);
    work.hide();
    ctx.world.setCovered?.(false);
    roster.show(false);
    skyline.hide();
    function release() {
      document.removeEventListener('visibilitychange', update);
      team?.destroy();
      returningToOffice.delete(ctx);
      osMotion.removeEventListener('change', syncMotion);
      dispose();
      notice.remove();
      dialog.remove();
    }
    if (!enteringBlock && finishInOffice(release)) {
      returningToOffice.set(ctx, () => {
        returningToOffice.delete(ctx);
        dialog.show();
        overview();
        resumeMap();
      });
      return;
    }
    release();
    if (enteringBlock) officeBlock(ctx, () => openHarbor(ctx));
  };
  ctx.root.append(dialog);
  overview();
  dialog.show();
  const resume=map.dataset.resumeVenue;
  const destination=resume && buttons.find(b=>b.dataset.place===resume);
  if(destination)visit(resume!,destination.textContent!);

}

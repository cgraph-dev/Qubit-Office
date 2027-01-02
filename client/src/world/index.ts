import {contactTime} from '../audio/spells';
import { actionTarget, paintedFeet } from './actionTarget';
import { gearKey } from './actionKey';
import type { CityActions } from './api';

import {actionAt} from './layout/venueActions';
import {roomStyle,type Finish} from './layout/roomStyle';
import { reaction, ribbonWhip, swingPoint, tears } from '../art/town/gesture';
import { reducedMotion } from './render/github-fx';
// Mundo do escritório: liga a simulação (sim/), o desenho (render/), a câmera e a entrada,
// e implementa o contrato WorldApi consumido pela UI.
import * as artModule from '../art';
import { TILE, type ArtModule } from '../art/api';
import type { OfficeStore } from '../net/store';
import { DEFAULT_WORLD_OPTIONS, seasonalThemeFor, type Selection, type SocialEvent, type SoundCue, type WorldApi, type WorldOptions, type WorldPlayback } from './api';
import { loadWorldAssets, type WorldAssets } from './assets';
import { Camera, overviewFrame, renderDpr } from './camera';
import { createDebug, type WorldDebug } from './debug';
import { BUILDING_H, COL_W } from './constants';
import { RECEPTION_ID } from './layout/core';
import { inRect } from './layout/geometry';
import { attachInput, type Hit } from './input';
import type { AgentInfo } from '../../../shared/types';
import { rebaseSnapshot } from './playback';
import { onlyProject } from '../../../shared/projects';
import { Overlay } from './render/overlay';
import { Renderer } from './render/renderer';
import { Sim, type VisitLight } from './sim/sim';
import { NO_INTENT, VISITOR_ID, visitorInfo, type VisitorIntent } from './sim/visitor';
import { SoundCues } from './sound-cues';
import { ACTIVE_GRACE_MS, frameGate, frameCapFor, sleepsBetweenFrames } from './pacing';

export * from './api';
export type { WorldDebug } from './debug';

const art: ArtModule = artModule;

/** O que a cena Visita usa do mundo dela (createWorld com `visit: true`). */
export interface VisitWorld {
  openGear?():void;
  /** O meu personagem entra pelo elevador (null tira). */
  setVisitor(me: { name: string; look: 'f' | 'm'; parts?: AgentInfo['parts']; actions?: CityActions } | null): void;
  /** O teclado: para onde o visitante anda. */
  setIntent(intent: VisitorIntent): void;
  /** Luzes do prédio (apagado, discreto, ao vivo). */
  setLight(mode: VisitLight): void;
  /** Perto de um elevador, livre para sair? */
  atExit(): boolean;
  /** Anda até o elevador mais perto, entra e some; `done` quando a porta fecha. */
  exit(done: () => void): boolean;
  /** Posição do visitante na tela (px CSS), para a dica "Sair (E)"; null fora da tela ou sem visitante. */
  visitorScreen(): { x: number; y: number } | null;
  /** Room bounds in CSS pixels relative to the venue canvas. */
  roomScreen?(id: string): { x: number; y: number; w: number; h: number } | null;
  /** O quadro da parede da recepção na tela (px CSS): o lugar do quadro de carimbos da portaria; null fora da tela. */
  boardScreen(): { x: number; y: number; w: number; h: number } | null;
}

// A trip owns the simulation and camera. Renderers and browser listeners
// belong to a single visit and are released when the canvas is hidden.
export type VenueMemory = {
  sim?:Sim; camera?:Camera; options?:WorldOptions; visitor?:string;
  framed?:boolean; moved?:boolean; checkpoint?:string;
};
function venueSimulation(state:VenueMemory, site:CreateWorldOptions['site'], enteringVenue:CreateWorldOptions['enteringVenue']) {
  return state.sim ??= new Sim(art,()=>state.options!,null,{visit:true,cars:false,venue:true,site,enteringVenue});
}

export interface CreateWorldOptions {
  venueStage?:HTMLCanvasElement;
  venueMemory?:VenueMemory;
  /** A local city room never uses the real Office wallet or street. */
  venue?: boolean;
  site?: import('./layout/venue').VenueStyle;
  onVenueFrame?: () => void;
  onRoomEntry?: (style:Finish,pan:number,ambient?:boolean)=>void;
  enteringVenue?: (id: string) => boolean;
  /**
   * Visita a um prédio do mundo (cena Visita): `Sim` sem nada que dependa do tempo do status (SimMode.visit), o
   * visitante andando com o teclado e o clique (a câmera o segue) e as carteiras da vida social na chave `world:`.
   */
  visit?: boolean;
}

export function createWorld(canvas: HTMLCanvasElement, store: OfficeStore, o: CreateWorldOptions = {}): WorldApi & { debug: WorldDebug; visit: VisitWorld } {
  let options: WorldOptions = { ...DEFAULT_WORLD_OPTIONS };
  const visitMode = !!o.visit;
  const memory=o.venue ? o.venueMemory : undefined;
  if(memory) memory.options=options;
  const camera=memory ? (memory.camera??=new Camera()) : new Camera();
  // Simulação e desenho são recriados quando o timelapse entra, pula ou sai (rebuild).
  let sim = memory ? venueSimulation(memory,o.site,o.enteringVenue) : new Sim(art, () => options, o.venue ? null : undefined, {
    visit: visitMode || o.venue, cars: !visitMode && !o.venue, venue: o.venue, site: o.site, enteringVenue: o.enteringVenue,
  });
  let renderer = new Renderer(canvas, art, sim, camera);
  renderer.venueStage=o.venueStage;
  /** Canvas da tela: sempre na densidade real (textos nítidos). */
  const view = renderer.ctx;
  /** Economia de energia: o mundo é desenhado neste canvas em 1× e ampliado no da tela (null fora da economia). */
  let scene: HTMLCanvasElement | null = null;
  /** Densidade do canvas da tela (a real, de 1 a 3). */
  let viewDpr = 1;
  let overlay = new Overlay(view, sim, renderer, camera);
  let assets: WorldAssets | null = null;
  /** Timelapse ligado: relógio próprio do mundo (`worldNow`), acelerado pelo fator de animação. */
  let playback: WorldPlayback | null = null;
  /** Prédio aberto pela cidade dos projetos (raiz do projeto); null = o escritório com todos. */
  let project: string | null = null;
  let worldNow = 0;
  const selectCbs = new Set<(s: Selection) => void>();
  const hoverCbs = new Set<(id: string | null) => void>();
  const socialCbs = new Set<(e: SocialEvent) => void>();
  const soundCbs = new Set<(c: SoundCue) => void>();
  const roomMenuCbs = new Set<(roomId: string, at: { x: number; y: number }) => void>();
  let cues = new SoundCues(sim, camera);
  let selection: Selection = null;
  let snap: {origin:{x:number;y:number};id?:string; point:{x:number;y:number}; start:number;landed?:boolean} | undefined;
  let snapTurn = 0;
  let actions:CityActions|undefined;
  const drawVisitorGear:Renderer['drawVisitorGear']=(c,ch)=>{
    if(!actions||playback)return;
    const time=performance.now();
    actions.wear(c,time,reducedMotion(),snap?(time-snap.start)/1000:Infinity,ch.dir,ch.pose==='walk'||ch.pose==='run');
  };
  renderer.drawVisitorGear=drawVisitorGear;
  let frameArrival=false;
  let unbindOffice:(()=>void)|undefined;
  function leaveOffice(){
    if(!unbindOffice)return;
    unbindOffice();unbindOffice=undefined;
    sim.setVisitor(null,Date.now());
    actions=undefined;snap=undefined;frameArrival=false;
    if(camera.follow===VISITOR_ID)camera.follow=null;
  }
  let hover: string | null = null;
  let mouse: { x: number; y: number } | null = null;
  let raf = 0;
  /** Próximo quadro agendado num setTimeout (ritmo abaixo de 30 qps); 0 = nenhum. */
  let timer: ReturnType<typeof setTimeout> | 0 = 0;
  const due = frameGate();
  let lastTs = 0;
  let hiddenAt = 0;
  /** Escritório fora da tela (cidade aberta): sem laço de desenho nem teclado da câmera. */
  let suspended = false;
  let covered = false;
  let suspendedAt = 0;
  /** Limite pedido pela interface (0 = nenhum); o laço ainda aplica o ritmo de escritório parado (pacing.ts). */
  let frameCap = 0;
  /** Última entrada do usuário no escritório (performance.now()): o laço segue a 60 qps por ACTIVE_GRACE_MS. */
  let lastInputAt = 0;
  /** A câmera se mexeu no último quadro desenhado (animação, seguir, arrastar, pinça). */
  let cameraMoved = false;
  let enteredRoom='',lastTile=-1,nextRoster=0;
  let ambience: { style:Finish; pan:number; next:number; interval:number } | undefined;
  let userMoved = memory?.moved ?? false;
  let framed = memory?.framed ?? false;
  const checkpoint=memory?.checkpoint;
  let restored=framed;
  let lastSave=0;
  function saveVenue(){
    if(!checkpoint||!sim.initialized||!restored)return;
    const people=[...sim.chars.values()];
    if(sim.visitor)people.push(sim.visitor);
    const tiles=Object.fromEntries(people.map(c=>[c.id,[c.tx,c.ty]]));
    try{localStorage.setItem(checkpoint,JSON.stringify({tiles,cols:sim.building.cols,
      view:[camera.x,camera.y,camera.zoom],userMoved}));}catch{/* Storage is optional. */}
  }
  function restoreVenue(){
    if(!checkpoint||!sim.initialized||restored)return;
    restored=true;
    try{
      const data=JSON.parse(localStorage.getItem(checkpoint)??'null');
      if(!data||data.cols!==sim.building.cols)return;
      const people=[...sim.chars.values()];
      if(sim.visitor)people.push(sim.visitor);
      for(const c of people){
        const point=data.tiles[c.id];
        if(!Array.isArray(point)||!point.every(Number.isInteger)||!sim.building.grid.walkable(point[0],point[1]))continue;
        c.placeAtTile(point[0],point[1]);
        c.queue=[];c.step=null;c.stepStarted=false;c.stepT=0;
        // A saved floor position replaces the arrival queue. Its lift exit
        // can no longer clear the hidden flags for us.
        if(c===sim.visitor){
          c.inside=false;c.alpha=1;c.hiddenUntil=0;c.arriving=false;
        }
      }
      if(data.userMoved&&data.view.length===3&&data.view.every(Number.isFinite)&&data.view[2]>0&&data.view[2]<=16){
        [camera.x,camera.y,camera.zoom]=data.view;
        userMoved=true;
      }
      canvas.dataset.resumed='true';
    }catch{/* Old or incomplete checkpoint. */}
  }
  if(checkpoint)window.addEventListener('pagehide',saveVenue);
  let lastCols = -1;
  const abort = new AbortController();

  // ------------------------------------------------------------------ tamanho/DPR

  const resize = () => {
    viewDpr = renderDpr(window.devicePixelRatio, false);
    const dpr = renderDpr(window.devicePixelRatio, !!options.powerSave, camera.zoom);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const pw = Math.floor(w * viewDpr);
    const ph = Math.floor(h * viewDpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    // economia: cenário num canvas à parte só quando a densidade dele fica abaixo da tela (senão desenha direto)
    if (dpr < viewDpr) {
      scene ??= document.createElement('canvas');
      const sw = Math.floor(w * dpr);
      const sh = Math.floor(h * dpr);
      if (scene.width !== sw || scene.height !== sh) {
        scene.width = sw;
        scene.height = sh;
      }
    } else scene = null;
    renderer.setTarget(scene ?? canvas);
    camera.setView(w, h, dpr);
    updateBounds();
  };

  const buildingRect = () => ({ x: 0, y: 0, w: sim.building.cols * COL_W * TILE, h: BUILDING_H * TILE });

  const updateBounds = () => {
    const b = buildingRect();
    camera.bounds = { x: b.x - 7 * TILE, y: b.y - 6 * TILE, w: b.w + 14 * TILE, h: b.h + 18 * TILE };
    const fit = camera.fitZoom(b, 16);
    camera.minZoom = Math.min(1, Math.max(0.25, fit));
    camera.clamp();
  };

  let fitWholeOffice = !!o.venue;
  const overviewTarget = () => {
    const bounds = buildingRect();
    const f = overviewFrame(bounds, camera.viewW, camera.viewH, camera.insets);
    if(o.venue)camera.minZoom=Math.min(camera.minZoom,f.zoom);
    const fit = Math.max(camera.minZoom, f.zoom);
    const snapped = camera.snapZoom(fit, 'down');
    const zoom = !o.venue && snapped >= fit * 0.82 ? snapped : fit;
    const z = Math.min(4, fitWholeOffice ? zoom : Math.max(2.5, zoom * 1.3));
    const c = camera.centerFor(f.cx, f.cy, z);
    // as margens de tela (pílulas acima, meio-fio abaixo) não são simétricas
    return { x: c.x, y: c.y - f.dy / z, zoom: z };
  };

  const overview = (animate = true) => {
    camera.follow = null;
    const o = overviewTarget();
    if (animate) camera.animateTo(o.x, o.y, o.zoom, Date.now(), 420);
    else {
      camera.stop();
      camera.x = o.x;
      camera.y = o.y;
      camera.zoom = o.zoom;
      camera.clamp();
    }
  };

  // ------------------------------------------------------------------ seleção e foco

  const emitSelect = () => selectCbs.forEach((cb) => cb(selection));

  const sameSelection = (a: Selection, b: Selection) => a === b || (!!a && !!b && a.type === b.type && a.id === b.id);

  const setSelection = (sel: Selection, focus = false) => {
    const same = sameSelection(sel, selection);
    selection = sel;
    // com "seguir selecionado" ligado, a câmera acompanha o agente escolhido (ou para de seguir)
    if (options.followSelected) camera.follow = sel?.type === 'agent' ? sel.id : null;
    if (focus && sel) {
      if (sel.type === 'agent') focusAgent(sel.id, { follow: options.followSelected });
      else focusRoom(sel.id);
    }
    if (!same) emitSelect();
  };

  const focusAgent = (id: string, opts: { follow?: boolean } = {}) => {
    const ch = sim.person(id);
    if (!ch) return;
    userMoved = true;
    const zoom = Math.max(camera.zoom, camera.snapZoom(3));
    const c = camera.centerFor(ch.x, ch.y - 12, zoom);
    camera.animateTo(c.x, c.y, zoom, Date.now(), 420);
    camera.follow = opts.follow ? id : null;
  };

  const focusRoom = (id: string) => {
    const room = sim.rooms.get(id);
    const layout=room?.layout??(o.venue?sim.building.core.find(area=>area.id===id):undefined);
    if(!layout)return;
    userMoved = true;
    camera.follow = null;
    const r = layout.rect;
    if(o.venue && layout.door){
      const door=layout.door;
      sim.visitorWalkTo(Math.floor(door.x+door.w/2),door.y+(door.y>r.y+5?-2:2));
    }
    const rect = { x: r.x * TILE, y: r.y * TILE - 8, w: r.w * TILE, h: r.h * TILE + 16 };
    const fit = camera.fitZoom(rect, 40);
    const zoom = Math.min(4, Math.max(camera.minZoom, camera.snapZoom(fit, 'down')));
    const c = camera.centerFor(rect.x + rect.w / 2, rect.y + rect.h / 2, zoom);
    camera.animateTo(c.x, c.y, zoom, Date.now(), 420);
  };

  const zoomStep = (steps: number, sx = camera.viewW / 2, sy = camera.viewH / 2) => {
    userMoved = true;
    camera.zoomAt(camera.stepZoom(steps), sx, sy, Date.now(), true);
  };

  // ------------------------------------------------------------------ hit-test

  const pick = (sx: number, sy: number): Hit => {
    const w = camera.screenToWorld(sx, sy);
    let best: string | null = null;
    let bestDepth = -Infinity;
    const slack = Math.max(1, 3 / camera.zoom);
    for (const [id, h] of renderer.heads) {
      if (!h.visible || id === VISITOR_ID) continue;
      if (w.x < h.bx - slack || w.x > h.bx + h.bw + slack || w.y < h.by - slack || w.y > h.by + h.bh + slack) continue;
      if (h.depth > bestDepth) {
        bestDepth = h.depth;
        best = id;
      }
    }
    if (best) return { type: 'agent', id: best };
    const tx = Math.floor(w.x / TILE);
    const ty = Math.floor(w.y / TILE);
    if (o.venue) for(const area of sim.building.core) if(inRect(area.rect,tx,ty))return {type:'room',id:area.id};
    for (const room of sim.rooms.values()) if (room.present && !room.ghost && inRect(room.layout.rect, tx, ty)) return { type: 'room', id: room.id };
    return null;
  };

  const setHover = (id: string | null) => {
    if (id === hover) return;
    hover = id;
    canvas.style.cursor = id ? 'pointer' : 'grab';
    hoverCbs.forEach((cb) => cb(id));
  };

  function venueObject(x:number,y:number){
    if(!o.venue)return;
    const find=(area:typeof sim.building.rooms[number])=>inRect(area.rect,Math.floor(x/TILE),Math.floor(y/TILE));
    const area=sim.building.rooms.find(find)??sim.building.core.find(find);
    if(!area)return;
    const action=actionAt(area,x,y);
    if(action)return {action,room:area.id};
  }

  /** Visita: um toque no chão leva o visitante até lá (num agente, abre o cartão dele). */
  const visitClick = (hit: Hit, at: { x: number; y: number }) => {
    if (hit?.type === 'agent') return setSelection(hit);
    setSelection(null);
    const w = camera.screenToWorld(at.x, at.y);

    const object=venueObject(w.x,w.y);
    if(object){
      canvas.dispatchEvent(new CustomEvent('venue-object',{detail:object,bubbles:true}));
      return;
    }
    if (sim.visitorWalkTo(Math.floor(w.x / TILE), Math.floor(w.y / TILE))) followVisitor();
  };
  const followVisitor = () => {
    if (!sim.visitor) return;
    userMoved = true;
    camera.follow = VISITOR_ID;
  };

  const detachInput = attachInput(canvas, camera, {
    pick,
    click: (hit, at) => {
      const label = hit?.type !== 'agent' && overlay.roomLabelAt(at.x,at.y);
      if (label && roomMenuCbs.size) {
        const bounds=canvas.getBoundingClientRect();
        roomMenuCbs.forEach(cb=>cb(label,{x:at.x+bounds.left,y:at.y+bounds.top}));
        return;
      }
      return visitMode || (unbindOffice && !hit) ? visitClick(hit, at) : setSelection(hit);
    },
    doubleClick: (hit) => {
      if (hit?.type === 'agent') {
        setSelection(hit);
        focusAgent(hit.id, { follow: true });
      } else if (hit?.type === 'room') focusRoom(hit.id);
    },
    hover: (sx, sy, inside) => {
      mouse = inside ? { x: sx, y: sy } : null;
      if (!inside) setHover(null);
    },
    interact: () => {
      userMoved = true;
      lastInputAt = performance.now();
      wake();
      camera.follow = null;
      camera.stop();
    },
    overview: () => {
      fitWholeOffice = true;
      overview(true);
    },
    zoomStep,
    active: () => !suspended,
    keys: () => !visitMode && !o.venue && !covered,
  });

  // Arrasto, pinça e hover não passam por interact() a cada movimento: o laço fica a 60 qps enquanto houver entrada.
  const markInput = () => {
    lastInputAt = performance.now();
    wake();
  };
  canvas.addEventListener('pointermove', markInput, { signal: abort.signal, passive: true });
  canvas.addEventListener('pointerdown', markInput, { signal: abort.signal, passive: true });

  // ------------------------------------------------------------------ dados

  const onSnapshot = () => {
    const full = store.snapshot;
    if (!full) return;
    const snap = project ? onlyProject(full, project) : full;
    try {
      // No timelapse, os horários do snapshot vão para o relógio do mundo (world/playback.ts).
      if (playback) sim.applySnapshot(rebaseSnapshot(snap, worldNow - snap.serverTime), worldNow);
      else sim.applySnapshot(snap, Date.now());
      if(o.venue){
        canvas.dataset.route=JSON.stringify([...sim.building.core.map(area=>[area.id,sim.site?.roomNames?.get(area.id)??area.title??area.kind]),
          ...snap.rooms.map(room=>[room.id,sim.site?.roomNames?.get(room.id)??room.name])]);
      }
    } catch (err) {
      console.error('[mundo] snapshot inválido ignorado', err);
    }
  };
  const offSnapshot = store.on('snapshot', onSnapshot);
  if (store.snapshot) onSnapshot();

  void loadWorldAssets(abort.signal).then((a) => {
    if (!a) return;
    assets = a;
    renderer.setAssets(a);
  });

  // medições de texto em cache: refaz quando alguma fonte termina de carregar
  if (document.fonts) document.fonts.addEventListener?.('loadingdone', () => overlay.resetCaches(), { signal: abort.signal });

  // ------------------------------------------------------------------ laço

  /** Agenda o próximo quadro: abaixo de 30 qps dorme num timer e só então pede o rAF (alinhado à tela). */
  const schedule = (cap: number) => {
    if (sleepsBetweenFrames(cap)) {
      timer = setTimeout(() => {
        timer = 0;
        raf = requestAnimationFrame(loop);
      }, Math.max(0, 1000 / cap - 1000 / 60));
    } else raf = requestAnimationFrame(loop);
  };
  /** Entrada do usuário com o laço dormindo no timer: desenha já, sem esperar até 200 ms. */
  const wake = () => {
    if (!timer || suspended) return;
    clearTimeout(timer);
    timer = 0;
    raf = requestAnimationFrame(loop);
  };

  const loop = (ts: number) => {
    if (suspended || document.hidden) return;
    const cap = frameCapFor({
      // Venue interiors contain active room animation and should not inherit a
      // low office UI cap. Keep the explicit power-save branch below, while
      // guaranteeing a 30 FPS floor for normal venue playback.
      uiCap: o.venue ? Math.max(frameCap, 30) : frameCap,
      active: cameraMoved || camera.animating || !!playback || performance.now() - lastInputAt < ACTIVE_GRACE_MS,
      focused: document.hasFocus(),
      powerSave: !!options.powerSave,
      motion: renderer.motion,
    });
    schedule(cap);
    if (!due(ts, sleepsBetweenFrames(cap) ? 0 : cap, !lastTs)) return;
    const real = Date.now();
    // até 0,25 s: a 5 qps (economia sem foco) o quadro dura 0,2 s e a simulação não pode andar mais devagar
    const realDt = lastTs ? Math.min(0.25, Math.max(0, (ts - lastTs) / 1000)) : 1 / 60;
    lastTs = ts;
    // Timelapse: simulação e desenho no relógio do mundo (acelerado ou parado); a câmera segue no tempo real.
    const k = playback ? Math.max(0, playback.scale()) : 1;
    const dt = realDt * k;
    if (playback) worldNow += dt * 1000;
    const now = playback ? worldNow : real;
    try {
      // A city overlay can invalidate layout on every pointer event. Defer
      // measuring the office until its first visible frame, before drawing.
      if (!covered) {
        const dpr = renderDpr(window.devicePixelRatio, !!options.powerSave, camera.zoom);
        const devDpr = renderDpr(window.devicePixelRatio, false);
        const viewportChanged = canvas.clientWidth !== camera.viewW || canvas.clientHeight !== camera.viewH;
        if (viewportChanged || dpr !== camera.dpr || devDpr !== viewDpr) {
          resize();
          if (viewportChanged && o.venue && framed && !userMoved && !camera.follow) overview(false);
        }
      }
      // Bound movement and collision steps without drawing intermediate frames.
      // Keep time-lapse on its existing playback clock.

      const slices = playback ? 1 : Math.max(1, Math.ceil(dt / 0.075));
      for (let i = slices - 1; i >= 0; i--)
        sim.update(dt / slices, now - Math.round(i * dt * 1000 / slices));
      // partidas e apostas resolvidas: para o feed (as do timelapse são encenação do passado: ficam fora)
      const events = sim.social.events;
      if (events.length) {
        if (!playback) for (const e of events) for (const cb of socialCbs) cb(e);
        events.length = 0;
      }
      // Town visitors still need the live simulation behind the map.
      // Build the office floor and room sprites only when it can be seen.
      if(!covered)renderer.sync(seasonalThemeFor(options.theme, new Date()));
      if (sim.building.cols !== lastCols) {
        lastCols = sim.building.cols;
        updateBounds();
        if (!framed && sim.initialized) {
          overview(false);
          framed = true;
        } else if (!userMoved) overview(true);
      }
      if(checkpoint){
        restoreVenue();
        if(now-lastSave>3000){saveVenue();lastSave=now;}
      }
      // Frame once after layout and checkpoint restoration. Manual zoom
      // and pan after entry still win.
      if(frameArrival && sim.visitor && framed && !covered){
        frameArrival=false;
        camera.stop();
        camera.zoom=Math.max(camera.zoom,camera.snapZoom(2));
        const center=camera.centerFor(sim.visitor.x,sim.visitor.y-12,camera.zoom);
        camera.x=center.x;camera.y=center.y;camera.clamp();
        followVisitor();
      }
      // visita: andando pelo teclado, a câmera vai junto
      if ((visitMode || unbindOffice) && sim.visitor && (sim.visitorIntent.dx || sim.visitorIntent.dy) && camera.follow !== VISITOR_ID) followVisitor();
      const followCh = camera.follow ? sim.person(camera.follow) : undefined;
      if (camera.follow && !followCh) camera.follow = null;
      const cx = camera.x;
      const cy = camera.y;
      const cz = camera.zoom;
      camera.update(real, followCh ? camera.centerFor(followCh.x, followCh.y - 12, camera.zoom) : null, realDt);
      // seguir alguém andando ou a câmera deslizando: 30 qps aí viraria tranco
      cameraMoved = Math.abs(camera.x - cx) + Math.abs(camera.y - cy) > 0.01 || Math.abs(camera.zoom - cz) > 1e-4;
      if (!covered) {
        renderer.frame(now, dt, options, { agent: selection?.type === 'agent' ? selection.id : null, room: selection?.type === 'room' ? selection.id : null, hover });
        const passage = renderer.doorCue;
        if (passage && !playback) soundCbs.forEach(cb=>cb({...passage,gain:.45}));
        if (scene) {
          // economia: o mundo (1×) é ampliado sem suavizar; os textos vêm depois, na densidade da tela
          view.setTransform(1, 0, 0, 1, 0, 0);
          view.imageSmoothingEnabled = false;
          view.drawImage(scene, 0, 0, canvas.width, canvas.height);
        }
        if (snap) {
          const actor = sim.visitor;
          // Range was validated on input. Walking away must not erase a hit
          // mid-animation or drag a spell along behind a moving agent.
          const origin=actions&&!actions.magic
            ? paintedFeet(renderer.heads.get(VISITOR_ID))??snap.origin : snap.origin;
          const age = (performance.now()-snap.start)/1000;
          if(snap.id&&!snap.landed){
            snap.point=paintedFeet(renderer.heads.get(snap.id))??snap.point;
            snap.landed=age>=(actions?.magic?contactTime:.18);
          }
          const other=snap.point;
          if (!actor || !other || playback || age >= 2 || (snap.id && !sim.chars.has(snap.id))) snap = undefined;
          else {
            const pos = camera.worldToScreen(origin.x,origin.y);
            const z = camera.zoom;
            view.save();
            view.setTransform(z*viewDpr,0,0,z*viewDpr,pos.x*viewDpr,pos.y*viewDpr);
            const target = {x:other.x-origin.x,y:other.y-origin.y};
            const quiet = reducedMotion();
            if(actions)actions.draw(view,target.x,target.y,age,quiet);
            else ribbonWhip(view,{x:0,y:0},target,1,age,quiet);
            if (snap.id && !actions?.magic && !quiet && age>.18 && renderer.heads.get(snap.id)?.visible){
              const receiver=renderer.heads.get(snap.id)!;
              tears(view,{x:receiver.x-origin.x,y:receiver.feetY-origin.y},1,age);
            }
            view.restore();

          }
        }
        if(o.venue && performance.now()>=nextRoster){
          nextRoster=performance.now()+500;
          const areas=[...sim.building.core,...sim.building.rooms];
          const locations:Record<string,string>={};
          for(const ch of sim.chars.values()){
            const area=areas.find(a=>inRect(a.rect,Math.floor(ch.x/TILE),Math.floor(ch.y/TILE)));
            if(area)locations[ch.id]=area.id;
          }
          const snapshot=JSON.stringify(locations);
          if(canvas.dataset.locations!==snapshot)canvas.dataset.locations=snapshot;
        }
        if(o.onRoomEntry && sim.visitor){
          const tx=Math.floor(sim.visitor.x/TILE),ty=Math.floor(sim.visitor.y/TILE);
          const tile=ty*sim.building.cols*COL_W+tx;
          if(tile!==lastTile){
            lastTile=tile;
            const area=sim.building.core.find(a=>inRect(a.rect,tx,ty))
              ??sim.building.rooms.find(a=>inRect(a.rect,tx,ty));
            if(area?.id!==enteredRoom){
              enteredRoom=area?.id??'';
              canvas.dataset.inside=enteredRoom;
              ambience=undefined;
              if(area){
                const x=camera.worldToScreen(sim.visitor.x,sim.visitor.y).x;
                const style=roomStyle(area,o.site?.place);
                const pan=Math.max(-.6,Math.min(.6,x/Math.max(1,camera.viewW)-.5));
                if (!playback) o.onRoomEntry(style,pan);
                if (area.door) {
                  const interval=10000+(area.door.x*379+area.door.y*247)%6000;
                  ambience={style,pan,next:now+interval,interval};
                }
              }
            }
          }
        }
        if (ambience && now >= ambience.next && !playback && sim.visitor && !sim.visitor.inside) {
          ambience.next=now+ambience.interval;
          o.onRoomEntry?.(ambience.style,ambience.pan,true);
        }
        o.onVenueFrame?.();
        overlay.draw(now, options, { agent: selection?.type === 'agent' ? selection.id : null, room: selection?.type === 'room' ? selection.id : null, hover }, viewDpr);
      }
      renderer.pruneHeads();
      // No timelapse o mundo fica mudo: o teclado e o elevador em alta velocidade só fariam barulho.
      if (soundCbs.size && !playback) cues.update(now, (c) => soundCbs.forEach((cb) => cb(c)));
      if (mouse) {
        const hit = pick(mouse.x, mouse.y);
        setHover(hit?.type === 'agent' ? hit.id : null);
        if(o.venue){
          const world=camera.screenToWorld(mouse.x,mouse.y);
          const target=hit?.type==='agent'?undefined:venueObject(world.x,world.y);
          const title=target?'Open '+target.action:'';
          if(canvas.title!==title)canvas.title=title;
          canvas.style.cursor=hover||target?'pointer':'grab';
        }
      }
      // seleção de quem já foi embora
      if (selection?.type === 'agent' && !sim.chars.has(selection.id)) setSelection(null);
      if (selection?.type === 'room' && !sim.rooms.has(selection.id)) setSelection(null);
    } catch (err) {
      console.error('[mundo] erro no frame', err);
    }
  };

  const onVisibility = () => {
    if (suspended) return;
    if (document.hidden) {
      hiddenAt ||= Date.now();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      timer = 0;
      return;
    }
    lastTs = 0;
    if (hiddenAt && Date.now() - hiddenAt > 5000) sim.fastForward(playback ? worldNow : Date.now());
    hiddenAt = 0;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    timer = 0;
    raf = requestAnimationFrame(loop);
  };

  // Shift + right-click keeps room renaming accessible during a visit.
  function cast(id:string|undefined,aim:{x:number;y:number}){
    const actor=sim.visitor;
    if(!actor||sim.visitorBusy||playback||covered||suspended)return;
    const start=performance.now();
    if(snap && start-snap.start<1000*(actions?.duration??.65))return;
    const origin=paintedFeet(renderer.heads.get(VISITOR_ID));
    if(!origin)return;
    const hit=actionTarget(origin,sim.chars.values(),renderer.heads,{id});
    if(hit){
      const target=sim.chars.get(hit.id)!;
      const turn=snapTurn++;
      const {reply}=reaction(target.info,turn);
      target.hitReply={at:sim.now+1000*(actions?.equippedMagic?contactTime:.18),text:reply,turn,fromX:origin.x};
      snap={origin,...hit,start};
    }else{
      const point=swingPoint(origin,aim,1);
      snap={origin,point,start};
    }
    lastInputAt=start;
    if(actions)actions.play(snap.point.x-origin.x,snap.point.y-origin.y);
    else soundCbs.forEach(cb=>cb({kind:'snap',gain:.75,pan:0}));
    wake();
  }
  function openGear(){
    const equipped=actions;
    if(!equipped||!sim.visitor||covered||suspended||playback)return;
    canvas.focus({preventScroll:true});
    equipped.gear(-1,reducedMotion());
  }
  const onAction=(e:KeyboardEvent)=>{
    if(!actions || !sim.visitor || covered || suspended || playback)return;
    const equipped=actions;
    gearKey(e,slot=>equipped.gear(slot,reducedMotion()));
  };
  canvas.addEventListener('keydown',onAction);
  const onContextMenu = (e: MouseEvent) => {
    if(o.venue||actions)e.preventDefault();
    if (!roomMenuCbs.size && !sim.visitor) return;
    const r = canvas.getBoundingClientRect();
    const sx = e.clientX - r.left;
    const sy = e.clientY - r.top;
    const hit = pick(sx, sy);
    const label = overlay.roomLabelAt(sx,sy);
    if(e.button===2 && !playback && !e.shiftKey && sim.visitor && (actions || o.venue || hit?.type==='agent')){
      e.preventDefault();e.stopPropagation();
      cast(hit?.type==='agent'?hit.id:undefined,camera.screenToWorld(sx,sy));
      return;
    }
    if(label && hit?.type!=='agent'){
      e.preventDefault();
      roomMenuCbs.forEach(cb=>cb(label,{x:e.clientX,y:e.clientY}));
      return;
    }
    if (!roomMenuCbs.size) return;
    const w = camera.screenToWorld(sx, sy);
    const roomId =
      hit?.type === 'room'
        ? hit.id
        : hit?.type === 'agent'
          ? (sim.chars.get(hit.id)?.roomId ?? null)
          : ([...sim.rooms.values()].find((room) => room.present && !room.ghost && inRect(room.layout.rect, Math.floor(w.x / TILE), Math.floor(w.y / TILE)))?.id ?? sim.building.core.find(a=>inRect(a.rect,Math.floor(w.x/TILE),Math.floor(w.y/TILE)))?.id ?? null);
    if (!roomId || (!sim.rooms.has(roomId) && !sim.building.core.some(a=>a.id===roomId))) return;
    e.preventDefault();
    roomMenuCbs.forEach((cb) => cb(roomId, { x: e.clientX, y: e.clientY }));
  };
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);
  resize();
  raf = requestAnimationFrame(loop);

  // ------------------------------------------------------------------ depuração

  const markMoved = () => (userMoved = true);
  let debug = createDebug(sim, renderer, camera, markMoved);

  // ------------------------------------------------------------------ timelapse

  /**
   * Recomeça simulação e desenho do zero (o próximo snapshot é a carga inicial: todos já no lugar).
   * No timelapse as carteiras ficam só em memória, sem tocar nas moedinhas guardadas no navegador.
   */
  const rebuild = () => {
    // As carteiras ao vivo gravam a cada 5 s: não perde o que mudou desde a última vez (no replay, não grava nada).
    sim.social.wallets.save(Date.now());
    leaveOffice();
    sim = new Sim(art, () => options, playback ? null : undefined, { visit: visitMode, cars: !visitMode });
    renderer = new Renderer(scene ?? canvas, art, sim, camera);
    renderer.drawVisitorGear=drawVisitorGear;
    if (assets) renderer.setAssets(assets);
    if (playback) {
      const p = playback;
      renderer.clock = () => p.clock();
    }
    overlay = new Overlay(view, sim, renderer, camera);
    debug = createDebug(sim, renderer, camera, markMoved);
    cues = new SoundCues(sim, camera);
    lastCols = -1;
    setHover(null);
  };

  return {
    select: (sel, opts) => setSelection(sel, !!opts?.focus),
    getSelection: () => selection,
    onSelect: (cb) => {
      selectCbs.add(cb);
      return () => void selectCbs.delete(cb);
    },
    onHover: (cb) => {
      hoverCbs.add(cb);
      return () => void hoverCbs.delete(cb);
    },
    focusAgent,
    focusRoom,
    overview: () => {
      userMoved = false;
      fitWholeOffice = true;
      overview(true);
    },
    zoomBy: (factor) => {
      if (!Number.isFinite(factor) || factor <= 0 || factor === 1) return;
      const target = camera.snapZoom(camera.zoom * factor, factor > 1 ? 'up' : 'down');
      if (Math.abs(target - camera.zoom) < 1e-3) zoomStep(factor > 1 ? 1 : -1);
      else {
        userMoved = true;
        camera.zoomAt(target, camera.viewW / 2, camera.viewH / 2, Date.now(), true);
      }
    },
    getOptions: () => ({ ...options }),
    setOptions: (o) => {
      const wasPowerSave = !!options.powerSave;
      options = { ...options, ...o };
      if(memory) memory.options=options;
      if (o.followSelected !== undefined) camera.follow = o.followSelected && selection?.type === 'agent' ? selection.id : null;
      // nova densidade: o zoom atual pode não ser mais um nível nítido
      if (!!options.powerSave !== wasPowerSave && framed) {
        resize();
        if (userMoved) camera.zoomAt(camera.snapZoom(camera.zoom), camera.viewW / 2, camera.viewH / 2, Date.now(), true);
        else overview(true);
      }
      wake();
    },
    setViewInsets: (ins) => {
      const v = (n: number | undefined, cur: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, n) : cur);
      const cur = camera.insets;
      camera.insets = { top: v(ins.top, cur.top), right: v(ins.right, cur.right), bottom: v(ins.bottom, cur.bottom), left: v(ins.left, cur.left) };
      updateBounds();
      if (!userMoved && framed) overview(true);
    },
    screenPositionOf: (id) => {
      const h = renderer.heads.get(id);
      if (!h || !h.visible) return null;
      const p = camera.worldToScreen(h.x, h.y - 2);
      if (p.x < 0 || p.y < 0 || p.x > camera.viewW || p.y > camera.viewH) return null;
      return p;
    },
    social: (id) => sim.social.info(id),
    setDismissed: (ids) => sim.setDismissed(ids),
    onRoomContextMenu: (cb) => {
      roomMenuCbs.add(cb);
      return () => void roomMenuCbs.delete(cb);
    },
    onSocialEvent: (cb) => {
      socialCbs.add(cb);
      return () => void socialCbs.delete(cb);
    },
    setPlayback: (p) => {
      playback = p;
      worldNow = p ? p.clock() : 0;
      rebuild();
    },
    getProject: () => project,
    setProject: (root) => {
      if (root === project) return;
      project = root;
      // recomeça do zero, como no timelapse: quem é do prédio já aparece no lugar, sem desfile de saída
      rebuild();
      onSnapshot();
      overview(false);
    },
    onSound: (cb) => {
      soundCbs.add(cb);
      return () => void soundCbs.delete(cb);
    },
    enterCityVisitor(person,bind){
      if(playback||visitMode)return;
      leaveOffice();
      if(!sim.setVisitor(visitorInfo(person,Date.now()),Date.now()))return;
      actions=person.actions;
      unbindOffice=bind(canvas,{openGear,setIntent(intent){sim.visitorIntent={...intent}}});
      canvas.tabIndex=0;
      canvas.focus({preventScroll:true});
      frameArrival=true;wake();
    },
    setCovered: (on) => { if(on)leaveOffice();covered = on; },
    pauseTownVisitors: () => sim.pauseTownVisitors(),
    revokeTownVisitor: id => sim.revokeTownVisitor(id),
    townVisitors: (ids, street) => sim.townVisitors(ids, street),
    setSuspended: (on) => {
      if (on === suspended) return;
      suspended = on;
      if (on) {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        timer = 0;
        suspendedAt = Date.now();
        setHover(null);
        mouse = null;
        return;
      }
      lastTs = 0;
      if (suspendedAt && Date.now() - suspendedAt > 5000) sim.fastForward(playback ? worldNow : Date.now());
      suspendedAt = 0;
      hiddenAt = 0;
      clearTimeout(timer);
      timer = 0;
      raf = requestAnimationFrame(loop);
    },
    setFrameCap: (fps) => {
      const next = Math.max(0, fps);
      if (next === frameCap) return;
      frameCap = next;
      wake();
    },
    destroy: () => {
      if(memory) {
        saveVenue();
        window.removeEventListener('pagehide',saveVenue);
        memory.framed=framed;
        memory.moved=userMoved;
        sim.visitorIntent={...NO_INTENT};
      }
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      abort.abort();
      offSnapshot();
      detachInput();
      window.removeEventListener('resize', resize);
      leaveOffice();
      canvas.removeEventListener('keydown',onAction);
      canvas.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('visibilitychange', onVisibility);
      selectCbs.clear();
      hoverCbs.clear();
      socialCbs.clear();
      soundCbs.clear();
    },
    get debug() {
      return debug;
    },
    visit: {
      openGear,
      setVisitor: (me) => {
        if (!visitMode) return;
        if(actions!==me?.actions)snap=undefined;
        actions=me?.actions;
        frameArrival=!!actions;
        if(memory) {
          const identity=JSON.stringify(me && {...me,actions:undefined});
          if(memory.visitor===identity && sim.visitor) return;
          memory.visitor=identity;
        }
        sim.setVisitor(me ? visitorInfo(me, Date.now()) : null, Date.now());
      },
      setIntent: (intent) => {
        sim.visitorIntent = visitMode ? { ...intent } : { ...NO_INTENT };
      },
      setLight: (mode) => {
        if (!visitMode || sim.visitLight === mode) return;
        sim.visitLight = mode;
        sim.applyVisitLight(Date.now());
      },
      atExit: () => visitMode && !!sim.visitorElevator(),
      exit: (done) => {
        if (!visitMode || !sim.visitorExit(done)) return false;
        followVisitor();
        return true;
      },
      visitorScreen: () => {
        const h = renderer.heads.get(VISITOR_ID);
        if (!h || !h.visible) return null;
        const p = camera.worldToScreen(h.x, h.y - 2);
        if (p.x < 0 || p.y < 0 || p.x > camera.viewW || p.y > camera.viewH) return null;
        return p;
      },
      roomScreen: id => {
        const r = sim.rooms.get(id)?.layout.rect;
        if (!r) return null;
        const p = camera.worldToScreen(r.x * TILE, r.y * TILE);
        return { ...p, w: r.w * TILE * camera.zoom, h: r.h * TILE * camera.zoom };
      },
      boardScreen: () => {
        const r = visitMode ? renderer.paintingRect(RECEPTION_ID) : null;
        if (!r) return null;
        const a = camera.worldToScreen(r.x, r.y);
        const b = camera.worldToScreen(r.x + r.w, r.y + r.h);
        if (b.x < 0 || b.y < 0 || a.x > camera.viewW || a.y > camera.viewH) return null;
        return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
      },
    },
  };
}

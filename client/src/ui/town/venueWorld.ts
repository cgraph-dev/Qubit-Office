import { tr } from '../../../../shared/i18n';
import {VenueGathering, exchangeLines} from '../../world/sim/venueGathering';
import {RoomRenamer} from '../roomrename';
import {projectJobs} from './job-rooms';
import type {TeamJob} from '../../../../shared/city-team';
import {names as roomNames, venueWings} from '../../world/layout/departments';
import { islandRoom } from './island-room';
import {exhibits} from '../../world/layout/venue';
import {streets} from './streetWindow';
import { hasWorkrooms } from './venueLife';
import { projectScene, venueSnapshot } from './venueSnapshot';
import type { AgentInfo } from '../../../../shared/types';
import { OfficeStore } from '../../net/store';
import { createWorld, type VenueMemory, type VisitWorld } from '../../world';
import type { UiContext } from '../context';
import { session, syncProjects, type Rooms } from './desks';
import {cityPlaceLogic} from '../../../../shared/city-world-logic';

// A private, disconnected snapshot source feeds the original Office room
// builder, pathfinder, social planner and renderer. Never publish venue state.
export function venueWorld(
  ctx: UiContext,
  canvas: HTMLCanvasElement,
  guests: () => AgentInfo[],
  rooms: Rooms,
  enteringVenue: (id: string) => boolean,
) {
  const visits=new Map<string,VenueMemory>();
  const progress=new Map<string,{round:number,nextWing:number}>();
  const picked=new Map<string,string>();
  let current='';
  let hosts:AgentInfo[]=[];
  let island: ReturnType<typeof islandRoom> | undefined;
  let active: ReturnType<typeof createWorld> | undefined;
  let timer = 0, layoutRevision = 0;
  function hide() {
    window.clearInterval(timer);
    for (const off of unsubscribe.splice(0)) off();
    island?.destroy();
    island = undefined;
    if(active && selected) picked.set(current,session(selected));
    active?.destroy();
    active = undefined;
    hosts = [];
    selected = undefined;
    canvas.hidden = true;
  }
  let unsubscribe: (() => void)[] = [];
  let selected: AgentInfo | undefined;
  function show(place: string, label: string, preferred: string | undefined,
    visitor: Parameters<VisitWorld['setVisitor']>[0]) {
    hide();
    current=place;
    const here=guests();
    selected=here.find(a=>session(a)===picked.get(place)) ?? here.find(a=>a.id===preferred);
    const memory:VenueMemory=visits.get(place)??{checkpoint:'office.venue.2.'+place};
    visits.set(place,memory);
    delete canvas.dataset.inside;delete canvas.dataset.locations;
    canvas.dataset.venue=place;
    const logic=cityPlaceLogic(place);
    canvas.dataset.department=logic.department;
    canvas.dataset.purpose=logic.purpose;
    canvas.setAttribute('data-interactions',logic.interactions.join(' · '));
    canvas.dataset.resumed=String(!!memory.sim);
    canvas.hidden = false;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight W A S D');
    canvas.setAttribute('aria-label', label);
    const source = new OfficeStore();
    // Scene participants come from the live City roster. Generated venue-host
    // NPCs are deliberately excluded so every visible participant is a real
    // agent or visitor with a stable session and clickable panel.
    const renamed = new Set<string>();
    const names=memory.sim?.site?.roomNames ?? new Map<string,string>();
    const storageKey=(id:string)=>'office.venue.name.'+place+'/'+id;
    const defaults=new Map<string,string>();
    const renamer=new RoomRenamer(ctx,{
      room(id){
        const path=defaults.get(id);
        return path ? {path,name:names.get(id)??path} : undefined;
      },
      save(id,name){
        renamed.add(id);
        try {
          if(name)localStorage.setItem(storageKey(id),name);
          else localStorage.removeItem(storageKey(id));
        } catch { /* Continue with the in-memory name when storage is denied. */ }
        if(name)names.set(id,name);else names.delete(id);
        layoutRevision++;
        refresh();
      },
    });
    ctx.root.append(renamer.el);
    function rename(event:Event){
      const at=(event as CustomEvent<{id:string,x:number,y:number}>).detail;
      renamer.open(at.id,at);
    }
    let previous = '';
    let {round,nextWing}=progress.get(place)??{round:0,nextWing:0};
    let plan:{ids:string[],activity?:string,title?:string,target:string,since:number}|undefined;
    function finishRound(){
      const sim=memory.sim;
      if(sim?.venueGathering){
        sim.venueGathering.release(sim);
        sim.venueGathering=undefined;
      }
      plan=undefined;
      previous='';
      round++;
    }
    function advance(){
      const sim=memory.sim;
      if(!sim || !plan)return;
      const area=[...sim.building.core,...sim.building.rooms].find(a=>a.id===plan!.target);
      if(area && !sim.venueGathering){
        sim.venueGathering=new VenueGathering(area.id,plan.ids,
          plan.ids.length===1 ? [] : exchangeLines(place,area,round));
      }
      // A stalled route may be retried elsewhere, never reported as a conversation.
      if(sim.venueGathering?.tick(sim) || sim.now-plan.since>90000)finishRound();
    }

    let jobs:TeamJob[]=[];
    const onTeam=(e:Event)=>{
      const update=(e as CustomEvent<{hires:string[];jobs:TeamJob[]}>).detail;
      jobs=update.jobs;
      previous='';
      refresh();
    };
    const dialog=canvas.closest('dialog');
    const stage=dialog?.querySelector<HTMLCanvasElement>('.town-play canvas[data-wing="'+place+'"]')??undefined;
    const focus=(event:Event)=>{
      const id=(event as CustomEvent<string>).detail;
      if(id)active?.focusRoom(id);else active?.overview();
    };
    const track=(e:Event)=>{
      const id=(e as CustomEvent<string>).detail;
      if([...guests(),...(island?.seated()??[])].some(a=>a.id===id))active?.focusAgent(id,{follow:e.type==='venue-track'});
    };
    dialog?.addEventListener('venue-track',track);
    dialog?.addEventListener('venue-center',track);
    dialog?.addEventListener('room-focus',focus);
    dialog?.addEventListener('team-hosts',onTeam);
    let appliedTheme = ctx.prefs.theme;
    let daylight = ctx.prefs.daylight;
    function refresh() {
      // A theme change need not produce a new roster snapshot.
      if(active && (appliedTheme !== ctx.prefs.theme || daylight !== ctx.prefs.daylight)){
        appliedTheme=ctx.prefs.theme;
        daylight=ctx.prefs.daylight;
        active.setOptions({theme:appliedTheme,daylight,dayNight:daylight!=='day'});
      }
      island?.refresh();
      const snap = ctx.store.snapshot;
      const here = guests();
      hosts = here.filter(a=>!a.id.startsWith('venue-host/'));
      if (canvas.dataset.hosts !== String(hosts.length)) canvas.dataset.hosts = String(hosts.length);
      const scene = stage?.dataset.wing === place ? stage.dataset : undefined;
      advance();
      const key = JSON.stringify([plan ? plan.target : [scene?.activity,scene?.cast], snap?.rev, here.map(a => [a.id,session(a),a.roomId,a.status]), layoutRevision]);
      if (key === previous) return;
      previous = key;
      if (!snap && !source.snapshot) return;
      const token = selected && session(selected);
      if (token && !here.some(a => session(a) === token)) {
        selected = undefined;
        canvas.dispatchEvent(new CustomEvent('venue-select', { bubbles: true }));
      }
      if (snap) syncProjects(rooms, place, here, new Map(snap.rooms.map(r => [r.id, r.name])));
      const local = venueSnapshot((snap ?? source.snapshot)!, place, label, here, rooms);
      // Count projected project rooms independently of activity and retreat wings.
      const projectIds = new Set(snap?.rooms.map(r=>r.id));
      canvas.dataset.projectRooms = String(local.rooms.filter(r=>projectIds.has(r.id)).length);
      projectJobs(local,place,jobs);
      const home='venue/'+place;
      const idle=[...new Set(local.agents.filter(a=>a.status==='idle' && a.roomId===home).map(a=>a.id))];
      if(plan && !plan.activity && !plan.target.startsWith('core:') &&
          !local.rooms.some(r=>r.id===plan!.target) &&
          !(plan.target.includes('/retreat/') && local.rooms.length%2))finishRound();
      if(plan && (!plan.ids.every(id=>idle.includes(id)) || (plan.ids.length===1 && idle.length>1)))finishRound();
      if(!plan && idle.length && memory.sim && (!scene || scene.cast)){
        const sim=memory.sim;
        const cast:string[]=JSON.parse(scene?.cast || '[]');
        const available=[...new Set([...cast.filter(id=>idle.includes(id)),...idle])];
        const ids=Array.from({length:Math.min(2,available.length)},(_,i)=>available[(round+i)%available.length]);
        const wings=[...sim.building.core,...local.rooms.filter(r=>!r.id.includes('/job/') && !r.id.includes('/usecase/'))];
        if(local.rooms.length%2 && place in venueWings){
          const suite=venueWings[place as keyof typeof venueWings][1];
          wings.push({...local.rooms[0],id:home+'/retreat/'+suite});
        }
        const activity=round%3===0 ? scene?.activity : undefined;
        const target=activity ? home+'/scene/'+encodeURIComponent(activity) : wings[nextWing++%wings.length]?.id;
        if(target)plan={ids,activity,target,title:scene?.title,since:sim.now};
      }
      if(plan?.activity)projectScene(local,place,plan.activity,plan.title,plan.ids);
      if(local.rooms.length%2 && place in exhibits){
        const suite=venueWings[place as keyof typeof venueWings][1];
        const title=roomNames[suite]();
        local.rooms.push({...local.rooms[0],slot:local.rooms.length,id:'venue/'+place+'/retreat/'+suite,name:title,path:label+' / '+title});
      }
      for(const room of local.rooms)defaults.set(room.id,room.name);
      for(const id of defaults.keys()){
        if(names.has(id) || renamed.has(id))continue;
        try{
          const saved=localStorage.getItem(storageKey(id));
          if(saved)names.set(id,saved);
        }catch{/* Storage is optional for visits. */}
      }
      source.pushReplay(local);
      canvas.dataset.rooms = String(local.rooms.length);
      canvas.dataset.present = String(here.length);
    }
    refresh();
    active = createWorld(canvas, source, { venue: true, venueMemory:memory,venueStage:stage, onRoomEntry:(style,pan,ambient)=>ctx.citySound?.(`room-${style}`,pan,ambient ? .16 : 1), onVenueFrame: () => island?.paint(), site: { place, label, roomNames:names, frontage:streets.get(ctx), workplace: hasWorkrooms(place) }, visit: true, enteringVenue });
    for(const a of memory.sim?.building.core??[])defaults.set(a.id,a.title??a.kind);
    active.onRoomContextMenu?.((id,at)=>renamer.open(id,at));
    dialog?.addEventListener('rename-venue-room',rename);
    active.onSound?.(cue=>{
      if(cue.kind.startsWith('pass-'))ctx.citySound?.(cue.kind,cue.pan,cue.gain);
    });
    const {followSelected,...settings}=ctx.world.getOptions();
    active.setOptions({ ...settings, theme:appliedTheme, carArrivals: false });
    active.visit.setVisitor(visitor);
    if (place === 'island') island = islandRoom(ctx, canvas, active.visit);
    const keyboard = venueKeys(canvas, active.visit);
    canvas.focus({ preventScroll: true });
    active.onSelect((hit) => {
      if (hit?.type === 'room') active?.focusRoom(hit.id);
      if (hit?.type === 'agent') {
        const guest = guests().find(a => a.id === hit.id);
        if (!guest) return;
        selected = guest;
        active?.focusAgent(hit.id, { follow: true });
        canvas.dispatchEvent(new CustomEvent('venue-select', { detail: hit.id, bubbles: true }));
      }
    });
    // Session changes preempt idle visits immediately. The local walking
    // clock still needs polling between snapshots for threshold crossings.
    unsubscribe = [()=>{progress.set(place,{round,nextWing});finishRound();},()=>{renamer.close();renamer.el.remove();dialog?.removeEventListener('rename-venue-room',rename);},()=>dialog?.removeEventListener('venue-center',track),()=>dialog?.removeEventListener('venue-track',track),()=>dialog?.removeEventListener('room-focus',focus),()=>dialog?.removeEventListener('team-hosts',onTeam),keyboard, ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
    function visibility() {
      window.clearInterval(timer);
      if (document.hidden) return;
      refresh();
      timer = window.setInterval(refresh, 200);
    }
    document.addEventListener('visibilitychange', visibility);
    unsubscribe.push(() => document.removeEventListener('visibilitychange', visibility));
    previous='';
    visibility();
  }
  return { hide, show, cast:()=>hosts, seats:()=>island?.seated()??[], preferAssistant: (token: string, leads: string[]) => island?.prefer(token, leads), selected: () => active ? selected?.id : undefined, invalidate: () => layoutRevision++ };
}

// Bind to the focused room only. An open editor, a hidden tab or a new venue
// must never inherit a held key from the previous room.
export function venueKeys(canvas: HTMLCanvasElement, visit: Pick<VisitWorld,'setIntent'|'openGear'>) {
  const pouch=document.createElement('button');
  pouch.type='button';
  pouch.className='venue-pouch';
  pouch.setAttribute('aria-haspopup','dialog');
  pouch.setAttribute('aria-keyshortcuts','B');
  pouch.setAttribute('aria-label',tr('Mochila'));
  pouch.title=tr('Mochila')+' (B)';
  pouch.onclick=()=>visit.openGear?.();
  if(canvas.id==='world')document.querySelector('.ui-topbar .ui-btn-town')?.after(pouch);
  else canvas.parentElement?.append(pouch);
  const keys = new Set<string>();
  const axes = new Map([
    ['arrowup', 'w'], ['arrowdown', 's'], ['arrowleft', 'a'], ['arrowright', 'd'],
    ['w', 'w'], ['s', 's'], ['a', 'a'], ['d', 'd'], ['shift', 'shift'],
  ]);
  function send() {
    const held = (alias: string) => Number([...keys].some(k => axes.get(k) === alias));
    visit.setIntent({ dx: held('d') - held('a'), dy: held('s') - held('w'), run: keys.has('shift') });
  }
  function change(e: KeyboardEvent) {
    const k = e.key.toLowerCase();
    if (!axes.has(k)) return;
    if (e.type === 'keydown') {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      keys.add(k);
    } else keys.delete(k);
    if (k !== 'shift') e.preventDefault();
    send();
  }
  function reset() {
    keys.clear();
    send();
  }
  function focus() { canvas.focus({ preventScroll: true }); }
  const controller = new AbortController();
  const opts = { signal: controller.signal };
  canvas.addEventListener('keydown', change, opts);
  canvas.addEventListener('keyup', change, opts);
  canvas.addEventListener('blur', reset, opts);
  canvas.addEventListener('pointerdown', focus, opts);
  window.addEventListener('blur', reset, opts);
  document.addEventListener('visibilitychange', reset, opts);
  return () => {
    controller.abort();
    pouch.remove();
    reset();
  };
}

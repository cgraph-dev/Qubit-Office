import {hostRole} from '../../world/layout/briefings';
import {names as roomNames} from '../../world/layout/departments';
import { terrace } from './island-terrace';
import { h } from '../dom';
import { ICONS } from '../icons';
import { tr } from '../../../../shared/i18n';
import { islandRoom } from './island-room';
import {localProfile} from './localVisits';
import {districtColors,exhibits} from '../../world/layout/venue';
import {streets} from './streetWindow';
import { hasWorkrooms } from './venueLife';
import { venueSnapshot } from './venueSnapshot';
import type { AgentInfo } from '../../../../shared/types';
import { OfficeStore } from '../../net/store';
import { createWorld, type VenueMemory, type VisitWorld } from '../../world';
import type { UiContext } from '../context';
import { session, syncProjects, type Rooms } from './desks';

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
  const picked=new Map<string,string>();
  let current='';
  let hosts:AgentInfo[]=[];
  let district: ReturnType<typeof districtMeeting> | undefined;
  let island: ReturnType<typeof islandRoom> | undefined;
  let active: ReturnType<typeof createWorld> | undefined;
  let timer = 0, layoutRevision = 0;
  function hide() {
    window.clearInterval(timer);
    for (const off of unsubscribe.splice(0)) off();
    district?.destroy();
    district=undefined;
    island?.destroy();
    island = undefined;
    if(active && selected) picked.set(current,session(selected));
    active?.destroy();
    active = undefined;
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
    canvas.dataset.resumed=String(!!memory.sim);
    canvas.hidden = false;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight W A S D');
    canvas.setAttribute('aria-label', label);
    const source = new OfficeStore();
    // This roster stays in the private room simulation. No desks, sessions,
    // permission requests or task assignments are created in the live store.
    const hostIndex=Object.keys(exhibits).indexOf(place);
    const names = ['Mika','Sol','Nora','Rin','Luna','Mae','Lea','Yara','Noa','Aya','Ari','Tess','Zoe','Liv','Eva','Eli','Ivy'];
    hosts = hostIndex < 0 || place === 'island' ? [] : [0,1,2].map(i => {
      const name = names[(hostIndex*3+i*5)%names.length];
      const actor=localProfile(name,400+hostIndex*4+i);
      actor.id='venue-host/'+place+'/'+i;
      actor.roomId='venue/'+place;
      actor.role=hostRole(place,i);
      if(place==='cabaret'||place==='redstreet'){
        actor.look='f';
        actor.parts={hairStyle:i===0?'wavy':'long',topStyle:'blouse',accessory:'earrings'};
      }
      return actor;
    });
    canvas.dataset.hosts=String(hosts.length);
    let previous = '';
    const originalHosts=hosts;
    const assigned=new Set<string>();
    const onTeam=(e:Event)=>{
      assigned.clear();
      for(const id of (e as CustomEvent<string[]>).detail)assigned.add(id);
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
      if([...hosts,...guests(),...(island?.seated()??[])].some(a=>a.id===id))active?.focusAgent(id,{follow:true});
    };
    dialog?.addEventListener('venue-track',track);
    dialog?.addEventListener('room-focus',focus);
    dialog?.addEventListener('team-hosts',onTeam);
    function refresh() {
      hosts=originalHosts.filter(a=>!assigned.has(a.id));
      island?.refresh();
      const snap = ctx.store.snapshot;
      const here = guests();
      const key = JSON.stringify([snap?.rev, here.map(a => [session(a), a.roomId]), layoutRevision]);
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
      if(stage){
        const title:Record<string,string>={fair:'Twilight midway',island:'Sunset lounge',hotel:'Sky suite',hall:'Council chamber',cinema:'Screening room',zoo:'Wildlife trail',beach:'Beach club',pool:'Pool deck',marina:'Fishing pier',cafe:'Coffee bar',football:'Match day',bank:'Vault',arcade:'Game floor',lab:'Research lab',school:'Classroom',stock:'Trading floor'};
        const at=Math.min(2,local.rooms.length);
        local.rooms.splice(at,0,{...local.rooms[0],id:'venue/'+place+'/scene',name:title[place]??label+' · Studio',path:label+' / Studio',slot:at});
        local.rooms.forEach((room,i)=>room.slot=i);
      }
      if(local.rooms.length%2 && place in exhibits){
        const suite=place==='island'?'library':place==='hospital'?'garden':place==='bank'?'archive':'gallery';
        const title=roomNames[suite]();
        local.rooms.push({...local.rooms[0],slot:local.rooms.length,id:'venue/'+place+'/retreat/'+suite,name:title,path:label+' / '+title});
      }
      local.agents.push(...hosts);
      source.pushReplay(local);
      canvas.dataset.rooms = String(local.rooms.length);
      canvas.dataset.present = String(here.length);
    }
    refresh();
    active = createWorld(canvas, source, { venue: true, venueMemory:memory,venueStage:stage, onRoomEntry:(style,pan)=>ctx.citySound?.(`room-${style}`,pan), onVenueFrame: () => (island ?? district)?.paint(), site: { place, label, frontage:streets.get(ctx), workplace: hasWorkrooms(place) }, visit: true, enteringVenue });
    const {followSelected,...settings}=ctx.world.getOptions();
    active.setOptions({ ...settings, carArrivals: false });
    active.visit.setVisitor(visitor);
    if (place === 'island') island = islandRoom(ctx, canvas, active.visit);
    else district=districtMeeting(canvas,active.visit,place,label);
    const keyboard = venueKeys(canvas, active.visit);
    canvas.focus({ preventScroll: true });
    active.onSelect((hit) => {
      if (hit?.type === 'room') active?.focusRoom(hit.id);
      if (hit?.type === 'agent') {
        const guest = guests().find(a => a.id === hit.id);
        if (!guest) {
          if(hosts.some(h=>h.id===hit.id))canvas.dispatchEvent(new CustomEvent('team-member',{detail:hit.id,bubbles:true}));
          return;
        }
        selected = guest;
        active?.focusAgent(hit.id, { follow: true });
        canvas.dispatchEvent(new CustomEvent('venue-select', { detail: hit.id, bubbles: true }));
      }
    });
    // Session changes preempt idle visits immediately. The local walking
    // clock still needs polling between snapshots for threshold crossings.
    unsubscribe = [()=>dialog?.removeEventListener('venue-track',track),()=>dialog?.removeEventListener('room-focus',focus),()=>dialog?.removeEventListener('team-hosts',onTeam),keyboard, ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
    function visibility() {
      window.clearInterval(timer);
      if (document.hidden) return;
      refresh();
      timer = window.setInterval(refresh, 200);
    }
    document.addEventListener('visibilitychange', visibility);
    unsubscribe.push(() => document.removeEventListener('visibilitychange', visibility));
    visibility();
  }
  return { hide, show, cast:()=>hosts, seats:()=>island?.seated()??[], preferAssistant: (token: string, leads: string[]) => island?.prefer(token, leads), selected: () => active ? selected?.id : undefined, invalidate: () => layoutRevision++ };
}

// Anchor the entrance to the main room without moving its camera or visitor.
function districtMeeting(canvas:HTMLCanvasElement,world:VisitWorld,place:string,label:string) {
  const colors=districtColors(place)??{accent:'#355880',tile:'#f3e7d4'};
  const layer=h('div',{class:'island-room'});
  canvas.after(layer);
  const {door,floor}=terrace(layer,()=>canvas.dispatchEvent(new CustomEvent('district-meeting',{bubbles:true})),{label,...colors});
  door.dataset.district=place;
  const guide=h('button',{type:'button',title:tr('Guia da sala'),attrs:{'data-venue-guide':'','aria-label':tr('Guia da sala')}});
  guide.innerHTML=ICONS.roomGuide;
  guide.onclick=()=>canvas.dispatchEvent(new CustomEvent('venue-guide',{bubbles:true}));
  layer.append(guide);
  layer.style.top='0';layer.style.height='100%';guide.style.left='32px';guide.style.top='36px';door.style.left='84px';door.style.top='36px';
  let previous='';
  function paint() {
    const room=world.roomScreen?.('venue/'+place);
    if(!room) {previous='';return;}
    const x=Math.round(room.x+room.w*.5),y=Math.round(room.y+room.h*.18);
    const top=canvas.offsetTop,height=canvas.clientHeight;
    const frame=[x,y,top,height].join('/');
    if(frame===previous) return;
    previous=frame;
    layer.hidden=false;
    guide.style.left=Math.round(room.x+room.w*.19)+'px';
    guide.style.top=Math.round(room.y+room.h*.46)+'px';
    layer.style.top=floor.style.top=top+'px';
    layer.style.height=floor.style.height=height+'px';
    door.style.left=x+'px';
    door.style.top=y+'px';
  }
  return {paint,destroy(){floor.remove();layer.remove();}};
}

// Bind to the focused room only. An open editor, a hidden tab or a new venue
// must never inherit a held key from the previous room.
function venueKeys(canvas: HTMLCanvasElement, visit: VisitWorld) {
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
    reset();
  };
}

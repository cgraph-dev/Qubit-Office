import { ridgePaths } from './ridge';
import { creekDecks } from './creek';
import { southLinks, landJoins,ridgeLinks } from './mainland';
import { summitShore,summitLake,meltwater,summitTrails,summitHomes } from './summitPlan';
import { airfieldScale, northRunwayY, terminalGate, terminalSpan, terminalRunwayY, taxiways } from './terminalPlan';
import { stadiumScale, lakeAxis, lakeOutline, lakeGate, stadiumTrails, lakeDecks } from './stadiumPlan';
import { headlands as sailCapes, harborTrails } from './soundPlan';
import { marshSpans, marshRoutes, deltaShore,alpineLake,alpineRiver,lagoons,deltaTrails,alpineTrails } from './reservePlan';
import { hillside, hillRoad, hillWalks } from './hillPlan';
import { beachSand, pierOutline, sandGates } from './southBeachPlan';
import { arena } from './nationalStadium';
import { marinaSpans } from './marinaPlan';
import { weatherLabel } from '../../world/climate';
import { createAvatar, updateAvatar } from '../avatar';
import type { AgentInfo } from '../../../../shared/types';
import { tr } from '../../../../shared/i18n';
import { stadiumWalks, districtShore, farmRoad, beachRescue, terminalAccess, shuttleRoad, stadiumCircuit,airportLink, terminalParking, footbridges } from './expansion';
import { ridgeLand, ridgeRiver } from './headlands';
import { shoreline, river, roadHierarchy, boardwalks, isLagoonPier, lighthouseBase, lightDeck, lagoonHalfWidth, lagoonPier, lagoonFork, farmLanding, beachPier } from './geography';

type Point = { x: number; y: number };
type View = Point & { w: number; h: number };

// Enter on the search field moves the camera. Only the explicit visit button enters a site.
export function wayfinder(
  tools: HTMLElement, bounds: View,
  lots: Record<string, number[]>, names: Map<string, string>,
  follow: HTMLSelectElement, agent: (id: string) => AgentInfo | undefined, jump: (site: string, focus?: View) => void,
  visit: (site: string, name: string) => void,
) {
  const box = document.createElement('div');
  box.className = 'town-finder';
  const info = document.createElement('div');
  const chart = document.createElement('canvas');
  chart.setAttribute('aria-hidden', 'true');
  chart.width = 600;
  chart.height = Math.round(chart.width * bounds.h / bounds.w);
  const input = document.createElement('input');
  input.type = 'search';
  input.autofocus = true;
  input.placeholder = tr('Buscar lugar ou agente');
  input.setAttribute('aria-label', input.placeholder);
  const results = document.createElement('div');
  const recent = document.createElement('div');
  const rail = document.createElement('nav');
  rail.className = 'town-portraits';
  rail.setAttribute('aria-label', tr('Seguir'));
  results.setAttribute('aria-live', 'polite');
  recent.setAttribute('role', 'group');
  recent.setAttribute('aria-label', tr('Destinos recentes'));
  box.append(info, chart, input, results, rail, recent);
  tools.prepend(box);
  const displayName = (id:string) => id==='northRidge'?'North Ridge':id==='sailHarbor'?'Sail Harbor':id==='silverRange'?'Silver Range':id==='tidalGardens'?'Tidal Gardens':id==='hillside'?'Hillside':id==='stadium'?'Qubit Stadium':id==='southBeach'?'South Beach':names.get(id);
  const remember = (id: string, focus?: View) => {
    if (!displayName(id)) return;
    for (const b of Array.from(recent.children)) if (b.getAttribute('data-recent') === id) b.remove();
    const button = choice(displayName(id)!, () => jump(id,focus));
    button.dataset.recent = id;
    recent.prepend(button);
    if (recent.childElementCount > 3) recent.lastElementChild!.remove();
  };
  function choice(name: string, select: () => void) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.onclick = select;
    return b;
  }
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Keep the focused portrait and the scroll position across roster updates.
  const cards = new Map<string, HTMLButtonElement>();
  function sync() {
    const ids = new Set<string>();
    for (const opt of Array.from(follow.options)) {
      const id = opt.value;
      const person = id && agent(id);
      if (!person) continue;
      ids.add(id);
      let card = cards.get(id);
      if (!card) {
        card = choice('', () => {
          if (!agent(id) || !Array.from(follow.options).some(o => o.value === id)) return sync();
          follow.value = id;
          follow.dispatchEvent(new Event('change'));
          tools.hidePopover();
        });
        card.append(createAvatar(person, 'xs'), document.createElement('span'));
        cards.set(id, card);
        rail.append(card);
      } else updateAvatar(card.firstElementChild as HTMLElement, person, 'xs');
      if (card.lastElementChild!.textContent !== opt.text) {
        card.lastElementChild!.textContent = opt.text;
        card.setAttribute('aria-label', tr('Seguir') + ' · ' + opt.text);
        card.title = opt.text;
      }
      card.setAttribute('aria-pressed', String(follow.value === id));
    }
    for (const [id, card] of cards) if (!ids.has(id)) {
      if (document.activeElement === card) input.focus();
      card.remove();
      cards.delete(id);
    }
    search();
  }
  function search() {
    results.replaceChildren();
    const query = normalize(input.value.trim());
    for (const card of cards.values()) card.hidden = !normalize(card.textContent ?? '').includes(query);
    rail.hidden = !rail.querySelector('button:not([hidden])');
    recent.hidden = !!query;
    if (!query) return;
    if ('sail harbor yacht club lighthouse'.includes(query))results.append(choice('Sail Harbor',()=>jump('sailHarbor')));
    if ('north ridge mountain village'.includes(query))results.append(choice('North Ridge',()=>jump('northRidge')));
    if ('silver range mountain alpine'.includes(query))results.append(choice('Silver Range',()=>jump('silverRange')));
    if ('tidal gardens islands mills'.includes(query))results.append(choice('Tidal Gardens',()=>jump('tidalGardens')));
    if ('hillside ridge cottages'.includes(query)) results.append(choice('Hillside',()=>jump('hillside')));
    if ('south beach praia sul plaja playa'.includes(query))
      results.append(choice('South Beach',()=>jump('southBeach')));
    if ('qubit stadium estadio stadion'.includes(query))
      results.append(choice('Qubit Stadium',()=>jump('stadium')));
    for (const [site, name] of names) {
      if (!normalize(name).includes(query) && !normalize(site).includes(query)) continue;
      const row = document.createElement('div');
      row.className = 'town-destination-actions';
      const open = choice(tr('Abrir'), () => visit(site, name));
      open.dataset.visit = site;
      open.setAttribute('aria-label', tr('Abrir') + ' · ' + name);
      row.append(choice(name, () => jump(site)), open);
      results.append(row);
    }
    if (rail.hidden && !results.childElementCount) results.textContent = tr('Nenhum resultado no mapa');
  }
  input.oninput = search;
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      (results.querySelector('button') ?? rail.querySelector<HTMLButtonElement>('button:not([hidden])'))?.click();
    }
  };
  const k = chart.width / bounds.w;
  const px = (x: number) => (x - bounds.x) * k;
  const py = (y: number) => (y - bounds.y) * k;
  // The chart is scaled for display. Test clicks in plan coordinates.
  const sand=new Path2D(beachSand),pier=new Path2D(pierOutline);
  const market=new Path2D();
  market.rect(sandGates[0],1016,sandGates[sandGates.length-1]-sandGates[0],168);
  const hit=document.createElement('canvas').getContext('2d')!;
  const sites = Array.from(names.keys());
  function crossing(x:number,y:number,pad=0){
    // Frame the crossing itself rather than the nearest building across the water.
    const [axis,start]=lagoonPier;
    if((Math.abs(x-axis)<=lagoonHalfWidth+6+pad && y>=start-pad && y<=lagoonFork+pad) ||
       (x>=lightDeck.left-4-pad && x<=axis+30+pad && y>=lightDeck.top-4-pad && y<=lightDeck.bottom+4+pad)){
      const north=lighthouseBase[1]-100,south=lagoonFork+40;
      return {id:'tidalGardens',focus:{x:2*axis,y:north+south,w:440,h:2*(south-north)}};
    }else if(x>=farmLanding[0]-12-pad && x<=farmLanding[1]+12+pad && Math.abs(y-beachPier)<=12+pad){
      return {id:'farm',focus:{x:farmLanding[0]+farmLanding[1],y:2*beachPier,w:656,h:440}};
    }
  }
  function closest(x: number, y: number) {
    const target=crossing(x/2,y/2);
    if(target)return target.id;
    if(Math.abs(x/2-arena.x)<456 && Math.abs(y/2-arena.y)<308)return 'stadium';
    if(x/2>=2860&&x/2<4360&&y/2>1100)return 'sailHarbor';
    if(x/2<2240&&y/2< -580)return 'northRidge';
    if(x/2>1620&&x/2<2380&&y<0)return 'silverRange';
    const [fx,fy,fw,fh]=lots.farm;
    if(Math.abs(x-fx)<=fw/2 && y>=fy-fh && y<=fy)return 'farm';
    if(x/2>=320 && x/2<=560 && y/2>=970 && y/2<=1070)return 'tidalGardens';
    if(x/2<2840&&y/2>1070)return 'tidalGardens';
    if(Math.abs(x/2-hillside.x)<hillside.w/2 && Math.abs(y/2-hillside.y)<hillside.h/2)return 'hillside';
    if([sand,pier,market].some(path=>hit.isPointInPath(path,x/2,y/2)))return 'southBeach';
    let best = '', distance = Infinity;
    for (const id of sites) {
      const [a,b,,h] = lots[id];
      const d = (a-x)**2 + (b-h/2-y)**2;
      if (d < distance) { distance = d; best = id; }
    }
    return best;
  }
  chart.onclick = e => {
    const r = chart.getBoundingClientRect();
    const x=(bounds.x+(e.clientX-r.left)*bounds.w/r.width)/2;
    const y=(bounds.y+(e.clientY-r.top)*bounds.h/r.height)/2;
    // A chart pixel can span the whole landing. MouseEvent rounds client
    // coordinates, so include one pixel of tolerance in plan units.
    const target=crossing(x,y,Math.max(bounds.w/r.width,bounds.h/r.height)/2);
    if(target)jump(target.id,target.focus);
    else jump(closest(x*2,y*2));
  };
  const base = chart.cloneNode() as HTMLCanvasElement;
  let ready = false;
  function paint() {
    const c = base.getContext('2d')!;
    c.fillStyle = '#11324b';
    c.fillRect(0,0,base.width,base.height);
    c.setTransform(k*2,0,0,k*2,px(0),py(0));
    c.fillStyle = '#285a53';
    for(const land of [...landJoins,summitShore,ridgeLand, shoreline, districtShore,...deltaShore,...sailCapes]) c.fill(new Path2D(land));
    c.fillStyle='#edcb8c';
    c.fill(sand);
    c.fillStyle='#c9a76e';c.fill(pier);c.fill(market);
    c.fillStyle='#285a53';
    for(const {left,right} of marinaSpans) c.fillRect(left,174,right-left,143);
    c.beginPath();
    c.ellipse(3512,229,102,26,0,0,Math.PI*2);
    c.fill();
    c.strokeStyle = '#11324b';
    c.lineWidth = 28;
    c.stroke(new Path2D(river));
    c.stroke(new Path2D(ridgeRiver));
    c.stroke(new Path2D(alpineRiver));
    c.stroke(new Path2D(meltwater));
    c.fillStyle='#11324b';c.fill(new Path2D([summitLake,alpineLake,...lagoons].join(' ')));
    c.strokeStyle='#c9a76e';c.lineWidth=7;
    for(const points of [...ridgePaths,...hillWalks,...ridgeLinks,...southLinks,...summitTrails,...summitHomes.map(({x,y,lane})=>[x,y,x,lane]),...stadiumWalks,...stadiumTrails,...deltaTrails.filter(p=>!marshRoutes.includes(p)),...marshSpans.map(({x,from,to})=>[x,from,x,to]),...alpineTrails,...harborTrails]){
      c.beginPath();
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.stroke();
    }
    // Show physical spans once, independent of the passing lanes.
    c.save();
    c.strokeStyle=c.fillStyle='#edbf84';c.lineCap='square';
    for(const [x,y,u,v] of boardwalks){
      c.lineWidth=isLagoonPier(x,y,u,v)?2*lagoonHalfWidth:12;
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    }
    for(const {x,top,bottom} of marshSpans)c.fillRect(x-10,top,20,bottom-top);
    const {left,top,right,bottom}=lightDeck;
    c.fillRect(left,top,right-left,bottom-top);
    c.restore();
    c.strokeStyle = '#91b2b5';
    c.lineWidth = 7;
    for (const lane of roadHierarchy.local) c.stroke(new Path2D(lane));
    c.stroke(new Path2D(hillRoad));
    c.lineWidth = 10;
    // Show physical streets, including service links. Train tracks and
    // fleet trajectories are not interchangeable with public roads.
    for(const lane of [...roadHierarchy.collector,...terminalAccess,stadiumCircuit,airportLink, terminalParking,beachRescue,farmRoad])
      c.stroke(new Path2D(lane));
    c.lineWidth=15;
    c.strokeStyle='#c9d8d0';
    for(const lane of [...roadHierarchy.primary,shuttleRoad]) c.stroke(new Path2D(lane));
    c.fillStyle='#536478';
    for(const x of taxiways)c.fillRect(terminalGate+(x-terminalGate)*airfieldScale-10,northRunwayY,20,terminalRunwayY-northRunwayY);
    for(const [y,w] of [[northRunwayY,1410*airfieldScale],[terminalRunwayY,terminalSpan]]){
      const start=terminalGate-w/2;
      c.fillRect(start,y-20,w,40);
      c.fillStyle='#e3ecec';
      for(let x=start+30;x<start+w-55;x+=90)c.fillRect(x,y-5,46,10);
      c.fillStyle='#536478';
    }
    c.fillStyle='#239daa';c.fill(new Path2D(lakeOutline));
    c.fillStyle='#ffce87';c.fillRect(lakeAxis-10,lakeGate,20,740-lakeGate);
    for(const {gate,y,dir,end} of lakeDecks)c.fillRect(gate,y-12,dir*end,24);
    c.fillStyle='#c37c69';
    c.save();c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);c.translate(-arena.x,-arena.y);
    c.beginPath();c.roundRect(arena.x-880,arena.y-530,1760,1060,530);c.fill();
    c.fillStyle='#6ec487';c.fillRect(arena.x-arena.length/2,arena.y-arena.width/2,arena.length,arena.width);c.restore();
    c.fillStyle='#cc9559';
    for(const {x,y,length,vertical} of creekDecks){
      if(vertical)c.fillRect(x-4,y,8,length);
      else c.fillRect(x,y-4,length,8);
    }
    for(const [a,b,y] of footbridges) c.fillRect(a,y-4,b-a,8);
    c.resetTransform();
    for (const id of sites) {
      const [x,y,w,h] = lots[id];
      c.fillStyle = id === 'tower' ? '#ffd360' : '#baabce';
      c.fillRect(px(x-w/2),py(y-h),w*k,h*k);
    }
    ready = true;
  }
  let next = 0;
  tools.addEventListener('beforetoggle', event => {
    if ((event as ToggleEvent).newState === 'closed') return;
    tools.scrollTop = 0;
    next = 0;
    input.value = '';
    sync();
  });
  function update(view: View, hour: number, people: Map<string, Point>, me: Point, changed: boolean) {
    if (!tools.matches(':popover-open')) return;
    if (changed) sync();
    const now = performance.now();
    if (now < next) return;
    next = now + 100;
    if (!ready) paint();
    const c = chart.getContext('2d')!;
    c.drawImage(base,0,0);
    function dot(p: Point, color: string) {
      c.beginPath();
      c.arc(px(p.x),py(p.y),4,0,Math.PI*2);
      c.fillStyle = color;
      c.fill();
    }
    for (const [id,p] of people) dot(p, id === follow.value ? '#ff7eba' : '#73ffff');
    dot(me, '#ffe25a');
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.strokeRect(px(view.x-view.w/2),py(view.y-view.h/2),view.w*k,view.h*k);
    const time = [Math.floor(hour), Math.floor(hour*60)%60].map(n => String(n).padStart(2,'0')).join(':');
    const text = [time, weatherLabel(), view.w >= bounds.w ? tr('Visão geral') : displayName(closest(view.x,view.y))].filter(Boolean).join(' · ');
    if (info.textContent !== text) info.textContent = text;
  }
  function openSearch() {
    if (!tools.matches(':popover-open')) tools.showPopover();
    input.focus();
    input.select();
  }
  return { remember, update, openSearch };
}

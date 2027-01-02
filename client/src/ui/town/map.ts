import {streetContact} from './roomImpact';
import { ScreenObstacles } from './screenObstacles';
import { gearKey } from '../../world/actionKey';
import { cityActions } from './cityActions';
import { contactTime, spellCue, spellSeconds } from '../../audio/spells';
import { cityAppearance as appearanceFromSeed } from './cityAppearance';
import { surfaceLight } from '../../art/town/surfaceLight';
import {fleetIds,registerFleetResidents,underDeck} from './fleetResidents';
import {yachtCrew,registerYachtResidents} from './yacht';
import {soundFleet,registerSoundResidents} from './soundResidents';
import {marinaIds,registerMarinaResidents} from './marinaResidents';
import { registerFairResidents } from './fairResidents';
import {cyclistFeet} from './cycling';
import {fleetLight} from './vehicles';
import { registerTennisResidents } from './tennisSquads';
import { registerVolleyResidents } from './beachSquads';
import {crew, waterCrew} from './outdoorCrew';
import { pickStadiumSeat } from './stadiumPicker';
import { tideTraffic } from "./tideGates";
import { northRidge } from './summitPlan';
import { marinaDeparture } from './marinaDeparture';
import { marinaBenches, benchGeometry, sailHarbor } from './soundPlan';
import { silverRange,tidalGardens } from './reservePlan';
import { hillside } from './hillPlan';
import { furnitureSeats,breakSeat,breakPlaces } from './outdoorSeats';
import { resortTargets } from './resortAccess';
import { singleFacing, southBeach } from './southBeachPlan';
import { visibleActivity, visibleStreetLayer } from './streetVisibility';
import { bridgeLabelSide } from './bridgeTraffic';
import { layoutCaptions, type StreetCaption } from './captionLayout';
import { walkerTrace } from './trackedWalker';
import { publicSigns } from './publicSigns';
import {paintStreetOptics} from './streetOptics';
import { zoneFor } from '../../art/town/blocks';
import { addressById, addressDoor, addressLots, addressPose, beginAddressVisit, localAddresses } from './addressVisits';
import { bikePose, drawBicycle } from './bicycleArt';
import { changeClosure, roadAt, type StreetPoint } from './diversions';
import { cityLighting } from './cityLighting';
import { prepareLights } from '../../art/town/facadeLights';
import { eastLots, eastThreshold } from './eastLots';
import { streetLighting } from './nightNetwork';
import { thresholdLights } from './thresholdLight';
import {activityScale,cityScale} from '../../art/town/cityScale';
import {openAt} from './automaticDoor';
import { stationPanel } from './stationPanel';
import { trailGate } from './regional';
import { rhythms } from './rhythms';
import { departure, intention, prepare, restDraw } from './errands';
import { dispatchResidents, residentTrip } from './residentTrips';
import { visitorScene } from './localVisits';
import { seasonalSky } from './festivals';
import {streetWindow,streets} from './streetWindow';
import { relocateView } from './relocatedTrips';
import {resumedCity,saveCity} from '../cityResume';
import { mapResolution } from './mapResolution';
import { frameGate } from '../../world/pacing';
import { currentWeather } from '../../world/climate';
import type { HeldItem as StreetItem } from '../../art';
import { contact } from './airEffects';
import { tossBase } from '../../art/town/rides';
import { attractions } from '../../art/town/midway';
import { duskTrail, linkPaths } from './trailLinks';
import { windowCall, windowLine } from './prisonWindows';
import { setback } from '../../art/town/forecourt';
import { aquatics } from './aquatics';
import { indoorSeconds, localProfile, stopPhase, localVisits, streetShift } from './localVisits';
import { residents, residentLook } from '../../../../shared/residents';
import { seasonalThemeFor } from '../../world/api';
import { councilBoard } from './council';
import { canVisit } from './presence';
import { outingControls } from './outings';
import { stopLine } from './yardBreak';
import { coffeeAge, coffeeDuration, coffeeStep, leaveCafe, queueCafe, resumeCafe, vacantSeat, type CafeTrip } from './cafeTrip';
import { breakAt, isCourt, lockerAt } from './match';
import { arenaTime, vaultDuration } from './vaultRoute';
import { relics } from './relics';
import { parcelJournal } from './parcels';
import { linkedStories, paintStoryCargo } from './linkedStories';
import { companions } from './companions';
import { fieldGuide } from './sightings';
import { paintWildlife } from './riverWildlife';
import { paintVehicle, streetTraffic } from './vehicles';
import { phoneRecall } from './recall';
import { session, type Rooms } from './desks';
import type { AgentInfo } from '../../../../shared/types';
import { connected, ledger, scopedSessions } from './signals';
import { signalLabel } from './mission';
import { type StreetAim, trackSpell, streetSeat, streetReaction, streetImpact, streetRibbon } from './streetReaction';
import { type StreetFeet, paintHit, reaction, nearbyTarget, swingPoint, facadeFlash } from '../../art/town/gesture';
import { stops } from './scene';
import { programme, stayLength, venueSequence } from './venueLife';
import { nextAddress, beachAt, volleyDuration } from './idle';
import { repertoire } from './repertoire';
import { footfall, wetFooting } from './airEffects';
import { castHand, gearBag, gearButton, gearEffect, visitorLoadout } from './gear';
import { visitorEditor } from './visitor';
import { memorial } from './sanctuary';
import { residences } from './residential';
import { mountQuayCounters } from './quayMarket';
import { annexOffset, annexPitch, shoreActivity } from './expansion';
import { zooActions, zooWest as habitat } from './zoo';
const zooWest = {...habitat, x:habitat.x+annexOffset[0], y:habitat.y*annexPitch+annexOffset[1], h:habitat.h*annexPitch};
import type { WindowVisit } from './windows';
import { ICONS } from '../icons';
import { iconButton } from '../dom';
import { arrivalSlots, exitAvailable, freeArrival } from './arrivals';
import { guardianSite, guardian, guardPose, parkingIncident } from './incidents';
import { groundPitch } from '../../art/town/projection';
import { policePatrol } from './policeFlight';
import { rescue } from './rescue';
import { birdSeat, birdWalks, sparrows } from './courtyards';
import { activityDuration, admitVisitors, benchRotation, canJoin, releaseVisitor, type Activity } from './activities';
import { stationWarning } from './railSchedule';
import { crossingDepth, crossingOffset, strideFrame, advanceWalker, advanceBikeTrip, travelDistance, queueEntrances, queuePlatforms, queueWalkers } from './yielding';
import { gateQueue, throughDoor, stairPose, thresholdSeconds, turnOnSteps } from './gateQueue';
import { fairGate, ridgeBenches } from './ridge';
import { flights } from './ridgeWildlife';
import { flurries } from './highlands';
import { margin } from './headlands';
import { actionTiming, conversations, speaker } from './conversation';
import {
  approach,
  approachTime,
  gardenVisit, seatDetour, excursion,
  zooTour,
  returnToGate,
  visitLength,
  staysOutside,
  hasExcursion,
} from './excursions';
import { clipBeachBoarding, tramWindow } from './throughTram';
import { throughTramLine, busSeats, lines, connectedWalk, doorStep, journeyPhase, rideToDoor, reachableRide, platform, reserveDeparture, services, connectRide, islandTrip, onward, railFor, returnTrip, type Journey } from './journeys';
import { paintActivity } from './activityScene';
import { seat as plazaSeat } from '../../art/town/horticulture';
import { cityPulse } from '../feedback';
import { outskirts } from './waterfront';
import { outdoors } from './outdoors';
import { trackResidents, entrance as stadiumEntrance, stadiumGame } from './stadiumGame';
import { stadiumGround, arena, grandstand, restoredChair, stadiumSeatAt } from './nationalStadium';
import { bankAndPuddles, cityAmbient, cityLight, weather } from './weather';
import { idleSitMs } from '../../world/sim/behavior';
import { cargoControl, dispatch, dispatchAt, fireControl, serviceTraffic } from './dispatch';
import { cityEffects, cityControls } from './effects';
import { roadTransit, stopBenches } from './transit';
import { metro } from './metro';
import { wayfinder } from './wayfinder';
import { tr } from '../../../../shared/i18n';
import { nonStreetControl } from './nonStreetTraffic';
import { railClosurePlanner } from './railSchedule';

export const landmarks = () =>
  [
    ['exchange', tr('Bolsa de valores')],
    ['brokerage', tr('Rua financeira')],
    ['vice', tr('Rua das drogas · 18+')],
    ['island', tr('Ilha dos bilionários')],
    ['airport', tr('Aeroporto')],
    ['base', tr('Base militar')],
    ['trailers', tr('Parque de trailers')],
    ['borough', tr('Bairro de Ferro')],
    ['redstreet', tr('Rua da prostituição · 18+')],
    ['cabaret', tr('Striptease · 18+')],
    ['arcade', tr('Fliperama')],
    ['station', tr('Estação central')],
    ['alley', tr('Clube Neon')],
    ['suburb', tr('Subúrbio')],
    ['pingpong', tr('Praça de pingue-pongue')],
    ['garden', tr('Jardins')],
    ['restaurant', tr('Restaurante')],
    ['cinema', tr('Cinema')],
    ['marina', tr('Marina')],
    ['forest', tr('Bosque dos vaga-lumes')],
    ['zoo', tr('Zoológico')],
    ['farm', tr('Fazenda')],
    ['cave', tr('Caverna de cristal')],
    ['castle', tr('Castelo assombrado')],
    ['cemetery', tr('Cemitério')],
    ['dungeon', tr('Masmorra')],
    ['football', tr('Campo de futebol')],
    ['court', tr('Quadra de basquete')],
    ['school', tr('Escola')],
    ['hall', tr('Prefeitura')],
    ['hospital', tr('Hospital')],
    ['police', tr('Polícia')],
    ['prison', tr('Prisão')],
    ['hotel', tr('Hotel')],
    ['cafe', tr('Café da praça')],
    ['square', tr('Praça central')],
    ['bank', tr('Banco')],
    ['studio', tr('Estúdio')],
    ['tech', tr('Tecnologia')],
    ['fire', tr('Bombeiros')],
    ['depot', tr('Garagem')],
    ['market', tr('Mercado')],
    ['homes', tr('Residências')],
    ['port', tr('Porto')],
    ['beach', tr('Praia')],
    ['tower', tr('Qubit City')],
    ['park', tr('Parque')],
    ['pool', tr('Piscina')],
    ['theatre', tr('Teatro')],
  ] as const;

import {  paintCharacter, characterSprite, type Dir } from '../../art';
import type { UiContext } from '../context';
import * as old from './streets';
import { shoreFlock } from './seaLife';
import * as bay from './harbor';
import { sky } from './sky';
import { flight, fly, jetBounds } from '../../art/town/flight';
import { landscape, benches as oldBenches } from './landscape';

type Bench = readonly [number, number];
type Reservation = { bench: Bench; side: number; stadium?: number };
const classicPlaza = [
  [2048, 104],
  [2080, 104],
  [2128, 104],
  [2160, 104],
] as const;

// Reserve during the walk, so a third arrival cannot displace a seated pair.
// Reservations live on walkers and disappear as soon as the agent gets busy.
export function chooseBench(
  benches: readonly Bench[],
  reserved: readonly Reservation[],
  visitor: Bench | Reservation | undefined,
  start: number,
  singles: Pick<typeof singleFacing,'has'>=singleFacing,
): Reservation | undefined {
  let vacant: Reservation | undefined;
  for (let i = 0; i < benches.length; i++) {
    const bench = benches[(start + i) % benches.length];
    if (bench === visitor) continue;
    const here = reserved.filter((r) => r.bench === bench);
    if (visitor && 'bench' in visitor && visitor.bench === bench) here.push(visitor);
    if (singles.has(bench)) {
      if (!here.length) vacant ??= { bench, side: 0 };
      continue;
    }
    if (here.length === 1) return { bench, side: -here[0].side };
    if (!here.length) vacant ??= { bench, side: -1 };
  }
  return vacant;
}

// Only use a side cell when it connects directly to the bench centre.
// A nearest-cell search from the seat itself can cross a hedge or a curb.
export function seatApproach({bench,side,stadium}:Reservation, grid:{walkable(x:number,y:number):boolean}): Bench {
  if(stadium)return stadiumEntrance;
  const [x,y]=bench;
  if(!side || x%8 || y%8 || !grid.walkable(x/8,y/8) || !grid.walkable(x/8+side,y/8))return bench;
  return [x+8*side,y];
}

function marker(button: HTMLElement, key: string, value: string | undefined) {
  if (button.dataset[key] === value) return;
  if (value) button.dataset[key] = value;
  else delete button.dataset[key];
}

// Keep only local camera/visitor state across the live Office handoff.
const visits = new WeakMap<
  UiContext,
  {
    classic: boolean;
    zoom: number;
    cx: number;
    cy: number;

    labels: boolean;
    x: number;
    y: number;
    dir: Dir;
    seat?: Reservation;
  }
>();
export function prepareMap(ctx: UiContext) {
  if (visits.get(ctx)?.classic ?? resumedCity?.classic) return;
  return bay.prepareHarbor();
}
export function cityMap(
  parent: HTMLDialogElement,
  enter: (id: string, name: string) => void,
  ctx: UiContext,
  quiet: HTMLInputElement,
  rooms: Rooms,
  classic = visits.get(ctx)?.classic ?? resumedCity?.classic ?? false,
  prepared?: ReturnType<typeof bay.harbor>,
) {
  const { width, height, lots, directions } = classic ? old : bay;
  // The midway is drawn outside the rectangular lots. Use the connected wheel gate.
  const gate=(site:string)=>site==='fair'?fairGate:lots[site];
  const streetView=classic?undefined:streetWindow(gate);
  if(streetView)streets.set(ctx,streetView.paint);
  const network = classic ? old.network : bay.walking;
  const restore = !visits.has(ctx) && resumedCity?.classic===classic ? relocateView(resumedCity) : undefined;
  const saved = restore ? {...restore,seat:undefined} : visits.get(ctx)?.classic === classic ? visits.get(ctx) : undefined;
  const benches:Bench[] = classic ? [...oldBenches, ...classicPlaza] : [...bay.benches, ...stopBenches];
  const [homeX, homeY] = lots.tower;
  const arrivals = arrivalSlots(network, homeX, homeY);
  const map = document.createElement('div');
  map.className = 'town-map';
  // Restoring a zoomed map should not send dialog focus to the first
  // landmark and recenter the camera. Tab still reaches the landmarks.
  if(saved && saved.zoom>1 && !restore?.venue){
    map.tabIndex=-1;
    map.autofocus=true;
  }
  parent.append(map);
  if(restore?.venue)map.dataset.resumeVenue=restore.venue;
  const fringe = document.createElement('canvas');
  fringe.className = 'town-fringe';
  if (!classic) fringe.classList.add('camera-backdrop');
  map.append(fringe);
  const world = document.createElement('div');
  world.className = 'town-terrain';
  map.append(world);
  const canvas = document.createElement('canvas');
  // The expanded map sizes the backing store to the viewport in layout.
  if (classic) {
    canvas.width = width;
    canvas.height = height;
  }
  world.append(canvas);
  const c = canvas.getContext('2d')!;
  let viewWidth = canvas.width, viewHeight = canvas.height;
  const resolution = mapResolution();
  function sizeCanvas() {
    const w = Math.max(1, Math.round(viewWidth * resolution.scale));
    const h = Math.max(1, Math.round(viewHeight * resolution.scale));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }
  // The camera, HTML labels and pointer hits stay in CSS pixels. Use the
  // rounded backing dimensions per axis so even odd viewport sizes align.
  function projectCamera() {
    const sx = canvas.width / viewWidth, sy = canvas.height / viewHeight;
    c.setTransform(scale * sx, 0, 0, groundY * sy, ox * sx, oy * sy);
  }
  // The exterior renderer now supplies high-resolution terrain materials.
  // Keep the map canvas smooth during close-up camera transforms instead of
  // forcing the old pixel-art resampler.
  c.imageSmoothingEnabled = true;
  const {
    ground: terrain,
    disposeForest,
    parking, passingCars, cyclists,
    layers,
    vehicles,
  } = classic ? { ground: landscape(), disposeForest: undefined, layers: [], vehicles: undefined, parking:undefined, passingCars: undefined, cyclists: undefined } : prepared ?? bay.harbor();
  // The camera is the only zoom transform. A seated or moving agent
  // occupies the same world units as an actor in the activity layers.
  const streetScale = cityScale.person;
  const trace = walkerTrace();
  const lightStreets = streetLighting(lots,benches);
  const regularSeats=benches.slice();
  const furniture=furnitureSeats(classic?[]:[...layers,bay.activitySeats],benches);
  const facing=new Map<Bench,'up'|'down'|'left'|'right'>(singleFacing);
  const visitSeats=new Map<string,Bench>();
  for(const [bench,asset] of furniture){
    benches.push(bench);
    if(asset.publicSeat)regularSeats.push(bench);
    if(asset.visitSite)visitSeats.set(asset.visitSite,bench);
    if(asset.facing)facing.set(bench,asset.facing);
  }
  const lightLandings = thresholdLights(lots);
  const facadeSigns = classic ? [] : publicSigns.concat(layers.flatMap(layer => layer.signBounds ?? []));
  const groundPasses = layers.flatMap(layer => layer.groundPass ? [layer.groundPass] : []);
  if (!classic) groundPasses.push(stadiumGround);
  let layerCount=layers.length;
  let lightCity = cityLighting(lots, layers, lightStreets);
  // Parallel projection: foreshorten north/south ground distances only.
  // Keep the feet on their map cell and vertical sprites at full height.
  const pitch = classic ? 1 : groundPitch;
  let groundY = 1;
  const follow = document.createElement('select');
  follow.className = 'town-follow';
  follow.setAttribute('aria-label', tr('Seguir'));
  follow.add(new Option(tr('Seguir'), ''));
  follow.hidden = true;
  const districts: Record<string, { x: number; y: number; w: number; h: number }> = classic ? {} : {
    ...bay.commercialViews,
    suburb: { x: 1290, y: 54, w: 752, h: 460 },
    homes: { x: 2432, y: 488, w: 458, h: 360 },
    // Include the western boardwalk and its four habitats in the gate view.
    zoo: { x: 6308, y: 1120, w: 900, h: 640 },
    cemetery: { x: 5440, y: 1092, w: 952, h: 660 },
  };
  // A neighbourhood frame includes both the row of small houses and
  // the full projected apartment roof. Never discard either extent.
  if (!classic) for (const id of ['homes','suburb']) {
    const row = districts[id], tower = bay.commercialViews[id];
    const top = Math.min(row.y-row.h/2,tower.y-tower.h/2);
    const bottom = Math.max(row.y+row.h/2,tower.y+tower.h/2);
    const left = Math.min(row.x-row.w/2,tower.x-tower.w/2);
    const right = Math.max(row.x+row.w/2,tower.x+tower.w/2);
    districts[id] = {x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top};
  }
  const sites = landmarks();
  const namesBySite = new Map<string, string>(sites);
  // Comparison in world coordinates avoids measuring 49 DOM nodes per frame.
  const entranceCenters = sites.map(([id]) => {
    const [x,y,,h] = lots[id];
    return [x, y - h / 2] as const;
  });
  // The door is inset from the front edge, well below the lot centre.
  const doors = sites.map(([id]) => {
    const [x, y] = lots[id];
    if (!classic && Object.hasOwn(eastLots, id)) {
      const [dx, dy] = eastThreshold(id);
      return [x + dx, y + dy - 5] as const;
    }
    return [x, y - 2 * (setback(id) + 5)] as const;
  });
  const protectedPoints = doors.concat(entranceCenters);
  const actions = actionTiming();
  let highlightedPlace: string | undefined;
  function destinationFrame(id:string) {
    const [x,y,w,h]=lots[id];
    if (districts[id]) return districts[id];
    if (!classic) {
      if (id === 'island') return { x: 3940, y: 1610, w: 1024, h: 732 };
      if (id === 'port') return { x: 314, y: 1516, w: 650, h: 438 };
      if (id === 'fire') return { x: 2416, y: 1290, w: 458, h: 388 };
      if (id === 'depot') return { x: 320, y: 1150, w: 636, h: 432 };
    }
    return { x, y: y - h / (2 * pitch), w: w + 84, h: h / pitch + 112 };
  }
  const buttons = sites.map(([id, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.place = id;
    const zone=zoneFor(id);
    if(zone)b.dataset.zone=zone;
    const label = document.createElement('span');
    label.className = 'town-place-caption';
    label.textContent = name;
    b.append(label);
    const [x, y, w, h] = lots[id];
    const elevation = !classic && bay.commercialViews[id];
    if (elevation && id !== 'tower') {
      // The camera frame includes 72 world units of margin above the roof.
      // Anchor the caption to the projected building, keeping the hitbox fixed.
      const roof = y - elevation.y + elevation.h / 2 - 72;
      label.style.bottom = Math.max(100, 100 * roof / h) + '%';
      label.style.position = 'absolute';
    }
    Object.assign(b.style, {
      left: ((x - w / 2) * 100) / width + '%',
      top: ((y - h) * 100) / height + '%',
      width: (w * 100) / width + '%',
      height: (h * 100) / height + '%',
    });
    b.onclick = () => enter(id, name);
    b.onfocus = () => {
      // A pending wheel frame belongs to the old view, before the keyboard jump.
      if (b.matches(':focus-visible')) flushWheel();
      if (!b.hasAttribute('data-returning') && b.matches(':focus-visible') && zoom > 1) {
        follow.value = '';
        // Waterfront destinations include the working apron and approaches.
        // Leave the actual button bounds and the agent's destination untouched.
        if (!classic && id === 'tower') {
          frameHeadquarters();
          return;
        }
        const arrival = destinationFrame(id);
        // The large terminal must not force every subsequent keyboard
        // destination to keep its overview zoom.
        if (classic) frameDestination(arrival,zoom);
        else frameDestination(arrival,48,3.8);
      }
    };
    world.append(b);
    return b;
  });
  const headquarters = buttons.find(button => button.dataset.place === 'tower');
  // Fit the crown and the steps together, including the space occupied by the feed.
  function frameHeadquarters() {
    follow.value = '';
    frameDestination(bay.commercialViews.tower, 48, 1.4);
  }
  let holdTimer: number | undefined;
  function cancelHold() {
    window.clearTimeout(holdTimer);
    holdTimer = undefined;
  }
  function dismissTower() {
    cancelHold();
    delete map.dataset.inspectTower;
  }
  map.addEventListener('keydown', dismissTower);
  function holdTower() {
    holdTimer = undefined;
    if (map.hidden || moved || pointers.size !== 1) return;
    moved = true; // Consume the synthetic click following a long press.
    drag = undefined;
    map.dataset.inspectTower = 'true';
    frameHeadquarters();
  }
  const captionTargets = [...buttons];
  if (!classic) {
    // A second hit target, sharing the gate's dialog and roster.
    function frameAttraction(x: number, y: number, w: number, h: number) {
      flushWheel();
      if (zoom <= 1) return;
      follow.value = '';
      frameDestination({x: 2*x+w, y: 2*y+h, w: 2*w+120, h: 2*h+144}, 48, 3.8);
    }
    const annex = document.createElement('button');
    annex.type = 'button';
    annex.dataset.zooWest = '';
    const label = document.createElement('span');
    label.textContent = tr('Zoológico');
    label.className = 'town-place-caption';
    annex.append(label);
    captionTargets.push(annex);
    Object.assign(annex.style, {
      left: (zooWest.x * 200) / width + '%',
      top: (zooWest.y * 200) / height + '%',
      width: (zooWest.w * 200) / width + '%',
      height: (zooWest.h * 200) / height + '%',
    });
    annex.onfocus = () => {
      if (annex.matches(':focus-visible')) frameAttraction(zooWest.x, zooWest.y, zooWest.w, zooWest.h);
    };
    annex.onclick = () => enter('zoo', tr('Zoológico'));
    world.append(annex);
    const grove = document.createElement('button');
    grove.type = 'button';
    grove.tabIndex = -1;
    grove.setAttribute('aria-label', tr('Cemitério'));
    Object.assign(grove.style, {
      left: (memorial.x * 200) / width + '%',
      top: (memorial.y * 200) / height + '%',
      width: (memorial.w * 200) / width + '%',
      height: (memorial.h * 200) / height + '%',
    });
    grove.onclick = () => enter('cemetery', tr('Cemitério'));
    world.append(grove);
    for (const [x, y, w, h] of attractions) {
      const ride = document.createElement('button');
      ride.type = 'button';
      const mainGate = x === attractions[0][0];
      ride.tabIndex = mainGate ? 0 : -1;
      const title = document.createElement('span');
      title.className = 'town-place-caption';
      title.textContent = tr('Parque de diversões');
      ride.append(title);
      if (mainGate) {
        captionTargets.push(ride);
        ride.onfocus = () => {
          if (!ride.matches(':focus-visible')) return;
          frameAttraction(x, y, w, h);
        };
      }
      ride.dataset.ride = 'fair';
      ride.setAttribute('aria-label', tr('Parque de diversões'));
      Object.assign(ride.style, {
        left: x * 200 / width + '%', top: y * 200 / height + '%',
        width: w * 200 / width + '%', height: h * 200 / height + '%',
      });
      ride.onclick = () => enter('fair', tr('Parque de diversões'));
      world.append(ride);
    }
    mountQuayCounters(world,width,height,(x,y)=>{
      cancelWheel();
      follow.value='';
      touring=false;
      browsing=true;
      frameDestination({x,y,w:220,h:140},48,3.8);
    });
    // Each address opens its own district. Avoid repeating district labels and
    // tab stops, since both destinations already have keyboard-accessible gates.
    for (const { x, y, width: span, height: elevation, upper, district } of residences) {
      const door = document.createElement('button');
      door.type = 'button';
      door.tabIndex = -1;
      door.dataset.home = district;
      const name = sites.find(([id]) => id === district)![1];
      door.setAttribute('aria-label', name);
      const rise = (elevation+upper) / pitch;
      Object.assign(door.style, {
        left: ((2 * x - span) * 100) / width + '%',
        top: ((y - rise) * 200) / height + '%',
        width: (span * 200) / width + '%',
        height: (rise * 200) / height + '%',
      });
      door.onclick = () => enter(district, name);
      world.append(door);
    }
  }
  const tools = document.createElement('div');
  tools.className = 'town-tools';
  tools.popover = 'auto';
  const label = tr('Configurações do mapa');
  tools.setAttribute('role', 'group');
  tools.setAttribute('aria-label', label);
  const settings = iconButton(ICONS.search, tr('Buscar lugar ou agente'), () => {}, 'town-settings');
  settings.popoverTargetElement = tools;
  map.append(tools);
  function visitResult(id: string, name: string) {
    tools.hidePopover();
    enter(id, name);
  }
  if (classic) {
    const searchBox=document.createElement('div');
    searchBox.className='town-map-search';
    const search=document.createElement('input');
    search.type='search';search.placeholder=tr('Buscar prédio ou destino');search.setAttribute('aria-label',tr('Buscar prédio ou destino'));
    const results=document.createElement('div');results.className='town-map-search-results';
    searchBox.append(search,results);tools.append(searchBox);
    search.autofocus = true;
    tools.addEventListener('toggle', () => {
      if (tools.matches(':popover-open')) {
        search.focus({ preventScroll: true });
        search.select();
      }
    });
    search.oninput=()=>{
      const q=search.value.trim().toLocaleLowerCase();results.replaceChildren();
      if(!q)return;
      for(const [id,name] of sites.filter(([id,name])=>[id,name].some(v=>v.toLocaleLowerCase().includes(q))).slice(0,8)){
        const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{visitResult(id,name);};results.append(b);
      }
      if(!results.childElementCount){const empty=document.createElement('small');empty.textContent=tr('Nenhum destino encontrado');results.append(empty);}
    };
  }
  function anchorTools() {
    const rect = ctx.root.querySelector('.ui-topbar')!.getBoundingClientRect();
    tools.style.top = rect.bottom + 7 + 'px';
    tools.style.right = Math.max(8, Math.min(innerWidth - 336, innerWidth - rect.right)) + 'px';
    tools.style.maxHeight = Math.max(80, innerHeight - rect.bottom - 18) + 'px';
  }
  tools.addEventListener('beforetoggle', anchorTools);
  tools.addEventListener('wheel', (e) => e.stopPropagation());
  const disposeEffects = cityControls(tools, quiet);
  function control(label: string, run: () => void) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = run;
    tools.append(b);
    return b;
  }
  let zoom = saved?.zoom ?? 1,
    scale = 1,
    cx = saved?.cx ?? 640,
    cy = saved?.cy ?? 432,
    ox = 0,
    oy = 0;
  let backdrop = '',
    wheel = 0,
    factor = 1,
    dirty = true;
  // Only cull captions. Every lot stays clickable and keyboard accessible.
  let captionFrame = 0;
  let plates: DOMRect[] = [];
  const exclusions=new ScreenObstacles();
  function arrangeCaptions() {
    captionFrame = 0;
    if (map.classList.contains('camera-moving')) return;
    const all=world.classList.contains('labels');
    const bounds = map.getBoundingClientRect();
    const bottom = bounds.bottom;
    const gap = world.classList.contains('close-up') ? 5 : 10;
    const accepted: DOMRect[] = [];
    const panel = document.getElementById('ui-feed')?.getBoundingClientRect();
    if (!classic && panel?.width && panel.height) accepted.push(panel);
    const candidates=all ? captionTargets : captionTargets.filter(b =>
      b.matches(':hover,:focus-visible') || (b.dataset.place==='tower' && !world.classList.contains('close-up')));
    const captions = candidates.map((b) => ({
      b,
      rect: b.firstElementChild!.getBoundingClientRect(),
      priority: b.matches(':focus-visible') ? 3 : b.matches(':hover') ? 2 : b.dataset.place === 'tower' ? 1 : 0,
    }));
    captions.sort((a, b) => b.priority - a.priority);
    // Resolve visual focus with the existing caption pass. Pointer and
    // keyboard input share the same priority, without polling layout per frame.
    highlightedPlace = captions[0]?.priority >= 2 ? captions[0].b.dataset.place : undefined;
    for (const { b, rect: measured, priority } of captions) {
      // Measure all plates first. Remove the previous offset from the
      // measurement so repeated pans never accumulate drift.
      const label=b.firstElementChild as HTMLElement;
      const left=measured.left-(Number(label.dataset.nudge)||0);
      const dx=priority>=2 ? Math.max(bounds.left+5-left,Math.min(0,bounds.right-5-left-measured.width)) : 0;
      if(dx!==(Number(label.dataset.nudge)||0)){
        label.dataset.nudge=String(dx);
        label.style.transform=dx ? 'translateX('+dx+'px)' : '';
      }
      const rect=new DOMRect(left+dx,measured.top,measured.width,measured.height);
      const clipped =
        rect.left < bounds.left || rect.top < bounds.top || rect.right > bounds.right || rect.bottom > bottom;
      const overlaps = accepted.some(
        (r) =>
          rect.right + gap > r.left &&
          rect.left < r.right + gap &&
          rect.bottom + 3 > r.top &&
          rect.top < r.bottom + 3,
      );
      const hide = (priority < 2 && clipped) || overlaps;
      b.classList.toggle('caption-hidden', hide);
      if (!hide) accepted.push(rect);
    }
    plates=classic ? [] : accepted.map(r=>new DOMRect(r.left-bounds.left,r.top-bounds.top-4,r.width,r.height+8));
  }
  function queueCaptions() {
    if (!captionFrame) {
      captionFrame = requestAnimationFrame(arrangeCaptions);
    }
  }
  for (const event of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    world.addEventListener(event, queueCaptions);
  }
  const left = classic ? 0 : margin.side * 2;
  const top = classic ? 0 : margin.north * 2;
  const extentW = width + left * 2;
  const extentH = height + top + (classic ? 0 : margin.south * 2);
  // Keep the last full frame registered to world coordinates during input.
  // An overview behind it fills newly exposed edges when panning or zooming out.
  type View = { scale: number; ox: number; oy: number };
  let painted: View | undefined, overviewFrame: View | undefined;
  let previewUntil = 0, gestureUntil = 0;
  let lastRaster = -Infinity;
  let gridScale = 1;
  if (!classic) Object.assign(canvas.style, {
    position: 'absolute', left: '0', top: '0', transformOrigin: '0 0',
  });
  // An input sample and the next raster often share the same projection.
  // Publish a single CSS transform, including when the ratio is exactly 1.
  let gridX = NaN, gridY = NaN, gridRatio = NaN;
  function projectGrid() {
    const ratio = scale / gridScale;
    if (gridX !== ox || gridY !== oy || gridRatio !== ratio) {
      world.style.transform = `translate(${ox}px,${oy}px)` + (ratio === 1 ? '' : ` scale(${ratio})`);
      gridX = ox;
      gridY = oy;
      gridRatio = ratio;
    }
    return ratio;
  }
  let inputBounds: DOMRect | undefined;
  // Scale the existing hit grid and canvas as a single layer. Reflowing
  // every percentage-positioned site for each wheel event stalls input.
  world.style.transformOrigin = fringe.style.transformOrigin = '0 0';
  // Only keep framing a stationary arrival. Manual navigation and follow
  // take ownership immediately, including during a panel transition.
  let arrivalView: {x:number;y:number;zoom:number;inset:number;refresh:()=>void} | undefined;
  function camera(gesture = false, bottomInset = 0, refreshing = false) {
    if(arrivalView){
      if(gesture || cx!==arrivalView.x || cy!==arrivalView.y || zoom!==arrivalView.zoom)
        arrivalView=undefined;
      else bottomInset=arrivalView.inset;
    }
    // ResizeObserver keeps the backing extent current. Reading layout on
    // every pointer sample flushes unrelated feed and notification updates.
    const reuse = (gesture || refreshing) && !classic && painted;
    const w = reuse ? viewWidth : map.clientWidth,
      h = reuse ? viewHeight : map.clientHeight;
    if (w <= 0 || h <= 0) return;
    const fitScale = Math.min(w / extentW, h / (extentH * pitch));
    scale = fitScale * zoom;
    groundY = scale * pitch;
    const clamp = (n: number, v: number, max: number) => Math.min(max - v / 2, Math.max(v / 2, n));
    cx = (extentW * scale <= w ? extentW / 2 : clamp(cx + left, w / scale, extentW)) - left;
    // Clamp the visible region, excluding the floating feed on a destination
    // jump. The ocean continues behind it. Ordinary panning has zero inset.
    const inset = bottomInset / (2 * groundY);
    const visible = (h - bottomInset) / groundY;
    cy = (extentH <= visible ? extentH / 2 : clamp(cy + top - inset, visible, extentH)) - top + inset;
    ox = w / 2 - cx * scale;
    oy = h / 2 - cy * groundY;
    if (!classic && Number.isInteger(scale)) {
      ox = Math.round(ox);
      oy = Math.round(oy);
    }
    // A clamped gesture can leave the projection unchanged. Avoid taking
    // ownership of the compositor or hiding resident pins for a no-op drag.
    if (gesture && !classic && painted && gridX===ox && gridY===oy &&
        scale/gridScale===gridRatio && w===viewWidth && h===viewHeight) return;
    dirty = true;
    if (!classic && (fringe.width !== w || fringe.height !== h)) {
      painted = overviewFrame = undefined;
    }
    if (fringe.width !== w) fringe.width = w;
    if (fringe.height !== h) fringe.height = h;
    // A rapid zoom-out can expose almost the entire low-resolution
    // overview. Only reuse the last district frame for small gestures.
    if (!classic && gesture && painted && overviewFrame &&
        scale >= painted.scale*.62 && scale <= painted.scale*1.7 &&
        Math.abs(ox-painted.ox*scale/painted.scale) < w*.55 &&
        Math.abs(oy-painted.oy*scale/painted.scale) < h*.55) {
      // Keep hit targets dormant between wheel ticks, independently
      // of the live raster cadence. Leave headroom before the next
      // 60 Hz frame so a fractional tick doesn't cost an extra refresh.
      gestureUntil = performance.now() + 105;
      previewUntil = Math.min(gestureUntil, lastRaster + 14);
      const k = scale / painted.scale;
      projectGrid();
      const dx = ox - painted.ox*k, dy = oy - painted.oy*k;
      const covered = dx <= 0 && dy <= 0 && dx + w*k >= w && dy + h*k >= h;
      fringe.style.visibility = covered ? 'hidden' : '';
      if (!covered) {
        const f = scale / overviewFrame.scale;
        fringe.style.transform = `translate(${ox - overviewFrame.ox*f}px,${oy - overviewFrame.oy*f}px) scale(${f})`;
      }
      if (!map.classList.contains('camera-moving')) map.classList.add('camera-moving');
      return;
    }
    previewUntil = 0;
    // Repainting under a held gesture must not toggle every caption and
    // resident hit target, then remeasure them all on the next pointer event.
    if (refreshing && gestureUntil > performance.now()) {
      fringe.style.visibility = 'hidden';
    } else {
      gestureUntil = 0;
      inputBounds = undefined;
      map.classList.remove('camera-moving');
      queueCaptions();
    }
    // Paint the outer islands once per viewport. The zoomed town covers this layer.
    const key = classic ? [w, h, ctx.prefs.daylight, Math.floor(Date.now()/60000),currentWeather()].join('/') : '';
    if (classic && key !== backdrop) {
      backdrop = key;
      const fit = Math.min(w / width, h / height);
      const outer = fringe.getContext('2d')!;
      outskirts(outer, (w - width * fit) / 2, (h - height * fit) / 2, width * fit, height * fit);
      cityLight(outer, ctx.prefs.daylight);
    }
    // During a live redraw leave the percentage-positioned site grid
    // at its settled size. Its parent scales to the current camera and
    // the freshly rasterized canvas cancels that transform pixel for pixel.
    if (!gestureUntil || classic) {
      gridScale = scale;
      world.style.width = width * scale + 'px';
      world.style.height = height * groundY + 'px';
      world.classList.toggle('close-up', scale >= 0.78);
    }
    const ratio = projectGrid();
    if (!classic) {
      if (viewWidth !== w || viewHeight !== h || !canvas.style.width) {
        viewWidth = w;
        viewHeight = h;
        sizeCanvas();
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
      }
      canvas.style.transform = `scale(${1/ratio}) translate(${-ox}px,${-oy}px)`;
      projectCamera();
    }
  }
  function magnify(f: number, x = map.clientWidth / 2, y = map.clientHeight / 2, gesture = false) {
    const px = (x - ox) / scale,
      py = (y - oy) / groundY;
    const old = zoom;
    if (zoom * f <= 1) follow.value = '';
    zoom = Math.max(1, Math.min(48, zoom * f));
    cx = px + ((cx - px) * old) / zoom;
    cy = py + ((cy - py) * old) / zoom;
    camera(gesture);
  }
  function cancelWheel() {
    cancelAnimationFrame(wheel);
    wheel = 0;
    factor = 1;
  }
  // The world moves inside a stationary map. Reading the map bounds
  // after each live paint forces layout of unrelated UI on the input path.
  function invalidateBounds(event: Event) {
    if (!(event.target instanceof Element) || event.target.contains(map)) inputBounds = undefined;
  }
  window.addEventListener('scroll',invalidateBounds,true);
  window.addEventListener('resize',invalidateBounds);
  function gestureBounds() {
    if (!inputBounds || performance.now() >= gestureUntil) inputBounds = map.getBoundingClientRect();
    return inputBounds;
  }
  let wheelX = 0, wheelY = 0;
  function flushWheel() {
    if (!wheel) return;
    const change = factor;
    cancelWheel();
    const bounds = gestureBounds();
    magnify(change, wheelX - bounds.left, wheelY - bounds.top, true);
  }
  function overview() {
    cancelWheel();
    follow.value = '';
    zoom = 1;
    camera();
  }
  let browsing = false;
  function focusAt(x: number, y: number) {
    browsing = false;
    cancelWheel();
    follow.value = '';
    cx = x;
    cy = y;
    // Leave room for a full standing sprite and its speech bubble even
    // when the phone is sideways. Manual wheel zoom keeps its own limits.
    const streetScale = Math.min(classic ? 2 : 5.2, map.clientWidth / 145, map.clientHeight / 126);
    zoom = Math.min(
      48,
      Math.max(
        1,
        streetScale / Math.min(map.clientWidth / extentW, map.clientHeight / (extentH * pitch)),
      ),
    );
    camera();
  }
  control(tr('Nível da rua'), () => focusAt(me.x, me.y));
  const labels = iconButton(ICONS.labels, tr('Nomes'), () => {
    labels.setAttribute('aria-pressed', String(world.classList.toggle('labels')));
    queueCaptions();
  }, 'ui-map-labels');
  ctx.root.querySelector('.ui-topbar__right .ui-btn-group')?.append(labels, settings);
  const transit = document.createElement('select');
  transit.setAttribute('aria-label', tr('Transporte'));
  const stations: [string, number, number][] = [
    ...[
      ['tower', tr('Centro urbano')],
      ['station', tr('Estação central')],
      ['exchange', tr('Rua financeira')],
      ['alley', tr('Clube Neon')],
      ['cabaret', tr('Distrito da luz vermelha')],
      ['depot', tr('Zona industrial')],
      ['suburb', tr('Subúrbio')],
      ['cave', tr('Caverna de cristal')],
      ['dungeon', tr('Masmorra')],
      ['airport', tr('Aeroporto')],
      ['garden', tr('Jardins')],
      ['borough', tr('Bairro de Ferro')],
      ['beach', tr('Praia')],
    ].map(([id, label]): [string, number, number] => [label, lots[id][0], lots[id][1]]),
  ];
  transit.add(new Option('Ⓜ ' + tr('Transporte'), ''));
  function arrive(x: number, y: number) {
    seat = undefined;
    if(!cancelApproach())return;
    me.x = x;
    me.y = y;
    me.route = [];
    if (classic) return focusAt(x,y);
    const site=sites.find(([id])=>lots[id][0]===x && lots[id][1]===y);
    if (!site) return focusAt(x,y);
    cancelWheel();
    follow.value = '';
    browsing = false;
    const id=site[0];
    const height=lots[id][3];
    // Keep the rider visible above the activity feed. Large campuses
    // need the entrance area at street scale instead of an overview.
    const arrival = id==='beach' ? {x,y:y-height*.33,w:height*1.25,h:height*.66+96}
      : id==='airport' ? {x,y:y-158,w:780,h:440}
      : id==='garden' ? {x,y:y-182,w:650,h:486}
      : destinationFrame(id);
    const refresh=()=>{
      const inset=frameDestination(arrival,48,id==='tower'?1.4:3.8,24);
      arrivalView={x:cx,y:cy,zoom,inset,refresh};
    };
    refresh();
  }
  // Road rides can end at any public entrance. Rail retains its own stops.
  // Arrive on the pavement, never inside a venue or past an entry notice.
  const roadStops: [string, number, number][] = sites.map(([id, label]) =>
    [label, lots[id][0], lots[id][1]]);
  const rides = roadTransit(parent, transit, roadStops, quiet, arrive, classic ? undefined : openStation);
  const platforms = classic ? undefined : rides.stops(world, layers, width, height, namesBySite);
  const birdsOption = new Option(tr('Observar pássaros'), 'agent/birds');
  const ridgeOption = new Option(tr('Trilha da serra'), 'agent/ridge');
  const stadium=stadiumGame();
  const toStadium=new Set<string>();
  const footballOption=new Option('Qubit Stadium · '+tr('Campo de futebol'),'agent/stadium');
  const outings = document.createElement('optgroup');
  outings.hidden = true;
  if (!classic) {
    outings.append(new Option(tr('Sentar-se'), 'agent/sit'));
    outings.append(footballOption,ridgeOption, birdsOption);
    for (const [kind, label] of rides.modes) outings.append(new Option(label, 'agent/' + kind));
    for (const [id, label] of landmarks()) {
      if (!['redstreet', 'cabaret', 'vice'].includes(id)) outings.append(new Option(label, 'visit/' + id));
    }
    transit.insertBefore(outings, transit.querySelector('optgroup'));
  }
  const railGroup = document.createElement('optgroup');
  railGroup.label = tr('Metrô');
  transit.append(railGroup);
  stations.forEach(([name], i) => railGroup.append(new Option(name, String(i))));
  transit.add(new Option(classic ? tr('Cidade portuária') : tr('Bairro antigo'), 'switch'));
  const subway = metro(parent, stations, quiet, () => enter('station', tr('Estação central')), arrive, () => visitor.look, classic ? undefined : () => clock);
  transit.onchange = () => {
    if (transit.value === 'switch') {
      enter(classic ? 'harbor' : 'classic', '');
      return;
    }
    if (!transit.value) return;
    ctx.citySound?.('elevator');
    if (transit.value.includes('/')) {
      const id = follow.value;
      const p = crowd.get(id);
      if (p && !rides.passengers.has(id)) {
        // Keep the latest request on the walker. A work recall drops the
        // walker and its request together, even inside a private courtyard.
        const sameVenue = transit.value === 'visit/' + (p.inside || p.outside || p.destination);
        if (!sameVenue) parcels?.cancel(id, clock);
        p.pending = transit.value;
        const sameYard = p.outside && p.pending === 'visit/' + p.outside;
        const age = Math.max(0, clock - p.entered);
        if (p.outside === 'tower' && (p.homebound || p.exiting) && !p.retreat) {
          // A change of mind on the HQ steps reverses the current stride.
          if (sameYard) p.pending = '';
          if (!!sameYard !== p.homebound) {
            const duration = approachTime('tower');
            p.homebound = !!sameYard;
            p.exiting = !p.homebound;
            p.entered = clock - Math.max(0, duration - age);
            p.pause = p.entered + duration;
          }
        } else if (p.retreat) {
          if (sameYard) p.pending = '';
          if (!!sameYard === p.exiting) {
            p.exiting = !p.exiting;
            p.entered = clock - Math.max(0, p.retreat.duration - age);
            p.pause = p.entered + p.retreat.duration;
          }
        } else if (sameYard && !p.exiting) {
          p.pending = '';
        } else if (p.outside && !p.exiting) {
          p.homebound = false;
          p.retreat = returnToGate(p.outside, age, Math.abs((skippedVisits.get(p)??Infinity)-p.entered)<.001);
          p.entered = clock;
          p.exiting = true;
          p.pause = clock + (p.retreat?.duration ?? 0);
        } else if (!classic && p.inside && approachTime(p.inside) &&
            turnOnSteps(p, clock, sameVenue, p.coffee ? coffeeDuration : encounters.has(id) ? vaultDuration : stayLength(p.inside, 24 + ((p.seed >>> 0) % 8)))) {
          if (sameVenue) {
            p.pending = '';
            if (p.coffee) resumeCafe(p.coffee, clock - p.entered);
          }
        } else if (p.inside && p.coffee) {
          if (p.exitAt === undefined && p.pending === 'visit/cafe' && coffeeAge(p.coffee, age) < 23) {
            p.pending = '';
            p.entered = clock - resumeCafe(p.coffee, age);
          } else {
            p.entered = clock - leaveCafe(p.coffee, age);
          }
          p.pause = p.entered + (p.coffee.reverseAt === undefined ? coffeeDuration : 2 * p.coffee.reverseAt);
        } else if (sameVenue) {
          p.pending = '';
        } else {
          p.homebound = false;
          if (p.inside) p.pause = clock;
        }
      }
    } else if (!rides.choose(transit.value)) subway.ride(Number(transit.value));
    transit.selectedIndex = 0;
  };
  world.classList.toggle('labels', !!saved?.labels);
  labels.setAttribute('aria-pressed', String(!!saved?.labels));
  tools.append(transit, follow);
  function preference(key: string, title: string) {
    const button = control(title, () => {
      const next = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed',String(next));
      try { localStorage.setItem(key, next ? '1' : '0'); } catch { /* session only */ }
    });
    let pressed = false;
    try { pressed = localStorage.getItem(key) === '1'; } catch { /* private mode */ }
    button.setAttribute('aria-pressed',String(pressed));
    return button;
  }
  const sparse = preference('city.lightFx', tr('Menos partículas'));

  const reduce = document.createElement('label');
  reduce.className = 'town-motion';
  const mirror = document.createElement('input');
  mirror.type = 'checkbox';
  reduce.append(mirror,tr('Movimento reduzido'));
  tools.append(reduce);
  function syncMotion() {
    mirror.checked = quiet.checked;
    mirror.disabled = quiet.disabled;
  }
  tools.addEventListener('beforetoggle', syncMotion);
  mirror.onchange = () => { if (!quiet.disabled) quiet.click(); syncMotion(); };
  let nextPhrase = 0, phrase = 0;
  if (!classic)
    control(tr('Trilha da serra'), () => {
      follow.value = '';
      [cx, cy] = ridgeBenches[1];
      const w = map.clientWidth,
        h = map.clientHeight;
      if (w <= 0 || h <= 0) return;
      zoom = Math.min(
        48,
        Math.max(1, Math.min(w / 550, h / 340) / Math.min(w / extentW, h / (extentH * pitch))),
      );
      camera();
    }).dataset.ridge = '';
  const ro = new ResizeObserver(() => {
    if (tools.matches(':popover-open')) anchorTools();
    if(arrivalView)arrivalView.refresh();
    else camera();
  });
  ro.observe(map);
  const feedPanel = document.getElementById('ui-feed');
  let settleArrival: number | undefined;
  const feedObserver = new ResizeObserver(()=>{
    queueCaptions();
    // Wait for CSS height transitions to settle instead of zooming every frame.
    window.clearTimeout(settleArrival);
    if(arrivalView)settleArrival=window.setTimeout(()=>arrivalView?.refresh(),90);
  });
  const notifications=map.closest('.ui-root')?.querySelector('.ui-toasts');
  if(notifications && !classic)feedObserver.observe(notifications);
  if (feedPanel && !classic) feedObserver.observe(feedPanel);
  map.onwheel = (e) => {
    dismissTower();
    e.preventDefault();
    if (!e.deltaY) return;
    factor *= e.deltaY < 0 ? 1.18 : 1 / 1.18;
    wheelX = e.clientX;
    wheelY = e.clientY;
    if (!wheel) wheel = requestAnimationFrame(flushWheel);
  };
  let drag: { x: number; y: number; cx: number; cy: number } | undefined,
    moved = false;
  const pointers = new Map<number, [number, number]>();
  const separation = () => {
    const [a, b] = Array.from(pointers.values());
    return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]));
  };
  let touchStart=false;
  map.onpointerdown = (e) => {
    touchStart=e.pointerType==='touch';
    if (e.button===2)return;
    dismissTower();
    moved = false;
    if (tools.contains(e.target as Node)) return;
    if (e.pointerType === 'touch') {
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size > 1) {
        drag = undefined;
        moved = true;
        return;
      }
    }
    if (!classic && e.pointerType === 'touch' && headquarters) {
      // Chrome can retarget a touch to an adjacent marker at island
      // scale. Check the actual contact against the transformed HQ lot
      // for long presses only. Ordinary taps keep their original target.
      const rect = headquarters.getBoundingClientRect();
      if (headquarters.contains(e.target as Node) ||
          (e.clientX >= rect.left && e.clientX < rect.right &&
           e.clientY >= rect.top && e.clientY < rect.bottom)) {
        holdTimer = window.setTimeout(holdTower, 450);
      }
    }
    drag = { x: e.clientX, y: e.clientY, cx, cy };
  };
  map.onpointermove = (e) => {
    if (pointers.has(e.pointerId)) {
      const before = pointers.size === 2 ? separation() : 0;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (before) {
        const [a, b] = Array.from(pointers.values()),
          box = gestureBounds();
        magnify(separation() / before, (a[0] + b[0]) / 2 - box.left, (a[1] + b[1]) / 2 - box.top, true);
        return;
      }
    }
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    // The threshold starts a drag. Once captured, track the last five pixels too.
    if (moved || Math.hypot(dx, dy) > 5) {
      cancelHold();
      moved = true;
      if (follow.value) follow.value = '';
      if (!map.hasPointerCapture(e.pointerId)) map.setPointerCapture(e.pointerId);
      cx = drag.cx - dx / scale;
      cy = drag.cy - dy / groundY;
      camera(true);
    }
  };
  map.onpointercancel = map.onpointerup = (e: PointerEvent) => {
    cancelHold();
    if (e.type === 'pointercancel') dismissTower();
    pointers.delete(e.pointerId);
    drag = undefined;
  };
  map.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  function walker(x: number, y: number, seed: number) {
    return {
      x,
      y,
      seed,
      route: [] as number[],
      dir: 'down' as Dir,
      pause: 0,
      walk: false,
      destination: '',
      pending: '',
      retreat: undefined as ReturnType<typeof returnToGate>,
      outside: '',
      exiting: false,
      inside: '',
      exitAt: undefined as number | undefined,
      coffee: undefined as CafeTrip | undefined,
      homebound: false,
      entered: 0,
      visits: 0,
      leaveAt: 0,
      rides: 0,
      afterVisit: undefined as Journey | undefined,
      reservation: undefined as Reservation | undefined,
      seated: false,
      curbOffset: 19,
      doorAlpha: 1,
      satAt: 0,
    };
  }
  const visitClaims=new Map<string,object>();
  const skippedVisits=new WeakMap<object,number>();
  function visitPosition(actor:object,site:string,age:number){
    const bench=visitSeats.get(site);
    if(!bench || !seatDetour(site,age))return gardenVisit(site,age);
    const start=clock-age;
    const owner=visitClaims.get(site);
    const skipped=skippedVisits.get(actor);
    if(seat?.bench===bench || (owner && owner!==actor) ||
        (skipped!==undefined && Math.abs(start-skipped)<.001)){
      skippedVisits.set(actor,start);
      return gardenVisit(site,age,true);
    }
    visitClaims.set(site,actor);
    resting.add(bench);
    return gardenVisit(site,age);
  }
  function localPosition(p: ReturnType<typeof walker>) {
    if (!p.outside) return;
    const elapsed = clock - p.entered;
    if (p.homebound && p.outside === 'tower') return approach('tower', elapsed);
    if (p.retreat) return p.retreat.at(elapsed, !p.exiting);
    if (p.exiting) return approach(p.outside, elapsed, true);
    return visitPosition(p,p.outside,elapsed);
  }
  const activeFeet = new Map<string, { x: number; y: number; onBench?: boolean; shirt?:string; warming?:boolean }>();
  // Keep the observer beside reception, clear of the single-file exit.
  const sidewalk = classic ? undefined : (arrivals.find(s => s.y === homeY) ?? arrivals[0]);
  const me = walker(saved?.x ?? sidewalk?.x ?? homeX, saved?.y ?? sidewalk?.y ?? homeY, 224),
    crowd = new Map<string, ReturnType<typeof walker>>();
  // Residents share sidewalks, traffic signals and depth sorting, never the
  // provider roster, task counters or office reservations.
  // A [hidden] change can invalidate the entire UI via header :has() rules.
  // Keep high-frequency pin visibility changes local to the map.
  const pinBounds = new WeakMap<HTMLButtonElement, { w: number; h: number; x: number; y: number }>();
  const hiddenPins = new WeakSet<HTMLButtonElement>();
  function hidePin(pin: HTMLButtonElement, hidden: boolean) {
    if (hiddenPins.has(pin) === hidden) return;
    if (hidden) hiddenPins.add(pin);
    else hiddenPins.delete(pin);
    pin.classList.toggle('is-off-map', hidden);
  }
  function recruitPin(name: string) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'town-resident';
    pin.title = tr('Visitante') + ' · ' + name;
    pin.setAttribute('aria-label', pin.title);
    hidePin(pin, true);
    pin.onclick=()=>{
      const id='resident/'+name;
      if(trackable(id))locateVisitor(id,true);
      parent.dispatchEvent(new CustomEvent('team-member',{detail:id}));
    };
    map.append(pin);
    return pin;
  }
  const regular = localVisits();
  // Local residents share Follow and search, never the office work roster.
  const outdoorProfiles=new Map(regular.cast.map(({person})=>[person.id,person]));
  const activityPlayers=new Map<string,string>();
  const trackable=(id:string)=>!classic&&(regular.outdoor.has(id)||activityPlayers.has(id));
  let roster: {id:string;name:string}[] = [];
  const outdoorChoices:{id:string;name:string}[]=[];
  const hostPins = new Map(regular.cast.map(({ person, site }) => {
    const pin = recruitPin(person.name);
    pin.dataset.site = site;
    if(marinaIds.has(person.id))pin.dataset.aboard='';
    if(fleetIds.has(person.id))pin.dataset.skipper='fleet';
    if(soundFleet.some(h=>h.id===person.id)||yachtCrew.some(h=>h.id===person.id))pin.dataset.skipper='';
    return [person.id, pin];
  }));
  function occupiedByAgent(site: string) {
    for (const p of crowd.values()) if (p.outside === site || p.inside === site) return true;
    return false;
  }
  const nobody = new Map<string, AgentInfo>();
  function localGuests(site: string) {
    if (classic && !isCourt(site) && site !== 'pingpong') return [];
    if (playing.has(site) || occupiedByAgent(site)) return [];
    const group = regular.visible.get(site) ?? [];
    if (!group.length) return locals.filter(l => l.active && l.person.inside === site).map(l => l.profile);
    const round = regular.games.get(site);
    return round ? group.filter(a => a.id === round.id || a.id === round.partner) : group;
  }
  const streetProps: Record<string, StreetItem> = {
    cafe: 'coffee', market: 'box', port: 'box', hall: 'papers', bank: 'papers',
    school: 'book', cinema: 'popcorn', court: 'water', football: 'water', tower: 'laptop',
  };
  const openingStops = new Set(classic ? [] : ['cinema','market','station','theatre']);
  const residentStops: Record<string,readonly number[]> = classic ? lots : {...lots,...addressLots};
  const vacantSince = new Map<string,number>();
  const addresses = Object.keys(residentStops);
  // Older saves recorded the next leg. Reserve actual endpoints before
  // assigning any fresh routes, including after a partial roster restore.
  const reserved = new Set<string>();
  const restored = new Map<string, string>();
  // A pair already indoors shares a gate, unlike walkers still en route.
  let clock = restore?.clock ?? 0;
  const pairedGates = new Map<string, number>();
  for (const w of restore?.walkers ?? []) {
    if (restored.has(w.name) || !residents.some(([name]) => name === w.name)) continue;
    const site = addresses.find(key => residentStops[key][0] === (w.route.at(-2) ?? w.x) &&
      residentStops[key][1] === (w.route.at(-1) ?? w.y));
    if (!site || (w.outside && w.outside !== site)) continue;
    const atEncounter = (site === 'dungeon' || site === 'cave') &&
      w.outside === site && !w.route.length && w.pause > clock &&
      stopPhase(clock-w.entered, visitLength(site), approachTime(site)) === 'inside';
    if (reserved.has(site) && !(atEncounter && pairedGates.get(site) === 1)) continue;
    if (atEncounter) pairedGates.set(site, (pairedGates.get(site) ?? 0) + 1);
    reserved.add(site);
    restored.set(w.name, site);
  }
  const initialClaims = new Set(reserved);
  for (const [name, from] of residents) {
    if (!restored.has(name) && openingStops.has(from)) initialClaims.add(from);
  }
  const locals = residents.flatMap(([name, from, to], i) => {
    if (!lots[from] || !lots[to]) return [];
    const [x, y] = lots[from];
    const look = residentLook(i);
    const person = walker(x, y, look.seed);
    const recent: string[] = [from];
    let target: string = from;
    const savedTrip = restore?.walkers?.find(r => r.name === name);
    const endpoint = restored.get(name);
    if (savedTrip && endpoint) {
      if (Array.isArray(savedTrip.recent)) {
        const history = savedTrip.recent.slice(-6).filter(site => addresses.includes(site));
        if (history.length) recent.splice(0, 1, ...history);
      }
      const {x,y,route,pause,entered,outside,visits} = savedTrip;
      Object.assign(person,{x,y,route,pause,entered,outside});
      if (typeof visits === 'number' && Number.isSafeInteger(visits) && visits >= 0) person.visits = visits;
      target = endpoint;
    } else if (openingStops.has(from) && !reserved.has(from)) beginStop(person, from, 0);
    else {
      const trip = residentTrip(lots, directions, x, y, person.seed, 0, recent, initialClaims, new Set(), to);
      if (trip) {
        person.route = trip.route;
        target = trip.site;
      }
    }
    initialClaims.add(target);
    if (recent.at(-1) !== target) recent.push(target);
    return [{ name, profile: localProfile(name, i), person, pin: recruitPin(name), look, recent, target, active: false }];
  });
  if(restore?.route)me.route=restore.route;
  function beginStop(p: ReturnType<typeof walker>, site: string, now: number) {
    if (addressById.has(site)) return beginAddressVisit(p,now);
    p.entered = now;
    p.outside = !classic && site !== 'tower' && !staysOutside(site) &&
      !regular.cast.some(a => a.site === site) && !isCourt(site) && site !== 'pingpong' ? site : '';
    p.pause = now + (p.outside ? visitLength(site) + stayLength(site, indoorSeconds) + approachTime(site) : 9);
    p.visits++;
  }
  const localById = new Map(locals.map(l => [l.profile.id, l]));
  const localByWalker = new Map(locals.map(l => [l.person, l]));
  let placed=new Set<string>();
  const onPlacement=(event:Event)=>{placed=new Set((event as CustomEvent<string[]>).detail);};
  parent.addEventListener('team-placements',onPlacement);
  let localStaff=new Map<string,string>();
  const commuting=new Map<string,string>();
  let receivedStaff=false;
  const onStaff=(event:Event)=>{
    const {hires,loaded}=(event as CustomEvent<{hires:{name:string;office:string}[];loaded:boolean}>).detail;
    const assignments=new Map(hires.map(m=>[m.name,m.office]));
    for(const l of locals){
      const office=assignments.get(l.name);
      if(!office||map.hidden||quiet.checked||ctx.store.replaying){
        if(commuting.delete(l.name))l.person.route=[];
        continue;
      }
      if(!receivedStaff||office===localStaff.get(l.name))continue;
      const destination=gate(office);
      const path=destination&&walkTo(l.person,destination[0],destination[1],18);
      if(!path?.length){commuting.delete(l.name);continue;}
      l.target=office;
      l.person.route=path;
      l.person.outside=l.person.inside='';
      commuting.set(l.name,buttons.find(b=>b.dataset.place===office)?.textContent?.trim()||office);
    }
    receivedStaff=loaded;
    localStaff=assignments;
    syncResidents();
  };
  parent.addEventListener('team-changed',onStaff);
  function syncResidents() {
    const hired = new Set(ctx.store.snapshot?.agents.map(a => a.cityResident));
    for(const name of localStaff.keys())hired.add(name);
    regular.sync(hired, ctx.store.replaying);
    activityPlayers.clear();
    outdoorChoices.length=0;
    if(!classic)for(const id of regular.outdoor){
      outdoorChoices.push({id,name:tr('Visitante')+' · '+outdoorProfiles.get(id)!.name});
    }
    for (const { person } of regular.cast) if (hired.has(person.name) || ctx.store.replaying) hidePin(hostPins.get(person.id)!, true);
    for (const l of locals) {
      l.active = !ctx.store.replaying && (!hired.has(l.name)||commuting.has(l.name));
      if (!l.active) hidePin(l.pin, true);
    }
  }
  syncResidents();
  const demoEnabled = () => !classic && (ctx.store.mock || !!ctx.store.liveSnapshot?.meta.demo);
  const wear=visitorLoadout();
  const bags=new Map<string,ReturnType<typeof gearBag>>();
  function bag(){
    const scope='qubit-city.gear.v1.'+(demoEnabled()?'demo':'local');
    let active=bags.get(scope);
    if(!active){active=gearBag(scope);bags.set(scope,active)}
    return active;
  }
  function showBag(){
    bag().show(visitor.previewLook,quiet.checked,()=>{dirty=true},inventory?.plume());
  }
  const visitor = visitorEditor(map, me.seed, gearButton(showBag));
  function locateVisitor(id: string, track = ctx.world.getOptions().followSelected) {
    if (map.hidden || !parent.open || finishReturns) return;
    // Manual selection owns the camera until the next drag or tour.
    touring = false;
    tour?.setAttribute('aria-pressed', 'false');
    follow.value = '';
    if(trackable(id)){
      const feet=activeFeet.get(id);
      const site=activityPlayers.get(id);
      if(!feet&&!site)return;
      dismissTower();
      if(feet)focusAt(feet.x,feet.y-16);
      else if(site){
        const [x,y,,h]=site==='beach'?shoreActivity(lots[site]):lots[site];
        focusAt(x,y-h/2);
      }
      if(track)follow.value=id;
      return;
    }
    const person = crowd.get(id);
    const agent = ctx.agent(id);
    if (!person || !agent || !canVisit(agent, ctx.dismissed) || !connected(ctx)) return;
    dismissTower();
    const offset = localPosition(person);
    const renderedFeet = stadium.seats.has(id) ? activeFeet.get(id) : person.seated ? visible.get(id) : undefined;
    const x = renderedFeet?.x ?? person.x + (offset?.x ?? 0);
    const y = renderedFeet?.y ?? person.y + (offset?.y ?? 0);
    focusAt(x, y);
    if (track) follow.value = id;
    ctx.citySound?.('sparkle');
    pulseAt(x, y);
  }
  follow.onchange = () => locateVisitor(follow.value, true);
  const parcels = classic ? undefined : parcelJournal(tools, lots, directions, id => {
    if (!crowd.has(id)) return;
    tools.hidePopover();
    follow.value = id;
    follow.dispatchEvent(new Event('change'));
  });
  let viewedSeat: Reservation | undefined;
  const resumedChair=restore && !classic && restoredChair(restore,stadiumEntrance);
  let seat:Reservation|undefined = resumedChair ? {bench:resumedChair.bench,side:0,stadium:resumedChair.number} : saved?.seat;
  if (saved) me.dir = saved.dir;
  function pulseAt(x: number, y: number) {
    if (quiet.checked) return;
    const rect = world.getBoundingClientRect();
    cityPulse(canvas, rect.left + x * scale, rect.top + y * groundY);
  }
  // A route may be empty both when already there and when disconnected.
  // Keep the current stride and reservation intact on an unreachable click.
  // The route array belongs to one trip. A click, bus reservation or
  // replacement itinerary changes its identity and ends cycling immediately.
  let bikeTrip = restore?.bike && !classic ? me.route : undefined;
  function walkTo(p: ReturnType<typeof walker>, x: number, y: number, radius: number, bike=false) {
    const stop = network.nearestWalkable(Math.round(x / 8), Math.round(y / 8), radius);
    if (!stop) return;
    const a=p.route[0]??p.x,b=p.route[1]??p.y;
    const start=network.nearestWalkable(Math.round(a/8),Math.round(b/8),3);
    if(!start)return;
    const sx=start.x*8,sy=start.y*8;
    const find=bike && !classic ? (x:number,y:number,u:number,v:number)=>bay.directions(x,y,u,v,true) : directions;
    const path=connectedWalk(find,sx,sy,stop.x*8,stop.y*8);
    if(!path)return;
    return p.x!==sx||p.y!==sy?[sx,sy,...path]:path;
  }
  // The visitor uses the empty ID in the depth pass. Keep them out of the
  // live roster but include them in all seat counts and boarding queues.
  function cancelApproach(){
    const trip = rides.passengers.get('');
    if(!trip)return true;
    if(!['walking','waiting'].includes(journeyPhase(trip,clock)))return false;
    rides.passengers.delete('');
    seat=undefined;
    me.reservation=undefined;
    me.seated=false;
    return true;
  }
  function openStation(x?:number,y?:number){
    const bench = x===undefined ? stopBenches.reduce((best,b)=>
      Math.hypot(me.x-b[0],me.y-b[1])<Math.hypot(me.x-best[0],me.y-best[1])?b:best)
      :stopBenches.find(b=>b[0]+6===x && b[1]===y);
    if(!bench)return;
    const [u,v]=bench;
    stationPanel(parent,u+6,v,namesBySite,trip=>{
      if(!trip){
        const open=chooseBench([bench],Array.from(crowd.values()).flatMap(p=>p.reservation??[]),undefined,0);
        if(!open || !walkTo(me,u,v,2) || !cancelApproach())return false;
        go(u,v,open);
      }else{
        const a=me.route[0]??me.x,b=me.route[1]??me.y;
        const path=connectedWalk(directions,a,b,...platform(trip));
        if(!path || !cancelApproach())return false;
        follow.value = '';
        browsing = false;
        me.route=me.route.length?[a,b,...path]:path;
        seat=undefined;
        rides.passengers.set('',trip);
      }
      focusAt(me.x,me.y);
      ctx.citySound?.('waypoint');
      return true;
    });
  }
  function safePosition(){
    const trip=rides.passengers.get('');
    return trip && trip.departure!==undefined ? platform(trip) : [me.route[0]??me.x,me.route[1]??me.y];
  }
  if(seat && !seat.stadium && !benches.includes(seat.bench)){
    const restored=benches.find(([x,y])=>x===seat!.bench[0]&&y===seat!.bench[1]);
    seat=restored?{...seat,bench:restored}:undefined;
  }
  function walkToSeat(p:ReturnType<typeof walker>,spot:Reservation){
    // End-entry marina seats already fan out in marinaDeparture.
    const asset=furniture.get(spot.bench);
    if(asset)return walkTo(p,spot.bench[0]+spot.side*asset.offset,spot.bench[1],6);
    const target=classic||stopBenches.includes(spot.bench)||marinaBenches.includes(spot.bench)
      ?spot.bench:seatApproach(spot,network);
    return walkTo(p,target[0],target[1],2);
  }
  function go(x: number, y: number, reservation?: Reservation) {
    const path = reservation ? walkToSeat(me,reservation) : walkTo(me,x,y,18);
    if (!path || !cancelApproach()) return;
    follow.value = '';
    browsing = false;
    seat = reservation;
    me.route = path;
    if (path.length) {
      ctx.citySound?.('waypoint');
      pulseAt(path[path.length - 2], path[path.length - 1]);
    }
  }
  const chooseChair=(number:number)=>{
    if(seat?.stadium===number){
      seat=undefined;
      viewedSeat=undefined;
      dirty=true;
    }else{
      touring=false;
      go(...stadiumEntrance,{bench:grandstand[number-1].bench,side:0,stadium:number});
    }
  };
  let picker:ReturnType<typeof pickStadiumSeat>|undefined;
  function openChairs(number:number){
    tools.hidePopover();
    picker?.close();
    picker=pickStadiumSeat(parent,number,seat?.stadium,chooseChair);
  }
  if(!classic){
    const selectSeat=control('Qubit Stadium · '+tr('Sentar-se'),()=>openChairs(seat?.stadium??1));
    selectSeat.className='stadium-select';
    selectSeat.setAttribute('aria-haspopup','dialog');
  }
  // Hit-test only sprites drawn on the last visible frame. A session at its
  // desk, in a vehicle or recalled for work is never an interaction target.
  let replyIndex=0;
  let gesture: { turn:number; index:number; color:string; id?: string; start: number; from:{x:number;y:number}; point:StreetAim; facade:boolean; call:string; reply:string } | undefined;
  const visible = new Map<string, StreetFeet>();
  let origin = { x: me.x, y: me.y };
  map.addEventListener('contextmenu', (e) => {
    if (holdTimer !== undefined || map.dataset.inspectTower) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.button!==2 || map.hidden || drag || tools.contains(e.target as Node)) return;
    const rect = world.getBoundingClientRect();
    const click = { x: (e.clientX-rect.left)/scale, y: (e.clientY-rect.top)/groundY };
    castAt(click,!!(e.target as Element).closest('[data-place]'));
    e.preventDefault();
    e.stopPropagation();
  });
  function castAt(click:{x:number;y:number},building=false){
    const id=nearbyTarget(origin,visible,click,pitch,()=>true);
    const start=performance.now();
    if (gesture && start-gesture.start<(gesture.index ? spellSeconds*1000 : 560)) return;
    const turn=replyIndex;
    if(id)replyIndex++;
    const response = reaction(id ? ctx.agent(id) : undefined,turn);
    const point=id ? {...visible.get(id)!} : swingPoint(origin,click,pitch);
    const facade=!id && building &&
      Math.hypot(point.x-click.x,(point.y-click.y)*pitch-16)<1;
    gesture = { id, turn, start, from:{...origin},point,facade,...response,...bag().selected() };
    dirty=true;
    map.dataset.gesture = gesture.index ? 'gear' : 'whip';
    ctx.citySound?.(spellCue(gesture.index));
  }
  // The target follows the painted plank and both seats. One tab stop for
  // the group keeps a long waterfront from trapping keyboard navigation.
  const resting=new Set<Bench>();
  function selectSeat(open:Reservation, keyboard:boolean){
    if(seat?.bench===open.bench && (keyboard || seat.side===open.side) && !me.route.length){
      seat=undefined;
      dirty=true;
    }else go(...open.bench,open);
  }
  const seats = benches.map((bench, i) => {
    const [u,v] = bench;
    const target=furniture.get(bench)??resortTargets.get(bench);
    const {half}=target ?? benchGeometry(bench);
    const {above,below}=target ?? {above:16,below:4};
    // A boarding bench already has a button fitted to its roof or tablet.
    // Reuse it for arrow navigation without covering the adjacent pavement.
    const stop = platforms?.get(bench);
    const seat = stop ?? document.createElement('button');
    seat.dataset.bench = String(i);
    seat.tabIndex = i === 0 ? 0 : -1;
    seat.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight');
    if (!stop) {
      seat.type = 'button';
      seat.setAttribute('aria-label', tr('Sentar-se') + ' · ' + (i + 1));
      Object.assign(seat.style, {
        left: (u - half) * 100 / width + '%', top: (v - above) * 100 / height + '%',
        width: 2 * half * 100 / width + '%', height: (above+below) * 100 / height + '%',
        zIndex: target?.layer.toString() ?? '',
      });
    }
    seat.onfocus = () => {
      if (!seat.matches(':focus-visible')) return;
      flushWheel();
      follow.value = '';
      if(classic){
        if(zoom>1)focusAt(u,v);
      }else{
        touring=false;
        tour?.setAttribute('aria-pressed','false');
        browsing=true;
        frameDestination({x:u,y:v-14,w:180,h:130},48,5.2);
      }
    };
    seat.onkeydown = e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      e.stopPropagation();
      const next = seats[(i + seats.length + (e.key === 'ArrowLeft' ? -1 : 1)) % seats.length];
      seat.tabIndex = -1;
      next.tabIndex = 0;
      next.focus({preventScroll:true});
    };
    if (stop) return stop;
    seat.onclick = e => {
      if(resting.has(bench))return;
      const held = Array.from(crowd.values()).flatMap(p => p.reservation ?? []);
      const open = chooseBench([bench], held, undefined, 0,facing);
      if (!open) return;
      if (e.detail && open.side !== 0 && !held.some(r => r.bench === bench)) {
        const rect = seat.getBoundingClientRect();
        open.side = e.clientX > rect.left + rect.width / 2 ? 1 : -1;
      }
      selectSeat(open,!e.detail);
    };
    world.append(seat);
    return seat;
  });
  // Mark only changed buttons. Platform controls must still open timetables
  // even when both seats at the stop are taken.
  const benchControls=new Map<Bench,HTMLButtonElement>();
  benches.forEach((b,i)=>{if(!platforms?.has(b))benchControls.set(b,seats[i])});
  const occupiedSeats=new Map<Bench,number>();
  const markedSeats=new Set<Bench>();
  let selectedBench:HTMLButtonElement|undefined;
  function syncSeats(){
    const current=seat && benchControls.get(seat.bench);
    if(current!==selectedBench){
      selectedBench?.removeAttribute('aria-current');
      selectedBench?.removeAttribute('data-seat-state');
      current?.setAttribute('aria-current','location');
      selectedBench=current;
    }
    if(current)marker(current,'seatState',me.route.length?'walking':'seated');
    occupiedSeats.clear();
    for(const bench of resting)if(benchControls.has(bench))occupiedSeats.set(bench,3);
    for(const walker of crowd.values()){
      const spot=walker.reservation;
      if(!spot || !benchControls.has(spot.bench))continue;
      const mask=spot.side===0?3:spot.side<0?1:2;
      occupiedSeats.set(spot.bench,(occupiedSeats.get(spot.bench)??0)|mask);
    }
    for(const bench of markedSeats)if(!occupiedSeats.has(bench)){
      const button=benchControls.get(bench)!;
      marker(button,'available',undefined);
      button.removeAttribute('aria-disabled');
      markedSeats.delete(bench);
    }
    for(const [bench,mask] of occupiedSeats){
      const button=benchControls.get(bench)!;
      const free=mask===3?'none':mask===1?'right':'left';
      if(button.dataset.available===free)continue;
      marker(button,'available',free);
      button.setAttribute('aria-disabled',String(mask===3));
      markedSeats.add(bench);
    }
  }
  world.addEventListener(
    'click',
    (e) => {
      // The counter owns its trays even when a passing agent shares the hit area.
      if ((e.target as Element).closest('[data-counter]')) return;
      if (e.target !== canvas && (!e.detail || (scale < 1.5 && !(e.target as Element).closest('[data-bench]')))) return;
      const bounds = world.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / scale,
        y = (e.clientY - bounds.top) / groundY;
      let selected: string | undefined;
      let nearest = Infinity;
      for (const [id, a] of crowd) {
        const ride = rides.passengers.get(id);
        if (ride && journeyPhase(ride, clock) === 'riding') {
          if(ride.line===throughTramLine && ctx.agent(id)?.status==='idle'){
            const seat=tramWindow(clock,ride.seat ?? 0);
            // The side wall faces the viewer at +5, with glass at heights
            // 5.4–8.5. Restrict picking to one window and its jambs.
            const dx=x-seat.x,dy=y-seat.y+4;
            const distance=Math.hypot(dx,dy*pitch);
            if(seat.visible && Math.abs(dx)<4 && Math.abs(dy)<5 && distance<nearest){
              selected=id;
              nearest=distance;
            }
          }
          continue;
        }
        const spot = a.seated ? a.reservation : undefined;
        const local = localPosition(a);
        const feet = activeFeet.get(id);
        const u = feet?.x ?? (spot ? spot.bench[0] + spot.side * (furniture.get(spot.bench)??benchGeometry(spot.bench)).offset : a.x + (local?.x ?? 0)),
          v = feet?.y ?? spot?.bench[1] ?? a.y + (local?.y ?? 0);
        if (
          !a.inside &&
          Math.abs(u - x) < (spot ? Math.max(8,(furniture.get(spot.bench)??benchGeometry(spot.bench)).offset) : 11 * streetScale) &&
          y < v &&
          y > v - (spot ? 24 : 30 * streetScale) / pitch &&
          ctx.agent(id)?.status === 'idle'
        ) {
          const distance = Math.hypot(u - x, (v - y) * pitch - (spot ? 12 : 15 * streetScale));
          if (distance < nearest) {
            nearest = distance;
            selected = id;
          }
        }
      }
      if (selected) {
        e.stopPropagation();
        // Inspect either seat without losing the framing of the pair.
        const inspectSeat = crowd.get(selected)?.seated && !stadium.seats.has(selected) && !ctx.world.getOptions().followSelected;
        if (inspectSeat) {
          touring = false;
          tour?.setAttribute('aria-pressed', 'false');
          browsing = true;
          follow.value = '';
          dismissTower();
        }
        ctx.select({ type: 'agent', id: selected }, { focus: !inspectSeat });
        if(stadium.seats.has(selected)){
          const feet=activeFeet.get(selected)!;
          focusAt(feet.x,feet.y);
          touring=false;follow.value=selected;
        }
        return;
      }
      if (e.target !== canvas) return;
      const chair=!classic && stadiumSeatAt(x,y);
      if(chair){
        e.stopPropagation();
        if(touchStart || e.shiftKey)openChairs(chair.number);
        else chooseChair(chair.number);
        return;
      }
      go(x, y);
    },
    true,
  );
  const key = (e: KeyboardEvent) => {
    if(!map.hidden && gearKey(e,slot=>{
      if(slot<0)showBag();
      else if(!bag().recall(slot))return false;
      dirty=true;
      return true;
    }))return;
    if (map.hidden || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        (e.target instanceof Element && (tools.contains(e.target) ||
          e.target.closest('input, textarea, select, [contenteditable=true]')))) return;
    if (e.key === '/' && finder) {
      e.preventDefault();
      e.stopPropagation();
      finder.openSearch();
      return;
    }
    const delta: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      s: [0, 1],
      a: [-1, 0],
      d: [1, 0],
    };
    const dir = delta[e.key];
    if (!dir) return;
    e.preventDefault();
    const x = me.route[0] ?? me.x,
      y = me.route[1] ?? me.y;
    if (network.walkable(x / 8 + dir[0], y / 8 + dir[1])) go(x + dir[0] * 8, y + dir[1] * 8);
  };
  parent.addEventListener('keydown', key);
  settings.addEventListener('keydown', key);
  const due = frameGate();
  let inView = layers;
  let lastView: number[] = [];
  let last = 0,
    frame = 0;
  function persist(){
    life.flush();
    if(parent.open) saveCity({classic,zoom,cx,cy,clock,labels:world.classList.contains('labels'),
      walkers:locals.map(({name,target,person:p,recent})=>({name,target,recent,x:p.x,y:p.y,route:p.route,entered:p.entered,pause:p.pause,outside:p.outside,visits:p.visits})),
      x:safePosition()[0],y:safePosition()[1],route:me.route.slice(2),stadiumSeat:seat?.stadium,bike:me.route===bikeTrip && me.route.length>2,dir:me.dir,venue:map.dataset.visiting});
  }
  window.addEventListener('pagehide',persist);

  let storage: Storage | undefined;
  try { storage = window.localStorage; } catch { /* private browsing */ }
  const life = rhythms(storage, !!(ctx.store.mock || ctx.store.liveSnapshot?.meta.demo));
  const friends = companions(life);
  let nextSave = 0;
  // Pair tickets live only on the two reservations. Work takes priority and
  // a replacement sitter cannot inherit another person's invitation.
  const marinaExit=marinaDeparture();
  const movie = new WeakMap<Reservation,Reservation>();
  const playing = new Map<string, Activity>();
  const nextBench = benchRotation();
  const pairedOutings = ['court', 'football', 'pingpong', 'garden', 'farm', 'park', 'beach', 'cafe', 'hall'];
  const activities = ['court', 'football', 'pingpong', ...(classic ? [] : outdoors)];
  const destinations = Object.keys(lots).filter(site => site !== 'tower');
  const catalog = repertoire();
  // The demo circuit also visits HQ, which is not an idle destination.
  const schedules = buttons.map(button => {
    const site = button.dataset.place!;
    const cues = catalog.filter(cue => cue[0] === site);
    const hints = cues.map(cue => cue[5]);
    const preview = [site === 'hospital' ? tr('Pausa para água.') : '', ...hints].filter(Boolean).join(' · ');
    if (preview) {
      button.title = preview;
      button.setAttribute('aria-description', preview);
    }
    return {
      button,
      site,
      cues,
      preview,
      special: site === 'football' || stops.some(stop => stop === site),
    };
  });
  const walks = classic ? [] : linkPaths(lots, directions);
  const chapelPath = walks.find(w => w.to === 'cemetery');
  const memory = new Map<string, Set<string>>();
  const stories = linkedStories(catalog);
  const identities = new Map<string, string>();
  // Keep only identity tokens through a transport outage. Never restore old
  // room, pair, reservation or ride state against a replacement roster.
  const interrupted = new Map<string, string>();
  let restoreUntil = 0;
  const officeUntil = new Map<string, number>();
  const recall = phoneRecall(parent, ctx, quiet);
  const published = new Set<HTMLButtonElement>();
  const visitorsAt = new Map<string, string>();
  const turns = new Map<string, number>();
  const programs = new Map<string, number>();
  function beginVisit(site: string, id: string) {
    if (!crowd.has(id)) return;
    if (!classic && !ctx.store.replaying && site !== 'tower') life.visit(id,site);
    const turn = turns.get(site) ?? 0;
    const visit = classic || ctx.store.replaying ? turn : stories.program(site, id, turn, parcels?.step(id));
    programs.set(id, visit);
    encounters.delete(id);
    if ((site === 'cave' || site === 'dungeon') && visit % 2 === 0)
      encounters.set(id, { demo: demoEnabled() });
    turns.set(site, turn + 1);
  }
  const bookBoard = councilBoard(friends.completed);
  let council: ReturnType<typeof bookBoard>;
  function visitAt(site: string, id: string) {
    const guest = localById.get(id);
    if (guest?.active && guest.person.inside === site)
      return { visit: guest.person.visits - 1, age: clock - guest.person.entered - visitLength(site),
        duration: stayLength(site, indoorSeconds), match: undefined, coffee: undefined };
    const match = playing.get(site) ?? regular.games.get(site);
    if (match && (match.id === id || match.partner === id))
      return { visit: programs.get(match.id) ?? Math.floor(match.start / activityDuration(site)), age: clock - match.start, duration: activityDuration(site), coffee: undefined,
        match: isCourt(site) ? match : undefined };
    const w = crowd.get(id);
    if (w && (w.inside === site || (w.outside === site && staysOutside(site) && !w.exiting && !w.retreat)))
      return { visit: programs.get(id) ?? 0, age: w.coffee ? coffeeAge(w.coffee, clock - w.entered) : clock - w.entered,
        duration: w.pause - w.entered, match: undefined, coffee: w.coffee };
  }
  const neighbors = Object.entries(lots).filter(([id]) => !activities.includes(id));
  const unqueued = classic ? neighbors.map(([id]) => id) : [];
  const inventory = classic ? undefined : relics(tools, demoEnabled, gearButton(showBag));
  const encounters = new Map<string, { demo: boolean }>();
  const demo = demoEnabled();
  const autoStart =
    demo &&
    ctx.store.mock &&
    !saved &&
    (location.search === '?mock=1' || new URLSearchParams(location.search).get('city') === 'demo');
  let touring = autoStart && !quiet.checked;
  let demoArrivals = 0;
  let nextStop = 0,
    stopIndex = 0;
  const circuit = [
    'square',
    'trailers',
    'base',
    'castle',
    'cemetery',
    'island',
    'market',
    'hall',
    'airport',
    'forest',
    'tower',
    'dungeon',
    'depot',
    'marina',
    'court',
    'zoo',
    'fire',
    'port',
    'station',
  ];
  const tour = !classic
    ? control(tr('Passeio pela cidade'), () => {
        touring = !touring;
        if (touring) {
          follow.value = '';
          nextStop = 0;
        }
        tour?.setAttribute('aria-pressed', String(touring));
      })
    : undefined;
  if (tour) {
    tour.dataset.cityTour = '';
    tour.hidden = !demo;
    tour.disabled = quiet.checked;
    tour.setAttribute('aria-pressed', String(touring));
    const interrupt = (e: Event) => {
      if (!touring || e.target === tour) return;
      touring = false;
      tour.setAttribute('aria-pressed', 'false');
    };
    for (const event of ['pointerdown', 'wheel', 'keydown', 'change', 'click'])
      map.addEventListener(event, interrupt, true);
  }
  const observe = classic ? undefined : fieldGuide(tools, map, demoEnabled, () => {
    cancelWheel();
    follow.value = '';
    tools.hidePopover();
    frameDestination({x: 224, y: 223, w: 240, h: 235}, 48, 4);
  });
  let finishReturns: (() => void) | undefined;
  const stay = classic ? () => false : outingControls(ctx, tools);
  const returning = (id: string) => !!finishReturns || stay(id);
  const mapCamera: UiContext['camera'] = (action) => {
    if (map.hidden) return;
    touring = false;
    tour?.setAttribute('aria-pressed', 'false');
    if (action === 'overview') overview();
    else magnify(action === 'zoomIn' ? 1.5 : 1 / 1.5);
  };
  ctx.setMapCamera?.(mapCamera, locateVisitor);
  // The feed floats over the canvas. Allow for its actual overlap only when
  // framing a destination, so free pan, overview and follow keep the full map.
  function frameDestination(area: { x: number; y: number; w: number; h: number }, limit: number, maxScale = Infinity, footroom = 0) {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h) return 0;
    arrivalView=undefined;
    const fit = Math.min(w / extentW, h / (extentH * pitch));
    const bounds = map.getBoundingClientRect();
    const feed = document.getElementById('ui-feed')?.getBoundingClientRect();
    const overlap = feed && feed.width && feed.height && feed.right > bounds.left && feed.left < bounds.right
      && feed.bottom > bounds.top ? Math.max(0, bounds.bottom - feed.top) : 0;
    // Only reserve notifications that can cover a centred arrival. On wide
    // maps the stack lives beside the activity panel, outside the sightline.
    const stack = !classic && map.closest('.ui-root')?.querySelector('.ui-toasts:not(:empty)');
    const alerts = stack && stack.getBoundingClientRect();
    const middle = bounds.left + w / 2;
    const obscured = alerts && alerts.width && alerts.height && alerts.left < middle + 32 &&
      alerts.right > middle - 32 && alerts.bottom > bounds.top ? bounds.bottom - alerts.top : 0;
    // Keep room for the 22px visitor chevron even with expanded activity.
    const bottomInset = Math.min(h * (obscured > 0 || overlap > h * .45 ? .78 : .45),
      Math.max(overlap, obscured) + footroom);
    // On short maps the caption above a tower can reach the toolbar.
    // Reserve its headroom independently of the feed below the entrance.
    const topInset = classic ? 0 : Math.max(0, Math.min(36, (420 - h) / 4));
    const available = h - bottomInset - topInset;
    zoom = Math.max(1, Math.min(limit, w / area.w / fit, available / (area.h * pitch) / fit, maxScale / fit));
    cx = area.x;
    cy = area.y + (bottomInset - topInset) / (2 * fit * zoom * pitch);
    camera(false, classic ? 0 : bottomInset);
    return bottomInset;
  }
  function showDistrict(id: string) {
    cancelWheel();
    if(id==='northRidge'||id==='sailHarbor'||id==='southBeach'||id==='hillside'||id==='silverRange'||id==='tidalGardens'){
      const {x,y,w,h}={northRidge,silverRange,tidalGardens,hillside,southBeach,sailHarbor}[id];
      frameDestination({x:x*2,y:y*2,w:w*2,h:h*2},48,3.8);
      return;
    }
    if(id==='stadium'){
      frameDestination({x:2*arena.x,y:2*arena.y,w:1920,h:1320},48,3.8);
      return;
    }
    const [x, y, w, h] = lots[id];
    const area = districts[id] ?? { x, y: y - h / (2 * pitch) + 10, w: w + 120, h: h + 104 };
    frameDestination(area, 48, 3.8);
  }
  const finder = classic ? undefined : wayfinder(
    tools, { x: -left, y: -top, w: extentW, h: extentH }, lots, namesBySite, follow, id => trackable(id)?outdoorProfiles.get(id):ctx.agent(id),
    (id,focus) => {
      touring = false;
      tour?.setAttribute('aria-pressed', 'false');
      follow.value = '';
      browsing = true;
      if(focus){
        cancelWheel();
        frameDestination(focus,48,3.8);
      }else showDistrict(id);
      tools.hidePopover();
      // Restore keyboard focus before replacing the active recent button.
      settings.focus({preventScroll:true});
      finder?.remember(id,focus);
    },
    visitResult,
  );
  if (finder) settings.setAttribute('aria-keyshortcuts', '/');
  if (finder) buttons.forEach(b => b.addEventListener('click', () => finder.remember(b.dataset.place!)));
  function reserve(p: ReturnType<typeof walker>, seats: readonly Bench[] = regularSeats) {
    const reserved = Array.from(crowd.values()).flatMap(w => w === p ? [] : w.reservation ?? []);
    const start = (p.seed + p.visits) >>> 0;
    let options = seats;
    let spot: Reservation | undefined;
    let path: number[] | undefined;
    // Try nearby alternatives when a path is severed. Bound route searches
    // per frame even if an entire district is cut off.
    for (let attempt = 0; attempt < 4 && options.length; attempt++) {
      spot = chooseBench(options, reserved, seat, start,facing);
      if (!spot) break;
      path = walkToSeat(p,spot);
      if (path) break;
      const blocked = spot.bench;
      options = options.filter(b => b !== blocked);
    }
    if (!spot || !path) return false;
    p.reservation = spot;
    p.route = path;
    p.destination = '';
    p.visits++;
    return true;
  }

  // The host chooses only a free two-seat bench. Compute both routes before
  // claiming either seat so a blocked path cannot strand the other walker.
  function inviteOnBreak(id: string, host: ReturnType<typeof walker>, justFinished?: string) {
    if (classic || host.pending || host.reservation || host.inside || host.outside) return false;
    const guestId = friends.invite(id, other => {
      if (justFinished && other !== justFinished) return false;
      const guest = crowd.get(other);
      return !!guest && !guest.route.length && !guest.destination && !guest.reservation &&
        !returning(other) && !guest.pending && !guest.inside && !guest.outside && !rides.passengers.has(other) &&
        guest.leaveAt <= clock && (!!justFinished || (guest.pause <= clock && guest.visits % 3 === 1)) &&
        Math.hypot(host.x - guest.x,host.y - guest.y) < 140 &&
        !Array.from(playing.values()).some(g => g.id === other || g.partner === other);
    });
    if (!guestId) return false;
    const guest = crowd.get(guestId)!;
    const taken = new Set(Array.from(crowd.values(), w => w.reservation?.bench));
    const distance = ([x,y]: Bench) => Math.hypot(host.x-x,host.y-y) + Math.hypot(guest.x-x,guest.y-y);
    const candidates = regularSeats.filter(b => b !== seat?.bench && !facing.has(b) && !taken.has(b) && !stopBenches.includes(b))
      .sort((a,b) => distance(a)-distance(b));
    for (const bench of candidates.slice(0,4)) {
      const side=host.x<=guest.x ? -1 : 1;
      const first={bench,side},second={bench,side:-side};
      const a = walkToSeat(host,first);
      const b = walkToSeat(guest,second);
      if (!a || !b) continue;
      host.route = a;
      guest.route = b;
      host.reservation = first;
      guest.reservation = second;
      host.visits++;
      guest.visits++;
      return true;
    }
    return false;
  }

  // The docks run north/south. Queue along their planks, never over water.
  function pierOffset(j: Journey, curb: number) {
    return (j.from ? 1 : -1) * (curb < 0 ? 34 : 6);
  }

  function redirect(id: string, p: ReturnType<typeof walker>) {
    p.afterVisit = undefined;
    const [action, value] = p.pending.split('/');
    p.pending = '';
    toStadium.delete(id);
    stadium.leave(id,clock);
    const service = services.find((kind) => kind === value);
    const ax = p.route[0] ?? p.x, ay = p.route[1] ?? p.y;
    if(action==='agent' && value==='stadium' && !classic){
      const route=connectedWalk(directions,ax,ay,...stadiumEntrance);
      if(!route || stadium.seats.size+toStadium.size>=2)return;
      toStadium.add(id);
      p.seated=false;p.reservation=undefined;p.pause=clock;
      p.route=[ax,ay,...route];p.destination='';p.homebound=false;
      return;
    }
    const ride = action === 'agent' && service && !classic
      ? reachableRide(ax, ay, service, p.seed + p.rides++, lots, directions) : undefined;
    if (service && !ride) return;
    const target = ride?.plan.destination ?? value;
    const boat = !classic && !quiet.checked && !ride && action === 'visit' && target !== 'tower'
      ? islandTrip(ax, ay, target, lots, directions) : undefined;
    const plan = ride?.plan ?? boat?.plan;
    const seats = value === 'ridge' ? ridgeBenches : value === 'birds' ? birdWalks : undefined;
    if (value === 'sit' || seats) {
      if (reserve(p, seats)) {
        p.seated = false;
        p.pause = clock;
      }
      return;
    }
    if (!lots[target]) return;
    const [x, y] = lots[target];
    const route = ride?.route ?? boat?.route ?? connectedWalk(directions, ax, ay, x, y);
    if (!route) return;
    p.reservation = undefined;
    p.seated = false;
    p.route = [ax, ay, ...route];
    p.pause = clock;
    p.homebound = !classic && !plan && target === 'tower';
    p.destination = plan ? '' : target;
    if (plan) rides.passengers.set(id, plan);
  }

  let lights: ReturnType<typeof ledger>['lights'];
  function refreshSignals() {
    lights = ledger(scopedSessions(ctx), rooms).lights;
    for (const {button: b, site, preview} of schedules) {
      const current = lights.get(site);
      if (b.dataset.signal === current?.state) continue;
      marker(b, 'signal', current?.state);
      const description = [current && signalLabel(current.state), preview].filter(Boolean).join(' · ');
      if (description) b.setAttribute('aria-description', description);
      else b.removeAttribute('aria-description');
    }
  }
  refreshSignals();
  function publishVisitors(idle: ReadonlyMap<string, AgentInfo>) {
    const selectedId = follow.value;
    // Publish one marker per building after all arrivals and exits, including
    // when an interior is open. Never overwrite the badge once per occupant.
    visitorsAt.clear();
    const occupants = new Map<string, string[]>();
    const outside = new Map<string, string>();
    const yardGuests = new Map<string, string[]>();
    for (const [id, w] of crowd) {
      const person = idle.get(id);
      if (!person) continue;
      if (w.outside && staysOutside(w.outside) && !w.exiting && !w.retreat) {
        if (id === selectedId || !visitorsAt.has(w.outside)) visitorsAt.set(w.outside, id);
        const ids = yardGuests.get(w.outside) ?? [];
        ids.push(id);
        yardGuests.set(w.outside, ids);
      }
      if (w.outside && (id === selectedId || !outside.has(w.outside))) outside.set(w.outside, person.name);
      if (!w.inside || !throughDoor(w, w.inside, clock, classic)) continue;
      const group = occupants.get(w.inside);
      if (group && id === selectedId) group.unshift(id);
      else if (group) group.push(id);
      else occupants.set(w.inside, [id]);
    }
    council = bookBoard(clock, occupants.get('hall') ?? [], id => crowd.get(id)!);
    for (const { button: b, site, cues, special } of schedules) {
      const match = playing.get(site);
      const group = occupants.get(site);
      if (match || group || outside.has(site) || yardGuests.has(site)) published.add(b);
      else if (!published.delete(b)) continue;
      const name = group && idle.get(group[0])!.name;
      const badge = group && group.length > 1 ? name + ' +' + (group.length - 1) : name;
      marker(b, 'visitor', badge);
      const followingGuest = selectedId && (match?.partner === selectedId ||
        group?.[0] === selectedId || visitorsAt.get(site) === selectedId);
      const actor = followingGuest ? selectedId : match?.id ?? group?.[0] ?? visitorsAt.get(site);
      const visit = actor && visitAt(site, actor);
      let action: string | undefined;
      if (visit) {
        const phase = site === 'beach' && visit.age < volleyDuration ? {index:-1,elapsed:visit.age} : programme(site, visit.age, visit.duration, cues) ?? venueSequence(visit.age, visit.duration, special, cues.length, visit.visit);
        action = visit.match ? (visit.age < lockerAt ? site : cues[0]?.[4]) : cues[phase.index]?.[4] ?? site;
        if (site === 'hall' && actor && council?.speakers.includes(actor)) action = 'council';
        if (visit.coffee) {
          const step = coffeeStep(visit.coffee, visit.age);
          action = step.counter ? 'brew' : step.seated ? 'tea' : step.tray ? 'return' : 'walk';
        }
        if (phase.index < 0 && site === 'beach') action = beachAt(visit.age, crowd.get(actor!)?.seed ?? 0).action;
        if (site === 'zoo') {
          const west = zooTour(visit.age);
          action = west?.index !== undefined ? 'habitat-' + west.index :
            west ? 'boardwalk' : visit.age < 6.2 ? 'photo' : 'feed';
        }
      }
      marker(b, 'scene', action);
      marker(b, 'occupants', group && JSON.stringify(group));
      // Indoor occupancy alone omits open-air visits and both sides of a match.
      const yard = yardGuests.get(site);
      const participants = match || yard
        ? [...new Set([match?.id, match?.partner, ...(yard ?? []), ...(group ?? [])].filter(id => id && idle.has(id)))]
        : group;
      marker(b, 'participants', participants?.length ? JSON.stringify(participants) : undefined);
      marker(b, 'outside', match ? idle.get(match.id)?.name : outside.get(site));
      marker(b, 'companion', match?.partner ? idle.get(match.partner)?.name : undefined);
    }
  }

  function release(id: string) {
    const token = identities.get(id);
    if (!finishReturns && token) recall.show(id, token);
    identities.delete(id);
    parcels?.cancel(id, clock);
    releaseVisitor(playing, id);
    programs.delete(id);
    stories.forget(id);
    encounters.delete(id);
    actions.forget(id);
    stadium.leave(id,clock);toStadium.delete(id);
    crowd.delete(id);
    rides.passengers.delete(id);
    visible.delete(id);
    activeFeet.delete(id);
  }

  // A background tab can miss an entire approval or replay between frames.
  // Revoke on the store signal. Only the normal simulation may admit visitors.
  function reconcile() {
    syncResidents();
    refreshSignals();
    const suspended = !connected(ctx);
    if (ctx.store.replaying) interrupted.clear();
    else if (suspended && identities.size) {
      interrupted.clear();
      restoreUntil = 0;
      for (const [id, token] of identities) interrupted.set(id, token);
    }
    if (suspended) {
      recall.hide();
      if (!ctx.store.replaying && ctx.world.pauseTownVisitors) ctx.world.pauseTownVisitors();
      else ctx.world.townVisitors?.(new Set());
      officeUntil.clear();
    }
    const before = crowd.size;
    for (const [id, token] of identities) {
      const agent = ctx.agent(id);
      if (!suspended && agent && !placed.has(id) && canVisit(agent, ctx.dismissed) && session(agent) === token) continue;
      if (!suspended) ctx.world.revokeTownVisitor?.(id);
      release(id);
    }
    recall.refresh();
    if (before === crowd.size) return;
    const available=(id:string)=>crowd.has(id)||(trackable(id));
    if (!available(follow.value)) follow.value = '';
    for (const option of Array.from(follow.options))
      if (option.value && !available(option.value)) option.remove();
    follow.hidden = !crowd.size && !outdoorChoices.length;
    publishVisitors(new Map([...crowd.keys()].map(id => [id, ctx.agent(id)!])));
    dirty = true;
  }
  const offLights = [ctx.store.on('snapshot', reconcile), ctx.store.on('connection', reconcile)];
  // Include local assignments and dismissals even if the server is quiet.
  let lightTimer = 0;
  function visibility() {
    clearInterval(lightTimer);
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    last = performance.now();
    dirty = true;
    refreshSignals();
    lightTimer = window.setInterval(refreshSignals, 1000);
    frame = requestAnimationFrame(render);
  }
  const fire = fireControl();
  const cargo = cargoControl();
  const nonStreet = nonStreetControl();
  const railPlanner = railClosurePlanner();
  // Local to the open map. Publish the entire plan or leave every fleet alone.
  let closures:StreetPoint[]=[];
  let protectedRoad:StreetPoint|undefined;
  if(vehicles)map.addEventListener('click',e=>{
    if(!e.shiftKey||moved||!world.contains(e.target as Node))return;
    const rect=map.getBoundingClientRect();
    const point={x:(e.clientX-rect.left-ox)/(2*scale),y:(e.clientY-rect.top-oy)/(2*groundY)};
    if(cargo.toggle(point,clock)){
      e.stopPropagation();e.preventDefault();dirty=true;return;
    }
    const p=roadAt(point);
    if(!p)return;
    e.stopPropagation();
    e.preventDefault();
    const next=changeClosure(closures,p,[rides.planClosures,fire.planClosures,vehicles.planClosures,cargo.planClosures,nonStreet.planClosures,railPlanner,...(parking?[parking.planClosures]:[])]);
    protectedRoad=next===closures?p:undefined;
    closures=next;
    dirty=true;
  },true);
  // Measure on a detached context. Draw text directly at the current
  // camera scale, without uploading a separate canvas for every name.
  const metrics = document.createElement('canvas').getContext('2d')!;
  const homeGates=new Map<number,{x:number;y:number;id:string}>();
  if(!classic)for(const gate of localAddresses){
    for(const u of [gate.x-7,gate.x+7])for(const v of [gate.y-2,gate.y+12])
      homeGates.set(Math.floor(u/32)+Math.floor(v/32)*1024,gate);
  }
  const captionFont = 'bold 11px system-ui';
  const captionWidths = new Map<string, number>();
  metrics.font = captionFont;
  function captionWidth(text: string) {
    const cached = captionWidths.get(text);
    if (cached !== undefined) return cached;
    const width = Math.min(160, metrics.measureText(text).width + 16);
    if (captionWidths.size >= 256) captionWidths.delete(captionWidths.keys().next().value!);
    captionWidths.set(text, width);
    return width;
  }
  function render(now: number) {
    if (finishReturns && (!crowd.size || !parent.isConnected)) {
      finishReturns();
      return;
    }
    frame = requestAnimationFrame(render);
    // Continue the model behind a building, but never render a hidden city.
    if (map.hidden) {
      previewUntil = gestureUntil = 0;
      if(gesture){
        gesture=undefined;
        delete map.dataset.gesture;
      }
    }
    const wall = performance.now();
    const moving = previewUntil > wall;
    const settling = gestureUntil > 0 && gestureUntil <= wall;
    const draw = !map.hidden && !moving;
    if (document.hidden || !due(now, quiet.checked ? 1000 / 300 : map.hidden ? 1000 / 75 : classic ? 30 : 60, !moving && (dirty || !!previewUntil || settling))) return;
    if (draw && map.classList.contains('camera-moving')) camera(false,0,true);
    const ambient = cityAmbient(ctx.prefs.daylight);
    const sunlight=surfaceLight(ambient.solar);
    const vehicleLight=fleetLight(ambient.solar);
    const dt = Math.min(quiet.checked ? 0.35 : 0.25, Math.max(0, now - last) / 1000);
    last = now;
    inventory?.sync();
    if (!quiet.checked) clock += dt;
    if ((!map.hidden || map.dataset.visiting === 'park') && !ctx.store.replaying && ctx.prefs.sound && ctx.prefs.sounds.music && now >= nextPhrase) {
      const [px,py,pw,ph] = lots.park;
      const park = map.hidden || (Math.abs(cx-px)<pw*.65 && Math.abs(cy-py+ph/2)<ph*.85);
      ctx.citySound?.(seasonalThemeFor(ctx.prefs.theme,new Date())==='christmas' && !park ? 'winterTheme' : park ? 'parkTheme' : phrase++ % 2 ? 'cityDusk' : 'cityDawn');
      nextPhrase = now + 2000;
    }
    if (tour) {
      const enabled = demoEnabled();
      const disabled = quiet.checked || !enabled;
      if (tour.hidden === enabled) tour.hidden = !enabled;
      if (tour.disabled !== disabled) tour.disabled = disabled;
      if (disabled && touring) {
        touring = false;
        tour.setAttribute('aria-pressed', 'false');
      }
    }
    if (draw && touring && clock >= nextStop) {
      // After the opening circuit, prefer an actual outing over an empty stop.
      const planned = circuit[stopIndex % circuit.length];
      const active = [...crowd.values()].filter(
        (p) => p.outside && !p.exiting && !['vice', 'redstreet', 'cabaret'].includes(p.outside),
      );
      const site =
        stopIndex < circuit.length || !active.length ? planned : active[stopIndex % active.length].outside;
      showDistrict(site);
      stopIndex++;
      nextStop = clock + 10;
    }
    // Exterior terrain is authored as a high-resolution material layer. Keep
    // interpolation enabled at close zoom so roads, grass and paths do not
    // become nearest-neighbour blocks. Character sprites set their own mode
    // immediately before drawing.
    if (!classic) {
      // A reduced-motion arrival can refocus inside the previous frame's
      // save/restore pair. Start terrain and actors on the same camera.
      if (draw && resolution.sample(now, quiet.checked)) sizeCanvas();
      projectCamera();
      c.imageSmoothingEnabled = true;
    }
    dirty = false;
    c.save();
    let castDrawn=false;
    const castAge=gesture ? (now-gesture.start)/1000 : 0;
    // The effect shares the recipient's depth. Their body, glasses and
    // held prop must remain visible over even the largest spell sheet.
    const paintContact=(x:number,y:number,seated:boolean,overhead=false)=>{
      // Top-down paddlers are registered by their vest, not by their feet.
      if(overhead)y+=16/pitch;
      if(!gesture || castDrawn)return;
      if(gesture.index){
        if(castAge>=spellSeconds)return;
        trackSpell(gesture.point,x,y,seated,castAge,quiet.checked);
        gearEffect(c,gesture.index,gesture.color,gesture.from,gesture.point,pitch,castAge,quiet.checked);
      }else{
        if(quiet.checked || castAge>=.54)return;
        if(overhead)gearEffect(c,0,gesture.color,gesture.from,{x,y},pitch,castAge,false);
        else streetRibbon(c,gesture.from,x,y,seated,pitch,castAge,gesture.color);
      }
      castDrawn=true;
    };
    if(draw){
      visible.clear();
      streetContact(c,gesture?.id ? {
        id:gesture.id,age:castAge-(gesture.index?contactTime:.18),
        turn:gesture.turn,fromX:gesture.from.x,targetX:gesture.point.x,
        camera:c.getTransform(),contact:paintContact,still:quiet.checked,
      }:undefined);
    }
    if (draw && !classic) {
      c.clearRect(-ox / scale, -oy / groundY, viewWidth / scale, viewHeight / groundY);
    }
    if (vehicles) rides.divert(clock, fire.closeWaterfront);
    const scheduled = vehicles ? rides.fleet(clock) : [];
    const residentsHere = locals.filter(l => l.active);
    const passenger=rides.passengers.get('');
    const onboard=passenger && journeyPhase(passenger,clock)==='riding';
    visitor.onboard(!!onboard);
    const outdoorLocals = residentsHere.filter(l => !l.person.inside).map(l => l.person);
    const pedestrians = onboard ? [...outdoorLocals] : [me, ...outdoorLocals];
    if (vehicles) {
      for (const [id, p] of crowd) {
        if (p.inside || p.outside || (!p.route.length && p.leaveAt > clock)) continue;
        const trip = rides.passengers.get(id);
        if (trip && journeyPhase(trip, clock) === 'riding') continue;
        pedestrians.push(p);
      }
    }
    const bypass=cargo.advance(clock);
    parking?.advance(quiet.checked?0:dt,pedestrians);
    const incident = classic ? null : fire.advance(clock, pedestrians, scheduled);
    const shoreCar=parking?.shoreCar();
    const waiting = vehicles?.advance(quiet.checked ? 0 : dt, pedestrians, shoreCar?[...scheduled,shoreCar]:scheduled,
      seconds => rides.forecast(clock + seconds), incident !== null, stationWarning(clock));
    const wet = draw && !classic && currentWeather()==='rain' && scale>=.65;
    const blink = (seed:number) => !quiet.checked && (clock+(seed>>>0)%173/41)%4.23<.115;
    const lowFx = sparse.getAttribute('aria-pressed') === 'true';
    const manifests = new Map<number, { mask: number; count: number }>();
    if (draw) {
      for (const trip of rides.passengers.values()) {
        if ((!railFor(trip) && trip.line !== throughTramLine) || journeyPhase(trip, clock) !== 'riding') continue;
        const riders = manifests.get(trip.line) ?? { mask: 0, count: 0 };
        riders.mask |= 1 << (trip.seat ?? 0);
        riders.count++;
        manifests.set(trip.line, riders);
      }
      if(layers.length!==layerCount){
        lastView=[];
        layerCount=layers.length;
        lightCity=cityLighting(lots,layers,lightStreets);
        facadeSigns.splice(0,facadeSigns.length,...publicSigns,...layers.flatMap(layer=>layer.signBounds??[]));
        groundPasses.splice(0,groundPasses.length,...layers.flatMap(layer=>layer.groundPass?[layer.groundPass]:[]),stadiumGround);
        overviewFrame=undefined;
      }
      prepareLights(c);
      terrain(c, clock, [lines.length, lines.length+1, throughTramLine].map(line => manifests.get(line)?.mask ?? 0), ambient.night,regular.outdoor,sunlight,gestureUntil > 0);
      if(groundPasses.length)paintStreetOptics(c,groundPasses,ambient.solar,quiet.checked || lowFx ? 0 : clock);
      lightLandings(c, ambient.night, currentWeather() === 'rain', quiet.checked ? 0 : clock, lowFx);
    }
    if (draw && !classic) {
      if(protectedRoad){
        // A shield marks protected access. Never claim an impossible closure.
        c.save();c.translate(protectedRoad.x*2,protectedRoad.y*2);
        c.fillStyle='#15364b';c.strokeStyle='#ffdc8a';c.lineWidth=2;
        const shield=new Path2D('M-10 -9L0 -12L10 -9V0Q9 8 0 12Q-9 8 -10 0Z');
        c.fill(shield);c.stroke(shield);
        c.fillStyle='#ffdc8a';c.fillRect(-1,-6,2,7);c.fillRect(-1,4,2,2);
        c.restore();
      }
      if(cargo.barrier){
        const {x,y}=cargo.barrier;
        c.save();c.translate(x*2,y*2);
        c.fillStyle='#242438';c.fillRect(-4,-10,8,20);
        for(let i=0;i<4;i++){
          c.fillStyle=i%2?'#fff5ce':cargo.pending?'#ffaa34':'#e24838';
          c.fillRect(-3,i*4-8,6,4);
        }
        c.restore();
      }
      for(const {x,y} of closures){
        c.save();c.translate(x*2,y*2);
        c.fillStyle='#25223a';c.fillRect(-18,-5,36,12);
        c.fillStyle='#ffefd0';c.fillRect(-17,-4,34,8);
        c.fillStyle='#d84942';
        for(let i=-16;i<16;i+=8)c.fillRect(i,-4,4,8);
        c.fillStyle='#ffbe56';
        for(const i of [-16,12])c.fillRect(i,-10,4,5);
        c.restore();
      }
      const streetSky=currentWeather(),streetTime=quiet.checked?0:clock;
      bankAndPuddles(c,stopBenches,streetSky==='rain',streetTime,ambient.night,lowFx);
      lightStreets(c, ambient.night, 'fixtures', streetSky, streetTime, lowFx);
      dispatch(c, clock, false, incident,bypass,ambient.night,vehicleLight);
    }
    // Mark only the actual route returned by the pedestrian network.
    if (draw && me.route.length) {
      c.save();
      c.beginPath();
      c.moveTo(me.x, me.y);
      for (let i = 0; i < me.route.length; i += 2) c.lineTo(me.route[i], me.route[i + 1]);
      const unit = Math.min(7, 1 / scale);
      c.lineCap = 'round';
      c.lineWidth=7*unit;
      c.strokeStyle='#1f2749ae';
      c.stroke();
      c.lineWidth=4*unit;
      c.strokeStyle='#19cec9b3';
      c.stroke();
      c.setLineDash([unit, 7 * unit]);
      c.lineDashOffset = quiet.checked?0:-((clock * 16) % 8) * unit;
      c.lineWidth = 4 * unit;
      c.strokeStyle = '#281335a6';
      c.stroke();
      c.lineWidth = 2 * unit;
      c.strokeStyle = '#ffe381';
      c.stroke();
      const dx=me.route.at(-2)!,dy=me.route.at(-1)!;
      c.translate(dx,dy);c.scale(unit,unit);
      c.fillStyle='#231632';c.fillRect(-6,-19,12,13);c.fillRect(-3,-6,6,3);c.fillRect(-1,-3,2,2);
      c.fillStyle='#ffcb53';c.fillRect(-4,-17,8,9);c.fillRect(-1,-8,2,3);
      c.fillStyle='#fff9c9';c.fillRect(-2,-15,4,4);
      c.restore();
    }

    const candidates =
      !connected(ctx)
        ? []
        : (ctx.store.snapshot?.agents.filter(
            (a) => !placed.has(a.id) && canVisit(a, ctx.dismissed),
          ) ?? []);
    // A completed coffee break hands the same identity back to Office.
    // Keep idle agents at their desks for a while instead of immediately
    // re-admitting them to the map. A real work recall always wins.
    for (const [id, p] of crowd) {
      if (p.homebound && p.outside === 'tower' && clock >= p.pause)
        officeUntil.set(id, clock + 30);
    }
    for (const [id, until] of officeUntil) {
      if (clock >= until || !candidates.some(a => a.id === id)) officeUntil.delete(id);
    }
    const request = new Set(candidates
      .filter(a => !officeUntil.has(a.id) && (!returning(a.id) || (!quiet.checked && crowd.has(a.id))))
      .map(a => a.id));
    // A surviving visitor already took the lift. The office may still be
    // settling its roster on the first frame. Give eligible visitors a
    // bounded window to reclaim a street slot before normal lift departures.
    if (interrupted.size && connected(ctx)) {
      if (!restoreUntil) restoreUntil = clock + 15;
      for (const [id, token] of interrupted) {
        const a = ctx.agent(id);
        if (!request.has(id) || !a || session(a) !== token || clock >= restoreUntil)
          interrupted.delete(id);
      }
    }
    const restoring = interrupted.size > 0 && connected(ctx);
    if (restoring) {
      for (const id of request) if (!interrupted.has(id) && !crowd.has(id)) request.delete(id);
    }
    const walkOut = !restoring && !classic && !quiet.checked && (!!finishReturns || !autoStart || clock >= 3);
    const gateOpen = !walkOut || exitAvailable(homeX, homeY, clock,
      [...(me.route.length ? [me] : []), ...crowd.values()]);
    const street = walkOut ? { gateOpen, returning: new Set(officeUntil.keys()) } : undefined;
    const accepted = ctx.world.townVisitors?.(request, street) ?? new Set<string>();
    for (const id of crowd.keys()) if (!accepted.has(id)) release(id);
    const occupied = [me, ...crowd.values()];
    for (const a of candidates) {
      if (!accepted.has(a.id) || crowd.has(a.id)) continue;
      if (walkOut) {
        if (!gateOpen) break;
        friends.remember(a.id);
        const entrant = walker(homeX, homeY, a.seed);
        entrant.outside = 'tower';
        entrant.exiting = true;
        entrant.entered = clock;
        entrant.pause = clock + approachTime('tower');
        identities.set(a.id, session(a));
        crowd.set(a.id, entrant);
        break;
      }
      const site = !restoring && autoStart && clock < 3 && !quiet.checked ? (circuit[demoArrivals++] ?? '') : '';
      const point = site ? { x: lots[site][0], y: lots[site][1] } : freeArrival(arrivals, occupied);
      if (!point) continue;
      friends.remember(a.id);
      const entrant = walker(point.x, point.y, a.seed);
      entrant.destination = site;
      interrupted.delete(a.id);
      occupied.push(entrant);
      identities.set(a.id, session(a));
      crowd.set(a.id, entrant);
    }
    if (crowd.size < accepted.size) ctx.world.townVisitors?.(new Set(crowd.keys()));
    const agents = candidates.filter((a) => crowd.has(a.id));
    if (!classic && !ctx.store.replaying && now >= nextSave) {
      life.flush();
      nextSave = now + 10000;
    }
    const idle = new Map(agents.map((a) => [a.id, a]));
    if(!classic){
      regular.activityRoster(clock,occupiedByAgent,activityPlayers,playing);
      outdoorChoices.length=regular.outdoor.size;
      const prefix = tr('Visitante') + ' · ';
      for(const id of activityPlayers.keys()) {
        const previous = roster[agents.length + outdoorChoices.length];
        const name = prefix + outdoorProfiles.get(id)!.name;
        outdoorChoices.push(previous?.id === id && previous.name === name ? previous : {id,name});
      }
    }
    const rosterChanged =
      follow.options.length !== agents.length + outdoorChoices.length + 1 ||
      outdoorChoices.some((a,i) => roster[agents.length+i]?.id !== a.id || roster[agents.length+i]?.name !== a.name) ||
      agents.some((a,i) => roster[i]?.id !== a.id || roster[i]?.name !== a.name);
    if (rosterChanged) {
      roster = agents.map(({id,name}) => ({id,name})).concat(outdoorChoices);
      const selected = follow.value;
      follow.options.length = 1;
      for (const a of agents) follow.add(new Option(a.name, a.id));
      for(const a of outdoorChoices)follow.add(new Option(a.name,a.id));
      follow.value = idle.has(selected)||(trackable(selected)) ? selected : '';
      follow.hidden = !agents.length && !outdoorChoices.length;
    }
    for (const [id, p] of crowd) {
      // Finish the visit, game or ride before routing back. A passenger
      // between stops is not at a valid pedestrian node.
      if (returning(id) && !p.homebound && !p.inside && !p.outside &&
          !rides.passengers.has(id) && !p.route.length && !p.destination &&
          (!p.seated || clock >= p.pause)) {
        p.pending = 'visit/tower';
        parcels?.cancel(id, clock);
      }
      if (!p.pending || p.inside || p.outside) continue;
      // Finish the active round before departing from its gate.
      if (Array.from(playing.values()).some((g) => g.id === id || g.partner === id)) continue;
      redirect(id, p);
    }
    if(stadium.expired(clock)){
      for(const id of [...stadium.seats.keys()]){
        stadium.leave(id,clock);
        const p=crowd.get(id);
        if(p){p.visits++;p.pause=clock+.5;}
      }
    }
    const selectedId = follow.value;
    for(const id of toStadium){
      const p=crowd.get(id);
      if(!p||p.route.length)continue;
      toStadium.delete(id);
      if(idle.has(id)&&!returning(id)&&p.x===stadiumEntrance[0]&&p.y===stadiumEntrance[1]){
        stadium.join(id,clock);
        if(selectedId===id)frameDestination({x:2*arena.x,y:2*arena.y,w:840,h:660},48);
      }
    }
    const cannotJoin = stadium.seats.size+toStadium.size>=2 || stadium.seats.has(selectedId)||toStadium.has(selectedId);
    if (footballOption.disabled !== cannotJoin) footballOption.disabled = cannotJoin;
    const followed = idle.get(selectedId);
    if (outings.hidden === !!followed) outings.hidden = !followed;
    if (followed && outings.label !== followed.name) outings.label = followed.name;
    if (followed && !classic) {
      const occupied = Array.from(crowd.values()).flatMap((w) =>
        w === crowd.get(selectedId) ? [] : (w.reservation ?? []),
      );
      const birdsFull = !chooseBench(birdWalks, occupied, seat, 0);
      if (birdsOption.disabled !== birdsFull) birdsOption.disabled = birdsFull;
      const full = !chooseBench(ridgeBenches, occupied, seat, 0);
      if (ridgeOption.disabled !== full) ridgeOption.disabled = full;
    }
    const underway = rides.passengers.has(selectedId) || returning(selectedId);
    if (outings.disabled !== underway) outings.disabled = underway;
    const boarding = new Map<ReturnType<typeof walker>, readonly [number, number]>();
    for (const [id, j] of rides.passengers) {
      const p = id === '' ? me : crowd.get(id)!;
      if (p.route.length) {
        boarding.set(p, platform(j));
        continue;
      }
      if(p===me && quiet.checked){
        [p.x,p.y]=platform(j,true);
        p.seated=false;
        p.reservation=undefined;
        rides.passengers.delete(id);
        focusAt(p.x,p.y);
        continue;
      }
      if (j.departure === undefined) reserveDeparture(j, clock, rides.passengers.values());
      const phase = journeyPhase(j, clock);
      if (phase === 'waiting') {
        boarding.set(p, platform(j));
        // Keep the queue stable when another rider leaves the bench.
        // Otherwise standing riders snap sideways just before their turn.
        if (p.seated || (j.service === 'bus' && j.departure! - clock <= 1)) continue;
        const platformSeat = stopBenches.find(([x, y]) => x + 6 === p.x && y === p.y);
        if (platformSeat) {
          const reserved = Array.from(crowd.values()).flatMap((w) => w.reservation ?? []);
          p.reservation = chooseBench([platformSeat], reserved, seat, 0);
          if (p === me) seat = p.reservation;
          p.seated = !!p.reservation;
          if (p.seated) p.satAt = clock;
          else p.dir = 'left';
        }
        continue;
      }
      if (phase === 'boarding' && j.boardOffset === undefined) {
        const seat = p.seated && p.reservation;
        j.boardOffset = j.service === 'yacht' ? pierOffset(j, p.curbOffset) : seat ? seat.bench[0] + seat.side * 8 - platform(j)[0] : p.curbOffset;
      }
      // A slow frame can skip straight from waiting to arrival.
      if (p === me) seat = undefined;
      p.reservation = undefined;
      p.seated = false;
      if (phase === 'boarding' || phase === 'alighting') {
        const step = doorStep(j, clock, phase === 'alighting');
        p.x = step.x;
        p.y = step.y;
        p.dir = step.dir;
        p.doorAlpha = step.alpha;
      } else if (phase === 'riding') {
        const vehicle = j.line===throughTramLine
          ? tramWindow(clock,j.seat ?? 0) : rides.rider(j, clock);
        if (j.service === 'yacht') p.dir = j.from ? 'left' : 'right';
        p.x = vehicle.x;
        p.y = vehicle.y;
      } else if (phase === 'arrived') {
        [p.x, p.y] = platform(j, true);
        if(p===me){
          rides.passengers.delete(id);
          ctx.citySound?.('waypoint');
          continue;
        }
        const leg = onward(j, lots, directions);
        p.route = leg.route;
        p.destination = leg.destination;
        if (leg.next) rides.passengers.set(id, leg.next);
        else {
          p.afterVisit = leg.destination ? j.afterVisit : undefined;
          if (!leg.destination) p.pause = clock + 1;
          rides.passengers.delete(id);
        }
      }
    }
    const dialogue = conversations(
      c,
      scale,
      ox,
      oy,
      classic ? map.clientWidth : viewWidth,
      classic ? map.clientHeight : viewHeight,
      ctx.prefs.bubbles !== 'none' && !quiet.checked,
      groundY, clock,
    );
    const atPrison = [...crowd].flatMap(([id, walker]) => {
      const agent = idle.get(id);
      return agent && walker.inside === 'prison' && !walker.route.length &&
        clock > walker.entered + .4 && clock < walker.pause - .4 ? [agent] : [];
    });
    const call = !classic && !quiet.checked && atPrison.length && windowCall(clock);
    if (call && atPrison[call.speaker] && scale > 0.65) {
      const [x,y,w] = lots.prison;
      dialogue.add(windowLine(call), x + w * (call.x / 100 - .5),
        y - 2 * setback("prison") - 1.48 * bay.prisonHeight / pitch, true);
    }
    const allActions = ctx.prefs.bubbles === 'all';
    function describe(id: string, text: string, x: number, head: number) {
      const focused = selectedId === id;
      const alpha = actions.alpha(id, text, clock, allActions || focused);
      dialogue.add(text, x, head, false, focused, alpha);
    }
    activeFeet.clear();
    let matchScore='';
    if(!seat?.stadium)viewedSeat=undefined;
    if(draw && !classic){
      const workout=trackResidents(clock,regular.outdoor);
      matchScore=stadium.paint(c,clock,idle,activeFeet,streetScale,workout,seat?.stadium,regular.outdoor,ambient.night,picker?.open?picker.update:undefined,ambient.solar) ?? '';
      for(const [id,p] of activeFeet){
        const local=id.startsWith('resident/');
        if(local && selectedId!==id)continue;
        const activity=p.warming?tr('Aquecimento'):tr('Jogando futebol');
        describe(id,[local?p.shirt:'',activity,matchScore].filter(Boolean).join(' · '),p.x,p.y-36/pitch);
      }
      // Register off-camera positions as well, so portrait search can
      // start tracking a runner from anywhere in the city.
      for(const runner of workout){
        activeFeet.set(runner.id,runner);
        if(selectedId===runner.id){
          const pace=tr('Raia {0} · Volta {1} · {2} km/h',[
            String(runner.index+1),String(runner.lap),String(Math.round(runner.speed*3.6))]);
          describe(runner.id,pace,runner.x,runner.y-36/pitch);
        }
      }
    }
    if (draw && chapelPath) duskTrail(c, chapelPath.path, ambient.night, clock);
    const streetTheme = seasonalThemeFor(ctx.prefs.theme, new Date());
    resting.clear();
    visitClaims.clear();
    for (const sport of activities) {
      const [x, y] = lots[sport];
      const match = playing.get(sport);
      if (match && clock - match.start >= activityDuration(sport)) {
        playing.delete(sport);
        // Only a finished round with two real participants creates a tie.
        let sharedBreak = false;
        if (!ctx.store.replaying && match.partner && match.joined !== undefined && clock - match.joined >= 1 &&
            idle.has(match.id) && idle.has(match.partner)) {
          friends.completed(match.id, match.partner);
          const host = crowd.get(match.id);
          if (host && !returning(match.id) && !returning(match.partner) && host.visits % 3 === 1) sharedBreak = inviteOnBreak(match.id, host, match.partner);
        }
        for (const id of [match.id, match.partner]) {
          const leaving = id && crowd.get(id);
          if (leaving && !sharedBreak) {
            leaving.route = leaving.pending ? [] : directions(x, y, homeX, homeY);
            leaving.destination = '';
          }
        }
      }
      const previousPartner = playing.get(sport)?.partner;
      admitVisitors(sport, x, y, clock, crowd, playing, nextBench);
      const liveGame = playing.get(sport);
      if (liveGame && liveGame !== match) beginVisit(sport, liveGame.id);
      if (!classic && !ctx.store.replaying && liveGame?.partner && !previousPartner)
        life.visit(liveGame.partner,sport);
      const game = regular.stage(sport, clock, liveGame);
      const section=!classic && bay.activitySeats.sections.get(sport);
      if(section && game?.bench!==undefined && clock-game.start>=breakAt(sport)){
        if(seat)game.bench=breakSeat(section,game.bench,seat.bench);
        for(const bench of breakPlaces(section,game.bench))resting.add(bench);
      }
      if (!draw) continue;
      if (!classic && !visibleActivity(lots[sport],ox,oy,scale,groundY,viewWidth,viewHeight)) continue;
      const say = (site: string, side: number, x: number, y: number) => {
        const actor = side < 0 ? game?.id : game?.partner;
        dialogue.say(site, side, x, y, !!actor && actor === selectedId, programs.get(game?.id ?? "") ?? Math.floor((game?.start ?? 0) / activityDuration(sport)));
      };
      // Visitors and resident opponents use independent rosters.
      const players = liveGame ? idle : game && !occupiedByAgent(sport) ? regular.players : nobody;
      const stage = !classic && sport === 'beach' ? shoreActivity(lots[sport]) : lots[sport];
      const side=classic||(!liveGame&&occupiedByAgent(sport))?[]:regular.activitySide(sport,clock,game);
      const result=paintActivity(c, sport, stage, clock, game, players, activeFeet, say, pitch, streetScale, classic, ambient.hour,side);
      if (sport === 'pool' || sport === 'beach') {
        const [x,y,w,h]=stage;
        c.save();
        c.translate(x-w/2, y-h);
        c.scale(w/384,h/224);
        aquatics(c, sport, clock, regular.extras.get(sport) ?? [], (id,u,v) => {
          activeFeet.set(id, {x: x-w/2+u*w/384, y:y-h+v*h/224});
        }, ctx.prefs.bubbles !== 'none' && !quiet.checked && scale*w >= 280,activityScale(w,h,pitch),!classic);
        c.restore();
      }
      const opponent=side.find(p=>p?.id===selectedId);
      for (const id of [game?.id, game?.partner, opponent?.id]) {
        if (!id) continue;
        const feet = activeFeet.get(id);
        if (!feet) continue;
        const activity = feet.onBench ? tr('Pausa no banco')
          : game?.bench !== undefined && clock - game.start >= breakAt(sport)
            ? tr('Visitando {0}', [namesBySite.get(sport) ?? sport])
          : sport === 'court' ? tr('Jogando basquete')
          : sport === 'football' ? tr('Jogando futebol')
          : sport === 'pingpong' ? tr('Jogando pingue-pongue')
          : tr('Visitando {0}', [namesBySite.get(sport) ?? sport]);
        const stats=selectedId===id ? result?.(id) : undefined;
        describe(id, stats ? activity+' · '+stats : activity, feet.x, feet.y - 31 / pitch);
      }
    }
    if (draw && !classic && ox + 320 * scale > 0 && oy + 308 * groundY > 0 &&
        ox + 110 * scale < viewWidth && oy + 130 * groundY < viewHeight) {
      const animal = paintWildlife(c, ambient.phase, clock);
      if (!ctx.store.replaying) observe?.(animal, ambient.hour, now, c);
    }
    const openings = new Map<string, number>();
    const visitors = new Map<string, WindowVisit>();
    if (draw && !classic && !quiet.checked) {
      // Only a current idle visitor, after entry and before the exit sprite
      // reappears. Work recalls remove them from crowd before this pass.
      for (const [id, p] of crowd) {
        const agent = idle.get(id);
        const elapsed = clock - p.entered - 0.4;
        if (agent && p.inside && !p.route.length && elapsed > 0 && elapsed < 5.8 &&
            p.pause - clock > 0.4 && !visitors.has(p.inside)) {
          visitors.set(p.inside, { agent, elapsed });
        }
      }
    }
    if (atPrison.length) visitors.set('prison', { agent: atPrison[0], companion: atPrison[1], elapsed: clock });
    else visitors.delete('prison');
    if (draw && !classic && ambient.night > 0) {
      for (const [site, light] of lights) {
        if (light.state === 'idle') continue;
        const visit = visitors.get(site);
        if (visit) visit.atWork = true;
        else visitors.set(site, { agent: light.agent, elapsed: Infinity, atWork: true });
      }
    }
    for(const {person:p,target} of residentsHere){
      addressDoor(openings,target,p,clock);
      if(!p.outside || p.route.length)continue;
      const dt=clock-p.entered-visitLength(p.outside);
      openAt(openings,p.outside,dt);
      openAt(openings,p.outside,dt-stayLength(p.outside,indoorSeconds));
    }
    for (const p of crowd.values()) {
      if(p.outside && !p.exiting && !p.route.length && !staysOutside(p.outside))openAt(openings,p.outside,clock-p.pause);
      if (p.homebound && p.outside === 'tower')
        openings.set('tower', Math.max(openings.get('tower') ?? 0, 1 - Math.max(0, p.pause - clock) * 2));
      if (p.exiting && !p.retreat && p.outside) {
        openAt(openings,p.outside,clock-p.entered);
      }
      const door=p.inside;
      if(!door||p.route.length)continue;
      openAt(openings,door,clock-p.entered);
      openAt(openings,door,clock-(p.exitAt??p.pause));
    }
    // Cottage gates are individual addresses even though they share a district panel.
    function approachHome(p: {x:number;y:number}){
      const house = homeGates.get(Math.floor(p.x/32)+Math.floor(p.y/32)*1024);
      if(!house || Math.abs(p.x-house.x)>7 || p.y<house.y-2 || p.y>house.y+12)return;
      openAt(openings,house.id,(p.y-house.y)/20);
    }
    for(const p of pedestrians) {
      // A resident remains anchored at the threshold during an indoor stay.
      // Let the timed aperture close instead of detecting a permanent passerby.
      const local=localByWalker.get(p);
      if(local && !p.route.length && addressById.has(local.target))continue;
      approachHome(p);
    }

    const keeper = localGuests('zoo')[0];
    let zooAge = keeper && (clock + keeper.seed % 9) % visitLength('zoo');
    for (const w of [...crowd.values()]) if (w.outside === 'zoo' && !w.exiting && !w.retreat) zooAge = clock - w.entered;
    let drill = -1;
    if (draw && !classic && !quiet.checked && demoEnabled()) {
      c.save();
      c.scale(2, 2);
      parkingIncident(c, clock);
      c.restore();
      for (const p of crowd.values()) {
        if (p.outside === 'depot' && !p.exiting && !p.retreat) drill = clock - p.entered;
      }
    }
    if (draw && classic) for (const [x, y] of classicPlaza) plazaSeat(c, x, y);
    const riders=draw&&cyclists?cyclists(clock).filter(p=>regular.outdoor.has(crew[p.rider].id)):[];
    for(const rider of riders)activeFeet.set(crew[rider.rider].id,cyclistFeet(rider));
    if(draw&&!classic){
      const id=selectedId;
      const volley=registerVolleyResidents(clock,regular.outdoor,activeFeet,id);
      const tennis=registerTennisResidents(clock,regular.outdoor,activeFeet,id);
      registerYachtResidents(clock,regular.outdoor,activeFeet);
      registerFleetResidents(clock,regular.outdoor,activeFeet);
      registerSoundResidents(clock,regular.outdoor,activeFeet);
      registerMarinaResidents(clock,regular.outdoor,activeFeet);
      const fair=registerFairResidents(clock,regular.outdoor,activeFeet,id);
      const score=volley??tennis??fair;
      const feet=activeFeet.get(id);
      if(score && feet){
        const head=fair?2*(tossBase.y-28):feet.y-36/pitch;
        describe(id,outdoorProfiles.get(id)!.name+' · '+score,feet.x,head);
      }
    }
    if(draw&&!classic)for(const p of waterCrew(clock))if(regular.outdoor.has(p.id))activeFeet.set(p.id,p);
    const traffic = draw && passingCars ? streetTraffic(passingCars(), scheduled, {
      left: -ox / scale, top: -oy / groundY,
      right: (viewWidth - ox) / scale, bottom: (viewHeight - oy) / groundY,
      lit:ambient.night>.02,wet:vehicleLight.wet,
    }, riders) : [];
    const fireLift = incident ? dispatchAt('fire', clock, incident).lift : 0;
    const gate = lots[highlightedPlace ?? ''];
    // Project the focused entrance from its ground anchor every frame.
    // The DOM plates can lag a camera move by one layout pass.
    exclusions.reset(viewHeight);
    for(const plate of plates)exclusions.push(plate);
    const airliner = flight(clock, lots.airport, width);
    const jetBox = jetBounds(airliner, scale, pitch, viewWidth, viewHeight);
    if (ox + jetBox.x < viewWidth && oy + jetBox.y < viewHeight &&
        ox + jetBox.x + jetBox.width > 0 && oy + jetBox.y + jetBox.height > 0)
      exclusions.push(new DOMRect(ox + jetBox.x - 2, oy + jetBox.y - 2, jetBox.width + 4, jetBox.height + 4));
    if (!classic && gate) exclusions.push(new DOMRect(
      ox + gate[0]*scale - Math.min(42,gate[2]*.32)*scale - 4,
      oy + gate[1]*groundY - Math.min(56*scale,gate[3]*groundY*.62) - 5,
      Math.min(84,gate[2]*.64)*scale + 8,
      Math.min(56*scale,gate[3]*groundY*.62) + 10,
    ));
    for (const sign of facadeSigns) {
      const left = ox + sign.x * scale, top = oy + sign.y * scale;
      const w = sign.width * scale, h = sign.height * scale;
      if (left < viewWidth && top < viewHeight && left + w > 0 && top + h > 0)
        exclusions.add(left - 3, top - 2, w + 6, h + 4);
    }
    const trackedWalker = crowd.get(selectedId);
    const watch = trackedWalker ?? me;
    trace.reset();
    // A pin can uncover its own approach without hiding the walker behind
    // a different frontage. Following a session takes priority over pins.
    const approachPoint = !trackedWalker && gate && !drag && scale >= .78
      ? { x: gate[0], y: gate[1] } : undefined;
    let nextVehicle = 0;
    let patrolPadHidden=false;
    let streetMask: Path2D | undefined;
    const cutouts: Path2D[] = [];
    let depth = 0;
    // Static bounds are camera-dependent. Reveal, movement, lighting and
    // vehicle depth still run every paint in the original stable order.
    if (draw) {
      const view = [ox, oy, scale, groundY, viewWidth, viewHeight];
      if (view.some((v,i) => v !== lastView[i])) {
        lastView = view;
        inView = layers.filter(layer => visibleStreetLayer(layer,ox,oy,scale,groundY,viewWidth,viewHeight));
      }
    }
    function foreground(y: number) {
      if (!draw) return;
      while (depth < inView.length || nextVehicle < traffic.length) {
        const vehicle = traffic[nextVehicle];
        if (vehicle && (depth === inView.length || vehicle.y <= inView[depth].y)) {
          if (vehicle.y > y) break;
          nextVehicle++;
          paintVehicle(c, vehicle, ambient.night,vehicleLight);
          continue;
        }
        if (inView[depth].y > y) break;
        const layer = inView[depth++];
        const visibleLayer = (approachPoint && layer.reveal?.(approachPoint)) ?? layer;
        if (visibleLayer.occluder) trace.behind(visibleLayer.occluder,clock);
        if(visibleLayer.patrolPadHidden)patrolPadHidden=true;
        streetMask ??= visibleLayer.streetMask;
        if (ambient.night > .01 && visibleLayer.streetCutout) cutouts.push(visibleLayer.streetCutout);
        visibleLayer.paint(c, clock, openings, ambient.night, drill, visitors, zooAge, streetTheme, fireLift, bypass, ambient.hour, regular.outdoor);
      }
    }
    const pendingCaptions: StreetCaption[] = [];
    function reserveWalker(x: number, y: number, lift = 0) {
      const size = streetScale * scale;
      const left = ox + x * scale - 10 * size;
      const top = oy + y * groundY - (31 + lift) * size;
      if (left < viewWidth && left + 20 * size > 0 && top < viewHeight && top + 33 * size > 0)
        exclusions.add(left, top, 20 * size, 33 * size);
    }
    // PinView painted by the earlier activity pass also occupy screen space.
    // Keep passing pedestrians’ labels off their faces and jerseys.
    for(const {x,y} of activeFeet.values())reserveWalker(x,y);
    const labelScale = Math.min(1, 1.25 / (streetScale * scale));
    // Keep boarding labels in the same screen-space layout as the people
    // at the stop. Zooming should never enlarge a rider's name over the road.
    function caption(text: string, x: number, y: number, accent: boolean, alpha = 1, side = 0, lane?:StreetCaption['lane']) {
      if (alpha <= 0) return;
      if (!lane) {
        // Include side-offset tags, the 160-unit width cap and all four rows.
        const unit = labelScale * scale;
        const px = ox + x * scale;
        const py = oy + y * groundY - 32 * streetScale * scale;
        const reach = 2 + (side ? 160 : 80) * unit;
        if (px < -reach || px > viewWidth + reach || py < 0 || py > viewHeight + 64 * unit + 2) return;
      }
      const width = captionWidth(text);
      const labelX = x / labelScale + side * Math.max(0, width / 2 - 7);
      const anchor = (y * pitch - 32 * streetScale) / labelScale - 16;
      pendingCaptions.push({x: labelX, y: anchor, width, text, speaking: accent, alpha, lane});
    }
    const serviceHold=serviceTraffic(clock,incident,bypass), gatesClosed=tideTraffic(clock);
    const hold=classic?undefined:(p:Parameters<typeof serviceHold>[0])=>gatesClosed(p)||serviceHold(p);
    const walkers = [...crowd.values()];
    const visitorWalking = !classic && !onboard;
    const leaving=marinaExit.prepare(walkers,clock);
    const queueCandidates=leaving.size?walkers.filter(p=>!leaving.has(p)):walkers;
    const queued = queueWalkers([...queueCandidates, ...outdoorLocals, ...(visitorWalking ? [me] : [])],
      visitorWalking ? me : undefined);
    for(const p of walkers)if(leaving.has(p))queued.add(p);
    if (boarding.size) {
      for (const [person, offset] of queuePlatforms(boarding, queued)) person.curbOffset = offset;
    }
    // One visitor at a time at single-use fixtures.
    const busy = new Set(playing.keys());
    if (!classic) queueCafe(walkers, clock);
    const freeCoffee = classic ? undefined : vacantSeat(crowd.values());
    const gates = gateQueue(walkers, clock, classic, quiet.checked, activities, busy,
      !classic && freeCoffee === undefined ? 'cafe' : undefined);
    // A group still enters through a single gate. Release the next walker
    // while a partner can join, then hold the line until the next round.
    for (const [site, game] of playing) if (canJoin(site, game, clock)) busy.delete(site);
    queueEntrances(walkers, busy, unqueued, queued);
    const booked = new Set(busy);
    for (const w of crowd.values()) if (w.destination || w.inside) booked.add(w.destination || w.inside);
    // During a compositor preview these controls are hidden by CSS.
    // Keep simulation, clipping and sprite painting live. The forced
    // settling frame publishes the final hit boxes before showing them.
    const deferPins = map.classList.contains('camera-moving');
    function positionPin(pin: HTMLButtonElement, x: number, y: number, compactLabel = false) {
        const left = ox + x * scale, bottom = oy + y * groundY;
        if (left < 0 || bottom < 0 || left > viewWidth || bottom > viewHeight ||
            (pin.dataset.skipper==='fleet' && underDeck(x,y))) {
          if (!deferPins) hidePin(pin, true);
          return false;
        }
        if (deferPins) return true;
        // The small cabins, swings and horses sit much closer than street pedestrians.
        const aboard=pin.dataset.aboard!==undefined;
        const fair=pin.dataset.site==='fair';
        const w = Math.max(12, (aboard?13:fair?15:20) * scale), h = Math.max(14, (aboard?13:fair?24:34) * scale);
        if(fair||aboard)pin.style.zIndex=pin===hostPins.get(selectedId)?'4':'';
        // A passing resident must not steal a door click. Keep keyboard
        // access and the portrait even when its transparent target overlaps.
        const blocked = (scale < .78 ? protectedPoints : doors).some(([a, b]) =>
          Math.abs(a-x)*scale < w/2 + 2 && Math.abs((b-y)*groundY + (aboard?0:h/2)) < h/2 + 2);
        const events = blocked ? 'none' : '';
        if(pin.style.pointerEvents !== events) pin.style.pointerEvents = events;
        hidePin(pin, false);
        // Only the invisible hit target is snapped. Keep the actor and
        // speech anchors on the continuous simulation coordinates.
        const px = Math.round((left - w / 2) * 2) / 2;
        const py = Math.round((bottom - (aboard?h/2:h)) * 2) / 2;
        const old = pinBounds.get(pin);
        if (old?.w !== w) pin.style.width = w + 'px';
        if (old?.h !== h) pin.style.height = h + 'px';
        if (old?.x !== px || old.y !== py)
          pin.style.transform = 'translate(' + px + 'px,' + py + 'px)';
        if (!old || old.x !== px || old.y !== py || old.w !== w || old.h !== h)
          pinBounds.set(pin, { w, h, x: px, y: py });
        if (scale >= 1.4 && (!compactLabel || pin.matches(':hover,:focus-visible'))) {
          const side = !classic && bridgeLabelSide(x,y);
          caption(pin.getAttribute('aria-label') ?? '', x, y - 6, true, 1, 0,
            side ? {side, feet:y*pitch/labelScale, size:streetScale/labelScale} : undefined);
        }
        return true;
    }
    const hitAge=castAge-(gesture?.index?contactTime:.18);
    const reacting = gesture?.id && !quiet.checked
      ? streetReaction(castAge-(gesture.index?contactTime:.18),!!gesture.index)
      : undefined;
    const guestsBySite = new Map<string, ReturnType<typeof localGuests>>();
    const hosts: { depth: number; paint: () => void }[] = [];
    if (draw) for (const { person, site } of regular.cast) {
      const pin = hostPins.get(person.id)!;
      const feet = activeFeet.get(person.id);
      if (feet) {
        positionPin(pin, feet.x, feet.y, trackable(person.id) || site === 'pool' || site === 'park' || site === 'stadium');
        continue;
      }
      if (!activities.includes(site) && !guestsBySite.has(site)) guestsBySite.set(site, localGuests(site));
      const group = guestsBySite.get(site);
      if (!group?.includes(person)) {
        hidePin(pin, true);
        continue;
      }
      const [x,y] = lots[site];
      const age = (clock + person.seed % 9) % (staysOutside(site) ? visitLength(site) : 9);
      const shift = streetShift(site, group.indexOf(person), clock, group.length > 1);
      const step = shift ?? (staysOutside(site) ? visitPosition(person,site,age) : excursion(site, age, 9-age));
      if (!step) { hidePin(pin, true); continue; }
      const px = Math.round(x + step.x), py = Math.round(y + step.y);
      if (!positionPin(pin, px, py)) continue;
      const seated=streetSeat(step);
      visible.set(person.id,{x:px,y:py,onBench:seated});
      hosts.push({ depth: Math.max(y, py), paint: () => {
        const response=reacting && gesture?.id===person.id ? reacting : undefined;
        const sprite = characterSprite({
          blink: blink(person.seed), appearance: appearanceFromSeed(person.seed, { look: person.look, parts: person.parts }), dir: step.dir,
          held: step.held, pose: response?.pose ?? step.pose, seated,
          frame: response?.frame ?? Math.floor(clock * (step.pose === 'walk' ? 18 : 2) + person.seed % 4),
        });
        c.save();
        if(gesture?.id===person.id)paintContact(px,py,seated);
        reserveWalker(px, py);
        c.translate(px, py);
        c.scale(streetScale, streetScale / pitch);
        c.imageSmoothingEnabled = scale < 1;
        if(wet)wetFooting(c,sprite,0,0,clock);
        contact(c, 0, 0);
        if(gesture?.id===person.id && !quiet.checked)
          paintHit(c,0,0,gesture.from.x-px,hitAge,gesture.turn,seated,()=>paintCharacter(c,sprite,0,0));
        else paintCharacter(c,sprite,0,0);
        if(response && gesture && !lowFx)streetImpact(c,0,0,gesture.from.x-px,response.impact,seated);
        c.restore();
        if (shift?.pose === 'talk' || (!shift && age >= 3 && age < 5.8))
          dialogue.say(visitorScene(site,clock), group.indexOf(person) ? 1 : -1, px, py - 31 / pitch, false);
      } });
    }
    if (!classic) {
      shoreFlock(c, clock, true);
      flights(c, clock, ambient.night, hosts);
    }
    hosts.sort((a,b) => a.depth - b.depth);
    let nextHost = 0;
    function paintHosts(until: number) {
      while (nextHost < hosts.length && hosts[nextHost].depth <= until) {
        const host = hosts[nextHost++];
        foreground(host.depth);
        host.paint();
      }
    }
    // Secondary addresses participate in the same reservation batch as venues.
    if (!quiet.checked) dispatchResidents(commuting.size?residentsHere.filter(l=>!commuting.has(l.name)):residentsHere, residentStops, directions, clock, booked, ambient.hour,
      classic || ctx.store.replaying ? undefined : p => life.prefer('local/'+p.seed,ambient.hour,currentWeather()==='rain'), classic ? undefined : vacantSince);
    const passers = residentsHere.map(l => ['resident/' + l.name, l.person] as const);
    const depthOf = (p: typeof me) => {
      const spot=p===me ? !p.route.length && seat : p.seated && p.reservation;
      return (spot && furniture.get(spot.bench)) ? furniture.get(spot.bench)!.depth : classic?p.y:crossingDepth(p);
    };
    for (const [id, p] of [...crowd, ...passers, ['', me] as const].sort((a, b) => depthOf(a[1]) - depthOf(b[1]))) {
      paintHosts(depthOf(p));
      if(stadium.seats.has(id))continue;
      const local = localByWalker.get(p);
      if (local) {
        const toWork=commuting.has(local.name);
        const errand = !toWork && !quiet.checked && departure(p.route, clock);
        p.walk = !errand && !!p.route.length && !quiet.checked && !queued.has(p) && !waiting?.has(p) && !hold?.(p);
        if(toWork&&(quiet.checked||map.hidden)){
          commuting.delete(local.name);p.route=[];local.active=false;hidePin(local.pin,true);continue;
        }
        if (p.walk) {
          p.dir = advanceWalker(p, dt, false, hold);
          if (!p.route.length) {
            if(toWork){
              commuting.delete(local.name);local.active=false;hidePin(local.pin,true);
              pulseAt(p.x,p.y);continue;
            }
            beginStop(p, local.target, clock);
            if (!classic && !ctx.store.replaying) life.visit('local/'+p.seed,addressById.get(local.target)?.district ?? local.target);
          }
        }
        const age = clock - p.entered;
        const yard = p.outside ? visitLength(p.outside) : 0;
        const phase = p.outside && stopPhase(age, yard, approachTime(p.outside), stayLength(p.outside, indoorSeconds));
        const entry=addressPose(local.target,p,clock);
        p.inside = entry?.inside ? local.target : phase === 'inside' ? p.outside : '';
        if (p.inside) {
          hidePin(local.pin, true);
          continue;
        }
        if (!draw) continue;
        const site = local.target;
        const stop = entry ? undefined : phase === 'yard' ? visitPosition(p,site,age)
          : phase === 'leaving' ? approach(site, age - yard - stayLength(site, indoorSeconds), true)
          : !classic && !p.route.length && p.pause > clock && !regular.visible.has(site) && !booked.has(site)
          ? excursion(site, clock - p.entered, p.pause - clock) : undefined;
        const x = Math.round(p.x + (classic ? 0 : crossingOffset(p)) + (stop?.x ?? 0)), y = Math.round(depthOf(p) + (stop?.y ?? 0));
        const pin = local.pin;
        if (!positionPin(pin, x, y, site === 'pool')) continue;
        foreground(y);
        const parcel = streetProps[local.target];
        const seated=streetSeat(stop);
        visible.set(id,{x,y,onBench:seated});
        if(toWork)caption(local.name+' → '+commuting.get(local.name),x,y-18,true);
        else if (errand && scale >= 1) caption(errand.line(),x,y-18,true);
        const recoil=!entry && gesture?.id===id ? reacting : undefined;
        const sprite = characterSprite({
          blink: blink(p.seed), appearance: appearanceFromSeed(p.seed, local.look), dir: entry ? (entry.leaving ? 'down' : 'up') : stop?.dir ?? p.dir, held: errand ? errand.held : stop?.held ?? (p.walk ? parcel : undefined),
          seated,
          pose: entry ? (entry.rise>0?'walk':'stand') : recoil ? recoil.pose : errand ? errand.pose : stop?.pose ?? (p.walk ? 'walk' : clock < p.pause ? 'read' : 'stand'),
          frame: entry ? entry.frame : recoil ? recoil.frame : p.walk ? strideFrame(p) : Math.floor(clock * (stop?.pose === 'walk' ? 18 : 2) + p.seed % 4),
        });
        c.save();
        if(!entry && gesture?.id===id)paintContact(x,y,seated);
        c.translate(x, y);
        c.scale(streetScale, streetScale / pitch);
        c.imageSmoothingEnabled = scale < 1;
        if(!entry && !stop && p.walk && !classic && !quiet.checked && !lowFx && scale>=.85)
          footfall(c,0,0,travelDistance(p),p.dir,wet);
        if(entry){
          c.translate(entry.dx,-entry.rise);
          c.globalAlpha*=entry.alpha;
        }
        if (c.globalAlpha > .1) reserveWalker(x + (entry?.dx ?? 0) * streetScale, y, entry?.rise);
        if(wet)wetFooting(c,sprite,0,0,clock);
        contact(c, 0, 0);
        if(gesture?.id===id && !quiet.checked)
          paintHit(c,0,0,gesture.from.x-x,hitAge,gesture.turn,seated,()=>paintCharacter(c,sprite,0,0));
        else paintCharacter(c,sprite,0,0);
        if(recoil && gesture && !lowFx)streetImpact(c,0,0,gesture.from.x-x,recoil.impact,seated);
        if (deferPins || !pin.classList.contains('is-off-map')) {
          c.fillStyle = '#ffd163';
          c.fillRect(-3, -33, 7, 3);
          c.fillRect(-1, -35, 3, 7);
        }
        c.restore();
        continue;
      }
      if (
        activities.some((site) => {
          const match = playing.get(site);
          return match?.id === id || match?.partner === id;
        })
      )
        continue;
      if (clock < p.leaveAt && !quiet.checked && !p.route.length) continue;
      const trip = rides.passengers.get(id);
      const phase = trip && journeyPhase(trip, clock);
      const rail = trip && railFor(trip);
      const yacht = trip?.service === 'yacht';
      const mode = yacht ? tr('Iate') : trip?.service === 'tram' && !rail ? tr('Bonde') : rail ? rail.code + ' · ' + (trip?.service === 'tram' ? tr('Bonde') : tr('Trem')) : trip && rides.modes.find((m) => m[0] === trip.service)?.[1];
      if (phase === 'riding' && !yacht) {
        if (!draw || (trip?.line === throughTramLine && !tramWindow(clock,trip.seat ?? 0).visible)) continue;
        foreground(depthOf(p));
        describe(id, tr('Em viagem · {0}', [mode ?? tr('Transporte')]), p.x, p.y - (29 + 13 * labelScale) / pitch);
        if ((!rail && trip?.service !== 'bus') || selectedId === id) {
          caption((p===me ? visitor.identity().name : idle.get(id)!.name) + ' · ' + mode, p.x, p.y, true);
        }
        continue;
      }
      const atGate = !p.route.length && !!p.destination && !activities.includes(p.destination);
      const waitingAtGate = atGate && gates.get(p.destination) !== p;
      // Preserve the usual sprite, hit target, name and follow camera while
      // waiting. Only scenery can yield its place by going offstage.
      if (waitingAtGate && !idle.has(id)) continue;
      if (atGate && !waitingAtGate) {
        const site = p.destination;
        beginVisit(site, id);
        p.destination = '';
        p.entered = clock;
        if (site === 'cafe' && freeCoffee !== undefined && idle.has(id)) {
          p.coffee = { seat: freeCoffee, delivery: parcels?.step(id) === 1 };
        }
        if (site === 'tower' && p.homebound) {
          p.outside = site;
          p.pause = clock + approachTime(site);
        } else if (!classic && hasExcursion(site)) {
          p.outside = site;
          p.pause = clock + visitLength(site);
        } else {
          p.inside = site;
          p.pause = clock + (encounters.has(id) ? vaultDuration : stayLength(p.inside, 24 + ((p.seed >>> 0) % 8)));
        }
      }
      if (p.inside && clock >= p.pause && !classic && approachTime(p.inside)) {
        if (gates.get(p.inside) !== p) continue;
        p.exitAt ??= clock;
        if (clock - p.exitAt >= thresholdSeconds) {
          p.outside = p.inside;
          p.homebound = !!p.coffee && !p.coffee.delivery && !p.pending;
          p.coffee = undefined;
          p.inside = '';
          p.exiting = true;
          p.entered = p.exitAt + thresholdSeconds;
          p.exitAt = undefined;
          p.pause = p.entered + approachTime(p.outside);
        }
      }
      if (p.retreat && !p.exiting && clock >= p.pause) {
        p.entered = p.pause - p.retreat.resumeAge;
        p.pause = p.entered + visitLength(p.outside);
        p.retreat = undefined;
      }
      if (p.outside && clock >= p.pause) {
        if (!p.exiting && !staysOutside(p.outside)) {
          p.inside = p.outside;
          p.entered = clock;
          p.pause = clock + (p.coffee ? coffeeDuration : encounters.has(id) ? vaultDuration : stayLength(p.inside, 24 + ((p.seed >>> 0) % 8)));
        }
        if (p.exiting && p.outside === 'cafe' && p.homebound && !p.pending) {
          p.route = directions(p.x, p.y, homeX, homeY);
          p.homebound = p.route.length > 0;
          if (p.homebound) p.destination = 'tower';
        }
        if (p.exiting) p.coffee = undefined;
        p.outside = '';
        p.retreat = undefined;
        p.exiting = false;
      }
      const outing = localPosition(p);
      const doorstep = p.inside && !classic ? approach(p.inside, 0, true) : undefined;
      let entry = 0;
      if (p.inside && (clock < p.pause || p.exitAt !== undefined)) {
        if (!classic && !quiet.checked && idle.has(id) && !p.pending && p.exitAt === undefined && !ctx.store.replaying)
          stories.observe(id, p.inside, programs.get(id) ?? 0, clock - p.entered, p.pause - p.entered);
        const encounter = encounters.get(id);
        if (encounter && encounter.demo === demoEnabled() && idle.has(id) && !p.pending &&
            (p.inside === 'cave' || p.inside === 'dungeon') && !quiet.checked && !ctx.store.replaying) {
          inventory?.visit(encounter, p.inside === 'cave', arenaTime(clock - p.entered));
        }
        entry = doorstep
          ? p.exitAt === undefined
            ? Math.min(1, (clock - p.entered) / thresholdSeconds)
            : Math.max(0, 1 - (clock - p.exitAt) / thresholdSeconds)
          : Math.min(1, (clock - p.entered) * 2.5, (p.pause - clock) * 2.5);
        p.dir = doorstep ? (p.exitAt === undefined ? 'up' : 'down') : clock - p.entered < 0.5 ? 'up' : 'down';
        foreground(depthOf(p));
        if (draw && entry < 1) {
          c.save();
          c.translate(doorstep?.x ?? 0, doorstep?.y ?? 0);
          c.fillStyle = '#ffe18c';
          c.fillRect(p.x - 5, p.y - 14, 10, 14);
          c.fillStyle = '#fff9ce88';
          c.fillRect(p.x - 7, p.y, 14, 2 + Math.sin(clock * 4));
          c.restore();
        }
        if (entry >= 1) continue;
      } else p.inside = '';
      foreground(depthOf(p));
      if (p.afterVisit && !trip && !p.pending && !p.outside && !p.inside &&
          !p.destination && !p.route.length && !returning(id) && clock >= p.pause && !quiet.checked) {
        const back = returnTrip(p.x, p.y, p.afterVisit, lots, directions);
        p.afterVisit = undefined;
        p.route = back.route;
        p.destination = back.destination;
        if (back.plan) rides.passengers.set(id, back.plan);
        p.pause = clock + .25;
      }
      if (!trip && p.reservation && !p.route.length) {
        if (!p.seated) {
          p.seated = true;
          p.satAt = clock;
          p.pause = clock + idleSitMs(() => restDraw(p.seed,p.visits), ctx.prefs.liveliness) / 1000;
          for (const [otherId,other] of crowd) {
            if (other !== p && other.seated && other.reservation?.bench === p.reservation.bench) {
              other.pause = p.pause = Math.max(other.pause, p.pause);
              if (friends.knows(id,otherId)) {
                friends.seated(id,otherId);
                if (!classic && !quiet.checked && ambient.hour >= 17 && !booked.has('cinema') &&
                    other.reservation && !memory.get(id)?.has('cinema') && !memory.get(otherId)?.has('cinema')) {
                  movie.set(p.reservation,other.reservation);
                  movie.set(other.reservation,p.reservation);
                  other.pause = p.pause = Math.max(p.pause,clock+11);
                }
              }
            }
          }
        } else if (clock >= p.pause && !leaving.has(p)) {
          const ticket = movie.get(p.reservation);
          const pair = ticket && Array.from(crowd).find(([,w]) => w.seated && w.reservation === ticket);
          if (pair && !quiet.checked && !booked.has('cinema') && lots.cinema &&
              !p.pending && !pair[1].pending && idle.has(id) && idle.has(pair[0]) &&
              !returning(id) && !returning(pair[0])) {
            const [x,y] = lots.cinema;
            const both = [[id,p],pair] as const;
            const paths = both.map(([,w]) => connectedWalk(directions,w.x,w.y,x,y));
            if (paths.every(path=>path?.length)) {
              both.forEach(([who,w],i) => {
                w.seated = false;
                w.reservation = undefined;
                w.destination = 'cinema';
                w.route = paths[i]!;
                w.visits++;
                const seen = memory.get(who) ?? new Set<string>();
                seen.add('cinema');
                memory.set(who,seen);
              });
              booked.add('cinema');
            }
          }
          p.reservation = undefined;
          p.seated = false;
        }
      }
      if (
        p !== me &&
        !p.inside &&
        !(idle.has(id) && returning(id)) &&
        !trip &&
        !p.pending &&
        !toStadium.has(id) &&
        !p.destination &&
        !p.route.length &&
        !leaving.has(p) && clock >= p.pause &&
        !parcels?.depart(id, p, clock) &&
        !(p.visits % 3 === 1 && idle.has(id) && ((!classic && currentWeather() === 'rain' && reserve(p, stopBenches)) || inviteOnBreak(id, p) || reserve(p)))
      ) {
        // Idle colleagues departing HQ together share a first outing. No work
        // is started and a session becoming busy immediately leaves the outing.
        const index = agents.findIndex((a) => a.id === id);
        if (index < 0) continue;
        if(!classic && !quiet.checked && p.visits%5===3 && stadium.seats.size+toStadium.size<2){
          p.pending='agent/stadium';
          redirect(id,p);
          if(toStadium.has(id))continue;
        }
        const seen = memory.get(id) ?? new Set<string>();
        const first = index >= 0 && !classic && p.visits === 0 && !seen.size;
        const pair =
          first && index < pairedOutings.length * 2 && (index % 2 === 1 || index + 1 < request.size);
        const outing = pair
          ? pairedOutings[Math.floor(index / 2)]
          : ['cafe', 'garden', 'market', 'hotel', 'station', 'theatre', 'hall', 'farm'][index % 8];
        // Keep initial paired outings intact. Let the next free local walker
        // take a parcel after an outing, without preempting transport or a seat.
        if (index >= 0 && !quiet.checked && p.visits > 0 && p.visits % 3 === 0 &&
            !booked.has('market') && parcels?.start(id, agents[index].name, p, clock)) {
          booked.add('market');
          p.visits++;
        } else if (!classic && index >= 0 && p.visits % 3 === 2) {
          const service = services[((p.seed >>> 0) + p.rides) % services.length];
          const ride = reachableRide(p.x, p.y, service, p.seed + p.rides++, lots, directions);
          if (ride) {
            const plan = Math.floor((p.rides - 1) / services.length) % 2 === 0 ? connectRide(ride.plan, p.seed + p.visits, lots, directions) : ride.plan;
            rides.passengers.set(id, plan);
          }
          p.route = ride?.route ?? [];
          p.destination = '';
          p.visits++;
          p.pause = clock + (ride ? 0 : 1);
        } else {
          // The address picker avoids booked lots. Leave one invitation open
          // while the first delegate walks to City Hall, without bypassing
          // the normal route, threshold queue or return-to-work handling.
          const joinCouncil = index >= 0 && !first && !classic && !seen.has('hall') &&
            booked.has('hall') && !council && Array.from(crowd.values()).filter(w =>
              w.destination === 'hall' || (w.outside === 'hall' && !w.exiting) ||
              (w.inside === 'hall' && w.exitAt === undefined)
            ).length === 1;
          const onwardSite = !first && walks.find(w => w.x === p.x && w.y === p.y &&
            !seen.has(w.to) && !booked.has(w.to))?.to;
          const storyStop = !classic && !first && !quiet.checked && !ctx.store.replaying && stories.next(id, booked);
          const last = Array.from(seen).at(-1) ?? '';
          const goal = !classic && !quiet.checked && index >= 0 && !first &&
            intention(last,p.seed,p.visits,ambient.hour)?.[1];
          const next = goal && destinations.includes(goal) && !seen.has(goal) && !booked.has(goal) ? goal : undefined;
          const target = storyStop || (joinCouncil ? 'hall'
            : first && (pair || !booked.has(outing)) ? outing : onwardSite || next || nextAddress(destinations, seen, booked, Math.random, classic ? undefined : {
              hour: ambient.hour,
              preference: ctx.store.replaying ? undefined : life.prefer(id,ambient.hour,currentWeather()==='rain'),
              minutes: 15 - new Date().getMinutes() % 15,
              distance: site => Math.hypot(lots[site][0] - p.x, lots[site][1] - p.y),
            }));
          const [x, y] = lots[target];
          const boat = !classic && !quiet.checked && target !== 'tower'
            ? islandTrip(p.x, p.y, target, lots, directions) : undefined;
          const direct = boat ? undefined : connectedWalk(directions, p.x, p.y, x, y);
          const transfer = boat ?? (!classic && !quiet.checked && !first && index >= 0 &&
            !joinCouncil && !storyStop && target !== 'tower' && direct
            ? rideToDoor(p.x, p.y, target, services[((p.seed >>> 0) + p.visits) % services.length],
                lots, directions, direct, clock)
            : undefined);
          const route = transfer?.route ?? direct;
          if (transfer) rides.passengers.set(id, transfer.plan);
          if (route && index >= 0) {
            if (!transfer && !first && !classic) prepare(route,last,target,clock);
            seen.add(target);
            memory.set(id, seen);
            booked.add(target);
          }
          p.visits++;
          p.route = route ?? [];
          p.destination = route && !transfer && target !== 'tower' ? target : '';
          p.pause =
            clock +
            p.route.length * 0.12 +
            (idle.has(id) ? idleSitMs(() => restDraw(p.seed,p.visits), ctx.prefs.liveliness) / 1000 : 2);
        }
      }
      const crossingDoor = phase === 'boarding' || phase === 'alighting';
      const errand = idle.has(id) && !quiet.checked && departure(p.route,clock);
      p.walk = crossingDoor;
      if (!errand && p.route.length && (quiet.checked ? p === me : !waiting?.has(p) && !queued.has(p) && !hold?.(p))) {
        if (quiet.checked) {
          p.x = p.route.at(-2)!;
          p.y = p.route.at(-1)!;
          p.route = [];
        } else {
          p.dir = p===me && p.route===bikeTrip
            ? advanceBikeTrip(p,dt,bay.bikeNetwork.lane,hold)
            : advanceWalker(p,dt,p===me,hold);
          p.walk = true;
        }
      }
      if (!draw) continue;
      const a = idle.get(id);
      const spot = p === me && !trip && !p.route.length ? seat : p.seated ? p.reservation : undefined;
      const resting = spot?.bench;
      const chatting =
        spot &&
        Array.from(crowd.entries()).find(
          ([,other]) => other !== p && other.seated && other.reservation?.bench === spot.bench,
        );
      // On the south fairground benches agents look back at the rides.
      const watchingFair = resting && resting[1] < 0 && resting[0] >= 488 && resting[0] <= 808
        && resting[1] >= -88 && !chatting && p !== me && !quiet.checked;
      const photo = watchingFair && (clock-p.satAt)%9;
      const watching = resting && birdSeat(resting);
      if (watching && (p === me || (seat?.bench !== resting && (!chatting || spot.side < 0))))
        sparrows(
          c,
          p === me ? clock : clock - Math.min(p.satAt, chatting ? chatting[1].satAt : p.satAt),
          resting[0],
          resting[1],
        );
      const elapsed = chatting ? clock - Math.max(p.satAt, chatting[1].satAt) : 0;
      // Wait until both seats are occupied. The first arrival greets the
      // second, then their usual conversation starts at its first line.
      const hello = chatting && p !== me && elapsed < 1.4 &&
        (p.satAt < chatting[1].satAt || (p.satAt === chatting[1].satAt && spot.side < 0));
      const speaking = chatting && p !== me && elapsed >= 1.4 && spot.side === speaker((elapsed - 1.4) % 10);
      const age = clock - p.entered;
      if (outing && !quiet.checked && !p.exiting && !p.retreat && guardianSite(p.outside) && age >= 1.6 && age <= 6.2) {
        if (age >= 2.8) {
          outing.pose = guardPose(age);
          outing.dir = outing.x < 0 ? 'right' : 'left';
          outing.held = 'none';
        }
        c.save();
        c.translate(p.x, p.y + outing.y);
        guardian(c, p.outside, age, outing.x);
        c.restore();
      }
      const beat = gesture ? (now - gesture.start) / 1000 : 1;
      const swing = p === me && gesture && beat < 0.32 && !quiet.checked;
      const react = !p.inside && !trip && !doorstep && gesture?.id===id ? reacting : undefined;
      const delivery = parcels?.step(id) ?? -1;
      const received = delivery === 1 && (p.coffee?.handedOver || (p.outside === 'cafe' && p.exiting));
      const carrying = received || delivery === 2 ? 'papers' : delivery === 1 ? 'box' : undefined;
      const stairs = doorstep && !quiet.checked ? stairPose(entry) : undefined;
      const opacity = crossingDoor ? p.doorAlpha : stairs?.alpha ?? 1 - entry;
      const cycling=p===me && p.route===bikeTrip && p.route.length>0;
      const lane=cycling
        ? bay.bikeNetwork.lane(p.x,p.y,p.route[0],p.route[1]) : undefined;
      const verticalRide=cycling && p.x===p.route[0];
      const ride=cycling?{vertical:verticalRide,dir:(verticalRide?p.route[1]-p.y:p.route[0]-p.x)<0?-1:1,
        ride:lane!==undefined,pedal:travelDistance(p)/9}:undefined;
      const riderOffset=ride && bikePose(ride).seat;
      const seated=lane!==undefined || !!resting || streetSeat(outing);
      if(p===me){
        const mode=ride ? ride.ride ? "cycling" : "pushing" : p.walk ? "walking" : "idle";
        if(map.dataset.travel!==mode)map.dataset.travel=mode;
      }
      const exitOffset = resting ? 0 : marinaExit.offset(p);
      const x = verticalRide && lane!==undefined ? lane : resting
          ? resting[0] + (spot?.side ?? 0) * (furniture.get(resting)??benchGeometry(resting)).offset
          : Math.round(p.x + exitOffset + (classic ? 0 : crossingOffset(p)) + (outing?.x ?? doorstep?.x ?? 0) + (phase === 'waiting' && !yacht ? p.curbOffset : 0)),
        y = (verticalRide ? undefined : lane) ?? resting?.[1] ?? Math.round(depthOf(p) + (phase === 'waiting' && yacht ? pierOffset(trip, p.curbOffset) : 0) + (outing?.y ?? doorstep?.y ?? 0) - (stairs ? stairs.rise / pitch : entry * 10));
      // Skip only sprite construction and paint. Keep dialogue, activity
      // timers, tracked walkers and the live directory independent of view.
      const pad = 80 * streetScale * scale;
      const screenX = ox + x * scale, screenY = oy + y * groundY;
      c.save();
      if (classic || p === me || p === watch ||
          (screenX >= -pad && screenX <= viewWidth + pad && screenY >= -pad && screenY <= viewHeight + pad)) {
        const sprite = characterSprite({
          blink: blink(p.seed), appearance: p === me ? visitor.look : appearanceFromSeed(a?.seed ?? p.seed, { look: a?.look, parts: a?.parts, sub: a?.kind === 'sub' }),
          held: errand ? errand.held : carrying ?? outing?.held,
          dir: ride ? (ride.vertical ? ride.dir<0?'up':'down' : ride.dir<0?'left':'right') : spot?.stadium ? grandstand[spot.stadium-1].dir : swing ? ((gesture!.point.x) < p.x ? 'left' : 'right') : outing?.dir ?? (chatting ? (spot.side < 0 ? 'right' : 'left') : watchingFair ? 'up' : resting ? facing.get(resting) ?? 'down' : p.dir),
          seated,
          pose: lane!==undefined ? 'sit' : react ? react.pose : swing || (hello && !quiet.checked) ? 'raise_hand' : errand ? errand.pose : outing?.pose ?? (speaking ? 'talk' : resting ? 'sit' : p.walk || p.inside ? 'walk' : 'stand'),
          frame: stairs?.frame ?? react?.frame ?? (p.walk ? strideFrame(p) : Math.floor(clock * (outing?.pose === 'walk' ? 18 : 1.65+(p.seed%11)*.043) + (p.seed>>>0)%89/13)),
        });
        if(crossingDoor && trip?.line===throughTramLine && (phase==='boarding'?trip.from:trip.to)===3)
          clipBeachBoarding(c);
        c.globalAlpha = opacity;
        if(!p.inside && !trip && !doorstep && gesture?.id===id)paintContact(x,y,seated);
        {
          const size = streetScale;
          c.translate(x, y);
          c.scale(size, size / pitch);
          c.translate(-x, -y);
          c.imageSmoothingEnabled = scale < 1;
        }
        if(wet && !ride && !resting && !p.inside && !outing && !trip)wetFooting(c,sprite,x,y,clock);
        if(!ride)contact(c, x, y);
        if(!classic && !ride && !resting && !p.inside && !outing && !trip &&
          !quiet.checked && !lowFx && scale>=.85 && p.walk)
          footfall(c,x,y,travelDistance(p),p.dir,wet);
        if (outing?.pose === 'wait' && p.outside === 'forest') {
          c.fillStyle = '#ffdeaa';
          c.fillRect(x - 15, y - 4, 30, 9);
          c.fillStyle = '#c13e50';
          for (let i = 0; i < 10; i++)
            for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(x - 15 + i * 3, y - 4 + j * 3, 3, 3);
        }
        if (p.outside === 'cemetery' && outing?.pose === 'raise_hand') {
          if (outing.x === 44 && outing.y === 60) {
            for (let i = -2; i <= 2; i++) {
              c.fillStyle = '#45804a';
              c.fillRect(x+3*i,y-10,2,8);
              c.fillStyle = i%2 ? '#ff78ae' : '#fff3b1';
              c.fillRect(x+3*i-1,y-12+i*i,4,4);
            }
          }
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? '#ffcd72' : '#fff5dc';
            c.fillRect(x + 6 + i, y - 4 - (i % 3) * 1.5, 2, 2);
          }
        }
        if(ride && riderOffset){
          const seat=riderOffset;
          c.save();c.translate(x,y);
          drawBicycle(c,ride,ambient.night,vehicleLight,()=>paintCharacter(c,sprite,0,0));
          c.restore();
          if(opacity>.1)reserveWalker(x+seat.x,y,-seat.y);
          if(!classic && p===watch)trace.follow(sprite,x+seat.x,y,opacity,-seat.y);
        }else{
          if(opacity>.1)reserveWalker(x,y);
          if(!classic && p===watch)trace.follow(sprite,x,y,opacity);
          if(gesture?.id===id && !quiet.checked)
          paintHit(c,x,y,gesture.from.x,hitAge,gesture.turn,seated,()=>paintCharacter(c,sprite,x,y));
        else paintCharacter(c,sprite,x,y);
          if(react && gesture && !lowFx)streetImpact(c,x,y,gesture.from.x,react.impact,seated);
        }
        if (typeof photo==='number' && photo>1 && photo<3) {
          c.fillStyle='#24304c';
          c.fillRect(x+5,y-23,9,7);
          c.fillStyle='#86cfff';
          c.fillRect(x+6,y-22,7,5);
          if(photo>2 && photo<2.2){
            c.fillStyle='#fff9b4';
            c.fillRect(x+4,y-27,10,2);
            c.fillRect(x+8,y-31,2,10);
          }
        }
        if (p !== me && !p.inside) paintStoryCargo(c, x, y, stories.cargo(id), delivery === 1 && !received, p.dir, p.walk, clock);
        if (p === me) {
          const item=bag().selected();
          const showHand=!ride && (!gesture || beat>=(gesture.index?spellSeconds:.54)) && !resting && !trip && !p.inside && !outing;
          c.save();c.translate(x,y);
          wear(c,item,p.dir,p.walk,clock,quiet.checked,beat,showHand,inventory?.plume());
          if(gesture?.index)castHand(c,gesture.index,gesture.color,
            gesture.point.x-gesture.from.x,(gesture.point.y-gesture.from.y)*pitch,beat,quiet.checked);
          c.restore();
        }
      }
      const head = y - (a ? 29 + 13 * labelScale : 29) / pitch;
      if(p===me && spot?.stadium){
        if(viewedSeat!==spot){
          viewedSeat=spot;
          touring=false;
          frameDestination({x:2*arena.x,y:2*arena.y,w:1580,h:1100},48,3.8);
        }
        describe(id,['Qubit Stadium #'+spot.stadium,matchScore].filter(Boolean).join(' · '),x,head);
      }
      if (p === me && trip && phase && phase !== 'arrived') {
        const bus = mode ?? tr('Ônibus');
        const status = phase === 'waiting' ? tr('Esperando · {0}', [bus])
          : phase === 'boarding' ? tr('Embarcando · {0}', [bus])
          : phase === 'alighting' ? tr('Desembarcando · {0}', [bus]) : bus;
        describe(id, status + ' → ' + (namesBySite.get(trip.destination) ?? trip.destination), x, head - 14 / pitch);
      }
      const focused = !!a && selectedId === id;
      const habitat = outing && p.outside === 'zoo' && !p.exiting && !p.retreat ? zooTour(age) : undefined;
      if (outing && p.outside === 'zoo' && !p.exiting && !p.retreat) {
        if (outing.pose === 'use') {
          c.fillStyle = '#283047';
          c.fillRect(x + 6, y - 19, 9, 7);
          c.fillStyle = '#85ecff';
          c.fillRect(x + 8, y - 18, 4, 4);
          if (!quiet.checked && age > 4 && age < 4.24) {
            c.fillStyle = '#fffabc';
            c.fillRect(x + 5, y - 23, 13, 2);
            c.fillRect(x + 10, y - 28, 2, 12);
          }
        } else if (outing.pose === 'raise_hand' && habitat?.index === undefined && !quiet.checked) {
          for (let j = 0; j < 3; j++) {
            const f = (age * 0.8 + j / 3) % 1;
            c.fillStyle = j % 2 ? '#f9913a' : '#ffe679';
            c.fillRect(x + 7 * (1 - f) + (j - 1) * f * 5, y - 14 - f * 22 - 10 * Math.sin(f * Math.PI), 3, 3);
          }
        }
      }
      const stopAge = habitat?.elapsed ?? (outing && 'pauseAge' in outing ? outing.pauseAge : undefined);
      if (typeof stopAge === 'number' && stopAge > 0.25 && stopAge < 2.95 && delivery < 0 && !p.retreat) {
        const line = stopLine(p.outside, habitat?.index);
        if (line) dialogue.add(line, x, head, true, focused);
      }
      if (outing && !p.exiting && !p.retreat && age >= 3 && age < 5.8) {
        const site = delivery < 0 ? p.outside : ['parcelPickup', 'parcelDrop', 'parcelReturn'][delivery];
        dialogue.say(site, -1, x, head, focused);
      }
      if (a) {
        if (errand) dialogue.add(errand.line(),x,head,true,focused);
        else if (hello) dialogue.add(tr('Olá!'), x, head, true, focused);
        if (speaking) {
          const site = chatting && friends.knows(id,chatting[0]) && elapsed < 10
            ? (p.reservation && movie.get(p.reservation) === chatting[1].reservation && chatting[1].reservation ? 'invite' : 'companions')
            : watching
            ? 'birds'
            : spot.bench[1] < 0
              ? 'ridge'
              : stopBenches.includes(spot.bench)
                ? 'stop'
                : Math.floor(elapsed / 10) % 2
                  ? 'break'
                  : 'bench';
          dialogue.say(site, spot.side, x, head, focused, Math.floor((clock - elapsed) / 10) + Math.floor(elapsed / 20));
        }
        const destination = namesBySite.get(p.destination);
        const place = namesBySite.get(p.outside);
        const action = waitingAtGate ? tr('Aguardando na fila')
          : delivery >= 0 ? parcels!.label()
          : yacht && phase === 'walking' ? tr('Indo para o píer')
          : phase === 'boarding' ? tr('Embarcando · {0}', [mode ?? tr('Transporte')])
          : phase === 'alighting' ? tr('Desembarcando · {0}', [mode ?? tr('Transporte')])
          : phase === 'riding' ? tr('Em viagem · {0}', [mode ?? tr('Transporte')])
          : phase === 'waiting' ? tr('Esperando · {0}', [mode ?? tr('Transporte')])
          : resting ? (chatting ? '' : watching ? tr('Observando pássaros') : tr('Pausa no banco'))
          : p.reservation ? tr('Indo até o banco')
          : p.homebound ? tr('Voltando à sede')
          : p.exiting ? tr('Voltando para a rua')
          : p.route.length && waiting?.has(p) ? tr('Esperando para atravessar')
          : p.route.length && queued.has(p) ? tr('Aguardando na fila')
          : habitat?.index !== undefined ? zooActions()[habitat.index]
          : outing?.pose === 'drink' ? (outing.held === 'coffee' ? tr('Tomando café') : tr('Bebendo água'))
          : outing?.pose === 'read' ? tr('Lendo')
          : outing?.pose === 'stretch' ? tr('Alongando')
          : outing?.pose === 'use' && p.outside === 'zoo' ? tr('Tirando uma foto')
          : outing?.pose === 'raise_hand' && p.outside === 'zoo' ? tr('Alimentando os animais')
          : place ? tr('Visitando {0}', [place])
          : destination ? tr('Indo para {0}', [destination])
          : p.walk ? tr('Passeando') : '';
        if (!p.inside) describe(id, action, x, head);
        caption(mode ? a.name + ' · ' + mode : a.name, x, y, !!speaking, opacity, chatting ? spot.side : 0);
      }
      if (a && (exitOffset || phase === 'waiting' || crossingDoor)) activeFeet.set(id, { x, y });
      if ((a || local) && !p.inside && !trip) visible.set(id,{x,y,onBench:seated});
      if (p === me) origin = {x,y};
      if (p === me) {
        const pinX=x+(riderOffset?.x??0)*streetScale;
        const pinY=y+(riderOffset?.y??0)*streetScale/pitch;
        exclusions.push(visitor.place(ox + pinX * scale, oy + pinY * groundY, scale * streetScale, quiet.checked,
        (dx, top, w, h) => !protectedPoints.some(([a, b]) =>
          Math.abs((a - pinX) * scale - dx) < w / 2 + 2 &&
          Math.abs((b - pinY) * groundY - top - h / 2) < h / 2 + 2),
        // The edit chevron can sit on the bench directly behind a standing
        // visitor. Use the existing below-player placement in that aisle.
        depthOf(p)>p.y || !!spot || (!classic && benches.some(([u,v])=>
          Math.abs(u-x)<32 && y>=v-4 && (y-v+6)*groundY<31*scale*streetScale+24)),
        !!spot?.stadium));
      }
      c.restore();
    }
    publishVisitors(idle);
    if (map.hidden && passingCars && streetView) {
      streetView.update(streetTraffic(passingCars(),scheduled),[
        ...residentsHere.map(l=>({p:l.person,info:l.profile})),
        ...Array.from(crowd,([id,p])=>({p,info:idle.get(id)})).filter(({p,info})=>info && !rides.passengers.has(info.id) && !p.homebound)
      ],clock);
    }
    if (!draw) {
      c.restore();
      return;
    }
    paintHosts(Infinity);
    foreground(Infinity);
    // Excursions may start at the gate and then walk north of its depth row.
    // Keep only the elevated roof and lanterns above pedestrians.
    if (!classic && ox+264*scale>0 && ox+180*scale<viewWidth &&
        oy+358*groundY>0 && oy+300*groundY<viewHeight)
      trailGate(c, clock, ambient.night, true);
    if (!classic) dispatch(c, clock, true, incident,bypass,ambient.night,vehicleLight);
    if (!classic && !lowFx) cityEffects(c, clock, quiet.checked);
    if (!classic) {
      shoreFlock(c, clock, false);
      flights(c,clock,ambient.night);
      flurries(c,clock,lowFx);
    }
    if (classic) cityLight(c, ctx.prefs.daylight, ambient);
    else lightCity(c, ctx.prefs.daylight, ambient, clock, incident, bypass, streetMask, cutouts);
    // Keep the tracking cue legible over illuminated glass, below aircraft.
    if (!classic) trace.paint(c);
    // Finish ground illumination before the airborne pass. Ground fixtures
    // must never screen-blend over an aircraft or its navigation lights.
    sky(c, clock, width, height);
    if (!classic) policePatrol(c, quiet.checked ? 0 : clock, lots, bay.policeHeight, patrolPadHidden,ambient.night,sunlight);
    if (!classic) rescue(c, quiet.checked ? 0 : clock, { hospital: lots.hospital, beach: lots.beach },ambient.night,sunlight);
    // Airliners pass above the rescue and patrol helicopters.
    fly(c, clock, lots.airport, width, ambient.night, airliner,sunlight);
    seasonalSky(c,streetTheme,quiet.checked ? 0 : clock,lowFx,ambient.night);
    const skyMode=currentWeather();
    weather(c, skyMode, clock, quiet.checked, lowFx, !classic);
    for (const [id,feet] of activeFeet) if (idle.has(id) || id.startsWith('resident/')) visible.set(id,marinaIds.has(id)?{...feet,overhead:true}:feet);
    if (gesture) {
      const target = gesture.id ? visible.get(gesture.id) : gesture.point;
      const age = (now - gesture.start) / 1000;
      if (age >= (gesture.id ? 2.2 : gesture.index ? spellSeconds : .54)) {
        gesture = undefined;
        delete map.dataset.gesture;
      } else {
        // Fallback for ordinary terrain and activities with a custom renderer.
        if(!castDrawn){
          if(target && gesture.id && gesture.index)
            trackSpell(gesture.point,target.x,target.y,!!target.onBench,age,quiet.checked);
          const aim=!gesture.index && target && gesture.id ? target : gesture.point;
          gearEffect(c,gesture.index,gesture.color,gesture.index?gesture.from:origin,aim,pitch,age,quiet.checked);
        }
        if(!gesture.index && gesture.facade && !quiet.checked)facadeFlash(c,gesture.point,pitch,age);
        if(target && gesture.id && age>(gesture.index ? contactTime : .18)){
          dialogue.add(gesture.reply,target.x,target.y-48/pitch,true,true,Math.min(1,(2.2-age)*4),true);
        }
      }
    }
    // Give speech and followed riders priority over timetable labels.
    if (scale >= 1.4) for (const { bus, x, y } of scheduled) {
      if (!bus?.countOnboard) continue;
      const stop = namesBySite.get(bus.stop) ?? bus.stop;
      caption(`B${bus.line + 1} → ${stop}  ${bus.countOnboard}/${busSeats}`, x, y, false);
    }
    if (scale >= 1.4) {
      for (const trip of rides.passengers.values()) {
        const riders = manifests.get(trip.line);
        if (trip.line === throughTramLine || !riders || journeyPhase(trip, clock) !== 'riding') continue;
        manifests.delete(trip.line);
        const { count } = riders;
        const pos = rides.rider(trip, clock);
        const stop = railFor(trip).stops[trip.to][2];
        caption(`${railFor(trip).code} → ${namesBySite.get(stop) ?? stop}  ${count}/${busSeats}`, pos.x, pos.y, false);
      }
    }
    // Names sit above foreground props and stack when walkers meet at a doorway.
    const captions = layoutCaptions(pendingCaptions, exclusions, ox, oy, scale * labelScale, viewWidth, viewHeight);
    c.save();
    c.scale(labelScale, labelScale / pitch);
    if (captions.length) {
      c.font = captionFont;
      c.textAlign = 'center';
    }
    for (const box of captions) {
      c.globalAlpha = box.alpha;
      const left = box.x-box.width/2;
      c.fillStyle='#161b32f5';
      c.beginPath();
      c.roundRect(left,box.y,box.width,15,5);
      c.fill();
      c.strokeStyle=box.speaking?'#f5b960':'#56b4b1';
      c.lineWidth=.85;
      c.stroke();
      if(box.pointer){
        const {x,y}=box.pointer;
        const edgeX=y ? box.x-x : box.x+x*box.width/2;
        const edgeY=box.y+7.5+y*7.5;
        c.fillStyle=c.strokeStyle;
        c.beginPath();
        c.moveTo(edgeX-3*y,edgeY-(y?0:3));
        c.lineTo(edgeX+(y?0:x*4),edgeY+y*4);
        c.lineTo(edgeX+3*y,edgeY+(y?0:3));
        c.fill();
      }
      c.fillStyle=box.speaking?'#ffda88':'#9dffe5';
      c.fillRect(left+4,box.y+5,3,5);
      c.fillText(box.text,box.x+3,box.y+11,box.width-14);
    }
    c.restore();
    dialogue.paint(captions, scale * labelScale, exclusions);
    c.restore();
    if (!classic) {
      lastRaster = now;
      painted = { scale, ox, oy };
      if (!overviewFrame) {
        const outer = fringe.getContext('2d')!;
        if (zoom === 1) {
          outer.drawImage(canvas, 0, 0, viewWidth, viewHeight);
          overviewFrame = painted;
        } else {
          // A restored camera or district tour can start at street scale.
          const fit = scale / zoom;
          const x = (viewWidth - width * fit) / 2;
          const y = (viewHeight - extentH * fit * pitch) / 2 + top * fit * pitch;
          outer.save();
          outer.setTransform(fit, 0, 0, fit * pitch, x, y);
          terrain(outer, clock, [], ambient.night,regular.outdoor,sunlight);
          lightLandings(outer, ambient.night, false, 0, true);
          cityLight(outer, ctx.prefs.daylight, ambient);
          outer.restore();
          overviewFrame = { scale: fit, ox: x, oy: y };
        }
      }
    }
    if(draw)syncSeats();
    if (rosterChanged) camera();
    if (finder && tools.matches(':popover-open')) finder.update(
      { x: cx, y: cy, w: map.clientWidth / scale, h: map.clientHeight / groundY },
      ambient.hour, visible, origin, rosterChanged,
    );
    const approachingStop = seat && stopBenches.includes(seat.bench) && me.route.length;
    const outdoor=trackable(follow.value)?activeFeet.get(follow.value):undefined;
    const tracked = crowd.get(follow.value) ?? (rides.passengers.has('') || approachingStop ? me : undefined);
    if ((outdoor || tracked) && zoom > 1 && !touring) {
      const field=stadium.seats.has(follow.value)?activeFeet.get(follow.value):undefined;
      const wide=field && scale*840<=map.clientWidth+1;
      let tx=cx,ty=cy;
      if(outdoor){
        tx=outdoor.x;ty=outdoor.y-16;
      }else if(field){
        tx=wide?2*arena.x:field.x;
        ty=wide?cy:field.y-16;
      }else if(tracked){
        const site = activities.find(id=>{
          const match=playing.get(id);
          return match?.id===follow.value || match?.partner===follow.value;
        }) || tracked.outside || tracked.inside;
        const offset=localPosition(tracked);
        const seatedFeet=tracked.seated?visible.get(follow.value):undefined;
        tx=seatedFeet?.x??(offset?tracked.x+offset.x:site?lots[site][0]:tracked.x);
        ty=offset?tracked.y+offset.y-20:site?lots[site][1]-lots[site][3]/2:tracked.y;
      }
      // A phone's detail sheet covers the lower part of the map. Only a
      // deliberate follow should move the subject into the remaining space.
      const sheet = follow.value && !field && ctx.isNarrow() ? document.getElementById('ui-drawer') : null;
      let lift = 0;
      if (sheet?.classList.contains('is-open')) {
        const bounds = map.getBoundingClientRect();
        const covered = bounds.bottom - sheet.getBoundingClientRect().top;
        lift = Math.max(0, Math.min(covered, bounds.height * .78)) / (2 * groundY);
      }
      // The city profile slides over the right edge of the map on desktop.
      // Centre a followed actor in the uncovered area as the panel resizes.
      const profile=follow.value&&!wide?document.getElementById('city-sheet'):null;
      if(profile&&!profile.hidden&&profile.offsetWidth){
        const bounds=map.getBoundingClientRect();
        const panel=profile.getBoundingClientRect();
        const free=panel.left-bounds.left;
        if(free>0&&free<bounds.width&&panel.bottom>bounds.top&&panel.top<bounds.bottom)
          tx+=(bounds.width-free)/(2*scale);
      }
      ty+=lift;
      const blend = 1 - Math.exp(-7 * dt);
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2) {
        cx += (tx - cx) * blend;
        cy += (ty - cy) * blend;
        camera();
      }
    } else if (!browsing && me.walk && zoom > 1 && !touring) {
      const blend = 1 - Math.exp(-9 * dt);
      cx += (me.x - cx) * blend;
      cy += (me.y - cy) * blend;
      camera();
    }
  }
  document.addEventListener('visibilitychange', visibility);
  visibility();
  return {
    map,
    buttons,
    walkRoute(id:string,bike=false): false | "bike" | "walk" {
      const lot=gate(id);
      if(!lot)return false;
      const [x,y]=lot;
      const route=walkTo(me,x,y,18,bike);
      if(!route||!cancelApproach())return false;
      follow.value='';browsing=false;seat=undefined;
      const riding=bike && !classic && route.some((u,i) => i%2===0 &&
        bay.bikeNetwork.lane(i?route[i-2]:me.x,i?route[i-1]:me.y,u,route[i+1])!==undefined);
      bikeTrip=riding?route:undefined;
      me.route=route;
      pulseAt(x,y);
      ctx.citySound?.('waypoint');
      return riding?'bike':'walk';
    },
    visitorIdentity: () => ({...visitor.identity(),actions:cityActions(bag(),visitor.look,ctx,inventory?.plume())}),
    finishInOffice(done: () => void) {
      if (classic || quiet.checked || !crowd.size) return false;
      finishReturns = done;
      map.hidden = true;
      recall.hide();
      ctx.setMapCamera?.();
      return true;
    },
    resumeMap() {
      finishReturns = undefined;
      ctx.setMapCamera?.(mapCamera, locateVisitor);
      camera();
    },
    allowVisit(site: string, name: string) {
      if (
        !classic &&
        !Array.from(outings.children).some((o) => (o as HTMLOptionElement).value === 'visit/' + site)
      )
        outings.append(new Option(name, 'visit/' + site));
    },
    rideMetro: () => subway.ride(), visitAt, localGuests, resort: () => ({ clock, guests: regular.extras }),
    councilAt: () => council && { speakers: council.speakers, elapsed: clock - council.start },
    arrivingAt(site: string, id: string) {
      const w = crowd.get(id);
      return !!w && throughDoor(w, site, clock, classic) && clock - w.entered < thresholdSeconds + 1.5;
    },
    occupants(site: string) {
      const ids = new Set<string>();
      const match = playing.get(site);
      if (match?.id) ids.add(match.id);
      if (match?.partner) ids.add(match.partner);
      for (const [id, w] of crowd) {
        // These benches face the midway. Only seated viewers join the venue,
        // never agents passing through the same ridge path.
        if (site === 'fair') {
          const bench = w.seated && w.reservation?.bench;
          if (bench && bench[0] >= 488 && bench[0] <= 808 && bench[1] >= -120 && bench[1] < 0) ids.add(id);
          continue;
        }
        if (throughDoor(w, site, clock, classic) || (w.outside === site && staysOutside(site) && !w.exiting && !w.retreat)) ids.add(id);
      }
      // Keep the selected visitor when opening a crowded venue. Never add a
      // passer-by, an agent on the stairs, or someone recalled to work.
      if (ids.has(follow.value)) return new Set([follow.value, ...ids]);
      return ids;
    },
    dispose: () => {
      dismissTower();
      parent.removeEventListener('team-placements',onPlacement);
      parent.removeEventListener('team-changed',onStaff);
      life.flush();
      picker?.close();
      disposeForest?.();
      disposeEffects();
      inventory?.dispose();
      recall.dispose();
      ctx.world.townVisitors?.(new Set());
      if(streetView && streets.get(ctx)===streetView.paint)streets.delete(ctx);
      window.removeEventListener('pagehide',persist);
      visits.set(ctx, {
        classic,
        zoom,
        cx,
        cy,

        labels: world.classList.contains('labels'),
        x: safePosition()[0],
        y: safePosition()[1],
        dir: me.dir,
        seat: me.route.length ? undefined : seat,
      });
      labels.remove();
      offLights.forEach(off => off());
      document.removeEventListener('visibilitychange', visibility);
      clearInterval(lightTimer);
      subway.dispose();
      map.remove();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(wheel);
      cancelAnimationFrame(captionFrame);
      window.removeEventListener('scroll',invalidateBounds,true);
      window.removeEventListener('resize',invalidateBounds);
      ro.disconnect();
      feedObserver.disconnect();
      window.clearTimeout(settleArrival);
      settings.remove();
      ctx.setMapCamera?.();
      parent.removeEventListener('keydown', key);
      settings.removeEventListener('keydown', key);
    },
  };
}

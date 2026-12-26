import { streetRoom } from './streetRooms';
import { paneDetail } from '../../world/render/architectureDetails';
import { districtStyle, finishes, type Finish } from '../../world/layout/roomStyle';
import { registerElevation, recordLight, backlight } from '../../art/town/facadeLights';
import { appearanceFromSeed, characterSprite, poseFrameDuration } from '../../art';
import type { AgentInfo } from '../../../../shared/types';

type C = CanvasRenderingContext2D;
type Pane = { layout:number; focus:number; x: number; y: number; w: number; h: number; warm: boolean; small: boolean; light: ReturnType<typeof recordLight> };
type Rect = { x:number; y:number; w:number; h:number };
type Windows = { apertures?:Path2D; reflection?:Path2D; id:string; style: Finish; phase: number; panes: Pane[]; occluders: Rect[]; waveArea?: Pane; lookout?: Pane | null };
export type WindowVisit = { agent: AgentInfo; elapsed: number; companion?: AgentInfo; atWork?: boolean };

const facades = new WeakMap<HTMLCanvasElement, Windows>();

// Only the street sprites have a dynamic backing. Other consumers of windowBay
// (including the street study and thumbnails) retain their complete static glass.
export function beginWindows(sprite: HTMLCanvasElement, id: string) {
  let phase = 0;
  for (const ch of id) phase = (31 * phase + ch.charCodeAt(0)) % 997;
  registerElevation(sprite,id);
  facades.set(sprite, { id, style: districtStyle(id), phase: phase / 100, panes: [], occluders: [] });
}

/** Register an opaque rooftop platform that must stay above live glazing. */
export function registerFacadeOccluder(c: C, x:number, y:number, w:number, h:number) {
  const facade = facades.get(c.canvas);
  if (!facade) return;
  const m = c.getTransform();
  if (m.b || m.c || m.a <= 0 || m.d <= 0) return;
  const rect = { x:m.e + m.a*x, y:m.f + m.d*y, w:m.a*w, h:m.d*h };
  if (!facade.occluders.some(o => Math.abs(o.x-rect.x)<.01 && Math.abs(o.y-rect.y)<.01 && Math.abs(o.w-rect.w)<.01 && Math.abs(o.h-rect.h)<.01)) facade.occluders.push(rect);
}

// Record apertures in backing pixels so nested scales, inset walls and the
// eastern courtyards use exactly the same transform as the painted mullions.
export function cutPane(c: C, x: number, y: number, w: number, h: number, warm: boolean, small = false) {
  const facade = facades.get(c.canvas);
  if (!facade) return;
  const m = c.getTransform();
  if (m.b || m.c || m.a <= 0 || m.d <= 0) return;
  // Pane registration is shared by several facade passes. Keep a single
  // canonical aperture when a base sprite and its detail pass describe the
  // same bay twice. Without this guard the live glass, room view and
  // reflection layers are composited twice and produce ghosted mullions.
  const sx = m.e + m.a * x;
  const sy = m.f + m.d * y;
  const sw = m.a * w;
  const sh = m.d * h;
  const duplicate = facade.panes.some((pane) =>
    Math.abs(pane.x - sx) < .01 && Math.abs(pane.y - sy) < .01 &&
    Math.abs(pane.w - sw) < .01 && Math.abs(pane.h - sh) < .01,
  );
  if (duplicate) return;
  const light = recordLight(c,x,y,w,h,warm);
  // Fix each view to the building and bay, independent of camera or time.
  const slot=facade.panes.length+Math.round(facade.phase*100)+Math.round((m.f+m.d*y)/16);
  const layout=slot%5,focus=[.5,.75,.22,.38,.64][slot%5];
  facade.panes.push({ layout, focus, x: sx, y: sy, w: sw, h: sh, warm, small, light });
  c.clearRect(x, y, w, h);
}

// The static sprite has holes for live glass. Together they form the
// occluding facade. Cache the glazing path only after construction.
export function paneMask(sprite: HTMLCanvasElement) {
  const windows = facades.get(sprite);
  if (!windows?.panes.length) return;
  if (!windows.apertures) {
    windows.apertures = new Path2D();
    for (const {x,y,w,h} of windows.panes) windows.apertures.rect(x,y,w,h);
  }
  return windows.apertures;
}

// A balcony, pediment or marquee can cover glass added by the base design.
// Sample the finished alpha mask once, on the first visit, never per frame.
function lookout(sprite: HTMLCanvasElement, windows: Windows) {
  if (windows.lookout !== undefined) return windows.lookout;
  const panes = windows.panes;
  if (!panes.length) return null;
  const probe = document.createElement('canvas');
  probe.width = 5;
  probe.height = 5 * panes.length;
  const ctx = probe.getContext('2d')!;
  panes.forEach(({ x, y, w, h }, i) => ctx.drawImage(sprite, x, y, w, h, 0, i * 5, 5, 5));
  const mask = ctx.getImageData(0, 0, 5, probe.height).data;
  let best = 0;
  windows.lookout = null;
  panes.forEach((pane, i) => {
    // A continuous ribbon can have an opaque mullion down the middle.
    // Pick a clear light within it while retaining the original pane identity.
    for (const [left, width] of [[0, 5], [0, 2], [3, 2]]) {
      const centre = left === 3 ? 3 : width === 2 ? 1 : 2;
      if (mask[(i * 25 + 10 + centre) * 4 + 3] >= 120) continue;
      let clear = 0;
      for (let y = 0; y < 5; y++) for (let x = left; x < left + width; x++) {
        if (mask[(i * 25 + y * 5 + x) * 4 + 3] < 120) clear++;
      }
      const fraction = clear / (width * 5);
      if (fraction < .5) continue;
      const w = pane.w * width / 5;
      const score = Math.min(w, pane.h) * fraction ** 2 * (pane.small ? .5 : 1);
      if (score > best) {
        best = score;
        windows.lookout = pane;
        windows.waveArea = { ...pane, x: pane.x + pane.w * left / 5, w };
      }
    }
  });
  return windows.lookout;
}

function wave(c: C, pane: Pane, visitor: WindowVisit, ratio: number, party: boolean) {
  const { agent, elapsed } = visitor;
  const { x, y, w, h } = pane;
  const pose = elapsed > 0.6 && elapsed < 5.1 ? (party ? 'cheer' : 'raise_hand') : 'stand';
  const s = characterSprite({
    appearance: appearanceFromSeed(agent.seed, {
      look: agent.look,
      parts: agent.parts,
      sub: agent.kind === 'sub',
    }),
    pose,
    dir: 'down',
    seated: false,
    frame: Math.floor((elapsed * 1000) / poseFrameDuration(pose)),
  });
  const scale = Math.min(w / 22, h / (19 * ratio));
  const enter = Math.max(0, Math.min(1, elapsed * 2, (5.8 - elapsed) * 2));
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.imageSmoothingEnabled = false;
  c.drawImage(
    s.canvas,
    x + w / 2 - s.ax * scale,
    y + h * (1 - enter) - scale * ratio,
    s.canvas.width * scale,
    s.canvas.height * scale * ratio,
  );
  c.restore();
}

export function paintWindows(
  c: C,
  sprite: HTMLCanvasElement,
  left: number,
  top: number,
  width: number,
  height: number,
  t: number,
  night: number,
  visit?: WindowVisit,
  party = false,
) {
  const windows = facades.get(sprite);
  if (!windows) return;
  c.save();
  c.translate(left, top);
  c.scale(width / sprite.width, height / sprite.height);
  // Keep the live glass below the roof band. A few custom facades have panes
  // whose source rectangles sit close to the eave, and without this guard
  // their reflections can paint over roof caps or rooftop equipment.
  const firstPaneY = windows.panes.reduce((min, pane) => Math.min(min, pane.y), sprite.height);
  if (firstPaneY < sprite.height) {
    c.beginPath();
    c.rect(0, firstPaneY, sprite.width, sprite.height - firstPaneY);
    c.clip();
  }
  backlight(c,sprite,night);
  const m = c.getTransform();
  const active = visit && visit.elapsed < 5.8 ? lookout(sprite, windows) : null;
  const [frame,trim,brass]=finishes[windows.style];
  let phase = windows.phase;
  for (const pane of windows.panes) {
    if (windows.occluders.some(o => pane.x < o.x + o.w && pane.x + pane.w > o.x && pane.y < o.y + o.h && pane.y + pane.h > o.y)) continue;
    const { x, y, w, h, warm, small } = pane;
    phase += 2.39996;
    // Approach behind the glass, reach for the sash, lift, wave, lower and leave.
    const actor = pane === active ? visit : undefined;
    const reach = actor
      ? Math.max(0, Math.min(1, (actor.elapsed - 0.65) / 0.85, (5.1 - actor.elapsed) / 0.85))
      : 0;
    const opening = reach * reach * (3 - 2 * reach);
    const sun = Math.sin(t * 0.36 + phase);
    const brightness = actor
      ? 1
      // Fixed circuits prevent whole facades from blinking together at dusk.
      : night > .4 ? (visit?.atWork || warm || Math.cos(phase) > -.15 ? 1 : .12)
      : Math.max(0, Math.min(1, 0.5 + 6 * (sun + (warm ? 0.74 : -0.95) + night * 0.65)));
    // Use the glass circuit itself for the light pass, including dark
    // apartments and an unobstructed view of anyone waving at the window.
    if (pane.light) pane.light.intensity = actor ? 0 : brightness;
    const lit = brightness > 0.5;
    if (brightness < 1) {
      c.fillStyle = night > 0.4 ? '#324a70' : '#82b8d2';
      c.fillRect(x - 0.7, y - 0.7, w + 1.4, h + 1.4);
    }
    if (brightness > 0) {
      const alpha = c.globalAlpha;
      c.globalAlpha = alpha * brightness;
      c.fillStyle = night > 0.4 ? (warm || Math.sin(phase)>0 ? '#ffe393' : '#c1faff') : '#ffda89';
      c.fillRect(x - 0.7, y - 0.7, w + 1.4, h + 1.4);
      c.globalAlpha = alpha;
    }
    // Narrow wings still need glazing at street zoom. Keep them out of
    // the visitor selection, and skip fine reflections at overview scale.
    if (!actor && Math.min(m.a * w, m.d * h) < (small ? 8 : 4)) continue;
    // Crop in screen proportions so narrow sashes never compress furniture.
    const size = Math.min(m.a*w,m.d*h);
    if (!actor && size>8 && m.e+m.a*(x+w)>0 && m.e+m.a*x<c.canvas.width &&
        m.f+m.d*(y+h)>0 && m.f+m.d*y<c.canvas.height) {
      const room=streetRoom(windows.id,'window',pane.layout);
      const scale=Math.max(m.a*w/room.width,m.d*h/room.height);
      const sw=m.a*w/scale, sh=m.d*h/scale;
      const alpha=c.globalAlpha;
      c.globalAlpha=alpha*Math.min(1,(size-8)/9)*(.62+.28*brightness);
      c.drawImage(room,(room.width-sw)*pane.focus,room.height-sh,sw,sh,x,y,w,h);
      c.globalAlpha=alpha;
    }
    c.fillStyle = lit ? '#a45636' : '#314566';
    c.fillRect(x, y, w, h * 0.18);
    c.fillStyle = '#28153055';
    c.fillRect(x, y, w * 0.1, h);
    if (lit && !small && !actor) {
      // Split curtains and a brass pelmet inside the recess. The folds
      // breathe gently while the middle remains clear for a visitor.
      const fold = w*(.105+.035*Math.sin(t*.92+phase));
      c.fillStyle = warm ? trim : frame;
      for(const u of [x,x+w-fold]) c.fillRect(u,y,fold,h);
      c.fillStyle = brass;
      c.fillRect(x,y+h*.12,w,h*.065);
      for(const u of [x,x+w-fold]) c.fillRect(u,y+h*.67,fold,h*.08);
    }
    if (actor) {
      c.fillStyle = '#673e45';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#ffcb74';
      c.fillRect(x + w * 0.12, y + h * 0.17, w * 0.76, h * 0.83);
      wave(c, windows.waveArea ?? pane, actor, m.a / m.d, party);
    }
    const sash = h * (1 - opening);
    if (sash > 0) {
      if (actor) {
        c.fillStyle = '#c1eaff44';
        c.fillRect(x, y, w, sash);
      }
      if (!small && !actor && m.a*w>=13 && m.d*sash>=9) {
        for(const offset of [0,.5]) paneDetail(c,windows.style,x+offset*w,y,w*.5,sash,2*sun);
      } else {
        c.fillStyle = lit ? '#fff1b1' : '#c8eeff';
        c.fillRect(x + w * (0.2 + 0.07 * sun), y + sash * 0.22, w * 0.1, sash * 0.38);
        c.fillRect(x + w * (0.69 + 0.07 * sun), y + sash * 0.22, w * 0.1, sash * 0.38);
        c.fillStyle = frame;
        c.fillRect(x + 0.455 * w, y, w * 0.09, sash);
      }
      c.fillStyle=frame;
      const rail = Math.min(sash, h * 0.1);
      c.fillRect(x, y + sash - rail, w, rail);
    }
  }
  // A single reflected sky crosses adjacent panes. Clip once to the
  // registered glass so the mullions and window visitors remain solid.
  if (!active && m.a*sprite.width>56 && windows.panes.length>=6) {
    if(!windows.reflection){
      const path=new Path2D();
      for(const p of windows.panes) {
        if (!windows.occluders.some(o => p.x < o.x + o.w && p.x + p.w > o.x && p.y < o.y + o.h && p.y + p.h > o.y)) path.rect(p.x,p.y,p.w,p.h);
      }
      windows.reflection=path;
    }
    c.clip(windows.reflection);
    const w=sprite.width,h=sprite.height;
    const drift=.05*Math.sin(t*.21+windows.phase);
    const tint=c.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#d3faff77');
    tint.addColorStop(.58,'#608ec238');
    tint.addColorStop(1,'#102e533d');
    c.globalAlpha*=1-night*.83;
    c.fillStyle=tint;
    c.fillRect(0,0,w,h);
    // Keep the reflected street silhouette continuous across glazing bars.
    // Two recessed planes give the glass a darker base at normal zoom.
    if(m.a*w>85 && windows.panes.length>=16){
      c.fillStyle='#112e5870';
      for(let i=0;i<10;i++){
        const u=(i+drift)*w/10;
        const top=h*(.74-.22*Math.sin(i*2.7+windows.phase)**2);
        c.fillRect(u,top,w*.101,h-top);
        c.fillRect(u+w*.018,top-h*.023,w*.04,h*.023);
      }
    }
    c.transform(1,0,-.56,1,w*drift,0);
    c.fillStyle='#ecffff69';
    for(let u=0;u<w+h*.56;u+=w*.69){
      c.fillRect(u,0,w*.13,h);
      c.fillRect(u+w*.16,0,w*.024,h);
    }
  }
  // Reflection uses a deliberate skewed transform. Restore the facade's
  // original transform before drawing architectural frames so every border,
  // mullion and sill remains registered to its source aperture.
  c.setTransform(m);
  // Restore a crisp architectural edge after the live interior and reflection
  // passes. This keeps glass from washing over the facade's mullions and gives
  // every pane the same HQ-style frame at normal zoom.
  c.globalAlpha = 0.9;
  c.lineWidth = Math.max(0.55, 1 / Math.max(1, m.a));
  c.strokeStyle = frame;
  for (const pane of windows.panes) {
    if (windows.occluders.some(o => pane.x < o.x + o.w && pane.x + pane.w > o.x && pane.y < o.y + o.h && pane.y + pane.h > o.y)) continue;
    c.strokeRect(pane.x, pane.y, pane.w, pane.h);
  }
  // Internal mullions belong to the architectural frame, so they must be
  // restored after the reflection pass as well. Use each pane's own bounds
  // rather than a facade-wide grid to keep stepped, narrow and tower bays
  // aligned to their actual apertures.
  c.lineWidth = Math.max(0.45, 0.8 / Math.max(1, m.a));
  c.beginPath();
  for (const pane of windows.panes) {
    if (windows.occluders.some(o => pane.x < o.x + o.w && pane.x + pane.w > o.x && pane.y < o.y + o.h && pane.y + pane.h > o.y)) continue;
    if (pane.w >= 6) {
      const midX = pane.x + pane.w * .5;
      c.moveTo(midX, pane.y + .5);
      c.lineTo(midX, pane.y + pane.h - .5);
    }
    if (pane.h >= 8) {
      const midY = pane.y + pane.h * .52;
      c.moveTo(pane.x + .5, midY);
      c.lineTo(pane.x + pane.w - .5, midY);
    }
  }
  c.stroke();
  c.restore();
}

import type { Cue } from './repertoire';
import type { Dir } from '../../art/api';
import { venueSequence } from './venueLife';

type Cargo = 'map' | 'crystal';
type Stage = Cargo | 'lit';

// A city instance owns this memory. Never attach the story to the agent,
// its work history, or another visitor who happens to share a destination.
export function linkedStories(catalog: readonly Cue[]) {
  const stages = new Map<string, Stage>();
  const school = catalog.filter(cue => cue[0] === 'school');
  const market = catalog.filter(cue => cue[0] === 'market');
  const fossils = school.findIndex(cue => cue[4] === 'fossils');
  const bakery = market.findIndex(cue => cue[4] === 'bakery');
  const gem = catalog.filter(cue => cue[0] === 'cave').findIndex(cue => cue[4] === 'gem');
  const caveVisit = 2 * gem + 1; // odd visits use the cave's secondary stage
  return {
    program(site: string, id: string, turn: number, parcelStep = -1) {
      const stage = stages.get(id);
      if (site === 'market' && parcelStep === 0 && bakery >= 0) return bakery;
      if (site === 'school' && fossils >= 0) return turn + fossils;
      if (site === 'cave' && stage === 'map' && gem >= 0) return caveVisit;
      if (site === 'castle' && stage === 'crystal') return 2; // sky tour
      return turn;
    },
    observe(id: string, site: string, program: number, age: number, duration: number) {
      if (duration <= 0 || age < 0) return;
      const stage = stages.get(id);
      if (!stage && site === 'school' && fossils >= 0) {
        const phase = venueSequence(age, duration, false, school.length, program);
        if (phase.index === fossils && phase.elapsed >= 4) stages.set(id, 'map');
      } else if (stage === 'map' && site === 'cave' && program === caveVisit) {
        // The beam room is the last third of the opening eight-second routine.
        const firstSlot = duration / Math.max(1, Math.floor(duration / 8));
        if (age >= firstSlot * (2 + .46) / 3) stages.set(id, 'crystal');
      } else if (stage === 'crystal' && site === 'castle' && program === 2) {
        if (age >= duration * (2 + .46) / 4) stages.set(id, 'lit');
      }
    },
    next(id: string, booked: ReadonlySet<string>) {
      const stage = stages.get(id);
      const site = stage === 'map' ? 'cave' : stage === 'crystal' ? 'castle' : undefined;
      return site && !booked.has(site) ? site : undefined;
    },
    cargo(id: string): Cargo | undefined {
      const stage = stages.get(id);
      return stage === 'lit' ? undefined : stage;
    },
    forget(id: string) {
      stages.delete(id);
    },
  };
}

export function paintStoryCargo(c: CanvasRenderingContext2D, x: number, y: number, cargo: Cargo | undefined,
  delivery: boolean, dir: Dir, walking: boolean, clock: number) {
  if (!cargo && !delivery) return;
  c.save();
  c.translate(x, y);
  if (dir === 'left') c.scale(-1, 1);
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const dark = '#241f35', paper = '#fff0bd';
  if (delivery) {
    // The box stays in the courier's hands. Loaves ride in the back basket.
    for (const wheel of [-10, 10]) {
      c.beginPath();
      c.arc(wheel, -4, 5, 0, Math.PI * 2);
      c.strokeStyle = dark;
      c.lineWidth = 2;
      c.stroke();
      const angle = walking ? clock * 9 : 0;
      for (const d of [-1, 1]) r(wheel + d * Math.cos(angle) * 3, -4 + d * Math.sin(angle) * 3, 2, 1, paper);
      for (let j = 0; j < 8; j++) r(wheel * (1 - j / 8), -5 - j / 2, 2, 2, '#ec6740');
    }
    r(9, -15, 2, 11, dark);
    r(6, -15, 6, 2, paper);
    for (const u of [-15, -11, -7]) {
      r(u, -18, 3, 8, '#f4a43c');
      r(u, -17, 2, 1, paper);
    }
    r(-17, -14, 14, 6, dark);
    r(-16, -13, 12, 3, '#c78b4b');
  } else if (cargo === 'map') {
    r(4, -16, 13, 11, dark);
    r(5, -15, 11, 9, paper);
    for (let i = 0; i < 4; i++) r(6 + i * 2, -9 - i, 1, 1, '#90663a');
    r(12, -14, 3, 3, '#d34444');
  } else {
    for (let j = -5; j <= 5; j++) {
      const w = 6 - Math.abs(j);
      r(10 - w, -12 + j, w * 2, 1, '#54cbc9');
      r(10 - w, -12 + j, w, 1, '#90fff1');
    }
    r(7, -14, 2, 3, 'white');
  }
  c.restore();
}

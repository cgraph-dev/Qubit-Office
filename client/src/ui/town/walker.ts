import {ribbonWhip,swingPoint} from '../../art/town/gesture';
import type { Workroom } from './routes';
import { appearanceFromSeed, characterSprite, type Dir } from '../../art';
import { contact } from './airEffects';
import type { visitorEditor } from './visitor';
import { closest, pavementFor, reach, stride } from './walkways';

type Identity = ReturnType<ReturnType<typeof visitorEditor>['identity']>;
const directions: Record<string, number> = {
  ArrowUp: -stride,
  ArrowDown: stride,
  ArrowLeft: -1,
  ArrowRight: 1,
  w: -stride,
  s: stride,
  a: -1,
  d: 1,
};

export function roomWalker(stage: HTMLCanvasElement, reduced: HTMLInputElement) {
  let tiles = new Set<number>(),
    pos = -1,
    last = 0,
    key = '';
  let appearance: ReturnType<typeof appearanceFromSeed> | undefined;
  let dir: Dir = 'down';
  // The dialog owns these bookmarks. A return trip restores feet and facing,
  // never a stale movement queue or an agent's seat reservation.
  let swing:{x:number;y:number;at:number}|undefined;
  stage.addEventListener('contextmenu',e=>{
    e.preventDefault();
    const rect=stage.getBoundingClientRect();
    if(!appearance || !rect.width || !rect.height) return;
    const origin={x:pos%stride*4,y:Math.floor(pos/stride)*4};
    const target=swingPoint(origin,{x:(e.clientX-rect.left)*stage.width/rect.width,y:(e.clientY-rect.top)*stage.height/rect.height},1);
    swing={...target,at:performance.now()};
  });
  const positions = new Map<string, { pos: number; dir: Dir }>();
  const route: number[] = [];
  let fromPos=0,moveAt=-Infinity;
  stage.tabIndex = 0;
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowDown ArrowUp W A S D');
  function step(next: number) {
    const delta = next - pos;
    fromPos=pos;moveAt=performance.now();
    dir = delta === 1 ? 'right' : delta === -1 ? 'left' : delta > 0 ? 'down' : 'up';
    pos = next;
    positions.set(key, {pos, dir});
    stage.dataset.feet = String(pos);
  }
  stage.addEventListener('keydown', (e) => {
    const delta = directions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!delta || e.ctrlKey || e.metaKey || e.altKey || !appearance) return;
    e.preventDefault();
    route.length = 0;
    for (let i = 0; i < (e.shiftKey ? 4 : 2) && tiles.has(pos + delta); i++) step(pos + delta);
    last = performance.now();
  });
  return {
    clear() { positions.clear(); },
    reset() {
      swing=undefined;
      key = '';
      appearance = undefined;
      route.length = 0;
      fromPos=0;moveAt=-Infinity;
      delete stage.dataset.feet;
    },
    changed(id: string) { return key !== id; },
    enter(place: string, identity: () => Identity, id = place, row?: Workroom, available?: Set<number>) {
      if (key === id) return;
      key = id;
      tiles = available ?? pavementFor(place, row);
      const saved = positions.get(id);
      pos = saved && tiles.has(saved.pos) ? saved.pos : closest(tiles, 192, stage.height - 10);
      route.length = 0;
      const person = identity();
      appearance = pos < 0 ? undefined : appearanceFromSeed(0, person);
      dir = saved?.dir ?? 'up';
      last = -Infinity;
      stage.dataset.visitorName = person.name;
      stage.dataset.feet = String(pos);
      stage.dataset.walkway = place;
    },
    go(x: number, y: number) {
      if (!appearance) return;
      stage.focus({ preventScroll: true });
      const dest = closest(tiles, x, y);
      const parents = reach(tiles, pos);
      if (!parents.has(dest)) return;
      route.length = 0;
      for (let k = dest; k !== pos; k = parents.get(k)!) route.push(k);
      last = performance.now() - 50;
    },
    draw(c: CanvasRenderingContext2D) {
      if (!appearance) return;
      const now = performance.now();
      let count = reduced.checked ? route.length : Math.min(4, Math.floor((now - last) / 50));
      while (route.length && count-- > 0) {
        step(route.pop()!);
        last += 50;
      }
      const walking = !reduced.checked && (route.length > 0 || now - last < 100);
      const sprite = characterSprite({
        appearance,
        dir,
        pose: walking ? 'walk' : 'stand',
        frame: walking ? Math.floor(now / 110) : 0,
      });
      const progress=reduced.checked?1:Math.min(1,Math.max(0,(now-moveAt)/180));
      const eased=progress*progress*(3-2*progress);
      const fromX=(fromPos%stride)*4,fromY=Math.floor(fromPos/stride)*4;
      const toX=(pos%stride)*4,toY=Math.floor(pos/stride)*4;
      const x=fromX+(toX-fromX)*eased,y=fromY+(toY-fromY)*eased;
      c.save();
      c.imageSmoothingEnabled = false;
      contact(c, x, y);
      c.drawImage(sprite.canvas, x - sprite.ax, y - sprite.ay);
      if(swing) {
        const age=(performance.now()-swing.at)/1000;
        if(age>.54) swing=undefined;
        else ribbonWhip(c,{x,y},swing,1,age,reduced.checked);
      }
      c.fillStyle = '#192141';
      for (let i = 0; i < 6; i++) c.fillRect(x - 6 + i, y - 38 + i, 13 - 2 * i, 1);
      c.fillStyle = '#60fbff';
      for (let i = 0; i < 4; i++) c.fillRect(x - 4 + i, y - 37 + i, 9 - 2 * i, 1);
      c.restore();
    },
  };
}

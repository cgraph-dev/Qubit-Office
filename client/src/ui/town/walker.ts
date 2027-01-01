import { actionKey, gearKey } from '../../world/actionKey';
import type { CityActions } from '../../world/api';
import { tears } from '../../art/town/gesture';
import {ribbonWhip,swingPoint} from '../../art/town/gesture';
import type { Workroom } from './routes';
import { appearanceFromSeed, characterSprite, type Dir } from '../../art';
import { contact } from './airEffects';
import type { visitorEditor } from './visitor';
import { closest, pavementFor, reach, stride } from './walkways';

type Identity = ReturnType<ReturnType<typeof visitorEditor>['identity']> & {actions?:CityActions};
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
  type Feet={x:number;y:number};
  let actions:CityActions|undefined;
  let targets:readonly Feet[]=[];
  let painted:Feet|undefined;
  let swing:{from:Feet;x:number;y:number;at:number;hit:boolean}|undefined;
  function cast(aim?:Feet){
    if(!appearance||pos<0)return;
    const at=performance.now();
    if(swing && at-swing.at<1000*(actions?.duration??.54))return;
    const origin=painted??{x:pos%stride*4,y:Math.floor(pos/stride)*4};
    let best:Feet|undefined,distance=Infinity;
    for(const t of targets){
      const reach=Math.hypot(t.x-origin.x,t.y-origin.y);
      const d=aim?Math.hypot(t.x-aim.x,t.y-aim.y-14):reach;
      if(reach<=48 && (!aim||d<=16) && d<distance){best=t;distance=d}
    }
    const point=aim??{x:origin.x+(dir==='left'?-40:dir==='right'?40:0),y:origin.y-16+(dir==='up'?-40:dir==='down'?40:0)};
    swing={from:origin,...(best??swingPoint(origin,point,1)),hit:!!best,at};
    actions?.play(swing.x-origin.x,swing.y-origin.y);
  }
  stage.addEventListener('contextmenu',e=>{
    e.preventDefault();
    const rect=stage.getBoundingClientRect();
    if(!appearance || !rect.width || !rect.height) return;
    e.stopPropagation();
    stage.focus({preventScroll:true});
    const scale=getComputedStyle(stage).objectFit==='contain'?Math.min(rect.width/stage.width,rect.height/stage.height):0;
    cast({x:(e.clientX-rect.left-rect.width/2)/(scale||rect.width/stage.width)+stage.width/2,
      y:(e.clientY-rect.top-rect.height/2)/(scale||rect.height/stage.height)+stage.height/2});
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
    if(actionKey(e,()=>cast()))return;
    const equipped=actions;
    if(equipped && gearKey(e,slot=>equipped.gear(slot,reduced.checked,()=>{
      if(actions===equipped)cast();
    })))return;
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
      swing=undefined;targets=[];painted=undefined;moveAt=-Infinity;
      tiles = available ?? pavementFor(place, row);
      const saved = positions.get(id);
      pos = saved && tiles.has(saved.pos) ? saved.pos : closest(tiles, 192, stage.height - 10);
      route.length = 0;
      const person = identity();
      actions=person.actions;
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
    draw(c: CanvasRenderingContext2D,feet:readonly Feet[]=[]) {
      targets=feet;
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
      painted={x,y};
      contact(c, x, y);
      c.drawImage(sprite.canvas, x - sprite.ax, y - sprite.ay);
      if(actions){
        c.save();c.translate(x,y);
        actions.wear(c,now,reduced.checked,swing?(now-swing.at)/1000:Infinity,dir,walking);c.restore();
      }
      if(swing) {
        const age=(performance.now()-swing.at)/1000;
        if(age>(actions?.duration??.54)) swing=undefined;
        else if(actions){
          const release=actions.magic?swing.from:painted;
          c.save();c.translate(release.x,release.y);
          actions.draw(c,swing.x-release.x,swing.y-release.y,age,reduced.checked);c.restore();
          if(swing.hit&&!actions.magic&&!reduced.checked&&age>.2)tears(c,swing,1,age);
        }
        else ribbonWhip(c,swing.from,swing,1,age,reduced.checked);
      }
      c.fillStyle = '#192141';
      for (let i = 0; i < 6; i++) c.fillRect(x - 6 + i, y - 38 + i, 13 - 2 * i, 1);
      c.fillStyle = '#60fbff';
      for (let i = 0; i < 4; i++) c.fillRect(x - 4 + i, y - 37 + i, 9 - 2 * i, 1);
      c.restore();
    },
  };
}

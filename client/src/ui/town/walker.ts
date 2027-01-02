import { gearKey } from '../../world/actionKey';
import type { CityActions } from '../../world/api';
import {contactTime} from '../../audio/spells';
import { reaction, tears } from '../../art/town/gesture';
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
  let turn=0;
  let reply:{at:number; text:string; point:Feet}|undefined;
  let swing:{from:Feet;x:number;y:number;at:number;hit:boolean}|undefined;
  function cast(aim:Feet){
    if(!appearance||pos<0)return;
    const at=performance.now();
    if(swing && at-swing.at<1000*(actions?.duration??.54))return;
    const origin=painted??{x:pos%stride*4,y:Math.floor(pos/stride)*4};
    let best:Feet|undefined,distance=Infinity;
    for(const t of targets){
      const reach=Math.hypot(t.x-origin.x,t.y-origin.y);
      const d=Math.hypot(t.x-aim.x,t.y-aim.y-14);
      if(reach<=48 && d<=16 && d<distance){best=t;distance=d}
    }
    swing={from:origin,...(best??swingPoint(origin,aim,1)),hit:!!best,at};
    if(best)reply={at:at+(actions?.magic?contactTime*1000:180),text:reaction(undefined,turn++).reply,point:{...best}};
    actions?.play(swing.x-origin.x,swing.y-origin.y);
  }
  stage.addEventListener('contextmenu',e=>{
    e.preventDefault();
    const rect=stage.getBoundingClientRect();
    if(e.button!==2 || !appearance || !rect.width || !rect.height) return;
    e.stopPropagation();
    stage.focus({preventScroll:true});
    const scale=getComputedStyle(stage).objectFit==='contain'?Math.min(rect.width/stage.width,rect.height/stage.height):0;
    cast({x:(e.clientX-rect.left-rect.width/2)/(scale||rect.width/stage.width)+stage.width/2,
      y:(e.clientY-rect.top-rect.height/2)/(scale||rect.height/stage.height)+stage.height/2});
  });
  const positions = new Map<string, { pos: number; dir: Dir }>();
  const route: number[] = [];
  let from:Feet={x:0,y:0}, moveAt=-Infinity, duration=0, running=false;
  let distance=0;
  const point=(cell:number)=>({x:cell%stride*4,y:Math.floor(cell/stride)*4});
  function beginMove(now:number,ms:number,sprint=false){
    from=painted??point(pos);
    moveAt=now;
    duration=ms;
    running=sprint;
  }
  stage.tabIndex = 0;
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowDown ArrowUp W A S D');
  function step(next: number) {
    const delta = next - pos;

    dir = delta === 1 ? 'right' : delta === -1 ? 'left' : delta > 0 ? 'down' : 'up';
    pos = next;
    positions.set(key, {pos, dir});
    stage.dataset.feet = String(pos);
  }
  stage.addEventListener('keydown', (e) => {
    if(actions && gearKey(e,slot=>actions!.gear(slot,reduced.checked)))return;
    const delta = directions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!delta || e.ctrlKey || e.metaKey || e.altKey || !appearance) return;
    e.preventDefault();
    route.length = 0;
    const now=performance.now();
    beginMove(now,e.shiftKey?95:110,e.shiftKey);
    for (let i = 0; i < (e.shiftKey ? 4 : 2) && tiles.has(pos + delta); i++) step(pos + delta);
    last = now;
  });
  return {
    clear() { positions.clear(); },
    reset() {
      actions=undefined;painted=undefined;targets=[];reply=undefined;swing=undefined;
      key = '';
      appearance = undefined;
      route.length = 0;
      distance=0;moveAt=-Infinity;
      delete stage.dataset.feet;
    },
    changed(id: string) { return key !== id; },
    enter(place: string, identity: () => Identity, id = place, row?: Workroom, available?: Set<number>) {
      if (key === id) return;
      key = id;
      reply=undefined;swing=undefined;targets=[];painted=undefined;distance=0;moveAt=-Infinity;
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
      if(route.length && count>0){
        // Keep the last waypoint as the interpolation origin on catch-up,
        // so delayed frames never draw a diagonal through a room corner.
        while(route.length && count>1){
          step(route.pop()!);
          last+=50;
          count--;
          painted=point(pos);
        }
        beginMove(last+50,50);
        step(route.pop()!);
        last+=50;
      }
      const progress=reduced.checked||!duration?1:Math.min(1,Math.max(0,(now-moveAt)/duration));
      const to=point(pos);
      const x=from.x+(to.x-from.x)*progress,y=from.y+(to.y-from.y)*progress;
      const travel=painted?Math.hypot(x-painted.x,y-painted.y):0;
      const walking=!reduced.checked && (travel>.01 || route.length>0 || progress<1 && (from.x!==to.x||from.y!==to.y));
      if(walking)distance+=travel;
      const sprite = characterSprite({
        appearance,dir,
        pose: walking ? running?'run':'walk' : 'stand',
        frame: walking ? Math.floor(distance/(running?3:2.2)) : 0,
      });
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
      if(reply && now>=reply.at && now<reply.at+2100){
        c.save();
        c.font='bold 10px sans-serif';
        c.textAlign='center';
        const w=Math.min(stage.width-4,Math.ceil(c.measureText(reply.text).width)+12);
        const left=Math.round(Math.max(2,Math.min(stage.width-w-2,reply.point.x-w/2)));
        const top=Math.max(2,Math.round(reply.point.y-51));
        c.fillStyle='#192141';c.fillRect(left,top,w,16);
        c.fillStyle='#fff2ca';c.fillText(reply.text,left+w/2,top+12,w-6);
        c.restore();
      }
      c.fillStyle = '#192141';
      for (let i = 0; i < 6; i++) c.fillRect(x - 6 + i, y - 38 + i, 13 - 2 * i, 1);
      c.fillStyle = '#60fbff';
      for (let i = 0; i < 4; i++) c.fillRect(x - 4 + i, y - 37 + i, 9 - 2 * i, 1);
      c.restore();
    },
  };
}

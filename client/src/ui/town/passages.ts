import { commercialLots, tradingRow } from "./commercialPlan";
import { frontageWidth } from "../../art/town/projection";
import { setback } from "../../art/town/forecourt";
import { ledge } from "../../art/town/roofForms";
import { grid } from "../../art/town/worldStyle";
import { finishes } from "../../world/layout/roomStyle";
import { tools } from "../../world/render/drawingTools";
import type { StreetLayer } from "./frontage";
import { beginWindows, cutPane, paintWindows } from "./windows";

// Surveyed strips beside the through walks. These are extensions of their
// parent storefront, with display windows rather than a second public door.
function wing(site: keyof typeof commercialLots, side: -1 | 1, w: number) {
  const [center, gate, width] = commercialLots[site];
  const join = center + side * frontageWidth(site,width)/2;
  return {site,side,w,x:join+side*(w/2+1),y:gate-setback(site)};
}

/** Deterministic phase for the slow facade-glass highlight. Kept pure for visual tests. */
export function passageGlintPhase(time: number, site: string): number {
  const offset = site === "market" ? 0 : site === "brokerage" ? 1.7 : 3.4;
  return (time * 0.00042 + offset) % 1;
}

export const passages = [
  {...wing("market",-1,20), floors:2, finish:"hearth",kind:"bakery"},
  {...wing("brokerage",-1,22),floors:3,finish:"studio",kind:"studio"},
  {...wing("exchange",1,23),floors:3,finish:"civic",kind:"gallery"},
] as const;

export function passageLayers(): StreetLayer[] {
  return passages.map(({ site, x, y, w, side, floors, finish, kind }) => {
    const sprite = document.createElement("canvas");
    const pitch = 22,
      height = floors * pitch + 10;
    sprite.width = (w + 12) * 4;
    sprite.height = (height + 2) * 4;
    const c = sprite.getContext("2d")!;
    c.scale(4, 4);
    c.translate(6, 0);
    const { box } = tools(c);
    const [ink, wall, metal, light] = finishes[finish];
    beginWindows(sprite, site);
    // A recessed return connects the side bay to the host without
    // extending the glass through its neighbouring columns.
    const seam = side === 1 ? -5 : w-1;
    box(seam,15,6,height-17,ink);
    box(seam+1,16,4,height-20,wall);
    for(let i=0;i<floors;i++){
      box(seam,16+i*pitch,6,1,metal);
      box(seam+2,18+i*pitch,2,7,ink);
      box(seam+2,19+i*pitch,1,5,light);
    }
    box(1, 9, w - 2, height - 9, ink);
    box(2, 9, w - 4, height - 11, wall);
    for (let i = 0; i < floors; i++) {
      const v = 10 + i * pitch;
      for (let j = 0; j < 2; j++) {
        const u = 3 + (j * (w - 5)) / 2,
          span = (w - 7) / 2;
        box(u - 0.5, v + 2, span + 1, 16, ink);
        cutPane(c, u, v + 3, span, 14, kind === "bakery" || i === j, true);
        box(u, v + 6, span, 0.6, ink);
        box(u + 0.4, v + 3, 0.6, 14, "#ffffff60");
        box(u, v + 17, span, 0.6, metal);
      }
      for (const u of [1, w - 2]) box(u, v, 1, 20, metal);
      ledge(c, 0.5, v + 19, w - 1, 2, wall, light);
    }
    ledge(c, 0, 9, w, 5, wall, metal);
    if (kind === "bakery") {
      // Copper hipped roof, with a round bakehouse window under the ridge.
      for(let row=0;row<10;row++){
        const inset=(9-row)*.86;
        box(inset,row,w-2*inset,1,ink);
        box(inset+1,row,w-2*inset-2,1,row%3?'#ac4e38':'#e98e50');
        box(inset,row,1,1,light);
      }
      box(w/2-2,4,4,4,ink);
      box(w/2-1,5,2,2,'#ffec99');
    } else if (kind === "studio") {
      // Deep vertical fins wrap the exchange-facing side of the glass studio.
      for(const u of [1, w/2-1, w-3]){
        box(u,8,2,height-24,ink);
        box(u,8,.75,height-24,'#8bdadf');
      }
      for (const u of [3, 10]) {
        box(u, 2, 5, 4, ink);
        box(u + 0.5, 2.5, 4, 2, light);
        for (let i = 0; i < 3; i++) box(u + 1 + i, 3, 0.5, 2, wall);
      }
    } else {
      box(3, 3, w - 6, 4, ink);
      box(4, 3.5, w - 8, 3, metal);
      for (let i = 4; i < w - 4; i += 2) box(i, 4, 1, 2, light);
    }
    // A lantern gallery and a recessed winter garden face the east walk.
    // Keep these inside the existing wall so they occlude only their own panes.
    if (kind === "gallery") {
      box(5, 0, w - 10, 6, ink);
      box(6, 1, w - 12, 4, metal);
      for (let i = 7; i < w - 7; i += 2) box(i, 1, 1, 3, light);
      for (const v of [29, 51]) {
        ledge(c, 0, v, w, 3, wall, metal);
        for (let i = 2; i < w - 2; i += 3) {
          box(i, v - 2, 2.5, 2, "#20434a");
          box(i + 0.5, v - 3, 1.5, 2, "#49855e");
          box(i, v - 2.5, 1, 1, "#91bb70");
          if (i % 2) box(i + 1, v - 3, 1, 1, "#ffc98d");
        }
        box(0.5, v, w - 1, 0.5, light);
      }
    }
    const v = height - 14;
    if (kind === "bakery") {
      for (let j = 0; j < 8; j++) {
        box((j * w) / 8, v, w / 8, 5, j % 2 ? "#fff1c8" : "#c74246");
        box((j * w) / 8, v + 4, w / 8, 1, "#37172a55");
        box(4 + j * 1.5, v + 7, 1.3, 1.6, j % 2 ? "#f0ab54" : "#f9d694");
      }
    } else {
      box(0, v, w, 2, ink);
      box(0.5, v, w - 1, 0.8, metal);
      for (const u of [2, w - 4]) box(u, v + 2, 2, 3, light);
      // The laboratory displays instruments. The gallery holds framed prints.
      for (const u of [w / 4, (3 * w) / 4]) {
        box(u - 3, v + 10, 6, 2, ink);
        box(u - 3, v + 10, 6, 0.5, metal);
        if (kind === "studio") {
          box(u - 1, v + 6, 2, 4, ink);
          box(u - 2, v + 5, 4, 3, wall);
          box(u - 1.5, v + 5.5, 3, 1.5, "#88e0eb");
          box(u + 0.5, v + 5.5, 1, 1, light);
        } else {
          box(u - 2.5, v + 4, 5, 6, ink);
          box(u - 2, v + 4.5, 4, 5, metal);
          box(u - 1.5, v + 5, 3, 4, u < w / 2 ? "#9c4c48" : "#287678");
          box(u - 0.5, v + 6, 1, 2, light);
        }
      }
    }
    return {
      y: y * 2,
      paint(ctx, t, _open, night = 0) {
        const m = ctx.getTransform(),
          px = x * 2 * m.a + m.e,
          py = y * 2 * m.d + m.f;
        if (
          px + (w + 12) * m.a < 0 ||
          px - (w + 12) * m.a > ctx.canvas.width ||
          py + 5 * m.d < 0 ||
          py - 2 * height * m.a > ctx.canvas.height
        )
          return;
        ctx.save();
        ctx.translate(x * 2, y * 2);
        ctx.scale(1, m.a / m.d);
        ctx.fillStyle = grid.shadow;
        ctx.fillRect(-w + 1, -4, 2 * w + 4, 7);
        const left = -w - 12,
          top = -height * 2;
        ctx.imageSmoothingEnabled = m.a < 2;
        paintWindows(
          ctx,
          sprite,
          left,
          top,
          sprite.width / 2,
          sprite.height / 2,
          t,
          night,
          undefined,
          false,
        );
        ctx.drawImage(sprite, left, top, sprite.width / 2, sprite.height / 2);

        // A slow, low-alpha reflection travels across the glazing. It is
        // clipped to the upper window band and never changes the walkable
        // footprint or overlays the threshold. Offsets differ per facade so
        // the annexes do not pulse in lockstep.
        const phase = passageGlintPhase(t, site);
        const sweep = (sprite.width / 2 + 18) * phase - 9;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left + 3, top + 11, sprite.width / 2 - 6, Math.max(1, height - 31));
        ctx.clip();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = night > 0.55 ? 0.16 : 0.10;
        ctx.fillStyle = "#bfefff";
        for (let bay = 0; bay < 2; bay++) {
          const x = left + 6 + bay * (sprite.width / 4) + sweep;
          ctx.fillRect(x, top + 13, 1.2, Math.max(1, height - 38));
        }
        ctx.restore();
        ctx.restore();
      },
    };
  });
}

// A covered trading gallery on the block freed by removing the hairpin.
// Its shutters face the public walk. The glazed roof stays below the avenue.
export function tradingGallery(): StreetLayer {
  const {left,right,front}=tradingRow;
  const w=right-left, h=29;
  const sprite=document.createElement('canvas');
  sprite.width=w*4;
  sprite.height=h*4;
  const c=sprite.getContext('2d')!;
  c.scale(4,4);
  c.translate(0,-3);
  const {box}=tools(c);
  const ink='#19263e',gold='#ffd48b',stone='#dfc5a1';
  beginWindows(sprite,'exchange');
  box(0,8,w,24,ink);
  for(let i=0;i<4;i++){
    const u=i*w/4, span=w/4;
    box(u+1,10,span-2,19,'#36516b');
    cutPane(c,u+1.5,11,span-3,6,i%3===0,true);
    box(u+1,17,span-2,1,stone);
    box(u+1.5,20,span-3,10,ink);
    cutPane(c,u+2,21,span-4,7,i%3!==0,true);
    box(u+span/2-.5,21,1,8,ink);
    box(u+1,28,span-2,2,stone);
    box(u,9,1,21,stone);
    box(u,9,.5,21,'#fff2c8');
    const cloth=['#9c4651','#256f71','#28476b','#256f71'][i%4];
    for(let k=0;k<5;k++)box(u+k*span/5,18,span/5,3,k%2?'#fff3d4':cloth);
    box(u,21,span,1,'#14173499');
    box(u+2,30,span-4,1,gold);
  }
  for(let j=0;j<9;j++){
    const inset=4-j*.5;
    box(inset,j,w-inset*2,1,ink);
    for(let x=6;x<w-6;x+=5){
      box(x,j,4,1,j===4?'#bef6ff':j<5?'#5187a2':'#285175');
    }
  }
  box(0,9,w,1,gold);
  for(const u of [0,w/2-5,w-10]){
    box(u,4,10,7,ink);
    box(u+1,5,8,4,'#53717d');
    box(u+1,5,8,1,stone);
    for(let k=2;k<9;k+=2)box(u+k,6,1,3,ink);
  }
  return {y:front*2,paint(ctx,t,_open,night=0){
    const m=ctx.getTransform(), x=left*2, y=front*2;
    if((x+2*w)*m.a+m.e<0||x*m.a+m.e>ctx.canvas.width||y*m.d+m.f<0||
       y*m.d+m.f-2*h*m.a>ctx.canvas.height)return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,m.a/m.d);
    ctx.fillStyle=grid.shadow;
    ctx.fillRect(1,0,w*2,5);
    ctx.imageSmoothingEnabled=m.a<2;
    paintWindows(ctx,sprite,0,-2*h,w*2,h*2,t,night,undefined,false);
    ctx.drawImage(sprite,0,-2*h,w*2,h*2);
    ctx.restore();
  }};
}

import { streetOptics } from './streetOptics';
import { groundPitch } from '../../art/town/projection';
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

export const passages = [
  {...wing("market",-1,20), floors:2, finish:"hearth",kind:"bakery"},
  {...wing("brokerage",-1,22),floors:4,finish:"studio",kind:"studio"},
  {...wing("exchange",1,23),floors:4,finish:"civic",kind:"gallery"},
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
      // Recessed mechanical deck ties the two condensers to the parapet.
      for(let row=0; row<8; row++){
        const left=3-row*.4;
        box(left,row+1,w-left*2,1,ink);
        if(row)box(left+1,row+1,w-left*2-2,1,row===1?metal:"#45566b");
      }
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
      for (const v of [29, 51, 73]) {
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

        ctx.restore();
      },
    };
  });
}

// The trading hall fronts the pedestrian arcade. Its side return faces
// the crossing. A stepped copper lantern lights the two central bays.
export function tradingGallery(): StreetLayer {
  const {left,right,front,height:h}=tradingRow;
  const w=right-left;
  const sprite=document.createElement('canvas');
  sprite.width=w*4;
  sprite.height=h*4;
  const c=sprite.getContext('2d')!;
  c.scale(4,4);
  const {box}=tools(c);
  const ink='#19263e',gold='#ffd48b',stone='#dfc5a1',jade='#20636b',ice='#a5e5e9';
  beginWindows(sprite,'exchange');
  const face=w-8, bay=face/4;
  const tiers=[[0,25,-10],[25,75,0],[75,100,-10]];
  // A receding slate return, with shaded ribbon windows and sill courses.
  for(let i=0;i<8;i++){
    const y=17-i*.75;
    box(face+i,y,1,h-17,ink);
    box(face+i,y+1,1,h-20,'#344861');
    for(let j=0;j<3;j++){
      box(face+i,y+4+j*15,1,10,ink);
      if(i%3)box(face+i,y+5+j*15,1,7,'#527892');
      box(face+i,y+14+j*15,1,.7,'#849ca9');
    }
  }
  for(let j=0;j<8;j++){
    box(7-j,10+j,face,1.1,ink);
    if(j)box(8-j,10+j,face-2,1,j===1?ice:'#687d91');
  }
  box(0,17,face,h-17,ink);
  for(let i=0;i<4;i++){
    const u=i*bay;
    box(u+1,18,bay-2,h-20,jade);
    for(const y of [21,36,55]){
      const size=y===55?14:11;
      box(u+1,y-1,bay-2,size+2,ink);
      cutPane(c,u+2,y,bay-4,size,(i+y)%3===0,y!==55);
      box(u+2,y,bay-4,1,'#fff6ca99');
      box(u+bay/2-.5,y,1,size,ink);
      box(u+2,y+3,bay-4,.75,ink);
      box(u+1,y+size,bay-2,1,stone);
    }
    // Projecting brass fins tie the clerestory to the workshop displays.
    box(u,17,2,54,ink);
    box(u+.4,18,1,51,stone);
    box(u,68,2,3,gold);
    for(let k=0;k<6;k++){
      const x=u+2+k*1.65;
      const n=1+(k*7+i*5)%4;
      box(x,68-n,1.4,n,k%3===0?'#e98a57':'#315065');
    }
    box(u+1,70,bay-2,1,gold);
  }
  ledge(c,0,17,face,3,jade,gold);
  ledge(c,0,32,face,2,'#345477',stone);
  ledge(c,0,48,face,5,ink,gold);

  // Raised glass lantern with a copper ridge and a ventilated plinth.
  const span=2*bay;
  box(bay,7,span,11,ink);
  for(let j=0;j<8;j++){
    const inset=7-j;
    box(bay+inset,j,span-2*inset,1.1,ink);
    box(bay+inset+1,j,span-2*inset-2,1,j===0?gold:j<3?ice:jade);
    for(let k=-1;k<=1;k++)box(face/2+k*(4+j*.48),j,1,1,stone);
  }
  for(let k=0;k<5;k++){
    const x=bay+2+k*5;
    cutPane(c,x,9,4,6,k===2,true);
    box(x,10,4,.6,ice);
  }
  box(bay,16,span,1,gold);
  for(const x of [5,face-10]){
    box(x,10,7,6,ink);
    box(x+1,10,5,2,stone);
    for(let i=1;i<=5;i+=2)box(x+i,13,1,2,'#8596a7');
  }

  const overview=document.createElement('canvas');
  overview.width=w;
  overview.height=h;
  overview.getContext('2d')!.drawImage(sprite,0,0,w,h);
  const mask=new Path2D();
  mask.rect(-10000,-10000,30000,30000);
  for(const [a,b,rise] of tiers){
    const high=2*(h+rise)/groundPitch;
    mask.rect(2*(left+w*a/100),2*front-high,2*w*(b-a)/100,high);
  }
  // The follow camera can track a pedestrian on the rear sidewalk.
  // Fade a cached silhouette without registering opaque window lights.
  const reveal:StreetLayer={y:front*2,paint(ctx){
    const m=ctx.getTransform();
    ctx.save();
    ctx.translate(left*2,front*2);
    ctx.scale(1,m.a/m.d);
    ctx.globalAlpha*=.24;
    ctx.drawImage(sprite,0,-2*h,w*2,h*2);
    ctx.restore();
  }};
  return {y:front*2,streetCutout:mask,
    reveal:p=>behindTradingHall(p)?reveal:undefined,
    groundPass:streetOptics(left+right,front*2,w,h,tiers,overview,0),
    paint(ctx,t,_open,night=0){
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

export function behindTradingHall(p:{x:number;y:number}){
  const {left,right,front,height}=tradingRow;
  const depth=(front-p.y/2)*groundPitch;
  return depth>0 && depth<=height+2 && p.x>=left*2-12 && p.x<=right*2+12;
}

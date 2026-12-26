import { streetOptics } from './streetOptics';
import { groundPitch } from '../../art/town/projection';
import { commercialLots, tradingRow } from "./commercialPlan";
import { frontageWidth } from "../../art/town/projection";
import { setback } from "../../art/town/forecourt";
import { ledge } from "../../art/town/roofForms";
import { grid } from "../../art/town/worldStyle";
import { roofPlane, returnWall, streetJoin } from './blockDepth';
import { frontagePalette } from './metropolitan';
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
  return passages.map(({ site, x, y, w, side, floors, kind }) => {
    const sprite = document.createElement("canvas");
    const pitch = 22,
      height = floors * pitch + 10;
    sprite.width = (w + 12) * 4;
    sprite.height = (height + 2) * 4;
    const c = sprite.getContext("2d")!;
    c.scale(4, 4);
    c.translate(6, 0);
    const { box } = tools(c);
    const {stone:wall, metal, accent:light}=frontagePalette(site);
    const ink='#19213f';
    beginWindows(sprite, site);
    // Share the host's materials and receding axis. The passage canvas
    // includes six units on either side for the return and the party wall.
    const run=frontageWidth(site,commercialLots[site][2])*.04;
    const join=streetJoin(0,w,w+run,9,height-2);
    returnWall(c,w,9,height-2,run,join.lift,wall,pitch);
    if(side===1){
      box(-3,12,4,height-14,ink);
      box(-2,13,2,height-16,metal);
    }
    box(0,9,w,height-9,ink);
    box(1,10,w-2,height-12,wall);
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
    roofPlane(c,0,9,join,metal,wall,true);
    box(0,9,w,1.7,ink);
    box(.5,9.3,w-1,.55,light);
    // Recessed transom along the street. No freestanding miniature
    // gable or equipment box above the common roof line.
    for(let i=1;i<w-1;i+=3){
      box(i,10.8,2,1.1,kind==='bakery'?'#ffcd76':metal);
    }
    if(kind==='studio'){
      for(const u of [0,w/2-1,w-2]){
        box(u,11,2,height-25,metal);
        box(u,11,.65,height-25,light);
      }
    }
    if (kind === "gallery") {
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
        box((j * w) / 8, v, w / 8, 5, j % 2 ? "#fce0ac" : "#197472");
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
  // One projected volume. Carry the shop windows, spandrels and stone
  // courses around the corner at their exact front elevations.
  const deck=streetJoin(0,face,w,17,h);
  c.save();
  c.translate(face,0);
  c.transform(1,-deck.lift/deck.run,0,1,0,0);
  const side=deck.run;
  box(0,17,side,h-17,ink);
  box(0,18,side-.6,h-20,'#284358');
  for(const [top,size] of [[21,11],[36,11],[55,14]]){
    box(0,top-1,side-.5,size+2,ink);
    for(const u of [.8,3.2,5.6]){
      box(u,top,1.8,size,'#436983');
      box(u,top,1.8,1,'#93bfd4');
      box(u,top+3,1.8,.75,ink);
      box(u,top+4,.45,size-4,'#a5e8ff55');
    }
    box(0,top+size,side-.3,.85,'#91a7af');
  }
  for(const y of [17,32,48,70]){
    box(0,y,side,2,ink);
    box(0,y,side,.75,y===32?'#b0a599':'#c89145');
  }
  box(side-1.6,17,1.6,h-17,'#121d3473');
  c.restore();
  roofPlane(c,0,17,deck,'#305962',stone);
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
  // Narrow continuous courses leave the upper transoms exposed.
  for(const y of [17,32,48]){
    box(0,y,face,2,ink);
    box(0,y,face,.85,y===32?stone:gold);
    box(0,y+2,face,.75,'#15193166');
  }

  // Set the lantern and both vent housings back onto the same deck.
  const span=2*bay, sill=16, top=4;
  const lantern=streetJoin(bay,bay+span,bay+span+5,top,sill);
  returnWall(c,bay+span,top,sill,lantern.run,lantern.lift,gold,12);
  roofPlane(c,bay,top,lantern,jade,gold,true);
  box(bay,top,span,sill-top,ink);
  box(bay+.5,top+.4,span-1,1,gold);
  const step=(span-2)/5;
  for(let k=0;k<5;k++){
    const x=bay+1+k*step;
    cutPane(c,x,6,step-.8,8,k===2,true);
    box(x,7,step-.8,.6,ice);
    box(x,9,step-.8,.55,ink);
    box(x,10,.5,4,'#dcfaff88');
  }
  box(bay,15,span,1,gold);
  for(const x of [4,face-11]){
    const cap=streetJoin(x,x+7,x+10,11,16);
    returnWall(c,x+7,11,16,cap.run,cap.lift,stone,5);
    roofPlane(c,x,11,cap,jade,stone);
    box(x,11,7,5,ink);
    box(x+.5,11,6,.8,stone);
    for(let i=1;i<=5;i+=2)box(x+i,12.5,1,2.5,'#8596a7');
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
    occluder:{source:sprite,left:left*2,top:front*2*groundPitch-h*2,width:w*2,height:h*2},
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

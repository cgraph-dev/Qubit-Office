import type {skyLight} from './skyLight';
import type {SeasonalTheme} from '../api';
import {drawSeasonalWindow} from './seasonal';
import {embroider} from './venueCrests';
import {currentWeather} from '../climate';
import {finishes,roomStyle,type Finish} from '../layout/roomStyle';
import type {AreaLayout} from '../layout/types';
import {TILE} from '../constants';
import {roomArtVariant} from '../../../../shared/city-art-manifest';

type C=CanvasRenderingContext2D;
const ink='#20192f';
function box(c:C,x:number,y:number,w:number,h:number,fill:string){
  c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);
}
function glow(c:C,x:number,y:number,r:number,color:string,power:number){
  const pool=c.createRadialGradient(x,y,0,x,y,r);
  pool.addColorStop(0,color);pool.addColorStop(1,color+'00');
  const old=c.globalAlpha;
  c.globalAlpha=old*power;c.fillStyle=pool;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=old;
}

// Painted into the cached floor, underneath props, visitors and their shadows.
export function parquet(c:C,a:AreaLayout,place?:string){
  const style=roomStyle(a,place);
  const [base,trim,gold]=finishes[style];
  const w=a.rect.w*TILE,h=a.rect.h*TILE;
  c.save();
  c.translate(a.rect.x*TILE,a.rect.y*TILE);
  if(a.kind==='corridor'){
    for(const y of [5,h-8]){
      box(c,0,y,w,3,base);box(c,0,y+1,w,1,gold);
      for(let x=12;x<w;x+=32)box(c,x,y,6,3,trim);
    }
  }else if(!a.id.endsWith('/scene')){
    // A wide, woven runner through the conversation area. Only paint under
    // furniture so the original silhouettes and walkable seats stay intact.
    if(a.department && !a.ground && !a.rugs.length){
      const x=style==='transit'?23:style==='grove'?44:36;
      const y=style==='civic'?76:65,width=w-2*x,height=h-y-47;
      box(c,x-2,y-2,width+4,height+5,ink+'68');
      box(c,x,y,width,height,base);
      box(c,x+2,y+2,width-4,height-4,gold);
      box(c,x+3,y+3,width-6,height-6,trim);
      box(c,x+5,y+5,width-10,height-10,base+'a0');
      for(let u=x+8;u<x+width-6;u+=8){
        box(c,u,y+5,3,2,gold+'c0');box(c,u,y+height-7,3,2,gold+'c0');
        for(let v=y+12;v<y+height-10;v+=8){
          box(c,u,v,3,1,gold+'2b');box(c,u+1,v-1,1,3,gold+'33');
        }
      }
      const mid=w/2;
      for(let j=-17;j<=17;j++){
        const span=style==='studio'||style==='transit'?Math.min(31,2*(22-Math.abs(j))):2*(17-Math.abs(j));
        box(c,mid-span,y+height/2+j,span*2+1,1,Math.abs(j)%4===0?trim:base);
        box(c,mid-span,y+height/2+j,2,1,gold);
        box(c,mid+span,y+height/2+j,2,1,gold);
      }
    }
    for(const x of [12,w-20]){
      box(c,x,31,8,h-48,base+'60');
      box(c,x+1,31,1,h-48,gold+'c0');box(c,x+6,31,1,h-48,trim);
      for(let y=42;y<h-22;y+=24){
        box(c,x+2,y,4,4,base);box(c,x+3,y+1,2,2,gold);
      }
    }
    const south=a.door&&a.door.y<a.rect.y+5;
    const y=south?h-26:35;
    for(const x of [20,w-48]){
      box(c,x,y,28,2,base);box(c,x+3,y,18,1,gold);
      box(c,x+23,y-2,5,6,base);box(c,x+24,y-1,3,4,gold);
    }
    if(a.door){
      const x=(a.door.x-a.rect.x+a.door.w/2)*TILE;
      const v=south?32:h-34;
      box(c,x-24,v,48,14,ink+'64');box(c,x-23,v,46,12,base);
      box(c,x-22,v+1,44,10,trim);box(c,x-21,v+2,42,8,base);
      embroider(c,place,x,v+3,gold,'#fff5cd');
    }
  }
  c.restore();
}

// Small scenic friezes use the room's clock. Night illuminates an independent
// layer of windows, and each district has a different horizon and moving subject.
export function vista(c:C,x:number,y:number,style:Finish,t:number,night:number,seed:number,skyline:ReturnType<typeof skyLight>,theme:SeasonalTheme){
  const [base,trim,brass,light]=finishes[style];
  const water=style==='coast', forest=style==='grove', cave=style==='crystal';
  c.save();c.translate(x,y);
  box(c,-3,-3,78,26,ink);box(c,-2,-2,76,24,trim);box(c,-1,-1,74,22,brass);
  c.beginPath();c.rect(0,0,72,20);c.clip();
  const sky=c.createLinearGradient(0,0,0,20);
  sky.addColorStop(0,cave?base:skyline.top);
  sky.addColorStop(1,cave?trim:skyline.horizon);
  c.fillStyle=sky;c.fillRect(0,0,72,20);
  const sun=Math.round(6+60*skyline.progress);
  const high=Math.round(14-11*skyline.elevation);
  c.save();
  c.globalAlpha *= (1-skyline.cloud);
  if(night>.55){
    // Night windows use a readable pixel crescent instead of darkening the
    // daytime sun sprite. The phase is stable per room so revisiting a room
    // never changes its horizon unexpectedly.
    const moonX=12+seed%42;
    box(c,moonX-3,5,7,8,'#fff0bd');
    box(c,moonX-1,4,5,10,'#fff0bd');
    box(c,moonX+1,4,5,2,trim);
    box(c,moonX+2,6,5,6,trim);
    box(c,moonX+1,12,5,2,trim);
    for(let i=0;i<9;i++){
      const sx=(seed*17+i*23)%70+1;
      const sy=2+(seed+i*11)%10;
      box(c,sx,sy,(i%3===0?2:1),1,i%4===0?'#fffbd9':light);
    }
  }else{
    glow(c,sun,high,14,skyline.direct,.68);
    box(c,sun-3,high-3,6,7,'#fffada');box(c,sun-4,high-2,8,5,'#fffada');
  }
  c.restore();
  // Animated glass reflections stay clipped to the pane. They add depth to
  // every district without introducing a second window sprite or changing
  // the placement of the original pixel frames.
  c.save();
  c.globalAlpha = night > .55 ? .18 : .24;
  c.strokeStyle = '#fff8d8';
  c.lineWidth = 1;
  const sweep = (t * 9 + seed) % 92 - 18;
  for (const offset of [0, 27]) {
    c.beginPath();
    c.moveTo(sweep + offset, 1);
    c.lineTo(sweep + offset - 8, 18);
    c.stroke();
  }
  c.globalAlpha = night > .55 ? .16 : .2;
  c.fillStyle = '#fff4bd';
  for (let i = 0; i < 6; i++) {
    const u = (seed + i * 19 + Math.floor(t * 3)) % 70;
    c.fillRect(u, 18 - (i % 3), 5 + (i % 2) * 3, 1);
  }
  c.restore();
  for(let i=0;i<5;i++){
    const u=(i*17+seed+t*2)%84-9;
    box(c,u,2+(i*7)%6,6+i,1,'#fffada8a');
  }
  if(style==='hearth'||forest){
    // Snow line behind the treetops and smoking chalet chimneys.
    for(let i=0;i<72;i++){
      const v=4+Math.floor(Math.abs((i+seed)%29-14)*.72);
      box(c,i,v,1,20-v,v<7?'#fff3db':trim);
      box(c,i,v+4,1,15-v,base);
    }
  }
  if(water){
    const tower=seed%2?7:60;
    box(c,tower-3,11,10,3,ink);box(c,tower,4,4,8,'#fff0c8');
    box(c,tower,7,4,2,'#d95149');box(c,tower-1,3,6,2,ink);
    box(c,tower+1,2,2,2,brass);box(c,tower+4,3,Math.round(7+5*Math.sin(t*2)),1,'#ffec9688');
    box(c,0,12,72,8,base);
    for(let i=0;i<12;i++)box(c,(t*4+seed+i*13)%72,12+i%8,5,1,i%3?trim:brass);
    const ship=(t*4+seed)%92-12;
    box(c,ship,13,11,2,ink);box(c,ship+2,11,6,2,'#fff5cd');box(c,ship+4,8,1,3,ink);
  }else if(cave){
    for(let i=0;i<10;i++){
      const x=i*8-2,depth=4+(i*7+seed)%12;
      for(let j=0;j<7;j++){
        const v=depth-Math.abs(3-j);
        box(c,x+j,0,1,7-v%6,ink);
        box(c,x+j,20-v,1,v,j===2?brass:j<4?light:trim);
      }
      if(Math.sin(t*2+i)>.7){box(c,x+1,19-depth,5,1,'white');box(c,x+3,17-depth,1,5,'white');}
    }
  }else if(style==='hearth'){
    for(let i=0;i<4;i++){
      const x=i*19;
      box(c,x,14,16,6,ink);box(c,x+11,8,2,6,base);
      for(let j=0;j<6;j++)box(c,x+j,14-j,16-2*j,1,j===5?brass:trim);
      box(c,x+4,16,3,3,light);box(c,x+9,16,3,3,brass);
      for(let j=0;j<3;j++)box(c,x+11+Math.sin(j+t),8-(j*3+t*2)%8,3,2,'#fffad991');
    }
  }else if(style==='studio'){
    box(c,0,0,72,20,base);
    for(let i=0;i<72;i+=4)box(c,i,0,1,20,trim);
    for(let i=0;i<20;i+=4)box(c,0,i,72,1,trim);
    for(let i=0;i<72;i++){
      const phase=(i+72-Math.floor(t*13)%24)%24;
      const v=phase===9?3:phase===10?16:phase===11?7:10+Math.sin(phase*.9);
      box(c,i,v,1,2,light);
      if(phase===9||phase===10)box(c,i,Math.min(v,10),1,7,light);
    }
  }else if(forest){
    for(let i=0;i<12;i++){
      const high=4+(seed+i*19)%10;
      const x=6*i;
      box(c,x+2,20-high,2,high,base);
      box(c,x,23-high,6,high-3,i%2?trim:base);
      box(c,x+1,21-high,4,high-3,i%2?trim:base);
      box(c,x+2,20-high,2,2,light);
    }
  }else{
    for(let i=0;i<9;i++){
      const h=4+(i*7+seed)%11;
      box(c,8*i,20-h,8,h,i%2?base:ink);
      for(let j=0;j<h-2;j+=4)box(c,8*i+2,22-h+j,3,2,(i+j+seed)%3?light:brass);
    }
    if(style==='civic'){
      box(c,29,5,15,15,base);box(c,35,0,2,5,brass);
      for(let j=0;j<4;j++)box(c,29+j*2,5-j,15-j*4,1,brass);
      box(c,32,7,9,9,brass);box(c,33,8,7,7,ink);
      box(c,36,9,1,3,light);box(c,36,11,3,1,light);
    }
    if(style==='theatre'){
      for(let j=0;j<10;j++){
        const n=Math.floor(j*.65);
        box(c,0,j,72,1,'#ff8baf22');
        for(const x of [0,72-14+n])box(c,x,j,14-n,1,trim);
      }
      for(let i=0;i<18;i++)box(c,i*4,1,2,2,(Math.floor(t*4)+i)%4?brass:'white');
      for(const x of [0,64]){box(c,x,9,8,11,trim);box(c,x,10,8,2,brass);}
    }
    if(style==='transit'){
      const u=(t*21)%119-42;
      box(c,u,12,42,7,trim);box(c,u,17,42,2,brass);
      for(let j=0;j<6;j++)box(c,u+1+j*7,13,5,3,'#ffffce');
    }
  }
  const weather=currentWeather();
  if (weather==='rain'||weather==='snow') {
    const snow=weather==='snow';
    for(let i=0;i<18;i++){
      const u=(seed+i*23+Math.floor(t*(snow?3:12)))%72;
      const v=(seed+i*17+Math.floor(t*(snow?7:38)))%23-3;
      box(c,u,v,snow?2:1,snow?2:4,snow?'#fffdfa':'#bbdcff9e');
    }
  } else if(weather==='fog'||weather==='clouds') box(c,0,0,72,20,weather==='fog'?'#dce4ef68':'#75849944');
  if(theme==='halloween'||(theme==='christmas'&&!weather))
    drawSeasonalWindow(c,theme,{x:0,y:0,w:72,h:20},t*1000,seed);
  for(const u of [0,24,48]){
    box(c,u,0,2,20,base);box(c,u+2,0,1,20,brass);
    for(let i=0;i<9;i++)box(c,u+6+i,8-i,5,1,'#fffef329');
  }
  c.restore();box(c,x-5,y+21,82,3,ink);box(c,x-4,y+21,80,1,brass);
}

export function architecture(c:C,a:AreaLayout,place:string|undefined,t:number,night:number,occupied:boolean){
  if(a.rect.w<12||a.rect.h<8||a.kind==='corridor'||a.id.endsWith('/scene'))return;
  const w=a.rect.w*TILE,h=a.rect.h*TILE;
  const style=roomStyle(a,place),[base,trim,brass,light]=finishes[style];
  const seed=a.rect.x*7+a.rect.y*13+a.id.length*31+(a.department?.length??0);
  const variant=roomArtVariant(a.id,style);
  c.save();c.translate(a.rect.x*TILE,a.rect.y*TILE);
  const south=a.door&&a.door.y<a.rect.y+5;
  // Wide panes are wall items. Painting an independent backdrop here
  // used to put a second window behind elevators, clocks and door frames.
  if (south && a.door) {
    const x=(a.door.x-a.rect.x)*TILE, span=a.door.w*TILE;
    // Open passages may be two or three tiles wide, even on outdoor lots.
    box(c,x,0,span,32,'#1c20366e');
    for (const u of [x-3,x+span]) {
      box(c,u,0,3,32,ink);
      box(c,u+1,2,1,29,brass);
    }
    box(c,x-3,0,span+6,3,ink);
    box(c,x-2,1,span+4,1,brass);
    box(c,x,30,span,2,trim);
  }
  const fixturePower=occupied?1:0;
  // Keep the lights on the end pilasters wherever a wider frame, clock,
  // lift or shelf already occupies the pendant position.
  for(const x of a.department ? [16,w-18] : []){
    const length=11+seed%9;
    box(c,x,0,2,length,ink);box(c,x-3,length,8,2,ink);
    box(c,x-5,length+2,12,11,base);box(c,x-4,length+3,10,9,brass);
    box(c,x-2,length+3,6,9,occupied?'#fffae2':trim);box(c,x-4,length+13,10,2,ink);
    glow(c,x,length+8,28,brass,.58*fixturePower);
  }
  for(const edge of [0,w-8]){
    box(c,edge,0,8,h,ink);box(c,edge+1,1,6,h-2,base);box(c,edge+2,1,2,h-2,trim);
    for(const v of [3,31,h-22]){
      box(c,edge,v,8,5,ink);box(c,edge+1,v+1,6,3,brass);box(c,edge+2,v+2,4,2,trim);
    }
    const u=edge+4;
    box(c,u-4,13,8,15,ink);box(c,u-3,14,6,12,trim);box(c,u-2,15,4,10,occupied?light:base);
    box(c,u-1,16,2,8,occupied?'#ffffd9':trim);
    glow(c,u,21,24,light,(.25+night*.22+.04*Math.sin(t*2+seed))*fixturePower);
  }
  if(a.door){
    const x=(a.door.x-a.rect.x+a.door.w/2)*TILE,v=south?29:h-12;
    const jamb=a.door.w*TILE/2;
    if(!south) frontWall(c,w,h,x,jamb,base,trim,brass);
    for(const dx of [-jamb-3,jamb+3]){
      box(c,x+dx-3,v-3,6,6,ink);box(c,x+dx-2,v-2,4,4,occupied?'#73ffcb':brass);
      glow(c,x+dx,v,occupied?20:9,occupied?'#4efbce':brass,.38);
    }
  }
  // Fireflies, falling petals, luminous motes or stage lights.
  if(occupied&&(style==='theatre'||style==='studio')){
    for(let i=0;i<2;i++){
      const u=i?w-38:38;
      const end=u+(i?-1:1)*(41+Math.sin(t*.64+seed)*23);
      c.fillStyle=light+'15';c.beginPath();c.moveTo(u,25);c.lineTo(end-22,h-25);c.lineTo(end+22,h-25);c.fill();
      glow(c,end,h-25,24,light,.14);
    }
  }
  if(occupied&&(style==='grove'||style==='crystal'||style==='hearth'||style==='coast')){
    for(let i=0;i<8;i++){
      const k=i*29+seed;
      const u=25+k%(w-58)+7*Math.sin(t*.94+k);
      const v=style==='grove'?32+(t*11+k)%(h-51):54+k%(h-84)+8*Math.cos(t+k);
      c.globalAlpha=.48+.31*Math.sin(t*1.6+k);
      box(c,u,v,3,2,light);box(c,u+1,v-1,1,4,brass);
    }
  }
  // Every room gets a deterministic signature motif. Keep it in the reserved
  // header band so it can never cross furniture, visitors or interaction spots.
  // The room ID still controls the language, accent and density.
  const headerY = south ? Math.max(34, h - 34) : 34;
  c.globalAlpha=.72;
  c.fillStyle=variant.accent;
  const start = variant.flip ? Math.max(18, w - 24 - (variant.density - 1) * 13) : 18;
  for(let i=0;i<variant.density;i++){
    const x=variant.flip ? start + i * 13 : start + i * 13;
    const y = headerY + (i % 2) * 3;
    c.fillRect(x,y,6+(variant.seed%7),2);
    c.fillRect(x+2,y-2,2,1);
  }
  // A small heraldic diamond sits between the header marks. It is intentionally
  // pixel-sized and uses the same accent as the room's deterministic art pack.
  const crestX = Math.round(w / 2);
  c.fillStyle = brass;
  c.fillRect(crestX - 3, headerY + 1, 7, 1);
  c.fillRect(crestX - 2, headerY, 5, 3);
  c.fillStyle = variant.accent;
  c.fillRect(crestX - 1, headerY + 1, 3, 1);
  // Occupied rooms advertise activity in the same header band. The beacon is
  // deliberately tiny so it reads as a status light rather than a new prop.
  if (occupied) {
    const pulse = .38 + .42 * (0.5 + 0.5 * Math.sin(t * 4 + variant.seed));
    c.globalAlpha = pulse;
    c.fillStyle = '#73ffcb';
    const beaconX = variant.flip ? 10 : w - 15;
    c.fillRect(beaconX, headerY - 1, 5, 1);
    c.fillRect(beaconX + 1, headerY - 2, 3, 1);
    c.fillStyle = brass;
    c.fillRect(beaconX + 2, headerY - 1, 1, 1);
  }
  c.globalAlpha=.36;
  c.fillStyle=light;
  c.fillRect(variant.flip?w-12:8, south ? 46 : 34, 4, Math.max(18,h-70));
  c.restore();
}

// A threshold in front of the scenic backdrop leaves the actors and the
// center of the doorway clear. Reduced motion supplies a fixed clock.
export function stageFrame(c:C,w:number,h:number,style:Finish,t:number,occupied:boolean){
  const [base,trim,gold,light]=finishes[style];
  frontWall(c,w,h,w/2,TILE,base,trim,gold);
  for(const x of [0,w-9]){
    box(c,x,0,9,h-16,ink);box(c,x+1,1,7,h-18,base);
    box(c,x+2,1,2,h-18,trim);box(c,x+6,1,1,h-18,gold);
    for(const y of [5,32,h-37]){
      box(c,x,y,9,6,ink);box(c,x+1,y+1,7,3,gold);
    }
    const u=x+4;
    box(c,x+2,14,5,14,occupied?light:trim);
    if(occupied) glow(c,u,21,30,light,.4+Math.sin(t*1.5)*.08);
  }
  for(const x of [13,w-53]){
    box(c,x,h-21,40,4,base);box(c,x,h-21,40,1,gold);
    for(let i=0;i<5;i++){
      const u=x+3+i*8;
      box(c,u,h-20,3,2,occupied?light:trim);
      if(occupied) glow(c,u,h-19,9,light,.25+.18*Math.cos(t*2-i));
    }
  }
}

function frontWall(c:C,w:number,h:number,x:number,jamb:number,base:string,trim:string,brass:string) {
  // Front elevation in section. Keep the centre clear for actors.
  for (const [left,span] of [[8,x-jamb-8],[x+jamb,w-8-x-jamb]]) {
    box(c,left,h-16,span,16,ink);
    box(c,left,h-14,span,12,base);
    box(c,left,h-14,span,1,brass);
    for(let u=left+4;u<left+span-10;u+=16) {
      box(c,u,h-11,11,7,trim);
      box(c,u+1,h-10,9,5,base);
    }
    box(c,left,h-3,span,1,trim);
  }
  for(const u of [x-jamb-6,x+jamb]){
    box(c,u,h-21,6,21,ink);box(c,u+1,h-19,4,17,trim);
    box(c,u+1,h-19,4,2,brass);box(c,u+1,h-5,4,2,brass);
  }
  box(c,x-jamb,h-2,2*jamb,2,brass);
}

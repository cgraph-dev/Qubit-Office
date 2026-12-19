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
      for(let n=-18;n<=18;n+=6)box(c,x+n-1,v+5,3,2,gold);
    }
  }
  c.restore();
}

// Small scenic friezes use the room's clock. Night illuminates an independent
// layer of windows, and each district has a different horizon and moving subject.
export function vista(c:C,x:number,y:number,style:Finish,t:number,night:number,seed:number){
  const [base,trim,brass,light]=finishes[style];
  const water=style==='coast', forest=style==='grove', cave=style==='crystal';
  c.save();c.translate(x,y);
  box(c,-3,-3,78,26,ink);box(c,-2,-2,76,24,trim);box(c,-1,-1,74,22,brass);
  c.beginPath();c.rect(0,0,72,20);c.clip();
  const sky=c.createLinearGradient(0,0,0,20);
  sky.addColorStop(0,night>.55||cave?base:water?'#b76486':forest?'#498b9b':'#6960a4');
  sky.addColorStop(1,night>.55||cave?trim:water?'#ffcd70':forest?'#f7eaa0':'#ffb691');
  c.fillStyle=sky;c.fillRect(0,0,72,20);
  const sun=12+seed%42;
  box(c,sun-3,5,6,8,brass);box(c,sun-4,6,8,6,brass);
  if(night>.55)box(c,sun-1,4,6,6,base);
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
  // Gradium-inspired room depth pass. The canvas remains pixel-art, but every
  // room now has a ceiling rail, a material-specific floor grid and one
  // deterministic focal work zone. These are painted behind the existing
  // furniture so collision, seats and character silhouettes stay untouched.
  const pulse = .5 + .5 * Math.sin(t * (style === 'crystal' ? .72 : 1.2) + variant.seed);
  const edge = variant.accent;
  c.save();
  c.globalAlpha = .24;
  c.fillStyle = base;
  c.fillRect(7, 7, w - 14, Math.max(12, h * .12));
  c.globalAlpha = .72;
  c.fillStyle = edge;
  c.fillRect(9, 8, w - 18, 2);
  c.fillStyle = trim;
  for (let x = 14; x < w - 12; x += 16 + (variant.seed % 7)) c.fillRect(x, 12, 7, 2);
  c.globalAlpha = .32;
  c.fillStyle = light;
  for (let y = 33; y < h - 24; y += 18) {
    const inset = Math.min(20, Math.round((y - 33) * .06));
    c.fillRect(10 + inset, y, Math.max(1, w - 20 - inset * 2), 1);
  }
  c.restore();

  // The focal zone is intentionally different per art pack. It gives each
  // room a readable purpose at a glance even when its furniture is small.
  const fx = Math.round(w * (.5 + (variant.flip ? .08 : -.08)));
  const fy = Math.round(h * .56);
  const zoneW = Math.min(104, Math.max(54, Math.round(w * .34)));
  c.save();
  c.globalAlpha = .34;
  c.fillStyle = edge;
  c.fillRect(fx - zoneW / 2, fy - 16, zoneW, 2);
  c.fillRect(fx - zoneW / 2, fy + 18, zoneW, 2);
  c.globalAlpha = .18;
  c.fillStyle = light;
  c.fillRect(fx - zoneW / 2 + 5, fy - 11, zoneW - 10, 28);
  c.globalAlpha = .75;
  c.fillStyle = edge;
  switch (style) {
    case 'studio':
      c.fillRect(fx - 22, fy - 7, 44, 13);
      c.fillStyle = light;
      c.fillRect(fx - 17, fy - 4, 9, 3); c.fillRect(fx - 4, fy - 4, 13, 3); c.fillRect(fx + 12, fy - 4, 5, 3);
      break;
    case 'civic':
      c.fillRect(fx - 24, fy - 4, 48, 8);
      c.fillStyle = brass; c.fillRect(fx - 15, fy - 2, 30, 2);
      break;
    case 'theatre':
      c.fillRect(fx - 25, fy + 3, 50, 4);
      c.fillStyle = brass; c.fillRect(fx - 19, fy - 8, 38, 2);
      break;
    case 'coast':
      c.fillRect(fx - 20, fy - 3, 40, 7);
      c.fillStyle = light; c.fillRect(fx - 15, fy - 1, 30, 2);
      break;
    case 'grove':
      c.fillRect(fx - 15, fy - 3, 30, 6);
      c.fillStyle = light; c.fillRect(fx - 7, fy - 12, 14, 7);
      break;
    case 'crystal':
      c.fillRect(fx - 17, fy - 5, 34, 10);
      c.fillStyle = light; c.fillRect(fx - 4, fy - 12, 8, 7); c.fillRect(fx - 1, fy - 17, 2, 5);
      break;
    case 'transit':
      c.fillRect(fx - 24, fy - 3, 48, 6);
      c.fillStyle = brass; for (let i = -18; i <= 18; i += 9) c.fillRect(fx + i, fy - 1, 5, 2);
      break;
    case 'hearth':
      c.fillRect(fx - 18, fy - 4, 36, 8);
      c.fillStyle = light; c.fillRect(fx - 10, fy - 2, 20, 2);
      break;
  }
  c.globalAlpha = .18 + pulse * .16;
  glow(c, fx, fy - 8, Math.min(38, zoneW / 2), light, 1);
  c.restore();
  const south=a.door&&a.door.y<a.rect.y+5;
  if(!south){
    // Transom above the main work surface. Keep the elevator bay clear.
    const lobby=a.kind==='reception';
    const width=lobby?98:144;
    c.save();
    c.translate(lobby?w-122:(w-width)/2,-5);
    c.scale(width/72,1.8);
    vista(c,0,0,style,t,night,seed);
    c.restore();
    // Folded fabric valance and staggered brass curtain ties.
    for(const x of lobby?[w-128,w-31]:[w/2-81,w/2+68]){
      box(c,x,-8,14,44,ink);box(c,x+1,-7,12,42,base);
      box(c,x+2,-7,4,42,trim);box(c,x+9,-7,2,42,trim);
      box(c,x,20,14,4,brass);box(c,x+6,21,3,11,brass);
    }
  }else{
    // Recessed bays on either side of the entrance.
    for(const x of [13,w-93]){
      box(c,x,2,80,27,base);box(c,x,1,80,2,brass);
      box(c,x,26,80,4,ink);box(c,x,26,80,1,brass);
      vista(c,x+4,4,style,t,night,seed+x);
    }
  }
  for(const x of [16,w-18]){
    const length=11+seed%9;
    box(c,x,0,2,length,ink);box(c,x-3,length,8,2,ink);
    box(c,x-5,length+2,12,11,base);box(c,x-4,length+3,10,9,brass);
    box(c,x-2,length+3,6,9,'#fffae2');box(c,x-4,length+13,10,2,ink);
    glow(c,x,length+8,28,brass,.58);
  }
  for(const edge of [0,w-8]){
    box(c,edge,0,8,h,ink);box(c,edge+1,1,6,h-2,base);box(c,edge+2,1,2,h-2,trim);
    for(const v of [3,31,h-22]){
      box(c,edge,v,8,5,ink);box(c,edge+1,v+1,6,3,brass);box(c,edge+2,v+2,4,2,trim);
    }
    const u=edge+4;
    box(c,u-4,13,8,15,ink);box(c,u-3,14,6,12,trim);box(c,u-2,15,4,10,light);
    box(c,u-1,16,2,8,'#ffffd9');
    glow(c,u,21,24,light,.25+night*.22+.04*Math.sin(t*2+seed));
  }
  if(a.door){
    const x=(a.door.x-a.rect.x+a.door.w/2)*TILE,v=south?29:h-12;
    for(const dx of [-21,21]){
      box(c,x+dx-3,v-3,6,6,ink);box(c,x+dx-2,v-2,4,4,occupied?'#73ffcb':brass);
      glow(c,x+dx,v,occupied?20:9,occupied?'#4efbce':brass,.38);
    }
  }
  // Fireflies, falling petals, luminous motes or stage lights.
  if(style==='theatre'||style==='studio'){
    for(let i=0;i<2;i++){
      const u=i?w-38:38;
      const end=u+(i?-1:1)*(41+Math.sin(t*.64+seed)*23);
      c.fillStyle=light+'15';c.beginPath();c.moveTo(u,25);c.lineTo(end-22,h-25);c.lineTo(end+22,h-25);c.fill();
      glow(c,end,h-25,24,light,.14);
    }
  }
  if(style==='grove'||style==='crystal'||style==='hearth'||style==='coast'){
    for(let i=0;i<8;i++){
      const k=i*29+seed;
      const u=25+k%(w-58)+7*Math.sin(t*.94+k);
      const v=style==='grove'?32+(t*11+k)%(h-51):54+k%(h-84)+8*Math.cos(t+k);
      c.globalAlpha=.48+.31*Math.sin(t*1.6+k);
      box(c,u,v,3,2,light);box(c,u+1,v-1,1,4,brass);
    }
  }
  // Every room gets a deterministic signature motif. This is deliberately tied
  // to the room ID, so two rooms in one district keep the same language while
  // receiving different accents, density and furniture emphasis.
  c.globalAlpha=.72;
  c.fillStyle=variant.accent;
  const motifY=38+(variant.seed%(Math.max(1,h-76)));
  for(let i=0;i<variant.density;i++){
    const x=variant.flip?Math.max(16,w-24-i*13):16+i*13;
    c.fillRect(x,motifY+(i%2)*3,6+(variant.seed%7),2);
  }
  c.globalAlpha=.36;
  c.fillStyle=light;
  c.fillRect(variant.flip?w-12:8,34,4,Math.max(18,h-70));
  c.restore();
}

/**
 * Full room shell used by the replacement presentation pipeline. It is an
 * opaque, pseudo-isometric floor and wall set painted before furniture and
 * characters. The old tile floor remains underneath as a collision-safe
 * fallback, while this pass supplies the visible room identity.
 */
export function isometricRoomShell(c:C,a:AreaLayout,place:string|undefined,t:number,night:number){
  if(a.kind==='corridor'){
    const w=a.rect.w*TILE,h=a.rect.h*TILE;
    c.save();c.translate(a.rect.x*TILE,a.rect.y*TILE);
    c.fillStyle='#101b35';c.fillRect(0,0,w,h);
    c.fillStyle='#1f4160';c.fillRect(0,4,w,h-8);
    c.fillStyle='#55e2e4';c.globalAlpha=.6;c.fillRect(0,5, w,2);c.fillRect(0,h-7,w,2);
    c.globalAlpha=.35;c.fillStyle='#d9bb78';c.fillRect(0,h*.48,w,3);
    for(let x=10;x<w;x+=24){c.fillStyle='#73f4ec';c.globalAlpha=.38;c.fillRect(x,10,3,h-20);c.fillStyle='#f7d779';c.globalAlpha=.65;c.fillRect(x+4,h*.48-3,10,2);}
    c.globalAlpha=.2;c.fillStyle='#b9ffff';for(let y=16;y<h-12;y+=18)c.fillRect(0,y,w,1);
    c.restore();return;
  }
  if(a.id.endsWith('/scene')||a.rect.w<12||a.rect.h<8)return;
  const w=a.rect.w*TILE,h=a.rect.h*TILE;
  const style=roomStyle(a,place),[base,trim,brass,light]=finishes[style];
  const variant=roomArtVariant(a.id,style);
  const seed=variant.seed;
  c.save(); c.translate(a.rect.x*TILE,a.rect.y*TILE);
  const inset=5, top=8, bottom=h-7;
  c.fillStyle='#100d24'; c.globalAlpha=.92; c.fillRect(inset,top,w-inset*2,bottom-top);
  c.globalAlpha=.95;
  // Two receding side walls create the reference's compact isometric read.
  c.fillStyle=base;
  c.beginPath(); c.moveTo(inset,top); c.lineTo(w*.22,top+18); c.lineTo(w*.22,bottom-18); c.lineTo(inset,bottom); c.closePath(); c.fill();
  c.fillStyle=trim;
  c.beginPath(); c.moveTo(w-inset,top); c.lineTo(w*.78,top+18); c.lineTo(w*.78,bottom-18); c.lineTo(w-inset,bottom); c.closePath(); c.fill();
  // The working floor is a skewed stage with a material-specific border.
  c.fillStyle=brass;
  c.beginPath(); c.moveTo(w*.22,top+18); c.lineTo(w*.78,top+18); c.lineTo(w*.88,bottom-18); c.lineTo(w*.12,bottom-18); c.closePath(); c.fill();
  c.fillStyle=style==='studio'||style==='crystal'?'#17254b':style==='hearth'?'#5c2e38':style==='grove'?'#234a3b':'#173e50';
  c.beginPath(); c.moveTo(w*.24,top+21); c.lineTo(w*.76,top+21); c.lineTo(w*.84,bottom-21); c.lineTo(w*.16,bottom-21); c.closePath(); c.fill();
  c.globalAlpha=.38; c.strokeStyle=light; c.lineWidth=1;
  for(let i=0;i<6;i++){
    const u=(i+1)/7;
    c.beginPath(); c.moveTo(w*(.24+.52*u),top+21); c.lineTo(w*(.16+.68*u),bottom-21); c.stroke();
  }
  for(let i=1;i<5;i++){
    const u=i/5, y=top+21+(bottom-top-42)*u;
    c.beginPath(); c.moveTo(w*(.24-.08*u),y); c.lineTo(w*(.76+.08*u),y); c.stroke();
  }
  c.globalAlpha=.8; c.fillStyle=light;
  const railY=top+3;
  c.fillRect(inset+3,railY,w-inset*2-6,2);
  for(let x=inset+12;x<w-inset-8;x+=18+(seed%5))c.fillRect(x,railY+4,6,2);
  // A single overhead key light anchors the room without hiding agents.
  const lx=variant.flip?w*.68:w*.32, ly=top+22;
  const glow=c.createRadialGradient(lx,ly,0,lx,ly,Math.min(70,w*.32));
  glow.addColorStop(0,light+'7c'); glow.addColorStop(1,light+'00');
  c.globalAlpha=.35+.12*Math.sin(t*.8+seed); c.fillStyle=glow; c.fillRect(0,0,w,h);
  c.globalAlpha=.95; c.fillStyle=brass; c.fillRect(lx-8,ly-2,16,3); c.fillStyle=light; c.fillRect(lx-3,ly+2,6,3);
  c.restore();
}

// A threshold in front of the scenic backdrop leaves the actors and the
// center of the doorway clear. Reduced motion supplies a fixed clock.
export function stageFrame(c:C,w:number,h:number,style:Finish,t:number){
  const [base,trim,gold,light]=finishes[style];
  for(const x of [0,w-9]){
    box(c,x,0,9,h-16,ink);box(c,x+1,1,7,h-18,base);
    box(c,x+2,1,2,h-18,trim);box(c,x+6,1,1,h-18,gold);
    for(const y of [5,32,h-37]){
      box(c,x,y,9,6,ink);box(c,x+1,y+1,7,3,gold);
    }
    const u=x+4;
    box(c,x+2,14,5,14,light);
    glow(c,u,21,30,light,.4+Math.sin(t*1.5)*.08);
  }
  for(const x of [13,w-53]){
    box(c,x,h-21,40,4,base);box(c,x,h-21,40,1,gold);
    for(let i=0;i<5;i++){
      const u=x+3+i*8;
      box(c,u,h-20,3,2,light);
      glow(c,u,h-19,9,light,.25+.18*Math.cos(t*2-i));
    }
  }
}

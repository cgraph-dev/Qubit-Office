import { elevationTarget } from '../../art/town/cityScale';
import { lanternDome } from '../../art/town/roofForms';
import {districts} from './districtRoofs';
import { roofFixture, officeReturn, returnWall, streetJoin, roofPlane } from './blockDepth';
import type { Lot } from '../../world/town/catalog';
import { planBlocks } from '../../art/town/blocks';
import { facadeHeight, groundPitch } from '../../art/town/projection';
import { cutPane, recessedSash } from './windows';

// Each elevation is a section through its own street block. The skyline
// and the projected light exclusions both follow the same staggered roofs.
type Wing = [left:number,right:number,extra:number,bays:number];
type Block = {stone:string; metal:string; accent:string; wings:Wing[]};
const blocks: Record<string,Block> = {
  ...districts,
  tower: {stone:'#c8e3f2',metal:'#23457e',accent:'#50e3fa',wings:[[0,28,70,3],[28,78,150,4],[78,100,77,2]]},
  exchange:{stone:'#f7d8ac',metal:'#2c446c',accent:'#ffba65',wings:[[3,34,12,3],[34,71,23,4],[71,97,9,2]]},
  brokerage:{stone:'#c5d6da',metal:'#225769',accent:'#8af3d2',wings:[[1,61,27,4],[61,100,20,3]]},
  tech:{stone:'#d0e7f2',metal:'#275183',accent:'#67dfff',wings:[[1,37,30,3],[37,84,71,4],[84,100,43,2]]},
  market:{stone:'#eda769',metal:'#813f38',accent:'#ffe596',wings:[[1,27,6,2],[27,73,19,4],[73,99,9,2]]},
  arcade:{stone:'#ed9c94',metal:'#4a325f',accent:'#fa7bbc',wings:[[3,38,22,2],[38,99,15,4]]},
};
export const frontagePalette = (id:string) => blocks[id];
export const roofSection=(id:string)=>blocks[id]?.wings;
// Project each wing separately. A kerb behind a step in the skyline
// can host a fixture even when the adjoining tower hides its own kerb.
export function projectedWings(doors:Record<string,Lot>){
  return planBlocks(doors).flatMap(({id,span,facade})=>{
    const wings=roofSection(id);
    if(!wings)return [];
    const h=facadeHeight(id,doors);
    return wings.map(([a,b,rise])=>({
      left:facade.left+span*a/100-4,right:facade.left+span*b/100+4,
      top:facade.base-(h+rise+3)/groundPitch,bottom:facade.base,
    }));
  });
}
export function cityRise(id:string) {
  return blocks[id] ? Math.max(...blocks[id].wings.map(w=>w[2])) : 0;
}
// Camera and inspection sprite share the same elevation above the sill.
export function inspectionHeight(id:string, facade:number) {
  // Reserve camera headroom on explicit navigation without rescaling art.
  const normal = facade + cityRise(id);
  return id === 'tower' ? Math.max(normal, elevationTarget(id) ?? normal) : normal;
}
export function behindUpperFloors(id:string,cx:number,base:number,w:number,h:number,p:{x:number;y:number}){
  const dy=(base-p.y/2)*groundPitch;
  // Check the actual wing behind the head and shoulders. The narrow
  // crown should never collapse for somebody beside its lower terraces.
  if (dy <= h-21) return false;
  const dx=p.x-2*cx;
  return blocks[id]?.wings.some(([left,right,extra]) =>
    dx >= (left-50)*w/50-12 && dx <= (right-50)*w/50+12 && dy<h+extra+8
  ) ?? false;
}
export function streetCutout(id:string,cx:number,base:number,w:number,h:number,rise:number){
  const path=new Path2D();
  path.rect(-10000,-10000,30000,30000);
  for(const [a,b,e] of blocks[id].wings){
    const high=h+e*rise/cityRise(id)-6;
    path.rect(2*cx+(a-50)*w/50,2*(base-high/groundPitch),(b-a)*w/50,2*(high-20)/groundPitch);
  }
  return path;
}

// Keep rear edges parallel across the block. The usable deck depth is
// the outside return, even where an interior wing spans many window bays.
export function commercialJoin(w:number, h:number, a:number, b:number, roof:number, nextRoof?:number){
  const edge=nextRoof===undefined?w*.98:w*b/100;
  return streetJoin(w*a/100,edge,edge+w*.04,roof,h-2,nextRoof);
}

// Reserve both corner posts before dividing the clear wall. HQ's
// lantern ribs and the exchange's stone piers occupy the full height.
export function commercialBays(id:string,a:number,d:number,count:number,e:number){
  const inset=id==='tower'&&a===28?5:id==='exchange'?4:e>40?3.7:3;
  const pier=id==='exchange'?2:1;
  const bay=(d-2*inset)/count;
  // Reserve a shared central web between the two opposing reveals.
  return {inset,pier,bay,lip:Math.min(.7,pier*.4)};
}

export function exchangeCrown(face:number) {
  const half=face/2;
  const radius=Math.min(6,half*.42);
  return {half,radius,steps:Math.ceil(radius+3)};
}

// Upper floors are above the local origin. Every clearance is relative
// to the actual roof, never to the ground-floor coordinate zero.
export function glazingHead(id:string,a:number,y:number,roof:number,rise:number){
  const clearance=id==='arcade'&&a===3?32:
    rise&&((id==='tower'&&a===28)||(id==='tech'&&a===37))?27:
    id==='exchange'&&a===34?9:1;
  return Math.max(y+1,roof+clearance);
}

// The solid sign bay is exactly the strip reserved by glazingHead.
export function crownBadge(left:number,face:number,roof:number){
  return {mid:left+face/2,cy:roof+14.5,radius:Math.min(11.25,(face-5)/2)};
}

function plantRoom(x:number, roof:number, face:number, run:number, lift:number){
  const width=Math.floor(face*.46);
  const left=x+1.5+run*.2;
  const base=roof-lift*.2;
  const join=streetJoin(left,left+width,left+width+run*.65,base-5,base);
  return {left,base,width,join};
}

export function metropolis(c:CanvasRenderingContext2D,id:string,w:number,h:number,rise:number){
  const block=blocks[id];
  if(!block || districts[id])return false;
  const {stone,metal,accent,wings}=block;
  const ink='#19213f',lit='#fff4d6';
  const r=(x:number,y:number,width:number,height:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  };
  c.save();
  c.scale(100/w,100/h);
  const lobby=h-32;
  const bayHeight: Record<string,number>={exchange:20,market:16,tech:11,brokerage:12,arcade:19,tower:15};
  const disc=(x:number,y:number,d:number,color:string)=>{
    c.fillStyle=color;
    c.beginPath();
    c.arc(x,y,d,0,Math.PI*2);
    c.fill();
  };
  for(const [index,[a,b,e,count]] of wings.entries()){
    const x=w*a/100, top=-e*rise/cityRise(id);
    const neighbor=wings[index+1];
    const roof=Math.min(top+7,lobby-5);
    const join=commercialJoin(w,h,a,b,roof,neighbor && Math.min(7-neighbor[2]*rise/cityRise(id),lobby-5));
    const {face:d,run:depth,exposed,lift}=join;
    const floors=Math.max(1,Math.round((lobby-roof-3)/bayHeight[id]));
    const pitch=(lobby-roof-3)/floors;
    const {inset,pier,bay,lip}=commercialBays(id,a,d,count,e);
    const terrace = (id==='tower' && a!==28) || (id==='brokerage' && a===61) ||
      (id==='tech' && a===1);
    const hasPlanter=(j:number)=>terrace && pitch>=9 && rise>0 && j>=1 && (floors-1-j)%3===0;
    if(exposed){
      if(neighbor)r(x+d,roof+exposed-lift,depth,lift,metal);
      officeReturn(c,x+d,roof,join,pitch,floors,metal,stone,accent);
    }
    r(x,roof,d,h-roof-2,ink);
    roofPlane(c,x,roof,join,metal,stone,id==='brokerage'||id==='arcade'||id==='market');
    // Seat the mechanical room on the deck. Its shadow, cap and
    // service grille share the same local datum as the warning light.
    if(id==='arcade' && e===cityRise(id)){
      // The marquee fins sit in a single channel behind the front coping.
      const rail=x+depth*.28+1;
      r(rail,roof-2,d-2,2,ink);
      for(let j=0;j<7;j++){
        const step=[3,5,4,7,4,5,3][j];
        const u=rail+(d-2)*(j+.5)/7;
        r(u-1.25,roof-step-1,2.5,step,ink);
        r(u-.75,roof-step,1.5,step-1,j%2?'#55cbda':accent);
        r(u-.75,roof-step,1.5,.65,lit);
      }
      r(rail,roof-.8,d-2,.6,accent);
    }else if(d>18 && e===cityRise(id) && id!=='market' && id!=='tower' && id!=='exchange'){
      const {left:u,base:v,width:span,join:room}=plantRoom(x,roof,d,depth,lift);
      r(u,v-.6,span+room.run,.65,'#131d35a0');
      returnWall(c,u+span,v-5,v,room.run,room.lift,stone,5);
      roofPlane(c,u,v-5,room,metal,stone);
      r(u,v-5,span,5,ink);
      r(u+.5,v-4.5,span-1,4,metal);
      r(u+.5,v-4.5,span-1,.55,accent);
      for(let j=1;j<span-1;j+=1.75){
        r(u+j,v-3.4,1,2.3,'#18273f');
        r(u+j,v-3.4,.5,2,'#90c1d9');
      }
      if(e>60){
        r(u+2,v-9,1,4,ink);
        r(u+1,v-9,3,1.4,'#ff746f');
      }
    }
    r(x+1,roof,d-2,h-3-roof,metal);
    r(x+1,roof,d-2,1.3,lit);
    r(x+1,roof+2,d-2,1,accent);
    for(let j=0;pitch>4 && j<floors;j++){
      const y=roof+3+j*pitch;
      // The crown occupies whole bays. Registering live glass here would
      // repaint rooms over the Q and atom after the sprite is composited.
      const head=glazingHead(id,a,y,roof,rise);
      const sill=y+pitch-(hasPlanter(j+1)?6:2);
      if(sill-head<4)continue;
      r(x+1,y,d-2,pitch-1,ink);
      for(let i=0;i<count;i++){
        const u=x+inset+pier/2+i*bay;
        const warm=(j*19+i*7+a)%9<2;
        recessedSash(c,u,head,bay-pier,sill-head,warm,stone,lip,j!==floors-1);
        if(i>0){
          r(u-pier+lip,head,pier-2*lip,sill-head,metal);
        }
      }
      r(x+1,y+pitch-1.25,d-2,1.25,metal);
      r(x+1,y+pitch-1,d-2,.6,j%3===2?stone:'#8aa2c3');
    }
    for(const u of [x+1,x+d-3]){
      r(u,roof+1,2,lobby-roof,stone);
      r(u,roof+1,.65,lobby-roof,lit);
    }
    r(x+d-3,roof+1,3,h-roof-4,'#18204266');
    if(e>40)r(x+3,roof+3,.7,lobby-roof-4,accent);
    if(id==='exchange'){
      for(let i=0;i<=count;i++){
        const u=x+inset+i*bay;
        r(u-1,roof+2,2,lobby-roof-2,stone);
        r(u-1,roof+2,.65,lobby-roof-2,lit);
        r(u-1.6,roof+2,3.2,2,accent);
      }
    }
    // Recessed sky gardens at mechanical floors. Use full bay spans so the
    // concrete edge turns with the glazing and leaves the crown uninterrupted.
    if(hasPlanter(floors-1)){
      for(let j=floors-1;j>=1;j-=3){
        const y=roof+3+j*pitch;
        r(x+1,y,d-2,3,'#10223373');
        r(x,y-1,d,2,ink);
        r(x+1,y-2,d-2,1.4,stone);
        r(x+1,y-.6,d-2,.5,accent);
        for(let i=3;i<d-3;i+=2){
          const leaf=1.5+(i*7+j)%4*.65;
          r(x+i,y-2-leaf,2,leaf,'#133b49');
          r(x+i-.6,y-2-leaf,1.8,leaf-1,'#329071');
          r(x+i-.6,y-2-leaf,1.2,1,'#bcd56c');
        }
        for(let i=2;i<d-1;i+=5)r(x+i,y-5,.55,3,metal);
        r(x+1,y-5,d-2,.55,lit);
      }
    }
    // Raised parapets and roof gardens step down into the lower streets.
    if(d>22 && e<cityRise(id) && id!=='market'){
      const bed=x+depth*.3+1;
      const rail=roof-lift*.3;
      roofFixture(c,bed,rail,d-2,2,depth*.55,metal,stone);
      for(let j=1;j<d-4;j+=2){
        const u=bed+j, height=2+(j*7%5)*.6;
        r(u-.5,rail-height-1,2.5,height,'#18444b');
        r(u,rail-height-1,1.5,height-.7,'#3d8367');
        r(u-.5,rail-height-1,1.5,.7,'#a8cd74');
        if(j%3===0)r(u+.8,rail-height,1,1,id==='arcade'?'#ff8eb2':'#ffe19e');
      }
      r(bed,rail-1.5,d-2,1,metal);
      r(bed,rail-1.5,d-2,.45,stone);
    }
    if(rise && ((id==='tower' && a===28)||(id==='tech' && a===37))){
      const {mid,cy,radius}=crownBadge(x,d,roof);
      const rim=id==='tech'?stone:'#ffce77';
      const inset=id==='tech'?2:5;
      r(x+inset,roof+3,d-inset*2,24,ink);
      const metalFace=c.createLinearGradient(x,roof+3,x+d,roof+27);
      metalFace.addColorStop(0,'#366485');
      metalFace.addColorStop(.52,'#172e50');
      metalFace.addColorStop(1,'#0f203b');
      c.fillStyle=metalFace;c.fillRect(x+inset+.6,roof+3.6,d-inset*2-1.2,22.4);
      for(const side of [-1,1]){
        const end=mid+side*(d/2-inset-1.5);
        for(let i=0;i<4;i++){
          const start=mid+side*(radius+1);
          if((end-start)*side>0)r(start,cy-4+i*2.5,end-start,.65,i===1?rim:'#517797');
        }
        for(const y of [roof+5,roof+24])disc(end,y,.55,rim);
      }
      r(x+inset,roof+25.8,d-2*inset,.65,rim);
    }
    if(id==='tower' && a===28 && rise){
      for(const u of [x+3,x+d-5]){
        r(u,roof-5,2,lobby-roof+4,ink);
        r(u,roof-5,.9,lobby-roof+4,accent);
      }
      const {mid,cy,radius:badge}=crownBadge(x,d,roof);
      // A folded lantern crown and a luminous central spine distinguish HQ
      // at overview scale without relying on the floating label.
      const cap=roof-lift*.35;
      const half=d*.435;
      r(mid-half,cap,2*half,roof-cap+1,ink);
      r(mid-half+1,cap+.7,2*half-2,roof-cap,metal);
      // Continuous glazing bars meet the ridge and eaves even at fractional zoom.
      c.save();
      c.translate(mid,cap);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        c.beginPath();c.moveTo(0,-12);c.lineTo(4,-12);c.lineTo(half,0);c.lineTo(0,0);c.closePath();
        const glass=c.createLinearGradient(0,-12,0,0);
        glass.addColorStop(0,side<0?'#84d2e7':'#366b94');
        glass.addColorStop(.6,side<0?'#357da6':'#223f68');
        glass.addColorStop(1,'#172a49');
        c.fillStyle=glass;c.fill();
        c.strokeStyle=ink;c.lineWidth=.85;c.stroke();c.clip();
        for(let i=1;i<5;i++){
          r(0,-12+i*2.4,half,.55,'#0e203c');
          r(0,-11.45+i*2.4,half,.28,'#b8faff77');
        }
        for(const portion of [.33,.67,1]){
          c.beginPath();c.moveTo(4*portion,-12);c.lineTo(half*portion,0);
          c.lineWidth=1.2;c.strokeStyle=ink;c.stroke();
          c.lineWidth=.55;c.strokeStyle=side<0?lit:stone;c.stroke();
        }
        c.restore();
      }
      r(-.7,-12,1.4,12,accent);
      c.restore();
      r(mid-half,cap,2*half,1.4,ink);
      r(mid-half+1,cap,2*half-2,.55,stone);
      r(mid-4,cap-13,8,1.5,ink);
      r(mid-3,cap-13,6,.6,lit);
      for(let i=0;i<5;i++){
        const size=badge*1.055-i*.75;
        c.fillStyle=[ink,'#fdcb70',ink,'#246886',ink][i];
        c.beginPath();
        for(let j=0;j<8;j++){
          const phase=(j+.5)*Math.PI/4;
          c.lineTo(mid+size*Math.cos(phase),cy+size*Math.sin(phase));
        }
        c.fill();
      }
      disc(mid,cy+.6,7.1,'#09142b');
      disc(mid,cy,6.8,lit);
      disc(mid,cy+.35,6.55,accent);
      disc(mid,cy,4,ink);
      c.save();c.translate(mid+2,cy+2);c.rotate(Math.PI/4);
      r(0,-1.65,8,3.3,ink);r(0,-1.2,7.6,2.4,'#ffd57b');r(0,-1.2,7,.6,lit);
      c.restore();
    }
    if(id==='exchange' && a===34){
      const {half,radius,steps}=exchangeCrown(d);
      const mid=x+half,cy=roof+2;
      for(let j=1;j<=steps;j++){
        const span=half*j/steps;
        const y=cy-steps+j;
        r(mid-span,y,2*span,1.05,ink);
        // The reveal must clear the full tread, even on a wide wing.
        const tread=half/steps;
        const inner=span-tread-.45;
        if(inner>0){
          r(mid-inner,y,2*inner,1.05,stone);
          r(mid-inner,y,.7,1.05,lit);
          r(mid+inner-.75,y,.75,1.05,accent);
        }
      }
      r(x,cy+1,d,.75,metal);
      disc(mid,cy,radius,ink);
      disc(mid,cy,radius*.84,accent);
      disc(mid,cy,radius*.7,lit);
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6;
        disc(mid+radius*.59*Math.cos(a),cy+radius*.59*Math.sin(a),k%3?.14:.24,metal);
      }
      r(mid-.3,cy-radius*.48,.6,radius*.48,ink);
      r(mid-radius*.35,cy-.3,radius*.35,.6,ink);
      disc(mid,cy,.5,ink);
    }
    if(id==='market' && a===27){
      // Glazed market lantern with a closed crown and copper flashing.
      const mid=x+d/2;
      // Replace the standard flat coping with a single sill over the shop bays.
      r(x+1,roof,d-2,3,metal);
      lanternDome(c,mid,roof,d,12,'#b1f1e4','#28868b','#173657',accent,count*2);
    }
    if(id==='arcade' && a===3){
      r(x+3,roof+5,d-6,26,ink);
      r(x+4,roof+6,d-8,24,accent);
      r(x+5,roof+7,d-10,22,metal);
      const sprite=['001000100','000101000','001111100','011111110','110111011','111111111','101000101','000101000'];
      sprite.forEach((row,j)=>[...row].forEach((v,i)=>{
        if(v==='1')r(x+d/2-8+i*1.8,roof+11+j*1.8,1.8,1.8,j<5?lit:accent);
      }));
    }
    if(id==='tech' && a===37 && rise){
      const {mid,cy,radius:badge}=crownBadge(x,d,roof);
      disc(mid,cy+.6,badge,ink);
      disc(mid,cy,badge,'#6796af');
      disc(mid,cy,badge-.45,ink);
      disc(mid,cy,badge-1,'#254667');
      disc(mid,cy,badge-1.5,'#132641');
      disc(mid,cy,3.1,'#30698f');
      disc(mid,cy,2.45,accent);
      disc(mid-.6,cy-.8,.85,lit);
      c.strokeStyle=accent;
      c.lineWidth=.85;
      for(let i=0;i<3;i++){
        c.beginPath();
        c.ellipse(mid,cy,9,3.8,i*Math.PI/3,0,Math.PI*2);
        c.stroke();
      }
    }
  }
  // Continuous shopfront below the independently stepped office slabs.
  r(.02*w,lobby,.96*w,30,ink);
  r(.03*w,lobby+1,.94*w,28,metal);
  r(.02*w,lobby,.96*w,1.2,stone);
  r(.03*w,lobby+2,.94*w,.8,accent);
  for(const u of [w*.05,w*.7]){
    const width=w*.25;
    r(u,lobby+7,width,21,ink);
    if(id==='tower') cutPane(c,u+2.35,lobby+14,width-4.7,11,true,true);
    else if(id==='tech') cutPane(c,u+1,lobby+13,width-2,12,false,true);
    else if(id==='brokerage'||id==='exchange'){
      // The FX canopy bottom is at +12. The exchange has a narrower
      // central marquee, leaving space for a taller storefront.
      const head=id==='brokerage'?13:9;
      recessedSash(c,u+1.5,lobby+head,width-3,25-head,true,stone,.8,false);
    }else cutPane(c,u+1,lobby+8,width-2,17,true);
    if(id==='market'){
      for(let j=0;j<2;j++){
        r(u,lobby+20+j*4,width,2,'#633042');
        for(let i=1;i<width-1;i+=2.5)disc(u+i,lobby+19+j*4,1.35,
          ['#ef654a','#ffd477','#7cba51'][(Math.floor(i/2.5)+j)%3]);
      }
    }
    r(u-1,lobby+26,width+2,1.4,stone);
    if(id==='tech'){
      // Recessed specimen cabinets. Keep the centre bay free for the door.
      r(u-1,lobby+5,width+2,4,ink);
      r(u,lobby+6,width,1,accent);
      r(u,lobby+9,width,4,'#102d527d');
      for(let j=0;j<3;j++){
        const px=u+1+(width-2)*(j+.5)/3;
        const tint=['#8de1ff','#5de4be','#e9bbff'][j];
        r(px-2,lobby+21,4,2,ink);
        r(px-1.6,lobby+14,3.2,7,'#162f47');
        r(px-1,lobby+15,2,5,tint);
        r(px-.65,lobby+14,.6,5,lit);
        r(px-1.5,lobby+13,3,1,metal);
        r(px-1.5,lobby+23,3,.6,tint);
      }
      r(u,lobby+25,width,1,accent);
    }else if(id==='tower'){
      // A brass fanlight and paired fluted columns frame the HQ atrium.
      for(let j=0;j<8;j++){
        const half=(width/2)*Math.sqrt(1-((7-j)/8)**2);
        r(u+width/2-half,lobby+5+j,half*2,1.1,ink);
        r(u+width/2-half+.8,lobby+5+j,half*2-1.6,1.1,j<2?'#ffdb8d':'#256080');
        for(const slope of [-.95,-.42,0,.42,.95]){
          const offset=(7-j)*slope;
          if(Math.abs(offset)<half-1)r(u+width/2+offset,lobby+5+j,.75,1.1,'#ffdc8a');
        }
      }
      r(u-1,lobby+12,width+2,2,ink);
      r(u-1,lobby+12,width+2,.65,'#ffde97');
      for(const post of [u-1,u+width-2]){
        r(post,lobby+13,3,14,ink);
        r(post+.5,lobby+13,1.7,13,stone);
        r(post+1.6,lobby+13,.6,13,'#7193b8');
        for(const v of [13,25])r(post-.3,lobby+v,3.6,1.1,'#ffcf76');
      }
    }else if(id==='brokerage'){
      // Four panes of sloped glass above each display, supported by brass
      // brackets. Keep the centre bay clear for the animated public doors.
      r(u-1,lobby+10,width+2,3,'#13223c80');
      for(let step=0;step<5;step++){
        const spread=step*.4;
        r(u-spread,lobby+5+step,width+spread*2,1.1,ink);
        for(let j=0;j<4;j++){
          const span=(width+2*spread)/4;
          r(u-spread+span*j+.6,lobby+5+step,span-.9,1.1,
            step===1?'#acecf2':j%2?'#347184':'#245270');
        }
      }
      r(u-2,lobby+10,width+4,2,ink);
      r(u-2,lobby+10,width+4,.75,'#ffd181');
      for(const post of [u,u+width-1]){
        r(post,lobby+12,1,13,metal);
        r(post,lobby+12,.5,13,lit);
        r(post-.5,lobby+12,2,2,accent);
      }
    }
    if(id==='arcade'){
      r(u-1,lobby+5,width+2,6,ink);
      r(u,lobby+6,width,1,accent);
      for(let j=1;j<width;j+=3)r(u+j,lobby+8,1.5,1.5,lit);
    }else if(id==='market'){
      for(let i=0;i<7;i++) r(u+i*width/7,lobby+6,width/7,5,i%2?lit:'#208576');
    }
  }
  for(const u of [w*.31,w*.66]){
    r(u,lobby+4,w*.03,25,stone);
    r(u,lobby+4,.8,25,lit);
  }
  r(w*.3,h-3,w*.4,3,ink);
  r(w*.31,h-2,w*.38,.8,stone);
  r(w*.27,lobby+9,w*.46,2,ink);
  r(w*.27,lobby+9,w*.46,.8,accent);
  // Projecting marquees stop at the public door head. The return and
  // underside use the same light direction as the recessed upper floors.
  if(id==='exchange'||id==='arcade'||id==='market'){
    const left=w*.3, span=w*.4;
    for(let i=0;i<5;i++){
      const u=left-i*.7, cell=(span+i*1.4)/9;
      for(let j=0;j<9;j++){
        const color=id==='market'?(j%2?'#fce0ac':'#197472'):
          id==='arcade'?(j%2?'#7b335e':'#c44c7d'):(j%2?'#395471':'#537797');
        r(u+cell*j,lobby+5+i,cell+.12,1.1,color);
        r(u+cell*j,lobby+5+i,.55,1.1,stone);
      }
    }
    r(left-3,lobby+10,span+6,2,ink);
    for(let i=0;i<10;i++)r(left-2+i*(span+4)/10,lobby+10.4,
      id==='arcade'?1.4:(span+4)/10,.7,id==='arcade'?lit:accent);
  }
  c.restore();
  return true;
}

// Live details are in unpitched sprite coordinates relative to the doorstep.
export function roofSignals(c:CanvasRenderingContext2D,id:string,w:number,h:number,rise:number,time:number){
  c.save();
  c.scale(2,2);
  c.translate(-w/2,-h);
  const {wings}=blocks[id];
  for(const [index,[a,b,e]] of wings.entries()){
    const y=-e*rise/cityRise(id);

    const next=wings[index+1];
    const {face,run,lift}=commercialJoin(w,h,a,b,y+7,next && 7-next[2]*rise/cityRise(id));
    const left=a*w/100;
    if(e>60 && e===cityRise(id) && id!=='tower' && face>18){
      c.fillStyle=time%2<.22?'#fffbd7':'#f45866';
      const room=plantRoom(left,y+7,face,run,lift);
      c.fillRect(room.left+1,room.base-9,3,1.4);
    }
    if(id==='arcade' && a===3){
      c.fillStyle='#ffe3a2';
      for(const x of [a*w/100+4,left+face-5]){
        c.fillRect(x,y+8+Math.floor(time*8)%20,1.3,2);
      }
    }
    if(id==='tech' && a===37 && rise){
      c.fillStyle='#fffbcf';
      const {mid,cy}=crownBadge(left,face,y+7);
      const u=mid+9*Math.cos(time*2),v=cy+3.8*Math.sin(time*2);
      c.fillRect(u-1.5,v-1.5,3,3);
      c.fillStyle='#56dcea';c.fillRect(u-1,v-1,2,2);
    }
  }
  c.restore();
}

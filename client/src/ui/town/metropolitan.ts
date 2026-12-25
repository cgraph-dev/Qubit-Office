import {continuousFront,districts,districtRoof} from './districtRoofs';
import { elevationTarget } from '../../art/town/cityScale';
import { courtyard, returnWall } from './blockDepth';
import { groundPitch } from '../../art/town/projection';
import { paneDetail } from '../../world/render/architectureDetails';
import { districtStyle } from '../../world/layout/roomStyle';
import { cutPane } from './windows';

// Each elevation is a section through its own street block. The skyline
// and the projected light exclusions both follow the same staggered roofs.
type Wing = [left:number,right:number,extra:number,bays:number];
type Block = {stone:string; metal:string; accent:string; wings:Wing[]};
const blocks: Record<string,Block> = {
  ...districts,
  bank:{stone:'#d7e5df',metal:'#20416a',accent:'#ffcf84',wings:[[1,28,8,2],[28,70,12,4],[70,96,8,2]]},
  cafe:{stone:'#cc7660',metal:'#492640',accent:'#ffdfaa',wings:[[4,47,19,3],[47,99,15,4]]},
  tower: {stone:'#c8e3f2',metal:'#23457e',accent:'#50e3fa',wings:[[0,28,70,3],[28,78,150,4],[78,100,77,2]]},
  exchange:{stone:'#f7d8ac',metal:'#2c446c',accent:'#ffba65',wings:[[3,34,12,3],[34,71,23,4],[71,97,9,2]]},
  brokerage:{stone:'#c5d6da',metal:'#225769',accent:'#8af3d2',wings:[[1,61,27,4],[61,100,20,3]]},
  tech:{stone:'#d0e7f2',metal:'#275183',accent:'#67dfff',wings:[[1,37,30,3],[37,84,71,4],[84,100,43,2]]},
  market:{stone:'#eda769',metal:'#813f38',accent:'#ffe596',wings:[[1,27,6,2],[27,73,19,4],[73,99,9,2]]},
  arcade:{stone:'#ed9c94',metal:'#4a325f',accent:'#fa7bbc',wings:[[3,38,22,2],[38,99,15,4]]},
};
export function rearCourts(c:CanvasRenderingContext2D,id:string,w:number,rise:number){
  if(rise && districts[id] && !continuousFront(id)) districtRoof(c,id,w);
  if((id==='bank'||id==='cafe') && rise) courtyard(c,id,w,blocks[id].wings);
}
export const roofSection=(id:string)=>blocks[id]?.wings;
export function cityRise(id:string) {
  return blocks[id] ? Math.max(...blocks[id].wings.map(w=>w[2])) : 0;
}
// Camera and inspection sprite share the same elevation above the sill.
export function inspectionHeight(id:string, facade:number) {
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

export function metropolis(c:CanvasRenderingContext2D,id:string,w:number,h:number,rise:number){
  const block=blocks[id];
  if(!block || districts[id] || id==='bank' || id==='cafe')return false;
  const {stone,metal,accent,wings}=block;
  const ink='#19213f',lit='#fff4d6';
  const r=(x:number,y:number,width:number,height:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  };
  c.save();
  c.scale(100/w,100/h);
  const lobby=h-32;
  const style=districtStyle(id);
  const bayHeight: Record<string,number>={exchange:20,market:16,tech:11,brokerage:12,arcade:19,tower:15};
  const disc=(x:number,y:number,d:number,color:string)=>{
    c.fillStyle=color;
    c.beginPath();
    c.arc(x,y,d,0,Math.PI*2);
    c.fill();
  };
  for(const [index,[a,b,e,count]] of wings.entries()){
    const x=w*a/100, span=w*(b-a)/100, top=-e*rise/cityRise(id);
    const neighbor=wings[index+1];
    const exposed=!neighbor || e>neighbor[2];
    const depth=exposed && id!=='market' ? Math.min(span*.30,13) : 0;
    const d=span-depth;
    const roof=Math.min(top+7,lobby-5);
    if(depth){
      const bottom=neighbor ? Math.min(lobby,7-neighbor[2]*rise/cityRise(id)) : lobby;
      // A sloping return meets a horizontal parapet. Close the triangular
      // reveal with the roof deck before drawing the wall over it.
      r(x+d-.3,bottom-6,depth+.6,6.5,ink);
      r(x+d,bottom-5,depth,4,metal);
      r(x+d,bottom-1,depth,.7,stone);
      returnWall(c,x+d,roof,bottom,depth,6,stone,bayHeight[id]);
      if(neighbor && bottom<lobby){
        r(x+d,bottom,depth,lobby-bottom,ink);
        const floors=Math.max(1,Math.round((lobby-bottom)/bayHeight[id]));
        const floor=(lobby-bottom)/floors;
        for(let j=0;floor>5 && j<floors;j++){
          const v=bottom+j*floor;
          cutPane(c,x+d+1,v+2,depth-2,floor-3,j%4===1,true);
          r(x+d+1,v+2,depth-2,floor-3,'#16254872');
          r(x+d,v,depth,1,stone);
          r(x+d+depth/2,v,.7,floor,metal);
        }
      }
    }
    // Project the whole roof on the same axis as its return. Where a
    // taller neighbour shares a wall the deck stops at the party line.
    r(x,roof,d,h-roof-2,ink);
    for(let i=0;i<7;i++){
      const left=x+depth*(6-i)/6;
      r(left,roof-7+i,d,1.3,ink);
      r(left+.8,roof-6.5+i,d-1.6,1,i===0?lit:i===6?stone:'#8497b3');
      for(let u=4;u<d-2;u+=4)r(left+u,roof-6.5+i,.55,1,'#34426985');
    }
    // Service penthouses share the deck projection, including the cast
    // shadow on the shaded side. A separate clerestory sits at the east edge.
    if(d>18 && (e===cityRise(id) || id==='market')){
      const u=x+depth*.45+2, v=roof-5;
      const span=Math.floor(d*.47);
      r(u-2,v,span+1,3,'#212d4a90');
      r(u,v-5,span,7,ink);
      for(let k=0;k<3;k++){
        r(u+2-k,v-7+k,span,1.2,ink);
        r(u+3-k,v-6.7+k,span-2,1,k===0?lit:stone);
      }
      r(u+1,v-4,span-2,4,metal);
      for(let j=1;j<span-1;j+=2)r(u+j,v-3,1,2,'#90c1d9');
      if(d>26 && id!=='market'){
        for(let k=0;k<4;k++){
          const a=x+d-10+depth*(4-k)/6;
          r(a,v-1+k,8,1.2,ink);
          for(let j=0;j<3;j++)r(a+.8+j*2.35,v-.8+k,1.8,.9,k?'#72c6e9':lit);
        }
      }
      if(e>60){
        r(u+2,roof-15,1,5,ink);
        r(u+1,roof-15,3,1.4,'#ff746f');
      }
    }
    r(x+1,roof,d-2,h-3-roof,metal);
    r(x+1,roof,d-2,1.3,lit);
    r(x+1,roof+2,d-2,1,accent);
    const floors=Math.max(1,Math.round((lobby-roof-3)/bayHeight[id]));
    const pitch=(lobby-roof-3)/floors, bay=(d-5)/count;
    for(let j=0;pitch>4 && j<floors;j++){
      const y=roof+3+j*pitch;
      r(x+1,y,d-2,pitch-1,ink);
      for(let i=0;i<count;i++){
        const u=x+2.5+i*bay;
        const warm=(j*19+i*7+a)%9<2;
        r(u,y+1,bay-1,pitch-3,warm?'#ffcd85':'#508fc4');
        cutPane(c,u,y+1,bay-1,pitch-3,warm,j!==floors-1);
        r(u,y+1,bay-1,1,'#e7fcff99');
        if(id==='exchange'||id==='market'){
          const radius=(bay-1)/2;
          for(let t=0;t<radius;t++){
            const arc=Math.ceil(radius-Math.sqrt(radius*radius-(t-radius)**2));
            for(const px of [u+t,u+bay-2-t]){
              r(px,y+1,1,arc,metal);
              r(px,y+1+arc,1,.75,stone);
            }
          }
          r(u+radius-.35,y+2,.7,pitch-4,stone);
        } else if(id==='brokerage'||id==='tech'){
          r(u,y+pitch-3,bay-1,1,accent);
          r(u,y+pitch-2,bay-1,1.4,metal);
        } else if(id==='arcade'){
          r(u,y+1,bay-1,2,j%2?'#b05287':'#85529a');
          r(u,y+pitch-4,bay-1,.75,accent);
        } else {
          r(u,y+pitch*.64,bay-1,.55,metal);
        }
        r(u,y+1,1,pitch-3,'#e9ffff40');
        if((i+j)%3===0)r(u+1,y+1,bay-2.2,pitch-3,'#2040744a');
      }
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
        const u=x+2+i*bay;
        r(u-1,roof+2,2,lobby-roof-2,stone);
        r(u-1,roof+2,.65,lobby-roof-2,lit);
        r(u-1.6,roof+2,3.2,2,accent);
      }
    }
    // Recessed sky gardens at mechanical floors. Use full bay spans so the
    // concrete edge turns with the glazing and leaves the crown uninterrupted.
    const terrace = (id==='tower' && a!==28) || (id==='brokerage' && a===61) ||
      (id==='tech' && a===1);
    if(terrace && pitch>=9 && rise){
      for(let j=floors-1;j>=1;j-=3){
        const y=roof+3+j*pitch;
        r(x+1,y,d-2,3,'#10223373');
        r(x,y-1,d,2,ink);
        r(x+1,y-2,d-2,1.4,stone);
        r(x+1,y-.6,d-2,.5,accent);
        for(let i=3;i<d-3;i+=2){
          const leaf=2+(i*7+j)%4;
          r(x+i,y-2-leaf,2,leaf,'#133b49');
          r(x+i-.6,y-2-leaf,1.8,leaf-1,'#329071');
          r(x+i-.6,y-2-leaf,1.2,1,'#bcd56c');
        }
        for(let i=2;i<d-1;i+=5)r(x+i,y-5,.55,3,metal);
        r(x+1,y-5,d-2,.55,lit);
      }
    }
    // A continuous belt of shaded glass links paired office floors.
    // The HQ crown stays clear of the mechanical bands and roof gardens.
    if(id==='tower' && a===28 && rise){
      for(let j=3;j<floors;j+=3){
        const y=roof+3+j*pitch;
        r(x-1,y-4,d+2,7,ink);
        r(x,y-3,d,2,'#345880');
        r(x,y-4,d,1,lit);
        r(x,y,d,1,'#58d3f0');
        for(let i=2;i<d-1;i+=3)r(x+i,y-3,.7,3,'#10233f');
        r(x,y+3,d,2,'#17264280');
      }
    }
    if(id==='tech' && a!==37 && rise){
      for(let j=1;j<floors;j+=2){
        const y=roof+3+j*pitch;
        r(x-.5,y-2,d+1,3.5,ink);
        r(x,y-2,d,1.3,'#e1f4ef');
        r(x,y-.7,d,.8,'#62b1c8');
        r(x,y+1,d,1.5,'#12254375');
      }
    }
    // Raised parapets and roof gardens step down into the lower streets.
    if(d>22 && e<cityRise(id) && id!=='market'){
      for(let j=4;j<d-3;j+=3){
        disc(x+j,roof-2,2.4,'#17464b');
        disc(x+j-.4,roof-3-j%2,1.8,'#43876b');
        r(x+j-1,roof-4-j%2,1.5,.9,'#b8e48b');
      }
      r(x+1,roof-1,d-2,1,stone);
    }
    if(id==='tower' && a===28 && rise){
      for(const u of [x+3,x+d-5]){
        r(u,roof-5,2,lobby-roof+4,ink);
        r(u,roof-5,.9,lobby-roof+4,accent);
      }
      const mid=x+d/2, cy=roof+14;
      // A folded lantern crown and a luminous central spine distinguish HQ
      // at overview scale without relying on the floating label.
      for(let j=0;j<13;j++){
        const span=4+j*1.18;
        r(mid-span,roof-13+j,span*2,1.1,ink);
        r(mid-span+1,roof-13+j,span-1,1.1,'#38678c');
        r(mid-span+1,roof-13+j,1.6,1.1,lit);
        r(mid+span-2,roof-13+j,1,1.1,stone);
        r(mid-1,roof-13+j,2,1.1,accent);
      }
      r(mid-2,cy+9,4,lobby-cy-9,metal);
      r(mid-.6,cy+9,1.2,lobby-cy-9,stone);
      for(let i=0;i<5;i++){
        const size=12-i*.8;
        c.fillStyle=[ink,'#fdcb70',ink,'#246886',ink][i];
        c.beginPath();
        for(let j=0;j<8;j++){
          const phase=(j+.5)*Math.PI/4;
          c.lineTo(mid+size*Math.cos(phase),cy+size*Math.sin(phase));
        }
        c.fill();
      }
      disc(mid,cy,6.6,accent);
      disc(mid,cy,4,ink);
      for(let j=0;j<6;j++)r(mid+1+j,cy+1+j,2.6,2.6,'#ffd57b');
    }
    if(id==='exchange' && a===34){
      for(let j=0;j<10;j++){
        r(x+d/2-j*2.2,roof-7+j,j*4.4,1.1,ink);
        if(j>2)r(x+d/2-j*2.2+3,roof-7+j,j*4.4-6,1.1,stone);
      }
      disc(x+d/2,roof+2,6,ink);
      disc(x+d/2,roof+2,5,accent);
      disc(x+d/2,roof+2,4,lit);
      r(x+d/2,roof-1,.8,4,ink);
      r(x+d/2-2,roof+2,3,.8,ink);
    }
    if(id==='market' && a===27){
      // A barrel-vaulted glass roof with copper seams above the food hall.
      for(let j=0;j<12;j++){
        const span=Math.round(.5*d*Math.sqrt(1-((11-j)/12)**2));
        const start=x+d/2-span;
        r(start,roof-11+j,span*2,1.1,ink);
        r(start+1,roof-11+j,span*2-2,1.1,j<4?'#8edbd7':j<8?'#3a8b92':'#225765');
        for(let k=-2;k<=2;k++)r(x+d/2+k*span*.39,roof-11+j,1,1.1,stone);
      }
      r(x,roof,d,1,accent);
    } else if(id==='market'){
      for(let j=0;j<7;j++){
        r(x+4-j*.6,roof-6+j,d-8+j*1.2,1.1,j===6?ink:'#285963');
        for(let u=5;u<d-4;u+=4)r(x+u,roof-6+j,.6,1,'#73aba3');
      }
    }
    if(id==='brokerage' && a===3){
      r(x+4,roof+6,d-8,20,ink);
      for(let j=0;j<12;j++){
        const price=Math.round(7+Math.sin(j*1.4)*3+j*.5);
        const u=x+6+j*(d-12)/12;
        const tint=j%4===0?'#ff8b76':accent;
        r(u,roof+24-price,.8,6,tint);
        r(u-.6,roof+25-price,2,3,tint);
      }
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
      const mid=x+d/2, cy=roof+14;
      disc(mid,cy,12,ink);
      disc(mid,cy,2.6,accent);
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
    cutPane(c,u+1,lobby+8,width-2,17,true);
    paneDetail(c,style,u+1,lobby+8,width-2,17);
    if(id==='market'){
      for(let j=0;j<2;j++){
        r(u,lobby+20+j*4,width,2,'#633042');
        for(let i=1;i<width-1;i+=2.5)disc(u+i,lobby+19+j*4,1.35,
          ['#ef654a','#ffd477','#7cba51'][(Math.floor(i/2.5)+j)%3]);
      }
    }
    for(let j=0;j<=4;j++)r(u+width*j/4-0.6,lobby+7,1.2,20,stone);
    r(u,lobby+12,width,1,ink);
    r(u-1,lobby+26,width+2,1.4,stone);
    if(id==='tech'){
      // Recessed specimen cabinets. Keep the centre bay free for the door.
      r(u-1,lobby+5,width+2,4,ink);
      r(u,lobby+6,width,1,accent);
      r(u,lobby+9,width,4,'#102d527d');
      for(let j=0;j<3;j++){
        const px=u+width*(j+1)/4;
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
      r(u-1,lobby+10,width+2,5,'#13223c80');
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
  if(id==='tech'){
    c.fillStyle='#edffff';
    for(const u of [w*.05,w*.7])for(let i=1;i<=3;i++)
      c.fillRect(u+w*i/16-.8,-15+Math.sin(time*1.7+i+u)*2,1.6,.7);
  }
  for(const [a,b,e] of blocks[id].wings){
    const y=-e*rise/cityRise(id);

    if(e>60){
      c.fillStyle=time%2<.22?'#fffbd7':'#f45866';
      c.fillRect(b*w/100-9-Math.min((b-a)*w/100*.27,10),y-8,3,1.4);
    }
    if(id==='arcade' && a===3){
      c.fillStyle='#ffe3a2';
      for(const x of [a*w/100+4,b*w/100-5-Math.min((b-a)*w/100*.27,10)]){
        c.fillRect(x,y+13+Math.floor(time*8)%22,1.3,2);
      }
    }
    if(id==='tech' && a===37 && rise){
      c.fillStyle='#fffbcf';
      c.fillRect((a+b)*w/200-4.5+9*Math.cos(time*2)-1,y+20+3.8*Math.sin(time*2),2,2);
    }
  }
  c.restore();
}

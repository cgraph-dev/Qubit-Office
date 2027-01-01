import { castVector, type GroundPass } from './streetOptics';
import { windowFrame, paintedLights } from './windowFrame';
import { stadiumCentre, stadiumScale, northConcourse, stadiumCrosswalks } from './stadiumPlan';
import { planMetres as m } from '../../art/town/cityScale';

type C = CanvasRenderingContext2D;
export const arena = {...stadiumCentre, length:m(105),width:m(68),radius:m(36.5),straight:m(84.39),lane:m(1.22)};
const {length,width,radius,straight,lane}=arena;
const half=straight/2;
export const goalMouth={halfWidth:m(3.66),height:m(2.44),depth:17};
export const scorePanel={halfWidth:straight/4,top:-582,bottom:-532};
// One central entrance occupies six structural bays. Keep the sill on
// the concourse even when changing the pitch or the arena site scale.
const portalHalf=straight*3/20;
const sconces=[-1,1].map(side=>side*(portalHalf-14));
const white='#fff7dd';
const navy='#1d3046';

// Arc length along a pair of tangent straights and semicircles.
export function onOval(distance:number,r:number) {
  const end=straight+Math.PI*r;
  const d=distance%(2*end), side=d<end?1:-1, u=d%end;
  if(u<straight) return {x:side*(u-half),y:-side*r,dx:side,dy:0};
  const angle=(u-straight)/r;
  return {x:side*(half+r*Math.sin(angle)),y:-side*r*Math.cos(angle),dx:side*Math.cos(angle),dy:side*Math.sin(angle)};
}

export const ovalLength=(r:number)=>2*(straight+Math.PI*r);

// Run counterclockwise, measured along each lane centre. A signed
// distance lets the warm-up and the last stride share the same seam.
export function trackPoint(index:number,metres:number){
  const r=radius+(index+.5)*lane;
  const lap=ovalLength(r);
  const d=((lap/2+m(400-metres))%lap+lap)%lap;
  const p=onOval(d,r);
  return {...p,dx:-p.dx,dy:-p.dy};
}

export function trackWorkout(t:number){
  // Independent interval runs. Each acceleration is integrated into
  // distance, so a change of pace never jumps a runner around the bend.
  return [0,2,4,6].map((index,i)=>{
    const phase=t*(.14+i*.017)+i;
    const metres=91*i+t*(4.7+i*.37)+1.4*Math.sin(phase)/(.14+i*.017);
    const p=trackPoint(index,metres);
    const dir:'left'|'right'|'up'|'down'=Math.abs(p.dx)>Math.abs(p.dy)
      ? p.dx>0?'right':'left' : p.dy>0?'down':'up';
    const lapMetres=ovalLength(radius+(index+.5)*lane)/m(1);
    // The first finish is 400 m from the stagger. Subsequent laps
    // use the actual lane circumference, including the longer outer bends.
    const lap=metres<400?1:2+Math.floor((metres-400)/lapMetres);
    const speed=4.7+i*.37+1.4*Math.cos(phase);
    return {...p,index,dir,lap,speed,stride:Math.floor(metres*2.7)%4};
  }).sort((a,b)=>a.y-b.y);
}

// A single plan drives painting and visitor placement. Bench coordinates
// use the doubled walking grid, independent of the camera pitch.
const sections=40;
export const grandstand=Array.from({length:sections*25},(_,i)=>{
  const section=Math.floor(i/25),row=Math.floor(i%25/5);
  const fraction=(section+(i%5+1)/6)/sections,r=412+20*row;
  const p=onOval(fraction*ovalLength(r),r);
  const dir:'left'|'right'|'up'|'down'=Math.abs(p.dy)>.707
    ? (p.dy>0?'left':'right') : (p.dx>0?'down':'up');
  return {...p,section,row,dir,number:i+1,
    bench:[2*(arena.x+p.x*stadiumScale),2*(arena.y+p.y*stadiumScale)] as const};
});

export function stadiumSeatAt(x:number,y:number){
  if(Math.abs(x-2*arena.x)>750||Math.abs(y-2*arena.y)>430)return;
  let best=12*12,hit:typeof grandstand[number]|undefined;
  for(const seat of grandstand){
    const d=(x-seat.bench[0])**2+(y-seat.bench[1])**2;
    if(d<best){best=d;hit=seat}
  }
  return hit;
}

function loop(r:number){
  const path=new Path2D();
  path.roundRect(-half-r,-r,straight+2*r,2*r,r);
  return path;
}

// End roofs span the circulation ring only. Radial trusses converge
// on the same semicircle centres as the track and the aisles.
function endRoofs(c:C){
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(half,0);
    const panels=48, step=Math.PI/panels;
    for(let i=0;i<panels;i++){
      const a=i*step-Math.PI/2;
      const sector=(inner:number,outer:number,paint:string)=>{
        c.beginPath();c.arc(0,0,outer,a,a+step+.0007);
        c.arc(0,0,inner,a+step+.0007,a,true);c.closePath();
        c.fillStyle=paint;c.fill();
      };
      const fold=i%2===0;
      sector(503,533,navy);
      sector(506,530,fold?'#a7d6df':'#6393ac');
      sector(508,523,fold?'#447694':'#2e526f');
      sector(525,528,i%6===0?'#ffbf6a':'#e0faf6');
      c.save();c.rotate(a);
      c.fillStyle=navy;c.fillRect(503,-2,30,4);
      c.fillStyle=white;c.fillRect(504,-1,28,1.5);
      c.restore();
    }
    c.restore();
  }
}

// A stepped press gallery above the north concourse. The glass front
// meets the back of the canopy, leaving every outer seat exposed.
function pressGallery(c:C){
  const bay=straight/20;
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y,w,h);
  };
  for(let i=-10;i<10;i++){
    if(i>=-5 && i<5)continue;
    const x=i*bay,level=Math.floor((10-Math.abs(i+.5))/3);
    const top=-562-level*8;
    box(x,top,bay+.4,-532-top,navy);
    windowFrame(c,'tower',x+2,top+9,bay-4,-543-top,(u,v,w,h)=>{
      c.save();c.beginPath();c.rect(u,v,w,h);c.clip();
      const pane=c.createLinearGradient(0,v,0,v+h);
      pane.addColorStop(0,'#83c2d6');pane.addColorStop(.58,'#325571');pane.addColorStop(1,'#152c46');
      c.fillStyle=pane;c.fillRect(u,v,w,h);
      box(u+2,v+2,w-4,1,'#fcebb4');
      const desk=v+h-4;
      for(const k of [0,1]){
        const left=u+2+k*w/2;
        box(left+3,desk-3,2,3,navy);
        box(left,desk-7,8,5,navy);
        box(left+1,desk-6,6,3,(i+k)%3?'#5fbac7':'#ffc377');
        box(left+1,desk-6,3,1,white);
      }
      box(u,desk,w,4,'#70454c');box(u,desk,w,1.4,'#efbd76');
      c.translate(u+8+(i+10)%3*4,v);c.transform(1,0,-.42,1,0,0);
      box(0,0,4,h,'#c7ffff66');box(6,0,1,h,'#dbfbff88');c.restore();
    });
    box(x,top,3,-532-top,'#8ab2bd');
    box(x,top,1,-532-top,white);
    box(x,top,bay+.4,7,'#40627d');
    box(x,top,bay+.4,2,'#b3dce4');
    box(x,top+6,bay,1.6,'#ffcb7d');
    box(x+1,-535,bay-2,2,'#c1ede7');
  }
  const {halfWidth:w,top,bottom}=scorePanel;
  box(-w,top,w*2,bottom-top,navy);
  box(-w,top,w*2,3,'#9bced9');
  box(-w,top+3,w*2,1,white);
  box(-w,bottom-4,w*2,2,'#d79856');
  for(const x of [-w,w-4])box(x,top+4,4,bottom-top-8,'#637e94');
}

export function nationalStadium(c:C) {
  c.save();
  c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  const fill=(r:number,color:string)=>{
    c.fillStyle=color;c.fill(loop(r));
  };
  const border=(r:number,color:string,w:number)=>{
    c.strokeStyle=color;c.lineWidth=w;c.stroke(loop(r));
  };
  const box=(x:number,y:number,w:number,h:number,tint:string)=>{
    c.fillStyle=tint;c.fillRect(x,y,w,h);
  };

  // Street-facing concrete shell and recessed entrance bays.
  for(let y=36;y>=0;y-=4){
    c.save();c.translate(0,y);
    fill(532,y===36?navy:y===28?'#c29762':y<10?'#456784':'#30405c');
    c.restore();
  }
  fill(530,'#7c95a6');border(525,'#e4e6d4',6);
  fill(505,navy);
  for(let row=0;row<5;row++){
    border(411+20*row,'#40546a',17);
    border(402+20*row,'#9babb0',2);
  }
  for(let i=0;i<sections;i++){
    for(let r=402;r<505;r+=7){
      const p=onOval(i*ovalLength(r)/sections,r);
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
      box(-5,-4,10,8,'#918f8b');box(-5,-3,10,2,'#efe3bd');c.restore();
    }
  }
  for(const p of grandstand){
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
    // Chevron blocks read across the full bowl, even at map zoom.
    const aisle=p.section%10;
    const amber=aisle===0 || aisle===9;
    const light=Math.abs(aisle-4.5)===p.row+.5 || p.row===4;
    box(-8,-8,16,16,'#192942');
    box(-6,-4,12,10,amber?'#d27846':light?'#5199ae':'#326094');
    box(-7,-8,14,5,amber?'#ffcd76':light?'#9ee3e6':'#6aaeda');
    box(-6,4,12,2,amber?'#ffc078':'#89c6d6');
    box(-6,-3,12,2,'#0e22466e');
    box(-6,-8,12,1,'#ffffff8c');
    for(const x of [-8,6]){
      box(x,-2,2,8,'#253953');
      box(x,-2,2,4,'#819aad');
    }
    c.restore();
  }
  endRoofs(c);
  pressGallery(c);
  // Narrow roof over the circulation ring, clear of the last row.
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    for(let i=0;i<20;i++){
      const x=-half+i*straight/20,w=straight/20;
      box(x,504,w,28,navy);box(x+1,506,w-2,23,'#466885');
      box(x+3,508,w-6,9,'#94bfcc');box(x+3,518,w-6,9,'#6896aa');
      box(x,505,2,25,'#fff7dd');
    }
    c.restore();
  }
  // Cantilevered glass canopy. Tie the paired rafters into the same
  // structural bays as the concourse glazing, outside the seating bowl.
  const span=straight/20;
  for(const sign of [-1,1]){
    c.save();c.scale(1,sign);
    box(-half,528,straight,5,'#13253c');
    for(let i=0;i<20;i++){
      const left=-half+i*span;
      c.beginPath();c.moveTo(left,529);c.lineTo(left+span*.5,505);c.lineTo(left+span,529);
      c.strokeStyle='#193049';c.lineWidth=3.5;c.stroke();
      c.strokeStyle='#def1ee';c.lineWidth=1.3;c.stroke();
      box(left+1,529,span-2,1.5,i%4?'#a1f2eb':'#ffd78b');
    }
    c.restore();
  }
  fill(400,'#344b58');fill(radius+8*lane+6,'#a44b41');
  for(let i=0;i<=8;i++)border(radius+i*lane,white,i%8===0?2:1);
  // The home straight runs to the right. Stagger each start on the
  // bend so its distance to the common finish is exactly 400 metres.
  box(half-1,radius,2,8*lane,white);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 8px monospace';
  for(let i=0;i<8;i++){
    const p=trackPoint(i,0);
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
    box(-1,-lane/2,2,lane,white);
    c.restore();
    c.fillStyle=white;c.fillText(String(i+1),half-10,radius+(i+.5)*lane);
    for(const x of [-half,half])box(x,-radius-(i+1)*lane,1.4,lane,white);
  }
  fill(radius-1,'#29794e');
  c.save();c.clip(loop(radius-1));
  for(let i=0;i<20;i++)box(-length/2+i*length/20,-width/2,length/20+.2,width,i%2?'#57a95d':'#62b665');
  // Cross-cut grass catches light in alternating directions. Restrict
  // the mowing pattern to the playing rectangle, inside the runoff strip.
  for(let j=0;j<12;j++){
    box(-length/2,-width/2+j*width/12,length,width/12,j%2?'#19454116':'#deffbb0e');
  }
  const shade=c.createLinearGradient(0,-radius,0,radius);
  shade.addColorStop(0,'#0f383da1');shade.addColorStop(.24,'#0f383d00');
  shade.addColorStop(.74,'#0f383d00');shade.addColorStop(1,'#0a384968');
  c.fillStyle=shade;c.fillRect(-half-radius,-radius,straight+2*radius,radius*2);
  c.strokeStyle=white;c.lineWidth=1.8;
  c.strokeRect(-length/2,-width/2,length,width);
  box(-.9,-width/2,1.8,width,white);
  box(-2,-2,4,4,white);
  c.beginPath();c.arc(0,0,m(9.15),0,2*Math.PI);c.stroke();
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(-length/2,0);
    for(const depth of [5.5,16.5])c.strokeRect(0,-m(depth+3.66),m(depth),m(2*depth+7.32));
    const a=Math.acos(5.5/9.15);
    c.beginPath();c.arc(m(11),0,m(9.15),-a,a);c.stroke();
    box(m(11)-1,-1,2,2,white);
    for(const d of [-1,1]){
      c.beginPath();c.arc(0,d*width/2,m(1),d===1?-Math.PI/2:0,d===1?0:Math.PI/2);c.stroke();
    }
    const {depth,halfWidth:post}=goalMouth;
    box(-depth-4,-post+4,depth,2*post,'#13344966');
    // Footings stay in the ground cache. The moving net passes over the ball.
    box(-depth,-post,depth,2*post,'#13344944');
    for(const y of [-post,post])box(-2,y-2,4,4,white);
    c.restore();
  }
  c.restore();
  southFront(c);
  c.restore();
}

// Render the glazed arcade once in elevation coordinates for both the shell
// and its inverted rain image. Keep the seating and running track out of it.
function southFront(c:C){
  c.save();
  const span=bayWidth;
  const box=(x:number,y:number,w:number,h:number,tint:string)=>{
    c.fillStyle=tint;c.fillRect(x,y,w,h);
  };
  for(let i=0;i<20;i++){
    if(i>=7 && i<13)continue;
    const x=-half+i*span;
    windowFrame(c,'tower',x,532,span,31,(u,v,w,h)=>{
      c.save();c.beginPath();c.rect(u,v,w,h);c.clip();
      const glass=c.createLinearGradient(0,v,0,v+h);
      glass.addColorStop(0,'#83c2d6');glass.addColorStop(.52,'#436581');glass.addColorStop(1,'#193652');
      c.fillStyle=glass;c.fillRect(u,v,w,h);
      // Alternate ticket desks, departure boards and recessed corridors.
      const warm=i%3!==0;
      box(u+2,v+2,w-4,1.4,warm?'#ffdf9a':'#d6faff');
      if(warm){
        box(u+4,v+9,9,6,navy);box(u+5,v+10,7,3,'#7fd2d8');
        box(u+2,v+h-8,w-4,8,'#764952');box(u+2,v+h-8,w-4,2,'#f3bf79');
        for(let j=0;j<3;j++)box(u+5+j*8,v+h-5,1,6,'#b67e58');
      }else{
        for(let j=0;j<3;j++){
          box(u+3+j*9,v+6,6,h-6,'#213d55');
          box(u+4+j*9,v+8,4,2,'#87eee4');
        }
      }
      c.translate(u+6+i%3*5,v);c.transform(1,0,-.44,1,0,0);
      box(0,0,5,h,'#b4eaff63');box(7,0,1.5,h,'#d7faff77');
      c.restore();
    });
  }
  // Section piers continue down to the plinth between the glass bays.
  for(let j=0;j<=20;j++){
    if(j>7 && j<13)continue;
    const x=j*span-half;
    box(x-2,531,5,35,navy);box(x-1,531,2,33,'#bad7d9');
    box(x-2,562,5,3,'#cf955e');
  }
  // Set the entrance between the last seat row and the gate paving.
  // Continuous lintel, recessed full-height glass and four paired doors.
  box(-portalHalf,504,portalHalf*2,60,navy);
  box(-portalHalf,504,portalHalf*2,3,'#f1ba67');
  box(-portalHalf,507,portalHalf*2,16,'#304d67');
  // Folded metal cheeks flank the recessed sign. Keep the centre clear of the type.
  box(-portalHalf,507,portalHalf*2,2,'#172a43');
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    box(73,508,30,15,'#14283e');
    for(let j=0;j<3;j++){
      const left=76+j*8;
      c.beginPath();c.moveTo(left,521);c.lineTo(left+4,510);
      c.lineTo(left+9,510);c.lineTo(left+5,521);c.closePath();
      c.fillStyle=j===1?'#fff5ce':s<0?'#62dce8':'#ffaf58';c.fill();
    }
    c.restore();
    box(s*portalHalf-2,504,4,60,'#192636');
    box(s*portalHalf-1,504,1,58,'#9ccdd3');
  }
  box(-portalHalf,523,portalHalf*2,2,'#8db6ce');
  box(-portalHalf,525,portalHalf*2,3,'#101d34');
  box(-portalHalf+3,564,2*portalHalf-6,5,'#18203940');
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=white;
  c.font='bold 14px sans-serif';c.fillText('QUBIT  STADIUM',0,515);
  for(let i=0;i<4;i++){
    const x=-80+i*40;
    box(x,526,39,36,'#557698');
    for(let d=0;d<2;d++){
      const u=x+2+d*18;
      box(u,528,17,32,navy);
      windowFrame(c,'tower',u,528,17,31,(x,y,w,h)=>{
        box(x,y,w,h,'#234765');box(x,y,w,h*.3,'#689db2');
        box(x+1,y+1,w-2,1.5,'#ffecb7');
        box(x,y+h-5,w,5,'#326780');
        box(x+(d?2:w-5),y+9,3,11,'#56839b');
        // Offset continuous reflections within the glass before the frame and bars.
        c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
        c.translate(x+(d?0:8),y);c.transform(1,0,-.45,1,0,0);
        box(0,0,4,h,'#bdf9ff69');box(6,0,1,h,'#f1ffff8c');
        c.restore();
      });
      box(u+2,530,2,25,'#caefff80');
      box(u+1,538,15,1.5,'#193550');
      box(u+2,549,13,1,'#0f2239');
      box(u+2,547,13,2,'#e5af60');
      box(u+(d?2:13),544,2,8,'#ffdea2');
    }
    box(x,561,39,2,'#e5c484');
  }
  for(const x of sconces){
    box(x-8,526,16,36,'#36516b');
    box(x-6,531,12,22,navy);box(x-4,534,8,16,'#e6a658');
    for(const y of [531,551]){
      box(x-6,y,12,2,'#112439');box(x-5,y,10,1,'#b9d1da');
    }
    box(x-3,556,6,2,'#68eacb');
    box(x-2,534,4,14,'#fff2bb');
  }
  c.restore();
}

const plinth=568;
let reflection:HTMLCanvasElement|undefined;
function wetArcade(){
  if(!reflection){
    const sheet=document.createElement('canvas');
    sheet.width=Math.ceil(straight+6);sheet.height=plinth-504;
    const g=sheet.getContext('2d')!;
    g.translate(sheet.width/2,plinth);g.scale(1,-1);
    southFront(g);
    reflection=sheet;
  }
  return reflection;
}

function stadiumShell(c:C,margin:number){
  c.roundRect(-half-532-margin,-532-margin,straight+1064+2*margin,532+plinth+2*margin,532+margin);
}

export const stadiumGround:GroundPass=(c,light,rain,t)=>{
  if(!stadiumVisible(c))return;
  c.save();
  c.translate(2*arena.x,2*arena.y);c.scale(2*stadiumScale,2*stadiumScale);
  // Only shade the pavement outside the swept footprint of the shell.
  c.save();
  c.beginPath();c.rect(-980,-640,1960,1300);
  stadiumShell(c,0);
  c.clip('evenodd');
  c.fillStyle='#13203b';
  c.globalAlpha=.24;
  c.beginPath();stadiumShell(c,4);c.fill();
  if(light.power>.01){
    const [dx,dy]=castVector(light,75);
    c.translate(dx,dy);c.globalAlpha=.38*light.power;
    c.beginPath();stadiumShell(c,0);c.fill();
  }
  c.restore();
  if(light.power>.01){
    const [dx,dy]=castVector(light,81);
    c.save();c.fillStyle='#162441';c.globalAlpha=.39*light.power;
    for(const {x,y} of floodlights){
      c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);
      c.lineTo(x+dx+5,y+dy);c.lineTo(x+dx-5,y+dy);c.fill();
      c.fillRect(x+dx-34,y+dy-3,68,6);
    }
    c.restore();
  }
  if(rain && c.getTransform().a>.22){
    const sheet=wetArcade();
    c.save();
    for(let j=0;j<sheet.height;j+=2){
      const offset=Math.sin(t*3.1+j*1.73)*(.45+j*.046);
      c.globalAlpha=.6*(1-j/sheet.height)**1.25;
      c.drawImage(sheet,0,j,sheet.width,2,offset-sheet.width/2,plinth+j*.58,sheet.width,1.28);
    }
    c.restore();
  }
  c.restore();
};

// Mast heads, pools and cast shadows share the same four sources.
export const floodlights=[-640,640].flatMap(x=>[-456,550].map(y=>({x,y,head:y-66})));
function stadiumVisible(c:C){
  const {a,d,e,f}=c.getTransform();
  return (arena.x-410)*2*a+e<c.canvas.width && (arena.x+410)*2*a+e>0 &&
    (arena.y-290)*2*d+f<c.canvas.height && (arena.y+270)*2*d+f>0;
}

let exposure:Path2D|undefined;
export function stadiumExposure(c:C){
  if(!stadiumVisible(c))return;
  if(!exposure){
    const mask=loop(400);
    mask.rect(-portalHalf,507,portalHalf*2,16);
    mask.rect(-scorePanel.halfWidth,scorePanel.top,2*scorePanel.halfWidth,scorePanel.bottom-scorePanel.top);
    exposure=new Path2D();
    const scale=2*stadiumScale;
    exposure.addPath(mask,{a:scale,d:scale,e:2*arena.x,f:2*arena.y});
  }
  return exposure;
}

// The mown pitch and running track receive light before players are painted.
export function fieldLighting(c:C,night:number){
  if(night<=.01)return;
  c.save();c.translate(2*arena.x,2*arena.y);c.scale(2*stadiumScale,2*stadiumScale);
  c.clip(loop(400));
  c.globalAlpha*=night;
  c.globalCompositeOperation='screen';
  for(const {x,head} of floodlights){
    const u=x*.58,v=head*.54,r=534;
    const pool=c.createRadialGradient(u,v,0,u,v,r);
    pool.addColorStop(0,'#e3ffdc45');
    pool.addColorStop(.52,'#b7ffe825');
    pool.addColorStop(1,'#93def400');
    c.fillStyle=pool;c.fillRect(u-r,v-r,2*r,2*r);
  }
  c.restore();
}

const bayWidth=straight/20;
const glaze=(x:number,y:number,w:number,h:number,amber:boolean)=>
  paintedLights('tower',w,h).map(p=>({...p,x:x+p.x,y:y+p.y,amber}));
const lobbyGlass=Array.from({length:20},(_,i)=>{
  const x=(i-10)*bayWidth;
  const top=-562-Math.floor((10-Math.abs(i-9.5))/3)*8;
  return [
    ...(i<7||i>=13?glaze(x,532,bayWidth,31,i%3!==0):[]),
    ...(i<5||i>=15?glaze(x+2,top+9,bayWidth-4,-543-top,i%4===0):[]),
  ];
}).flat();

// Keep the recessed guides off the north crossing approaches.
const guideLights=Array.from({length:Math.floor((northConcourse[2]-northConcourse[0])/36)},(_,i)=>
  northConcourse[0]+18+i*36).filter(u=>stadiumCrosswalks.every(x=>Math.abs(x-u)>=18))
  .map(u=>({x:(u-arena.x)/stadiumScale,y:(northConcourse[1]-10-arena.y)/stadiumScale}));

function concourseLighting(c:C){
  for(const {x,y} of guideLights){
    const light=c.createRadialGradient(x,y,1,x,y,23);
    light.addColorStop(0,'#ffdea6b2');light.addColorStop(1,'#ffbd6500');
    c.fillStyle=light;c.fillRect(x-23,y-23,46,46);
    c.fillStyle='#fff9c9';c.fillRect(x-5,y-1.5,10,3);
  }
  for(const p of lobbyGlass){
    c.fillStyle=p.amber?'#ffd18e92':'#86eaff83';
    c.fillRect(p.x,p.y,p.w,p.h);
    c.fillStyle=p.amber?'#fff5bdaa':'#d7ffff92';
    c.fillRect(p.x,p.y,p.w,Math.min(2,p.h));
  }
  // Light through the two panes of each door stops at the push bars.
  for(let i=0;i<4;i++)for(const d of [0,1]){
    const x=-76+i*40+d*18;
    c.fillStyle='#ffdc9980';c.fillRect(x,530,13,8);
    c.fillStyle='#a5edff66';c.fillRect(x,540,13,7);c.fillRect(x,550,13,8);
    const light=c.createLinearGradient(0,563,0,594);
    light.addColorStop(0,'#ffcb7c80');light.addColorStop(1,'#ffdc8700');
    c.fillStyle=light;
    c.beginPath();c.moveTo(x,563);c.lineTo(x+13,563);
    c.lineTo(x+16,594);c.lineTo(x-3,594);c.closePath();c.fill();
  }
  for(let i=0;i<sections;i++)for(const r of [410,452,494]){
    const p=onOval(i*ovalLength(r)/sections,r);
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.dy,p.dx));
    c.fillStyle='#ffdb82';c.fillRect(-4,-1,8,2);
    c.restore();
  }
}

// Emissive light belongs above the night wash. Keep the wash off the roads.
export function stadiumLighting(c:C,night:number){
  if(!stadiumVisible(c))return;
  c.save();
  c.scale(2,2);
  c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  c.globalCompositeOperation='screen';
  c.globalAlpha*=night;
  for(const side of [-1,1]){
    c.save();c.translate(side*half,0);c.scale(side,1);
    c.lineWidth=4;
    for(let i=0;i<48;i++){
      const a=i*Math.PI/48-Math.PI/2;
      c.beginPath();c.arc(0,0,526,a+.003,a+Math.PI/48-.003);
      c.strokeStyle=i%6?'#76f7fe':'#ffd072';c.stroke();
    }
    c.restore();
  }
  for(const x of sconces){
    const glow=c.createRadialGradient(x,542,2,x,542,31);
    glow.addColorStop(0,'#ffdc8cd9');glow.addColorStop(1,'#ffbb6600');
    c.fillStyle=glow;c.fillRect(x-31,511,62,62);
  }
  // Reflected light from the inner fascia falls off toward the back row.
  c.lineWidth=20;
  for(let row=0;row<5;row++){
    c.strokeStyle='rgba(113,181,214,'+(.145-row*.021)+')';
    c.stroke(loop(411+20*row));
  }
  concourseLighting(c);
  for(const {x,y} of floodlights){
    c.fillStyle='#fffef1';
    for(let i=0;i<12;i++)c.fillRect(x-32+i%6*11,y-77+Math.floor(i/6)*12,9,10);
    const halo=c.createRadialGradient(x,y-66,0,x,y-66,94);
    halo.addColorStop(0,'#fffbcdae');halo.addColorStop(1,'#fff9ea00');
    c.fillStyle=halo;c.fillRect(x-94,y-160,188,188);
  }
  c.restore();
}

export function stadiumLife(c:C,t:number,night:number){
  const view=c.getTransform();
  if(view.a*(arena.x-940)+view.e>c.canvas.width||view.a*(arena.x+940)+view.e<0)return;
  c.save();c.translate(arena.x,arena.y);c.scale(stadiumScale,stadiumScale);
  for(const {x,y} of guideLights){
    c.fillStyle='#34415a';c.fillRect(x-7,y-3,14,6);
    c.fillStyle='#a1b6bb';c.fillRect(x-5,y-1.5,10,3);
  }
  // Pennants on the press roof share one wind direction with a phase lag.
  for(const i of [-8,-5,-1,1,5,8]){
    const x=i*straight/20,y=Math.abs(i)<=5?scorePanel.top:-562;
    c.fillStyle=navy;c.fillRect(x-1.6,y-29,3.2,30);
    c.fillStyle=white;c.fillRect(x-1,y-29,1,29);
    for(let j=0;j<21;j++){
      const v=y-28+Math.sin(j*.29-t*4+i)*j*.12;
      c.fillStyle=i<0?'#177f98':'#d85245';c.fillRect(x+j,v,1.25,12);
      c.fillStyle=white;c.fillRect(x+j,v+4,1.25,3);
    }
  }
  for(const sign of [-1,1])for(let i=0;i<40;i++){
    const u=-half+straight*i/40;
    const lit=(i+Math.floor(t*5))%10;
    if(sign>0&&Math.abs(u)<portalHalf+12)continue;
    c.fillStyle=lit<2?'#fff5b4':lit<5?'#5adadb':'#437997';
    c.fillRect(u,sign*529,straight/40-2,2);
  }
  for(const {x,y} of floodlights){
    c.fillStyle=navy;c.fillRect(x-11,y-4,22,6);
    c.fillRect(x-5,y-56,10,56);c.fillRect(x-35,y-81,70,30);
    c.fillStyle='#7792ae';c.fillRect(x-3,y-50,3,46);
    c.fillRect(x-34,y-80,67,2);
    c.fillStyle='#d3e2e8';c.fillRect(x-3,y-50,1,44);
    for(let j=0;j<12;j++){
      c.fillStyle=night>.25?'#fffbd9':'#b1cfdb';c.fillRect(x-32+j%6*11,y-77+Math.floor(j/6)*12,9,10);
    }

  }
  c.restore();
}

// A saved trip must finish at the public gate. Never accept a stale seat
// as permission to teleport a walker from another destination.
export function restoredChair(view:{stadiumSeat?:number;route?:number[];x:number;y:number;classic:boolean;bike?:boolean},gate:readonly number[]){
  const n=view.stadiumSeat;
  if(!n||!Number.isInteger(n)||view.classic||view.bike)return;
  if((view.route?.at(-2)??view.x)!==gate[0]||(view.route?.at(-1)??view.y)!==gate[1])return;
  return grandstand[n-1];
}

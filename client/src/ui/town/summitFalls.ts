import { mulberry32 } from '../../../../shared/hash';

type C=CanvasRenderingContext2D;
// Cross sections of the melt channel, from the spring to the plunge pool.
// Zero lateral velocity on each lip lets the falling sheet turn smoothly.
export const ledges=[
  {x:1156,y:-1328,r:7},{x:1108,y:-1288,r:12},
  {x:1124,y:-1232,r:15},{x:1112,y:-1160,r:21},
];
export const plunge=ledges[ledges.length-1];
export function channelAt(y:number){
  const k=Math.max(1,ledges.findIndex(p=>p.y>=Math.min(y,plunge.y)));
  const a=ledges[k-1],b=ledges[k];
  const f=Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y)));
  const u=f*f*(3-2*f);
  return {x:a.x+(b.x-a.x)*u,y:a.y+f*(b.y-a.y),
    r:a.r+(b.r-a.r)*u+Math.sin(f*Math.PI)**2*(1.4*Math.sin(y*.19)-1.5)};
}
const banks=Array.from({length:plunge.y-ledges[0].y+1},(_,i)=>channelAt(ledges[0].y+i));
function section(c:C,a:number,b:number,color:string|CanvasGradient){
  c.beginPath();
  for(const p of banks)c.lineTo(p.x+p.r*a,p.y);
  for(let i=banks.length-1;i>=0;i--){
    const p=banks[i];c.lineTo(p.x+p.r*b,p.y);
  }
  c.closePath();c.fillStyle=color;c.fill();
}

export function paintRavine(c:C){
  const rand=mulberry32(7712);
  c.save();
  const depth=c.createLinearGradient(0,ledges[0].y,0,plunge.y);
  depth.addColorStop(0,'#1e4564');depth.addColorStop(.83,'#213659');
  depth.addColorStop(1,'#0e496000');
  section(c,-1.46,1.46,depth);
  const water=c.createLinearGradient(0,ledges[0].y,0,plunge.y+2);
  for(const [i,p] of ledges.entries()){
    const f=(p.y-ledges[0].y)/(plunge.y+2-ledges[0].y);
    if(i)water.addColorStop(f-.08,'#278bb5');
    water.addColorStop(f,'#bbffff');
    if(p!==plunge)water.addColorStop(f+.065,'#55cee2');
  }
  section(c,-1,1,water);
  // Thin, uneven curtains, brightest on the sunward face.
  for(let i=0;i<34;i++){
    const u=rand()*1.88-.94;
    section(c,u,u+.012+rand()*.04,i%3?'#efffff42':'#1c5e8e44');
  }
  for(const side of [-1,1]){
    for(let i=0;i<banks.length-9;i+=3+Math.floor(rand()*4)){
      const {x,y,r}=banks[i];
      const size=(5+rand()*9)*Math.min(1,(plunge.y-y)/26);
      const h=size*(.42+.5*rand());
      c.save();c.translate(x+side*(r-1+rand()*2),y);c.scale(side,1);
      const face=(color:string,...points:number[])=>{
        c.beginPath();
        for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
        c.closePath();c.fillStyle=color;c.fill();
      };
      face('#192f50',-1,2,size*.4,-h,size,-h*.5,size+2,4,2,h);
      face(side<0?'#49678e':'#7499be',-1,2,size*.4,-h,size,-h*.5,size*.35,h*.55);
      face('#a7d6ef',-1,1,size*.4,-h,size,-h*.5,size*.34,-1);
      if(rand()>.26)face('#eefcff',-2,1,size*.4,-h,size,-h*.5,size*.42,-h*.49);
      c.restore();
    }
  }
  c.restore();
}

export function cascadingWater(c:C,t:number,night:number){
  c.save();
  for(let k=1;k<ledges.length;k++){
    const a=ledges[k-1],b=ledges[k],drop=b.y-a.y;
    for(let j=0;j<28;j++){
      const f=(t*(.86+.08*(j%4))+j*.367+k*.31)%1;
      const offset=.84*Math.sin(j*23+k);
      c.beginPath();
      for(let n=0;n<6;n++){
        const s=Math.min(1,f+n*.021);
        const p=banks[a.y-ledges[0].y+Math.round(drop*s*(.37+.63*s))];
        c.lineTo(p.x+p.r*offset,p.y);
      }
      c.lineWidth=.55+j%4*.38;c.strokeStyle=j%3?'#b8ffffa1':'#ffffffdc';c.stroke();
    }
    const spray=b===plunge?2:1;
    const mist=c.createRadialGradient(b.x,b.y,1,b.x,b.y,b.r*1.65);
    mist.addColorStop(0,night>.5?'#75faffba':'#efffffce');mist.addColorStop(1,'#a4faff00');
    c.save();c.translate(0,b.y*.4);c.scale(1,.6);
    c.fillStyle=mist;c.fillRect(b.x-2*b.r,b.y-2*b.r,4*b.r,4*b.r);c.restore();
    for(let i=0;i<40;i++){
      const f=(t*(.9+.08*(i%5))+i*.237)%1;
      const x=b.x+Math.cos(i*5)*(b.r*.84+spray*7*f);
      const y=b.y+Math.sin(i)*3-(21+i%12)*spray*f*(1-f)+6*f;
      c.globalAlpha=1-f*f;
      c.fillStyle=i%3?'#edffff':'#84efff';
      c.beginPath();c.ellipse(x,y,3-2.6*f,1.7-1.4*f,0,0,2*Math.PI);c.fill();
    }
    c.globalAlpha=1;
  }
  c.restore();
}

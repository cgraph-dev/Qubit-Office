import { surfaceLight } from '../../art/town/surfaceLight';
import {marinaSeats,seatPose,type MarinaSeat} from './marinaResidents';
import { model, sailings, vessel, vesselWater } from './harborFleet';
import {deckhand,rentalPair,rescueFlash} from './marinaCrew';
import {clubPose,clubCraft,kayakPose} from './marinaTraffic';
import { launchMarks, marinaSpans, fairway, marinaLaunch } from './marinaPlan';
import { tools } from '../../world/render/drawingTools';
import { silhouette } from '../../art/town/silhouette';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';

type C=CanvasRenderingContext2D;

export const bridges=[1540,1740,1952];

export function jettyPosts(top:number,bottom:number){
  const posts:number[]=[];
  for(let y=top+4;y<=bottom;y+=16)posts.push(y);
  return posts;
}

export function pierLantern(c:C,u:number,v:number){
  const {box}=tools(c);
  box(u-2,v-9,4,6,'#16263e');
  box(u-1.3,v-8,2.6,3.8,'#ffe7a4');
  box(u-2.6,v-10,5.2,1.5,'#233c4d');
  box(u-1.6,v-11,3.2,1,'#ffcb73');
}

export function jettyBoards(c:C,x:number,top:number,bottom:number,width:number){
  const {box}=tools(c);
  const a=width/2;
  for(let y=top;y<bottom-3;y+=4){
    box(x-a+1,y,width-2,3.55,y%8<4?'#bd7346':'#ce8852');
    box(x-a+1,y,width-2,.65,'#ffcb87');
    for(const d of [-1,1])box(x+d*(a-2),y+1,.6,1,'#763c39');
  }
}

export function jetty(c:C,x:number,top:number,bottom:number,width:number,gate?:number){
  const {box,oval}=tools(c);
  const a=width/2;
  box(x-a+2,top+3,width+1,bottom-top,'#1c374675');
  box(x-a,top,width,bottom-top,'#5b3733');
  jettyBoards(c,x,top,bottom,width);
  const posts=jettyPosts(top,bottom);
  for(const d of [-1,1]){
    const u=x+d*a;
    const spans=gate===undefined?[[top,bottom]]:[[top,gate-6],[gate+10,bottom]];
    for(const [a,b] of spans){
      box(u-.8,a,1.6,b-a,'#713748');
      box(u-.5,a,1,b-a,'#f4b457');
    }
    for(const y of posts){
      if(gate!==undefined && y>gate-6 && y<gate+10)continue;
      box(u-1.6,y-4,3.2,6,'#473040');box(u-1,y-4,1,5,'#ce744b');
      oval(u,y-4,2,1.4,'#402638');oval(u,y-4.4,1.6,1,'#ffe797');
    }
  }
}

function clubHull(c:C,club:number,j:number,t:number,boat:ReturnType<typeof clubPose>,seats:MarinaSeat[],active?:ReadonlySet<string>){
  const {box,oval}=tools(c);
  const colors=['#d24843','#116d84','#c88534','#795391'];
  if(club===2620)return rentalPair(c,boat,seats,t,active);
  const helm=seatPose(seats[0],boat,t);
  silhouette(c,'M-7 16Q-10 -12 0 -22Q10 -12 7 16Q0 19 -7 16Z','#fff2c7','#142f45',1);
  silhouette(c,'M-6 14Q-8 -10 0 -19Q8 -10 6 14Z',colors[j%4],'#de934c');
  for(const d of [-1,1])for(const v of [-4,7])oval(d*7,v,1.1,2.1,'#e1faf4');
  if(club===3800){
    box(-5,-10,10,17,'#18384f');box(-4,-9,8,3,'#7cc6d7');
    box(-5,-5,10,8,'#fff9d9');box(-3,-4,6,3,'#3b5f72');
    for(const side of [-1,1]){
      box(side*4-1,-9,2,3,'#ccffff');
      const flash=!boat.tied&&rescueFlash(t,j,side);
      box(side*3-1,-4,2,2,flash?'#fffbd9':side<0?'#ff5257':'#4c94ff');
      if(flash)oval(side*3,-3,4,3,side<0?'#ff61488a':'#4baaff99');
      box(side*4-1,4,2,3,'#b06938');
    }
    deckhand(c,helm.x,helm.y,seats[0],'#ed4f30',active);
    box(-1,-9,1,3,'#28415a');
    box(-5,9,10,3,'#d59b57');box(-3,16,6,4,'#364357');
  }else{
    box(-4,3,8,10,'#223b57');box(-3,9,6,2,'#d29d6a');
    box(-1,-16,2,27,'#ede3cb');
    silhouette(c,'M0 -15L5 2L0 5Z','#fffbe1','#866049');
    silhouette(c,'M-1 -11L-6 2H-1Z','#8fcced','#34516c');
    box(-6,2,12,1,'#f2d89e');
    for(let i=0;i<5;i++){
      box(1+i,-15+Math.sin(t*4+i*.7+j)*i*.25,1,3-i*.4,colors[j%4]);
    }
    box(-2.5,6,5,2,'#6094a7');
    box(-2.5,6,2,1,'#b5f2fb');
    deckhand(c,helm.x,helm.y,seats[0],'#f3a322',active);
  }
}

export function waterFeatures():StreetLayer[]{
  const layers:StreetLayer[]=[];
  function at(x:number,y:number,draw:(g:C,t:number)=>void,hue:'amber'|'ice'|'mint'='amber'){
    layers.push({x:2*x,y:2*y,paint(g,t){
      g.save();g.translate(2*x,2*y);g.scale(2,2);
      draw(g,t);g.restore();
    },glow(g,t,n){
      lamp(g,2*x,2*y,24,n*(.53+.1*Math.sin(t*1.6+x)),hue);
    }});
  }
  for(const craft of clubCraft){
    const {club,x:u,y,side,j}=craft;
    const seats=marinaSeats.filter(s=>s.craft===craft);
    layers.push({x:2*u,y:y*2,extent:{halfWidth:224,above:56,below:180},
      paint(g,t,_openings,night=0,_drill,_visitors,_zoo,_theme,_lift,_bypass,_hour,active){
      const boat=clubPose(craft,t);
      g.save();g.scale(2,2);
      const roll=t*1.7+u;
      const {oval}=tools(g);
      // Lines run from the fixed deck edge to the bobbing hull.
      g.strokeStyle='#675144';
      g.lineWidth=.85;
      if(boat.tied)for(const d of [-1,1]){
        g.beginPath();
        g.moveTo(u-side*12,y+d*13);
        g.lineTo(boat.x-side*5,boat.y+d*8);
        g.stroke();
      }
      g.translate(boat.x,boat.y);
      // The hull rolls, but the reflected sky and signal lights stay vertical.
      const cos=Math.cos(boat.angle),sin=Math.sin(boat.angle);
      for(const d of [-1,1]){
        const x=d*5*cos+10*sin,v=d*5*sin-10*cos;
        for(let k=0;k<8;k++){
          const wave=Math.sin(t*3+u+k*1.6);
          g.globalAlpha=(1-k/8)*(.28+.55*night);
          g.fillStyle=club===2620?'#ffd495':d<0?'#ff927a':'#79ffec';
          g.fillRect(x+wave*1.5-2,v+7+3*k,4+wave,1);
        }
      }
      g.globalAlpha=1;
      // Trail the actual path during turns, including when backing off the pier.
      if(!boat.tied){
        for(let k=1;k<=10;k++){
          const past=t-k*.07;
          const prev=clubPose(craft,past);
          const dx=prev.x-boat.x,dy=prev.y-boat.y;
          const speed=Math.hypot(dx,dy);
          if(speed<.1)continue;
          g.globalAlpha=Math.min(.85,speed/k)*(1-k/11);
          g.fillStyle='#cafaff';
          for(const d of [-1,1]){
            if(club===2620){
              const p=kayakPose(prev,d,j,past);
              const stern=p.y+(dx*Math.sin(prev.angle)-dy*Math.cos(prev.angle)>0?-14:14);
              const lateral=p.x+d*k*.16;
              g.fillRect(dx+lateral*Math.cos(prev.angle)-stern*Math.sin(prev.angle),
                dy+lateral*Math.sin(prev.angle)+stern*Math.cos(prev.angle),1.4,.85);
              continue;
            }
            const spread=d*(6+k*.32);
            g.fillRect(dx+(dx*12-dy*spread)/speed,dy+(dy*12+dx*spread)/speed,2.2,1);
          }
        }
        g.globalAlpha=1;
      }
      g.rotate(boat.angle);
      for(const d of [-1,1]){
        oval(d*9,Math.sin(roll+d)*6,1,9,'#beffffa8');
        oval(d*10,12+Math.sin(roll+d)*3,.6,3,'#b4efffcc');
      }
      oval(1,2,9,21,'#123b5552');
      clubHull(g,club,j,t,boat,seats,active);
      if(club!==2620)for(const d of [-1,1]){
        oval(d*5,-10,1.3,1.3,'#19324b');
        oval(d*5,-10,.85,.85,d<0?'#ff6458':'#5affc9');
      }
      g.restore();
    },glow(g,t,n){
      const boat=clubPose(craft,t);
      if(club===2620)return;
      g.save();g.translate(boat.x*2,boat.y*2);g.rotate(boat.angle);
      for(const d of [-1,1])lamp(g,d*10,-20,11,n*.74,d<0?'rose':'mint');
      if(club===3800&&!boat.tied)for(const d of [-1,1]){
        if(rescueFlash(t,j,d))lamp(g,d*6,-6,19,n*.95,d<0?'rose':'ice');
      }
      g.restore();
    }});
  }
  const launch = sailings.find(({kind})=>kind==='launch')!;
  const launchScale=.38;
  function drawLaunch(g:C,t:number,night:number,lightPass=false,hour=12){
    const {x,y,heading}=marinaLaunch(t);
    const m=g.getTransform();
    if ((x+52)*2*m.a+m.e<0 || (x-52)*2*m.a+m.e>g.canvas.width ||
        (y+52)*2*m.d+m.f<0 || (y-52)*2*m.d+m.f>g.canvas.height) return;
    g.save();
    g.scale(2,2);
    // Occlude the hull progressively at the two edges of each span.
    g.beginPath();
    g.moveTo(2378,242);g.lineTo(3978,242);g.lineTo(3978,302);
    g.lineTo(2456,302);g.lineTo(2456,532);g.lineTo(2378,532);g.closePath();
    for(const {left,right} of marinaSpans) g.rect(left-1,242,right-left+2,60);
    g.clip('evenodd');
    if(!lightPass){
      // Drop spray at the stern's old world coordinates, not in the
      // current heading. Clip the wake and light together under each deck.
      for(let i=0;i<20;i++){
        const age=(t*1.35+i/20)%1;
        const old=marinaLaunch(t-age*.8);
        const project=model(old.heading);
        g.fillStyle=i%3?'#aaf4ff':'#fffce2';
        g.globalAlpha=.85*(1-age);
        for(const sign of [-1,1]){
          const [u,v]=project(-24,sign*(5+age*11+Math.sin(t*5+i)));
          g.fillRect(old.x+u*launchScale,old.y+v*launchScale,1.8,.72);
        }
      }
      g.globalAlpha=1;
    }
    g.translate(x,y);
    g.scale(launchScale,launchScale);
    if(!lightPass){
      vesselWater(g,launch,heading,t,night,1,surfaceLight(hour));
      vessel(g,launch,heading,t,night);
    }else{
      const at=model(heading);
      for(const side of [-1,1]){
        const [u,v]=at(19,side*5,11);
        lamp(g,u,v,10,night*.78,side<0?'rose':'mint');
      }
    }
    g.restore();
  }
  layers.push({y:fairway[1]*2,paint:(g,t,_doors,night=0,_drill,_visitors,_age,_theme,_lift,_bypass,hour)=>drawLaunch(g,t,night,false,hour),
    glow:(g,t,n)=>{if(n>0)drawLaunch(g,t,n,true);}});

  // Small lateral marks pick out the passage under the bridges.
  for(const {x,y,red} of launchMarks){
    const bob=(t:number)=>Math.sin(t*2+y+x)*.65;
    const pulse=(t:number)=>.3+.7*Math.max(0,Math.cos(t*3+y))**6;
    layers.push({x:2*x,y:2*y,paint(g,t,_doors,night=0){
      const {box,oval}=tools(g);
      g.save();g.translate(2*x,2*y);g.scale(2,2);
      const v=bob(t),light=pulse(t);
      const tint=red?'#ff785f':'#65ffde';
      for(let j=0;j<6;j++){
        g.globalAlpha=(1-j/6)*(.35+night*.6*light);
        box(-2+j*.25+Math.sin(j+t*4),2+j,4-j*.4,.65,j%2?tint:'#cffffa');
      }
      g.globalAlpha=1;
      oval(0,1,4,1.3,'#c8ffffae');
      oval(0,v,2.4,1.4,'#1d3349');
      box(-1.5,v-4,3,4,red?'#df523c':'#168471');
      box(-1.5,v-3,3,1,'#fff7cd');
      oval(0,v-5,1.3,1.2,tint);
      oval(0,v-5,light,.8,'#fff7ab');
      g.restore();
    },glow(g,t,n){
      lamp(g,2*x,2*(y+bob(t)-5),18,n*pulse(t),red?'rose':'mint');
    }});
  }
  for(const x of bridges)for(const y of [26,108]){
    at(x,y,(g,t)=>{
      const {box,oval}=tools(g);
      for(const d of [-1,1]){
        box(d*8-2,-6,4,8,'#462c42');box(d*8-1,-5,2,4,'#ffe998');
        oval(d*8,-6,3,1.5,'#57324d');oval(d*8,-7,1,1,'#ffcf6a');
        oval(d*8,-4,1.3,.5+.4*Math.sin(t*2+x),'#fffce7');
        oval(d*13,60-y+Math.sin(t*2+x)*2,3,.6,'#b2ffffa0');
      }
    });
  }
  for(const x of [1488,1632,1832,2002])at(x,60,(g,t)=>{
    const {oval}=tools(g);
    for(let i=0;i<5;i++){
      const a=t*.5+i*1.3+x;
      oval(19*Math.sin(a),6*Math.cos(a),3+Math.sin(a),.6,'#c7ffffa0');
    }
  },'ice');
  // The moon pool is the only water feature in the four cloisters.
  layers.push({x:5116,y:1008,paint(){},glow(c,t,n){
    lamp(c,5116,1008,22,n*(.38+.06*Math.sin(t*1.6)),'mint');
  }});
  return layers;
}

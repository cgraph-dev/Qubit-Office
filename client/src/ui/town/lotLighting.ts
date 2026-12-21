import { lamp } from '../../art/town/lamp';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { shoreActivity } from './expansion';

type C = CanvasRenderingContext2D;
type Hue = Parameters<typeof lamp>[5];

// The outdoor activity canvases are drawn on a 384 × 224 stage. Landmark
// plots each retain their own grid, including the independent shore stage.
export const openPlots = ['farm','pool','beach','garden','park','marina','football','court','pingpong',
  'square','port','cemetery','zoo','forest','cave','dungeon'] as const;

export function lotLighting(c:C,lots:Record<string,number[]>,time:number,night:number) {
  if(night<=.02)return;
  const m=c.getTransform();
  for(const id of openPlots){
    if(!lots[id])continue;
    const [x,y,w,h]=id==='beach'?shoreActivity(lots[id]):lots[id];
    if((x+w/2)*m.a+m.e<0||(x-w/2)*m.a+m.e>c.canvas.width||
      y*m.d+m.f<0||(y-h)*m.d+m.f>c.canvas.height)continue;
    c.save();
    c.translate(x-w/2,y-h);
    const [ink,enamel,gold,light]=finishes[districtStyle(id)];
    function lens(u:number,v:number,hue:Hue='amber',radius=12,span=3) {
      const shine=.86+.14*Math.sin(time*1.7+u*.14+v*.27);
      c.fillStyle=ink;
      c.fillRect(u-span/2-1,v-1.6,span+2,3.2);
      c.fillStyle=enamel;
      c.fillRect(u-span/2-.5,v-1.2,span+1,2.4);
      c.fillStyle=hue==='amber'?gold:light;
      c.fillRect(u-span/2,v-.85,span,1.7);
      lamp(c,u,v,radius,shine,hue);
    }
    c.globalAlpha=night;
    if(id==='port'){
      // Project warehouse dormers and six-pane stall windows from dock().
      c.translate(w/2-148*2,h-760*2);
      c.scale(2,2);
      c.globalCompositeOperation='screen';
      for(const mid of [72,148,240])for(const side of [-1,1]){
        const u=mid+23*side;
        c.fillStyle=gold;
        for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(u-6+i*4,705+j*6,3,5);
        for(let i=0;i<3;i++)c.fillRect(mid+side*22-5+i*3.5,676,3,6);
        lamp(c,u,710,15,.55+.13*Math.cos(time+mid));
      }
    } else if(id==='square'){
      const ripple=2*Math.sin(time*2);
      for(const side of [-1,1])lamp(c,w/2+side*22,h/2,36+ripple,.66,'ice');
    } else if(id==='forest'){
      lamp(c,w/2+82,h-100,38+4*Math.sin(time*6),.85);
    } else if(id==='cave'||id==='dungeon'){
      lamp(c,w/2,h-50,44+5*Math.sin(time*2),.62,'rose');
    } else if(id==='cemetery'||id==='zoo'){
      c.scale(w/(id==='zoo'?128:81),h/(id==='zoo'?108:80));
      if(id==='zoo')for(const u of [58,70])lens(u,98,'amber',7,1.6);
      else for(const u of [33,48])lens(u,76,'mint',9,1.6);
    } else if(id==='court'||id==='football'||id==='pingpong'){
      const radius=id==='pingpong'?14:40;
      for(const u of [w*.18,w*.82])for(const v of [h*.06,h*.94]){
        lens(u,v,'ice',radius,radius*.32);
        lamp(c,u,v<h/2?v+radius:v-radius,radius*1.55,.24,'ice');
      }
    } else {
      c.scale(w/384,h/224);
      if(id==='farm'){
        for(const u of [234,320]){
          c.fillStyle='#ffdc8a';
          for(const dx of [2,10])for(const dy of [75,84])c.fillRect(u+dx,dy,7,7);
          lamp(c,u+9,83,24,.6);
        }
        for(const u of [261,287,313])lens(u,66,'amber',14,5);
      } else if(id==='marina'){
        for(const [u,end] of [[23,92],[128,61],[282,50]])
          for(const dx of [1,31])for(const v of [10,end-6])lens(u+dx,v,dx===1?'mint':'rose',15);
      } else if(id==='park'){
        for(const u of [257,274,302,319])lens(u,67,'amber',21,4);
      } else if(id==='garden'){
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          lamp(c,288+21*Math.cos(a),80+13*Math.sin(a),12,.58+.26*Math.cos(time*2-a),'mint');
        }
      } else if(id==='pool'){
        for(const u of [31,352])for(const v of [72,106,140,174])lens(u,v,'ice',21);
        for(const u of [167,217])lens(u,10,'amber',15,5);
      } else if(id==='beach'){
        for(let j=0;j<9;j++)lens(239+j*13,66,j%2?'rose':'mint',14,4);
        for(const u of [36,190])lens(u,59,'ice',18);
      }
    }
    c.restore();
  }
}

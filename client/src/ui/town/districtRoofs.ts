import {returnWall} from './blockDepth';
import {cutPane} from './windows';

type Tier = [left:number,right:number,height:number,bays:number];
type Style = 'stone'|'balcony'|'glass'|'works'|'marquee';
type Section = {style:Style;stone:string;metal:string;accent:string;wings:Tier[]};
const wing = (style:Style,stone:string,metal:string,accent:string,...wings:Tier[]):Section=>
  ({style,stone,metal,accent,wings});

// Secondary buildings rise behind the original street elevations. Leave
// separate rooflines for civic pediments, stage domes and dispatch towers.
export const districts:Record<string,Section>={
  hall:wing('stone','#eac796','#674139','#ffcf69',[10,34,27,3],[34,68,46,4],[68,90,27,3]),
  hotel:wing('balcony','#efd2a6','#154e54','#ffce70',[4,43,54,4],[43,76,38,3],[76,96,23,2]),
  police:wing('glass','#98acc1','#253b5b','#ffd772',[7,49,32,4],[49,85,52,3]),
  theatre:wing('stone','#ca8166','#5b2943','#ffce71',[13,29,15,3],[29,72,23,6],[72,87,15,3]),
  station:wing('glass','#a7d6c9','#255467','#f6bd65',[48,82,20,4]),
  school:wing('stone','#edbd89','#623743','#fff0ad',[23,77,18,6]),
  homes:wing('balcony','#deb48d','#733d43','#a4dcbc',[4,36,22,3],[36,92,42,5]),
  suburb:wing('balcony','#eab582','#25584e','#f6dc93',[10,60,31,5],[60,93,18,3]),
  studio:wing('glass','#b7c8da','#46345d','#75e6fa',[6,42,36,3],[42,92,68,4]),
  cinema:wing('marquee','#de8d73','#592649','#ffbf6a',[9,89,35,6]),
  cabaret:wing('marquee','#dd809b','#492343','#ff91d8',[6,43,32,3],[43,94,49,4]),
  alley:wing('glass','#8c9ecd','#282751','#55efea',[9,64,54,4],[64,95,37,2]),
  depot:wing('works','#ca9872','#364360','#efb860',[6,27,30,4],[27,68,17,7],[68,92,24,4]),
  fire:wing('works','#d36a52','#463748','#ffd176',[10,54,21,4],[54,85,41,3]),
};
export function districtRoof(c:CanvasRenderingContext2D,id:string,w:number){
  const {style,stone,metal,accent,wings}=districts[id];
  const ink='#192238';
  function rect(x:number,y:number,d:number,h:number,color:string){
    c.fillStyle=color;
    c.fillRect(x,y,d,h);
  }
  const high=Math.max(...wings.map(t=>t[2]));
  for(const [a,b,height,bays] of wings){
    const x=w*a/100,span=w*(b-a)/100,y=-height;
    const side=Math.min(8,span*.19),face=span-side;
    const rows=Math.max(1,Math.round((height+5)/13)),floor=(height+6)/rows;
    const pitch=(face-3)/bays;
    // Roof and vertical return share the same vanishing offset.
    c.fillStyle=ink;
    c.beginPath();
    c.moveTo(x,y+5);c.lineTo(x+side,y);c.lineTo(x+span,y);
    c.lineTo(x+span,16);c.lineTo(x,16);c.fill();
    c.fillStyle=metal;
    c.beginPath();c.moveTo(x+2,y+5);c.lineTo(x+side,y+1);
    c.lineTo(x+span-2,y+1);c.lineTo(x+face,y+5);c.fill();
    returnWall(c,x+face,y+5,16,side,5,stone,floor);
    rect(x+1,y+6,face-2,height+9,metal);
    rect(x,y+5,face,1,accent);
    for(let i=0;i<rows;i++){
      const v=y+7+i*floor;
      rect(x+1,v,face-2,floor-1,style==='glass'?ink:stone);
      for(let j=0;j<bays;j++){
        const u=x+1.5+j*pitch;
        const inset=style==='stone'?1.5:.65;
        rect(u,v+.6,pitch-.3,floor-2,ink);
        cutPane(c,u+inset,v+1.6,pitch-inset*2,floor-4,(i*3+j+a)%5<2,true);
        rect(u+pitch*.52,v+1.6,.55,floor-4,metal);
        rect(u+inset,v+1.6,pitch-2*inset,.65,'#d4ffff70');
        if(style==='stone'){
          rect(u-.35,v,1.4,floor,stone);
          rect(u-.7,v,2.1,1,accent);
        }else if(style==='balcony'){
          rect(u,v+floor-4,pitch,3,'#14283b9e');
          for(let k=1;k<pitch;k+=2)rect(u+k,v+floor-4,.5,3,ink);
          rect(u,v+floor-4,pitch,.65,accent);
          if((i+j)%3===1)rect(u+1,v+floor-3,pitch-2,1.5,'#71a056');
        }else if(style==='works'){
          rect(u,v+floor*.4,pitch,.8,metal);
          rect(u,v+floor-3,pitch,2,metal);
        }
      }
      rect(x,v+floor-1,face,1.5,ink);
      rect(x+1,v+floor-1,face-2,.55,stone);
    }
    if(style==='marquee'){
      for(const u of [x+1,x+face-3]) {
        rect(u,y+4,2,height+8,metal);
        for(let i=y+5;i<10;i+=3)rect(u+.35,i,1.3,1.5,accent);
      }
    }
    if(style==='stone'){
      // Inset copper lanterns rise from a double stone cornice.
      rect(x-.5,y+5,face+1,2,ink);
      rect(x,y+5.25,face,.6,accent);
      const mid=x+span/2;
      if(height===high && id!=='theatre'){
        const radius=Math.min(9,face*.38);
        for(let i=0;i<8;i++){
          const d=radius*Math.sqrt(1-(i/8)**2);
          rect(mid-d,y+2-i,2*d,1.1,ink);
          rect(mid-d+.8,y+2-i,d-.8,1.1,'#418185');
          rect(mid,y+2-i,d-.8,1.1,'#245065');
          for(const rib of [-.68,0,.68])rect(mid+rib*d,y+2-i,.6,1,accent);
        }
        rect(mid-.5,y-8,1,3,metal);
        rect(mid-1,y-8,2,1.5,accent);
        rect(mid-radius-1,y+3,radius*2+2,1.5,ink);
        rect(mid-radius,y+3,radius*2,.5,accent);
      }
    }
    if(style==='balcony'){
      // Recessed rooftop garden, with the rail on the street-facing edge.
      for(let j=2;j<face-2;j+=4){
        const u=x+j+side*.5;
        rect(u,y+.3,3.8,3.5,'#193d42');
        rect(u+.4,y,3,2.4,'#508352');
        rect(u+.6,y,1.7,.8,'#b3c86b');
      }
      rect(x+1,y+3.4,face,.65,ink);
      for(let j=1;j<face;j+=4)rect(x+j,y+3.5,.7,2,ink);
    }
    if(style==='marquee'||id==='alley'){
      const trim=id==='cinema'?4:3;
      for(let i=0;i<trim;i++){
        const d=face*(1-i*.19);
        rect(x+(face-d)/2,y+2-i*2,d,2,ink);
        rect(x+(face-d)/2+.8,y+2-i*2,d-1.6,.7,accent);
      }
    }
    if(id==='fire' && height===high){
      // A projecting observation gallery caps the hose tower.
      rect(x-1,y+1,face+2,6,ink);
      for(let u=1;u<face-1;u+=3){
        rect(x+u,y+2,2,3,'#87cfeb');
        rect(x+u,y+2,2,.8,'#e4faff');
      }
      rect(x-1,y+6,face+2,1,accent);
      rect(x+face/2,y-6,1,7,ink);
      rect(x+face/2-1,y-6,3,2,'#ff6944');
    }
    if(id==='depot' && height===high){
      for(const u of [x+face-8,x+face-4]){
        rect(u,y-7,3,10,ink);
        rect(u+.5,y-6,1.8,8,stone);
        rect(u+.5,y-4,2,1,'#faf1d8');
        rect(u-.4,y-7,3.8,1.2,ink);
      }
    }
    if((style==='works' && id!=='fire')||(style==='glass'&&id!=='alley')){
      const u=x+side+1;
      rect(u,y-1,face*.43,5,ink);
      rect(u+1,y-1,face*.43-2,1,stone);
      for(let k=1;k<face*.43-1;k+=2)rect(u+k,y+.5,.8,2.5,'#7494ac');
    }
  }
}

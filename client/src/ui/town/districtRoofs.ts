import {returnWall} from './blockDepth';
import {cutPane} from './windows';

type Tier = [left:number,right:number,height:number,bays:number];
type Style = 'stone'|'balcony'|'glass'|'works'|'marquee';
type Section = {style:Style;stone:string;metal:string;accent:string;wings:Tier[]};
const wing = (style:Style,stone:string,metal:string,accent:string,...wings:Tier[]):Section=>
  ({style,stone,metal,accent,wings});

// These three blocks own the entire street elevation, from crown to entrance.
export const continuousFront = (id: string) => id === 'hall' || id === 'hotel' || id === 'theatre';
export const districts:Record<string,Section>={
  hall:wing('stone','#f6e8cd','#234273','#ffc55c',[3,28,21,3],[28,72,46,5],[72,97,21,3]),
  hotel:wing('balcony','#efd2a6','#154e54','#ffce70',[3,97,54,8]),
  police:wing('glass','#98acc1','#253b5b','#ffd772',[7,49,32,4],[49,85,52,3]),
  theatre:wing('stone','#ca8166','#5b2943','#ffce71',[3,29,12,4],[29,71,23,6],[71,97,12,4]),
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
export function districtRoof(c:CanvasRenderingContext2D,id:string,w:number,base=16){
  const {style,stone,metal,accent,wings}=districts[id];
  const ink='#192238';
  function rect(x:number,y:number,d:number,h:number,color:string){
    c.fillStyle=color;
    c.fillRect(x,y,d,h);
  }
  // The council chamber is a circular drum. Its side bays follow the
  // same foreshortening as the roof rather than a rectangular office tier.
  function chamber(mid:number, radius:number, top:number) {
    const ellipse=(y:number,rx:number,ry:number,color:string)=>{
      c.fillStyle=color;
      c.beginPath();c.ellipse(mid,y,rx,ry,0,0,Math.PI*2);c.fill();
    };
    const spring=top+17;
    rect(mid-radius,spring,radius*2,base-spring,ink);
    for(let i=0;i<9;i++){
      const angle=Math.PI*i/9;
      const x=mid-radius*Math.cos(angle);
      const width=radius*(Math.cos(angle)-Math.cos(angle+Math.PI/9));
      const y=spring+4*Math.sin(angle);
      rect(x,y,width,15-y,i<6?stone:'#8195b3');
      if(width<2.8)continue;
      rect(x+.5,y+3,width-1,18,metal);
      cutPane(c,x+1,y+4,width-2,14,i===3||i===6,true);
      rect(x+.5,y+8,width-1,.8,metal);
      // Recessed gallery at the base of the drum behind the clock.
      rect(x,y+20,width,2,ink);
      rect(x,y+20,width,1,accent);
      rect(x+.5,y+22,width-1,12,metal);
      cutPane(c,x+1,y+23,width-2,8,i%3===0,true);
      rect(x+.8,y+28,width-1.6,.6,ink);
      rect(x+.5,y+31,width-1,1,stone);
      rect(x,y+32,width,1,accent);
      rect(x,y+1,.65,20,'#fffef3');
    }
    ellipse(spring+2,radius+1,4,ink);
    ellipse(spring+1,radius+1,4,stone);
    ellipse(spring,radius+.5,4,metal);
    for(let i=0;i<=17;i++){
      const half=radius*Math.sqrt(1-(i/18)**2);
      const y=spring-i;
      rect(mid-half,y,half*2,1.3,ink);
      const colors=['#25518b','#378ac4','#66c8ed','#3881c3','#2355a0','#1b3c70'];
      for(let j=0;j<6;j++){
        const a=mid-half*Math.cos(j*Math.PI/6);
        const b=mid-half*Math.cos((j+1)*Math.PI/6);
        rect(a+.5,y,Math.max(0,b-a-.6),1.2,colors[j]);
        rect(a,y,.55,1.2,j>3?'#a1c9ee':'#fff4c9');
      }
    }
    // Shaded and sunlit standing seams follow each meridian.
    for(const u of [-.86,-.49,0,.49,.86]){
      c.beginPath();
      for(let j=0;j<=17;j++)c.lineTo(mid+u*radius*Math.sqrt(1-(j/18)**2),spring-j);
      c.lineWidth=.65;c.strokeStyle=u>0?'#99bdee':'#fff4cf';c.stroke();
    }
    ellipse(spring,radius,2.4,'#102b61');
    ellipse(spring-.7,radius-.6,1.9,'#70b9ee');
    rect(mid-4,top-1,8,2,ink);
    rect(mid-3,top-5,6,4,metal);
    rect(mid-2,top-4,4,2,accent);
    rect(mid-.5,top-8,1,3,ink);
  }
  const high=Math.max(...wings.map(t=>t[2]));
  for(const [a,b,height,bays] of wings){
    const x=w*a/100,span=w*(b-a)/100,y=-height;
    if(id==='hall' && height===high){
      c.save();
      chamber(w/2,span/2,y);
      c.restore();
      continue;
    }
    if (id === 'theatre' && height === high) continue; // the auditorium owns this span
    const side=Math.min(id==='hotel'?12:8,span*.22),face=span-side;
    const depth = continuousFront(id) ? base-y-7 : height+6;
    const rows=Math.max(1,Math.round((depth-1)/(continuousFront(id) ? 18 : 13))),floor=depth/rows;
    const pitch=(face-3)/bays;
    // Roof and vertical return share the same vanishing offset.
    c.fillStyle=ink;
    c.beginPath();
    c.moveTo(x,y+5);c.lineTo(x+side,y);c.lineTo(x+span,y);
    c.lineTo(x+span,base);c.lineTo(x,base);c.fill();
    c.fillStyle=metal;
    c.beginPath();c.moveTo(x+2,y+5);c.lineTo(x+side,y+1);
    c.lineTo(x+span-2,y+1);c.lineTo(x+face,y+5);c.fill();
    returnWall(c,x+face,y+5,base,side,5,stone,floor);
    rect(x+1,y+6,face-2,continuousFront(id) ? base-y-7 : height+9,metal);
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
      if (id === 'hotel') {
        // The bedroom stacks share one slab and a continuous brass handrail.
        rect(x,v+floor-2,face,1.3,metal);
        rect(x,v+floor-2,face,.45,accent);
        for (let j=0; j<=bays; j+=2) {
          const pier=x+1.5+j*pitch;
          rect(pier-1,v,2,floor,metal);
          rect(pier-.8,v,.45,floor,accent);
        }
      }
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

import { insignia } from './signage';
import {roofFixture, roofMount, returnWall, streetJoin, roofPlane} from './blockDepth';
import {cutPane, recessedSash} from './windows';

export function chamberFacet(mid:number,radius:number,spring:number,i:number){
  const step=Math.PI/9;
  const x=mid-radius*Math.cos(i*step);
  const width=radius*(Math.cos(i*step)-Math.cos((i+1)*step));
  return {x,width,y:spring+4*Math.sin((i+.5)*step)};
}

type Tier = [left:number,right:number,height:number,bays:number];
type Style = 'stone'|'balcony'|'glass'|'works'|'marquee';
type Section = {style:Style;stone:string;metal:string;accent:string;wings:Tier[]};
const wing = (style:Style,stone:string,metal:string,accent:string,...wings:Tier[]):Section=>
  ({style,stone,metal,accent,wings});

// The join is measured from the top of the original 100-unit entrance
// elevation. Station uses a vaulted section instead of stacked floors.
export const podiums: Record<string,number> = {
  bank:24, cafe:24, theatre:34, hall:51, hotel:51, school:37, police:30, suburb:23, homes:23,
  fire:18, depot:18, studio:18, cinema:18, cabaret:18, alley:18,
};
// The dining gallery fits inside the surveyed elevation below the Bank.
// It does not add a skyline tier or change inspection and walking targets.
export const diningGallery = wing('balcony','#b75838','#522539','#ffd588',[4,97,0,8]);
export const districts:Record<string,Section>={
  bank:wing('stone','#f1d8a6','#25456a','#ffcb75',[4,96,12,6]),
  cafe:wing('balcony','#cb7553','#255767','#ffc17e',[4,96,19,6]),
  hall:wing('stone','#f6e8cd','#234273','#ffc55c',[3,28,21,3],[28,72,46,5],[72,97,21,3]),
  hotel:wing('balcony','#efd2a6','#154e54','#ffce70',[3,97,54,8]),
  police:wing('glass','#98acc1','#253b5b','#ffd772',[3,34,32,3],[34,68,52,3],[68,97,32,3]),
  theatre:wing('stone','#ca8166','#5b2943','#ffce71',[3,29,12,4],[29,71,23,6],[71,97,12,4]),
  station:wing('glass','#a7d6c9','#255467','#f6bd65',[3,97,5,9]),
  school:wing('stone','#edbd89','#623743','#fff0ad',[4,96,18,9]),
  homes:wing('balcony','#deb48d','#733d43','#a4dcbc',[5,36,22,3],[36,95,42,5]),
  suburb:wing('balcony','#eab582','#25584e','#f6dc93',[5,60,31,5],[60,95,18,3]),
  studio:wing('glass','#b7c8da','#46345d','#75e6fa',[4,42,36,3],[42,96,68,4]),
  cinema:wing('marquee','#de8d73','#592649','#ffbf6a',[4,28,21,2],[28,72,35,3],[72,96,21,2]),
  cabaret:wing('marquee','#dd809b','#492343','#ff91d8',[4,14,6,1],[14,29,39,2],[29,71,49,3],[71,96,39,2]),
  alley:wing('glass','#8c9ecd','#282751','#55efea',[4,40,32,2],[40,68,54,2],[68,96,42,2]),
  depot:wing('works','#ca9872','#364360','#efb860',[4,96,30,15]),
  fire:wing('works','#d36a52','#463748','#ffd176',[4,35,21,3],[35,65,41,3],[65,96,21,3]),
};
// Position the skids on the deck centre, measured up from the facade top.
export const patrolPadRise = Math.max(...districts.police.wings.map(t=>t[2]))+2;

// The school clock projects from the centre three bays. Stop the
// lights immediately above its cornice and leave full bays on either side.
export function schoolLight(index:number,head:number,height:number,h:number){
  return index>=3 && index<=5 ? Math.max(0,Math.min(height,.11*h-2-head)) : height;
}

// Normalized cuts keep both the backing pane and its masonry surround
// on the same axis. Suites widen toward the central loggia. Dispatch
// offices use horizontal ribbons flanking the glazed stairwell.
export function bayCuts(id:string,bays:number,central:boolean){
  if(id==='hotel')return [0,.105,.21,.33,.50,.67,.79,.895,1];
  if(id==='police')return central?[0,.27,.73,1]:[0,.33,.67,1];
  return Array.from({length:bays+1},(_,i)=>i/bays);
}

export function districtJoin(w:number,h:number,left:number,right:number,height:number,next?:number){
  const edge=w*(next===undefined?97:right)/100;
  return streetJoin(w*left/100,edge,edge+w*.03,
    5-height,h*.96,next===undefined?undefined:5-next);
}

// Keep the full cloth sweep inside the last roof wing, clear of the
// central dome, lookout and equipment. Returned coordinates are upright.
export function flagMount(id:string,w:number,h:number){
  const wings=districts[id].wings;
  const [a,b,height]=wings[wings.length-1];
  const join=districtJoin(w,h,a,b,height);
  return roofMount(a*w/100,5-height,join,.6,.35);
}

// Keep the extraction gear in the opaque ends of the deck. The central
// skylight occupies 19–81% of the face in roofPlane.
export function workshopRoof(face:number){
  const width=Math.min(14,face*.16);
  return {intakes:[1,face-width-1],width};
}

export function lookoutRow(face:number){
  const count=Math.max(2,Math.round((face-4)/6));
  const pitch=(face-4)/count;
  return Array.from({length:count},(_,i)=>({x:2+i*pitch+.6,width:pitch-1.2}));
}

// A single roof-space anchor for the broadcast mast and its live beacon.
export function studioMast(w:number,h:number){
  const [a,b,height]=districts.studio.wings[1];
  const join=districtJoin(w,h,a,b,height);
  const base=roofMount(w*a/100,5-height,join,.72,.45);
  return {...base,tip:base.y-9};
}

// The lower wings share slab levels, with the loggia rail occupying
// more of each floor than the broadcast control room sill.
export function venueRows(sign:number,rail:boolean){
  const pitch=(sign-26)/2;
  return [0,1].map(i=>{
    const top=26+i*pitch;
    const bottom=top+pitch;
    return {head:top+1,sill:bottom-(rail?5:3),bottom};
  });
}

// Horizontal spans in deck coordinates. Leave a service gap for the
// mount and its return, and keep both end caps inside the coping.
export function roofRuns(face:number,fixture?:number){
  const spans=fixture===undefined?[[1,face-1]]:[[1,fixture-4],[fixture+4,face-1]];
  return spans.filter(([left,right])=>right-left>=5)
    .map(([left,right])=>({left,width:right-left}));
}

// The exhaust and the moving plume share the first wing's mounting point.
export function flueMount(id:string,w:number,h:number){
  const {wings}=id==='restaurant'?diningGallery:districts[id];
  const [a,b,height]=wings[0];
  const join=districtJoin(w,h,a,b,height,wings[1]?.[2]);
  const across=id==='restaurant' ? .78 : id==='suburb' ? .55 : .5;
  return roofMount(a*w/100,5-height,join,across,.45);
}

// Reserve the opaque head and sill courses before opening the glass.
// Both the street face and its return must follow the same floor bands.
export function districtBand(id:string,style:Style,floor:number,row:number) {
  const head=id==='cabaret'||id==='hotel'||id==='cinema'?4:
    id==='restaurant'?3.3:id==='cafe'||(id==='suburb'&&row===0)?3:1.6;
  const foot=id==='cabaret'||id==='restaurant'?5:
    style==='balcony'||id==='studio'||id==='alley'?4:
    style==='works'?3:2.4;
  const scale=Math.min(1,floor*.62/(head+foot));
  return {top:head*scale,height:floor-(head+foot)*scale};
}

// The bank emblem occupies 43–57% of the elevation. Keep one
// continuous roof and distribute the lights on either side of its pier.
export const bankPier={left:43,right:57};
export function bankBay(width:number,left:number,right:number,index:number,count:number){
  const half=count/2;
  const start=index<half?left:width*bankPier.right/100;
  const end=index<half?width*bankPier.left/100:right;
  const pitch=(end-start)/half;
  return {u:start+(index%half)*pitch,pitch};
}

// Limit the reveal to the actual pier. Keep the inner sash away from
// the casting above it and the handrail below it, even on a short tier.
export function shopReveal(id:string,pitch:number,inset:number,height:number){
  const post=id==='bank'?1.3:id==='restaurant'?1:0;
  const lip=Math.min(.55,inset*.65,height*.1);
  const jamb=Math.min(pitch*.32,Math.max(post+lip,inset));
  return {lip,jamb,width:pitch-2*jamb,height:height-2*lip};
}

export const coffeeCounters=[8,74] as const;
export const cupOffsets=[4.5,13] as const;

// Dedicate two whole bays to the cup, including their awnings and rails.
export function cafePanel(edges:number[],top:number,bottom:number){
  const first=(edges.length-3)/2;
  const left=edges[first],right=edges[first+2];
  return {first,left,right,scale:Math.min((right-left-2)/36,(bottom-top-2)/28)};
}

export const hotelSignTop=41;
export function suiteHeight(j:number,head:number,clear:number,h:number){
  return j===3||j===4?Math.max(0,Math.min(clear,h*hotelSignTop/100-head-1)):clear;
}

export function districtRoof(c:CanvasRenderingContext2D,id:string,w:number,h:number, podium=podiums[id], section=districts[id]){
  const base=h*podium/100;
  const {style,stone,metal,accent,wings}=section;
  const ink='#192238';
  function rect(x:number,y:number,d:number,h:number,color:string){
    c.fillStyle=color;
    c.fillRect(x,y,d,h);
  }
  function intake(left:number,foot:number,width:number,run:number){
    roofFixture(c,left,foot,width,6,run,metal,stone);
    rect(left+.9,foot-5.3,width-1.8,4.6,ink);
    for(let i=0;i<3;i++){
      const v=foot-5+i*1.35;
      rect(left+1.4,v,width-2.8,.85,'#526780');
      rect(left+1.4,v,width-2.8,.32,'#b3c9d6');
    }
    for(const u of [left+.5,left+width-1])rect(u,foot-1.2,.45,.45,accent);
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
      const {x,width,y}=chamberFacet(mid,radius,spring,i);
      rect(x,y,width,15-y,i<6?stone:'#8195b3');
      if(width<2.8)continue;
      rect(x+.5,y+3,width-1,18,metal);
      recessedSash(c,x+1,y+5,width-2,13,i===3||i===6,stone,.55);
      // Recessed gallery at the base of the drum behind the clock.
      rect(x,y+20,width,2,ink);
      rect(x,y+20,width,1,accent);
      rect(x+.5,y+22,width-1,12,metal);
      recessedSash(c,x+1,y+23,width-2,8,i%3===0,stone,.55);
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
      for(let j=0;j<=17;j++){
        const x=mid+u*radius*Math.sqrt(1-(j/18)**2), y=spring-j;
        if(j===0)c.moveTo(x,y); else c.lineTo(x,y);
      }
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
  for(const [index,[a,b,height,bays]] of wings.entries()){
    const x=w*a/100,span=w*(b-a)/100,y=-height;
    if(id==='hall' && height===high){
      c.save();
      chamber(w/2,span/2,y);
      c.restore();
      continue;
    }
    if (id === 'theatre' && height === high) continue; // the auditorium owns this span
    const next=wings[index+1];
    const join=districtJoin(w,h,a,b,height,next?.[2]);
    const {face,run:side,exposed,lift}=join;
    const depth = base-y-7;
    const rows=id==='cafe' ? 2 : Math.max(1,Math.round((depth-1)/18));
    const floor=depth/rows;
    const edges=bayCuts(id,bays,height===high).map(t=>x+1.5+(face-3)*t);
    const panel=id==='cafe'?cafePanel(edges,y+7,base-3):undefined;
    rect(x,y+5,face,base-y-5,ink);
    const bands=Array.from({length:rows},(_,i):[number,number]=>{
      const band=districtBand(id,style,floor,i);
      return [y+7+i*floor+band.top,band.height];
    });
    if(exposed){
      // Seal the triangular joint at the neighbouring deck.
      if(next)rect(x+face,y+5+exposed-lift,side,lift,metal);
      returnWall(c,x+face,y+5,y+5+exposed,side,lift,stone,floor,bands);
    }
    roofPlane(c,x,y+5,join,metal,accent,id==='bank'||id==='school'||id==='depot');
    rect(x+1,y+6,face-2,depth,metal);
    rect(x,y+5,face,1,accent);
    for(let i=0;i<rows;i++){
      const v=y+7+i*floor;
      rect(x+1,v,face-2,floor-1,style==='glass'?ink:stone);
      for(let j=0;j<bays;j++){
        if(panel && j>=panel.first && j<panel.first+2)continue;
        const {u,pitch}=id==='bank'?bankBay(w,edges[0],edges[bays],j,bays):
          {u:edges[j],pitch:edges[j+1]-edges[j]};
        const pier=style==='stone'||id==='cinema'||id==='alley'?1.5:
          id==='hotel'||id==='restaurant'?1.1:.65;
        const inset=Math.min(pier,pitch*.23);
        const [head,opening]=bands[i];
        const clear=id==='hotel'?suiteHeight(j,head,opening,h):
          id==='school'?schoolLight(j,head,opening,h):opening;
        if(clear<2)continue;
        rect(u,v+.6,pitch-.3,floor-2,ink);
        const warm=(i*3+j+a)%5<2;
        if(id==='bank'||id==='restaurant'||id==='cafe'){
          const sash=shopReveal(id,pitch,inset,clear);
          recessedSash(c,u+sash.jamb,head+sash.lip,sash.width,sash.height,warm,stone,sash.lip);
          rect(u+inset,head+clear,pitch-2*inset,.5,accent);
        }else if(id==='hall'||id==='theatre'||id==='hotel'||id==='school'){
          // Keep the reveal clear of the suite piers and balcony rail.
          const pad=id==='hotel'?.5:0;
          if(clear>2*pad)recessedSash(c,u+inset+pad,head+pad,pitch-2*(inset+pad),clear-2*pad,
            warm,stone,Math.min(.5,inset*.55));
        }else cutPane(c,u+inset,head,pitch-inset*2,clear,warm,true);
        // Details sit inside their bay, above the reflected glass pass.
        if(id==='restaurant'){
          // Cedar screens and a narrow brass gallery rail at the dining windows.
          rect(u,v+1,1,floor-1,'#76362e');
          rect(u+1,v+2,pitch-2,1.3,'#f3b86e');
          rect(u,v+floor-5,pitch,.85,accent);
          for(let n=0;n<4;n++)rect(u+n*pitch/4,v+floor-4,.7,3,metal);
        } else if(id==='hotel'){
          const middle=j===3||j===4;
          if(middle && clear>2){
            // Stepped lintels and drawn curtains frame paired suite doors.
            for(let k=0;k<4;k++){
              const d=3-k*.7;
              for(const left of [u,u+pitch-d])rect(left,v+1+k,d,1,stone);
            }
            rect(u+inset+1,head+1,1,clear-2,'#94443caa');
            rect(u+pitch-inset-2,head+1,1,clear-2,'#94443caa');
          }else if(i===0 || j===0 || j===bays-1){
            for(let k=0;k<4;k++)rect(u+k*pitch/4,v+1,pitch/4,2.4,k%2 ? '#f3dbac' : metal);
            rect(u,v+3.4,pitch,.6,accent);
          }
        } else if (id === 'bank') {
          rect(u,v+1,1.3,floor-1,'#fff4d5');
          rect(u+.75,v+1,.55,floor-1,'#b38962');
          rect(u-.15,v+floor-2,1.6,.8,accent);
          rect(u-.6,v,2.4,1.6,'#ad8056');
        } else if (id === 'cafe') {
          for(let k=0;k<4;k++)rect(u+k*pitch/4,v,pitch/4,2,k%2 ? '#fceabf' : '#ac4237');
          rect(u,v+2,pitch,.85,'#43213599');
        } else if (id === 'studio') {
          rect(u,v+floor-4,pitch,3,'#21203e');
          for(let k=1;k<pitch-1;k+=2)rect(u+k,v+floor-3,1,.85,(j+k+i)%3 ? accent : '#eb865b');
        } else if (id === 'alley') {
          rect(u,v+1,1.3,floor-2,'#192543');
          rect(u+.25,v+1,.6,floor-3,j%2 ? '#ee79cb' : accent);
          rect(u+1,v+floor-4,pitch-1,2,'#273158');
        } else if (id === 'cinema') {
          // Brass fluting and stepped lintels over the upper loggia.
          rect(u,v,1.4,floor,metal);
          rect(u+.35,v+1,.55,floor-2,accent);
          for(let n=0;n<3;n++)rect(u+1+n,v+n,pitch-1-2*n,1,metal);
          rect(u+2,v+3,pitch-4,.6,accent);
        } else if (id === 'cabaret') {
          rect(u,v+floor-5,pitch,4,'#451c42bb');
          for(let k=1;k<pitch-1;k+=2)rect(u+k,v+floor-5,.6,4,metal);
          rect(u,v+floor-5,pitch,.75,accent);
        }
        if(style==='stone'){
          rect(u-.35,v,1.4,floor,stone);
          rect(u-.7,v,2.1,1,accent);
        }else if(style==='balcony'){
          rect(u,v+floor-4,pitch,3,'#14283b9e');
          for(let k=1;k<pitch;k+=2)rect(u+k,v+floor-4,.5,3,ink);
          rect(u,v+floor-4,pitch,.65,accent);
          if((i+j)%3===1) {
            rect(u+1,v+floor-3,pitch-2,1.5,'#417653');
            for(let k=1;k<pitch-2;k+=2){
              rect(u+k,v+floor-3.5,1.8,1.2,'#95c566');
              rect(u+k,v+floor-4,.8,.85,k%3 ? '#ffbd84' : '#f68698');
            }
          }
          if (id==='suburb' && i===0) {
            for(let k=0;k<4;k++)rect(u+k*pitch/4,v,pitch/4,3,k%2 ? '#fff1be' : metal);
            rect(u,v+3,pitch,1.5,'#20193755');
          }
        }else if(style==='works'){
          rect(u,v+floor-3,pitch,2,metal);
        }
      }
      rect(x,v+floor-1,face,1.5,ink);
      rect(x+1,v+floor-1,face-2,.55,stone);
      if (id === 'hotel') {
        // The bedroom stacks share one slab and a continuous brass handrail.
        rect(x,v+floor-2,face,1.3,metal);
        rect(x,v+floor-2,face,.45,accent);
        for (const j of [0,2,3,5,6,8]) {
          const pier=edges[j];
          rect(pier-1,v,2,floor,metal);
          rect(pier-.8,v,.45,floor,accent);
        }
      }
    }
    if(panel){
      const {left,right,scale}=panel;
      const top=y+7,bottom=base-3;
      rect(left,top,right-left,bottom-top,accent);
      rect(left+.7,top+.7,right-left-1.4,bottom-top-1.4,metal);
      c.save();
      c.translate((left+right)/2,(top+bottom)/2);
      c.scale(scale,scale);
      c.translate(-49,-14);
      const cream='#fff4d8';
      function oval(cx:number,cy:number,rx:number,ry:number,color:string){
        c.fillStyle=color;
        c.beginPath();
        c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);
        c.fill();
      }
      oval(60, 14, 7, 7, ink);
      oval(60, 14, 5, 5, cream);
      oval(49, 23, 18, 4, ink);
      oval(49, 22, 16, 3, cream);
      oval(49, 13, 13, 11, ink);
      oval(49, 13, 12, 10, '#e4b587');
      oval(47, 13, 10, 9, cream);
      oval(49, 9, 13, 4, ink);
      oval(49, 9, 12, 3, cream);
      oval(49, 9, 10, 2, '#763720');
      c.restore();
    }
    if(id==='bank'){
      // Anchor the seal to the exposed pier, independent of podium height.
      const left=w*bankPier.left/100,width=w*(bankPier.right-bankPier.left)/100;
      const top=y+7, height=base-top-2;
      rect(left,top,width,height,stone);
      rect(left+.7,top,width-1.4,height,ink);
      rect(left+1,top+.6,width-2,height-1.2,metal);
      insignia(c,id,left+width/2,top+height/2,Math.min(width-2,height-2)/2,1);
    }
    if(style==='marquee'){
      for(const u of [x+1,x+face-3]) {
        rect(u,y+4,2,base-y-4,metal);
        for(let i=y+5;i<base-1;i+=3)rect(u+.35,i,1.3,1.5,accent);
      }
    }
    if(style==='stone'){
      // A double cornice ties the stone piers to the roof.
      rect(x-.5,y+5,face+1,2,ink);
      rect(x,y+5.25,face,.6,accent);
      if(id==='school'){
        rect(x,y+3,face,2,'#30445b');
        rect(x,y+3,face,.6,'#80b3b1');
        for(let u=x+1;u<x+face;u+=2.6)rect(u,y+4,1,1,'#eac58b');
      }
    }
    const mount=roofMount(x,y+5,join,0,.45);
    const deckY=mount.y;
    if(id==='suburb' && height===high){
      const u=flueMount(id,w,h).x;
      rect(u-2,deckY-6,4,6,ink);
      rect(u-1.5,deckY-5,2.5,5,'#b16148');
      rect(u-2.5,deckY-7,5,1.5,metal);
      rect(u-2.5,deckY-7,5,.55,accent);
    }
    if(id==='cafe'||id==='restaurant'){
      // Skylights follow the deck itself. The flue starts at the same
      // projected height regardless of the lot's width.
      c.save();
      c.translate(x,y+5);
      c.transform(1,0,-side/lift,1,0,0);
      const flue=flueMount(id,w,h).x;
      for(const span of roofRuns(face,flue-mount.x)){
        const width=Math.min(14,span.width);
        const inset=span.left+(span.width-width)/2;
        rect(inset,-lift,width,lift,ink);
        const pitch=(width-1)/3;
        for(let k=0;k<3;k++){
          const u=inset+.5+k*pitch;
          rect(u,-lift+.35,pitch-.4,lift-.7,'#4286a2');
          rect(u,-lift+.35,pitch-.4,(lift-.7)*.48,'#a8e6e9');
        }
      }
      c.restore();
      rect(flue-2,deckY-6,4,6,ink);
      rect(flue-1.5,deckY-5,2.7,4.6,'#c8794c');
      rect(flue+.45,deckY-5,.9,4.6,'#854232');
      for(const row of [-4,-2])rect(flue-1.5,deckY+row,2.7,.35,'#f3bf85');
      rect(flue-2.5,deckY-1,5,1,metal);
      rect(flue-2.5,deckY-7,5,1.5,metal);
      rect(flue-2.5,deckY-7,5,.5,accent);
    } else if(style==='balcony'){
      const fixture=id==='hotel'?flagMount(id,w,h):
        id==='suburb' && height===high?flueMount(id,w,h):undefined;
      for(const {left,width} of roofRuns(face,fixture && fixture.x-mount.x)){
        const start=mount.x+left;
        roofFixture(c,start,deckY,width,2,side*.45,metal,accent);
        const count=Math.max(1,Math.floor((width-1)/4));
        const pitch=(width-1)/count;
        for(let j=0;j<count;j++){
          const u=start+.5+j*pitch;
          const crown=deckY-3.5-(j*7%5)*.24;
          rect(u,crown,pitch-.15,deckY-crown,'#193d42');
          rect(u+.35,crown+.3,pitch-.9,2.1,j%2?'#477956':'#508352');
          rect(u+.6,crown+.15,pitch*.45,.8,'#b3c86b');
          rect(u+.25,deckY-2,.6,1.5,ink);
        }
        rect(start,deckY-1,width,1,ink);
        rect(start,deckY-1,width,.35,accent);
      }
    }
    if(id==='studio' && height!==high){
      // Receiver on the lower soundstage roof, angled away from the aerial.
      c.save();
      c.translate(mount.x+face*.54,deckY-4);
      rect(-6,1,13,3,ink);
      rect(-2,-6,4,8,metal);
      rect(-1,-6,1,7,stone);
      c.translate(0,-9);
      c.rotate(.52);
      for(let j=0;j<7;j++){
        const d=Math.sqrt(49-j*j)*1.38;
        rect(-d,j,d*2,1.4,ink);
        rect(1-d,j,d*2-2,1,j<3?'#d5e6f4':'#6987a5');
      }
      rect(-10,-1,20,1.5,ink);
      rect(-9,-1,18,.65,accent);
      rect(-.6,-6,1.2,6,metal);
      rect(-1.5,-7,3,2,'#ffb758');
      c.restore();
    }
    if(id==='cabaret'){
      // Folded silk valances frame the lit loggias. Each drop terminates
      // at a brass tie on the same mullion as the balcony below.
      for(let i=0;i<rows;i++){
        const v=y+7+i*floor;
        for(let j=0;j<bays;j++){
          const left=edges[j],width=edges[j+1]-left;
          const drop=(bands[i][0]-v)/6;
          for(let k=0;k<5;k++){
            const d=(5-k)*width/11;
            rect(left,v+k*drop,d,drop+.08,k%2?'#8f214f':'#bd3861');
            rect(left+width-d,v+k*drop,d,drop+.08,k%2?'#591b43':'#98224e');
          }
          rect(left,v+5*drop,1.7,drop,'#ffd77c');
          rect(left+width-1.7,v+5*drop,1.7,drop,'#ffd77c');
        }
      }
      if(height===high){
        for(let i=-6;i<=6;i++){
          const u=x+face/2+i*2, h=10-Math.abs(i);
          rect(u-1,y+3-h,2,h,ink);
          rect(u-.6,y+4-h,1.2,h-1,i%2?accent:'#a02c65');
        }
      }
    }
    if(id==='alley'){
      // Recessed sound baffles leave a dark outline around the equalizer.
      rect(x+1,y-3,face-2,8,ink);
      for(let i=2;i<face-3;i+=2)rect(x+i,y-2,1,6,'#354169');
    }
    if(style==='marquee' && (id!=='cinema' || height===high)){
      const trim=id==='cinema'?4:3;
      for(let i=0;i<trim;i++){
        const d=face*(1-i*.19);
        roofFixture(c,x+(face-d)/2,y+5-i*2,d,2.1,side*.8,metal,accent);
      }
    }
    if (id === 'cinema' && height===high) {
      const centre = x+face/2;
      for(let j=-4;j<=4;j++) {
        const height=10-Math.abs(j)*1.8;
        rect(centre+j*2-1,y+4-height,2,height,ink);
        rect(centre+j*2-.5,y+5-height,1,height-1,accent);
      }
    }
    if(id==='cinema' && height!==high){
      // A single short drum supports the copper dome, clear of the glass.
      roofFixture(c,x,y+5,face,5,side*.8,metal,accent);
      for(let i=1;i<6;i++)rect(x+face*i/6-.4,y+1,.8,3,stone);
      rect(x,y+4,face,.6,accent);
      for(let j=0;j<=7;j++){
        const half=face*.49*Math.sqrt(1-(j/8)**2),mid=x+face/2;
        rect(mid-half,y-j,2*half,1.25,ink);
        for(let k=0;k<5;k++){
          const width=half*.4,u=mid-half+k*width;
          rect(u+.35,y-j,width-.45,1.1,['#983444','#e68349','#ffd28b','#d25a36','#722643'][k]);
        }
      }
      rect(x+face/2-1,y-9,2,2,accent);
    }
    if(id==='fire' && height===high){
      // Set the lookout on the deck edge, above the top floor cornice.
      const foot=y+5;
      roofFixture(c,x,foot,face,8,side,metal,accent);
      for(const sash of lookoutRow(face)){
        recessedSash(c,x+sash.x,foot-6.5,sash.width,5,false,stone,.4);
      }
      rect(x,foot-1,face,.7,accent);
      const post=roofMount(x,foot-8,join,.78,.5);
      rect(post.x-1.5,post.y-.6,3,1,ink);
      rect(post.x-.5,post.y-4,1,4,ink);
      rect(post.x-1,post.y-4,2,1.3,'#ff6944');
    }
    if(id==='depot' && height===high){
      const equipment=workshopRoof(face);
      for(const offset of equipment.intakes){
        intake(mount.x+offset,deckY,equipment.width,side*.5);
      }
    }
    if(id==='studio' && height===high){
      const mast=studioMast(w,h);
      const post=mast.x;
      rect(post-3,mast.y-1.6,6,1.8,ink);
      rect(post-2.5,mast.y-1.4,5,.65,stone);
      for(const side of [-1,1]){
        for(let i=0;i<8;i++){
          const u=post+side*(.4+i*.24);
          rect(u-.38,mast.tip+i,.76,1.3,ink);
          rect(u-.2,mast.tip+i,.4,1,stone);
        }
      }
      for(const i of [3,6])rect(post-i*.3,mast.tip+i,i*.6,.7,accent);
      rect(post-1.25,mast.tip,2.5,1.1,ink);
      intake(mount.x+1,deckY,face*.43,side*.5);
    }
  }
}

import { windowFrame } from './windowFrame';
import { deckSlope } from '../../art/town/deckSlope';
// A bay's return occupies the last part of its surveyed width. Only the
// exposed storeys above the neighbouring setback have a visible side wall.
export function returnWall(c:CanvasRenderingContext2D, edge:number, top:number, bottom:number,
  width:number, depth:number, trim:string, floor:number, rows?:ReadonlyArray<[number,number]>) {
  if(bottom<=top || width<=0)return;
  c.save();
  c.translate(edge,top);
  c.transform(1,-depth/width,0,1,0,0);
  const height=bottom-top;
  c.fillStyle='#192439';
  c.fillRect(0,0,width,height);
  c.fillStyle='#344566';
  c.fillRect(.6,1,width-1.3,height-1);
  // Keep the host storey spacing even on stepped wings. A neighbouring
  // deck can obscure part of a floor, but cannot change its height.
  c.beginPath();
  c.rect(0,0,width,height);
  c.clip();
  // Some elevations have a lobby and a service band at different
  // heights. Carry their real heads and sills around the corner.
  const bands=rows ?? (floor>=8 && width>=3
    ? Array.from({length:Math.floor(height/floor)},(_,i):[number,number]=>[top+i*floor+2,floor-4])
    : []);
  for(const [head,size] of bands){
    const y=head-top;
    if(size<2 || width<2)continue;
    sideLights(c,width,y,size,Math.max(1,Math.floor(width/3)));
    c.fillStyle=trim;
    c.fillRect(0,y+size,width,.55);
  }
  corner(c,width,height);
  c.restore();
}

// Paint in the wall's local plane. A shallow return may only expose
// one pane. Do not clear the backing sprite through a skew transform.
function sideLights(c:CanvasRenderingContext2D,width:number,y:number,h:number,count:number){
  const pitch=width/count;
  for(let i=0;i<count;i++){
    windowFrame(c,'tower',i*pitch,y,pitch,h,(x,v,w,height)=>{
      c.fillStyle='#395977';
      c.fillRect(x,v,w,height);
      c.fillStyle='#6791ad';
      c.fillRect(x,v,w,height*.28);
      c.fillStyle='#bcf3ff55';
      c.fillRect(x,v,w*.23,height);
    });
  }
}

// Shared vertical corner reveal, set back from the sunlit front face.
function corner(c:CanvasRenderingContext2D, width:number, height:number){
  c.fillStyle='#10172f88';
  c.fillRect(0,0,Math.min(.85,width*.25),height);
  c.fillStyle='#0c152b80';
  const back=Math.min(.75,width*.24);
  c.fillRect(width-back,0,back,height);
  c.fillStyle='#b9e6ff55';
  c.fillRect(.3,0,.24,height);
  c.fillRect(0,.35,width,.4);
}

// Keep office floors at the exact elevations of their front windows.
// Clipping the side plane lets a shorter neighbour hide partial storeys
// without compressing the windows in the part that remains visible.
export function officeReturn(c:CanvasRenderingContext2D, edge:number, roof:number,
  join:ReturnType<typeof streetJoin>, pitch:number, floors:number,
  metal:string, stone:string, accent:string) {
  const {run,lift,exposed}=join;
  if(exposed<=0 || run<=0)return;
  c.save();
  c.translate(edge,roof);
  c.transform(1,-lift/run,0,1,0,0);
  c.beginPath();
  c.rect(0,0,run,exposed);
  c.clip();
  c.fillStyle=metal;
  c.fillRect(0,0,run,exposed);
  c.fillStyle='#10152c94';
  c.fillRect(0,0,run,exposed);
  const slab=(top:number,height:number)=>{
    sideLights(c,run,top,height,1);
    c.fillStyle=stone;
    c.fillRect(0,top+height,run,.55);
  };
  if(pitch>4)for(let i=0;i<floors;i++){
    const top=3+i*pitch;
    if(top>=exposed)break;
    slab(top,pitch-1);
  }
  const lobby=3+pitch*floors;
  if(lobby<exposed){
    c.fillStyle=stone;
    c.fillRect(0,lobby,run,1.2);
    slab(lobby+6,21);
  }
  c.fillStyle=accent;
  c.fillRect(0,2,run,.8);
  c.fillStyle='#10183266';
  c.fillRect(0,0,run,exposed);
  corner(c,run,exposed);
  c.restore();
}

// Street elevations are measured in plan units after undoing the facade's
// percentage scale. A shared party wall has no exposed storeys below the
// adjoining eave. Only the outside return consumes frontage width.
export function roofJoin(span:number, eave:number, bottom:number, nextEave?:number){
  const outside=nextEave===undefined;
  const run=Math.min(8,span*.22);
  const end=Math.min(bottom,nextEave??bottom);
  return {
    face:span-(outside?run:0),
    run, lift:run*deckSlope,
    exposed:Math.max(0,end-eave),
  };
}

// A building's outer edge belongs to its whole elevation. The roof
// projects into the side margin, never into the upper row of windows.
export function streetJoin(left:number,frontEdge:number,outerEdge:number,
  eave:number,foundation:number,nextEave?:number){
  const face=frontEdge-left;
  const run=outerEdge-frontEdge;
  const end=Math.min(foundation,nextEave??foundation);
  return {face,run,lift:run*deckSlope,exposed:Math.max(0,end-eave)};
}

// Draw in deck coordinates. Coping, seams and skylights use the same
// projected axis as the side wall, irrespective of the number of bays.
export function roofPlane(c:CanvasRenderingContext2D,x:number,eave:number,
  join:ReturnType<typeof roofJoin>,metal:string,trim:string,glass=false){
  const {face,run,lift,exposed}=join;
  c.save();
  c.translate(x,eave);
  if(!exposed){
    c.beginPath();
    c.rect(0,-lift-1,face, lift+2);
    c.clip();
  }
  c.transform(1,0,-run/lift,1,0,0);
  c.fillStyle='#182339';
  c.fillRect(0,-lift,face,lift+.5);
  c.fillStyle=metal;
  c.fillRect(.7,-lift+.6,face-1.4,lift-.8);
  c.fillStyle='#a1ccde44';
  c.fillRect(1,-lift+.7,face-2,lift*.48);
  for(let u=3;u<face-1;u+=4){
    c.fillStyle='#12213499';
    c.fillRect(u,-lift+.5,.55,lift-.7);
    c.fillStyle='#f8eed552';
    c.fillRect(u+.55,-lift+.5,.35,lift-.7);
  }
  if(glass && face>15 && lift>1.5){
    const l=face*.19;
    c.fillStyle='#182339';
    c.fillRect(l,-lift+.5,face-2*l,lift-1);
    for(let u=l+.6;u+3<face-l;u+=3.5){
      c.fillStyle='#5588a5';
      c.fillRect(u,-lift+.6,2.9,lift-1);
      c.fillStyle='#b8ebf3';
      c.fillRect(u,-lift+.6,2.9,.38);
    }
  }
  // Raised back and side coping with a recessed gutter on the roof.
  c.fillStyle='#1118319c';
  c.fillRect(.5,-lift+.5,face-1,.5);
  c.fillRect(face-1.1,-lift+.5,.8,lift-.4);
  c.fillStyle=trim;
  c.fillRect(.5,-lift+.12,face-1,.38);
  c.fillStyle='#d5efff95';
  c.fillRect(.35,-lift+.25,.38,lift-.2);
  c.fillStyle='#101830';
  c.fillRect(0,-.32,face,.6);
  c.restore();
}

// Use the wall below as the reference for the entire outside corner.
// Return the visible front so callers can place glass and roof equipment.
export function roofGallery(c:CanvasRenderingContext2D,left:number,top:number,
  width:number,bottom:number,foundation:number,metal:string,trim:string,glass=false){
  const join=streetJoin(left,left+width,left+width+3,top,foundation);
  const {face,run,lift}=join;
  c.fillStyle='#192439';
  c.fillRect(left,top,width,bottom-top);
  c.fillStyle=metal;
  c.fillRect(left+1,top+1,face-2,bottom-top-2);
  returnWall(c,left+face,top,foundation,run,lift,trim,18);
  roofPlane(c,left,top,join,metal,trim,glass);
  c.fillStyle=trim;
  c.fillRect(left+1,top+1,face-2,.8);
  return face;
}

// Mount fixtures in roof space. Depth is measured from the front parapet
// toward the ridge, while the sides of equipment stay vertical.
export function roofMount(x:number,eave:number,join:ReturnType<typeof roofJoin>,
  across:number,depth:number) {
  return {x:x+join.face*across+join.run*depth, y:eave-join.lift*depth};
}

// A projected roof recedes to the right. Its front edge, rather than its
// projected centre, is centred on the entrance and load-bearing walls.
const padRun = (width:number) => width*.44;
export function civicFootprint(id:'hospital'|'police',span:number) {
  const width=span*(id === 'hospital' ? .4 : .36);
  return {width,offset:padRun(width)/2};
}

export function padGeometry(cx:number,cy:number,width:number){
  const run=padRun(width), lift=run*deckSlope;
  const left=cx-(width+run)/2, front=cy+lift/2;
  const join=streetJoin(left,left+width,left+width+run,front,front+3);
  const lights=[.07,.93].map(u=>roofMount(left,front,join,u,.86));
  return {left,front,join,lights};
}

export function flightDeck(c:CanvasRenderingContext2D,pad:ReturnType<typeof padGeometry>,
  bottom:number,trim:string){
  const {left,front,join,lights}=pad;
  const width=join.face;
  const {run,lift}=join;
  const edge=left+width;
  returnWall(c,edge,front,bottom,run,lift,trim,5);
  // The vertical apron is a contained roof fascia. Its contact shadow and
  // inset face keep the pad from bleeding into the host facade below.
  c.fillStyle='#10182b66';
  c.fillRect(left-1,front+1,width+2,bottom-front+1);
  c.fillStyle='#142238';
  c.fillRect(left,front,width,bottom-front);
  c.fillStyle='#49637b';
  c.fillRect(left+.8,front+1,width-1.6,Math.max(1,bottom-front-1.8));
  c.fillStyle='#7fa8bd66';
  c.fillRect(left+1,front+1,width-2,.7);
  c.fillStyle=trim;
  c.fillRect(left,front,width,.6);
  for(let i=0;i<8;i++)c.fillRect(left+(i+.25)*width/8,front+1.25,width/16,.6);
  c.save();
  const centre=roofMount(left,front,join,.5,.5);
  c.translate(centre.x,centre.y);
  // One transform for apron, safety margins, ring and lettering.
  c.transform(1,0,-run/width,lift/width,0,0);
  const half=width/2;
  c.fillStyle='#152035';
  c.fillRect(-half,-half,width,width);
  c.fillStyle='#52627a';
  c.fillRect(1-half,2-half,width-2,width-4);
  // Keep the landing pad silhouette crisp against the host roof. The border
  // shares the same skew transform as the deck, so it cannot drift into a
  // second building angle at the apron.
  c.strokeStyle='#0c152b';
  c.lineWidth=1.2;
  c.strokeRect(-half,-half,width,width-4);
  c.strokeStyle='#d9b866';
  c.lineWidth=.55;
  c.strokeRect(2-half,1-half,width-4,width-7);
  c.strokeStyle='#ffcb5b';
  c.lineWidth=1.45;
  c.beginPath();
  c.arc(0,0,width*.37,0,Math.PI*2);
  c.stroke();
  c.fillStyle='#fff4d4';
  for(const x of [-.18,.09])c.fillRect(width*x,-width*.219,width*.09,width*.438);
  c.fillRect(-width*.1,-width*.045,width*.2,width*.09);
  for(const d of [-1,1])c.fillRect(d*width*.42-1,half-5,2,3);
  c.restore();
  for(const {x,y} of lights){
    c.fillStyle='#1b263b';c.fillRect(x-.8,y-2,1.6,2.4);
    c.fillStyle='#ff714e';c.fillRect(x-.7,y-2,1.4,.9);
  }
}

// A small extruded plinth for rooftop equipment. Leave enough roof behind
// the mounting point for its back edge and cap the return at the host wall.
export function roofFixture(c:CanvasRenderingContext2D,x:number,base:number,
  width:number,height:number,run:number,metal:string,trim:string) {
  const top=base-height;
  const join=streetJoin(x,x+width,x+width+run,top,base);
  c.fillStyle='#10193566';
  c.fillRect(x-.4,base-.5,width+.8,.9);
  // Equipment is folded metal, never an occupied storey. Keep the casing
  // colour on the shaded return and carry the cap down its projected edge.
  c.save();
  c.translate(x+width,top);
  c.transform(1,-deckSlope,0,1,0,0);
  c.fillStyle=metal;
  c.fillRect(0,0,run,height);
  c.fillStyle='#0c152b88';
  c.fillRect(0,0,run,height);
  corner(c,run,height);
  c.fillStyle=trim;
  c.fillRect(0,0,run,.45);
  c.restore();
  roofPlane(c,x,top,join,metal,trim);
  c.fillStyle='#152038';
  c.fillRect(x,top,width,height);
  c.fillStyle=metal;
  c.fillRect(x+.55,top+.5,width-1.1,height-.9);
  c.fillStyle=trim;
  c.fillRect(x,top,width,.55);
}

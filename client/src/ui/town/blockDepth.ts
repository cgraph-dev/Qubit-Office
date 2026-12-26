import { deckSlope } from '../../art/town/deckSlope';
// A bay's return occupies the last part of its surveyed width. Only the
// exposed storeys above the neighbouring setback have a visible side wall.
export function returnWall(c:CanvasRenderingContext2D, edge:number, top:number, bottom:number,
  width:number, depth:number, trim:string, floor:number) {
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
  const rows=Math.ceil(height/floor);
  for(let i=0;floor>=8 && width>=3 && i<rows;i++){
    const y=i*floor;
    c.fillStyle='#172941';
    c.fillRect(.5,y+2,width-1,floor-4);
    for(let j=1;j<width-1.5;j+=2.6){
      c.fillStyle=(i+Math.floor(j))%7===2?'#e1a66b':'#42688a';
      c.fillRect(j,y+2.5,1.7,floor-6);
      c.fillStyle='#9dd8ea66';
      c.fillRect(j,y+2.5,1.7,1);
    }
    c.fillStyle=trim;
    c.fillRect(0,y,width,.65);
  }
  corner(c,width,height);
  c.restore();
}

// Shared vertical corner reveal, set back from the sunlit front face.
function corner(c:CanvasRenderingContext2D, width:number, height:number){
  c.fillStyle='#10172f88';
  c.fillRect(0,0,Math.min(.85,width*.25),height);
  c.fillStyle='#0c152b80';
  c.fillRect(width*.74,0,width*.26,height);
  c.fillStyle='#b9e6ff55';
  c.fillRect(.3,0,.24,height);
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
    c.fillStyle='#12203a';
    c.fillRect(0,top,run,height);
    c.fillStyle='#355578';
    c.fillRect(.45,top+1,run-.95,height-2);
    c.fillStyle='#78b3ce';
    c.fillRect(.5,top+1,.45,height-2);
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

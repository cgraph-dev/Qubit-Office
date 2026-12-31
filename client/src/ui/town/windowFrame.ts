import { districtStyle, finishes } from '../../world/layout/roomStyle';

// Profile proportions are measured on the finished elevation, after any
// nested windowBay scaling. Narrow clerestories retain a single clear light.
export function frameProfile(id:string) {
  if (['homes','suburb','trailers','farm','cafe','restaurant','hotel'].includes(id)) return 'sash';
  if (['tower','tech','exchange','brokerage','studio','arcade','airport'].includes(id)) return 'curtain';
  return 'recess';
}
type Profile = ReturnType<typeof frameProfile>;
export function frameGrid(profile:Profile,w:number,h:number) {
  const edge=Math.min(w,h)*({curtain:.086,recess:.098,sash:.115}[profile]);
  const sill=edge*(profile==='sash'?1.65:1.2);
  const columns=w/h>1.8?3:w/h>=(profile === 'curtain' ? .86 : .72)?2:1;
  return {edge,sill,columns,rail:h>w*.72 ? (profile === 'sash' ? .49 : .27) : 0};
}

function openingGrid(id:string,w:number,h:number){
  const grid=frameGrid(frameProfile(id),w,h);
  // The cabin and barred cells have a single pane. Security bars sit outside the frame.
  if(id==='wheelCabin' || id==='yachtCabin' || id==='barredCell')return {...grid,columns:1,rail:0};
  return grid;
}

// A cached room needs an aperture. Painted and projected bays instead
// supply the glass pass, always beneath the shared beads and bars.
type GlassPass = (x:number,y:number,w:number,h:number)=>void;
export function windowFrame(c:CanvasRenderingContext2D,id:string,x:number,y:number,w:number,h:number,paint?:GlassPass) {
  const profile=frameProfile(id);
  const {edge:e,sill,columns,rail}=openingGrid(id,w,h);
  const metal=profile==='curtain'?'#477490':profile==='sash'?'#89553b':'#506079';
  const rim=profile==='curtain'?'#b8e3ee':profile==='sash'?'#ffdda0':'#e5d7b8';
  const [ink,cladding,brass,glint]=finishes[districtStyle(id)];
  function rect(dx:number,dy:number,width:number,height:number,color:string) {
    c.fillStyle=color;
    c.fillRect(x+dx,y+dy,width,height);
  }
  rect(0,0,w,h,ink);
  rect(.2*e,.18*e,w-.4*e,h-.45*e,metal);
  rect(.22*e,.2*e,w-.44*e,.26*e,rim);
  rect(.22*e,.2*e,.24*e,h-.5*e,rim);
  rect(.66*e,.65*e,w-1.32*e,h-sill-.35*e,ink);
  rect(.35*e,h-sill+.18*e,w-.7*e,.38*e,rim);
  rect(0,h-.3*e,w,.3*e,ink);
  // All tooling stays on the solid rim. Avoid subpixel joints on
  // miniature painted panes, where a single dark rebate reads better.
  if(e>=1.5){
    rect(w-.66*e,.45*e,.46*e,h-.9*e,cladding);
    rect(w-.42*e,.45*e,.22*e,h-.9*e,'#0e122a99');
    rect(.5*e,h-sill+.62*e,w-e,.16*e,profile==='sash'?brass:glint);
    for(const u of [.55*e,w-1.55*e]){
      rect(u,.2*e,e,.38*e,profile==='curtain'?glint:brass);
      rect(u,h-.54*e,e,.24*e,ink);
    }
  }
  const glass={x:x+e,y:y+e,w:w-2*e,h:h-e-sill};
  if(paint)paint(glass.x,glass.y,glass.w,glass.h);
  else c.clearRect(glass.x,glass.y,glass.w,glass.h);
  rect(e,e,glass.w,e*.65,'#08183366');
  rect(e,e,e*.4,glass.h,'#10203852');
  if(rail && (paint || profile!=='sash')){
    const v=e+rail*glass.h;
    rect(e,v-e*.4,glass.w,e*.8,ink);
    rect(e,v-e*.35,glass.w,e*.24,rim);
  }
  for(let i=1;i<columns;i++){
    const u=e+i*glass.w/columns;
    rect(u-e*.46,e,e*.92,glass.h,ink);
    rect(u-e*.32,e,e*.25,glass.h,rim);
  }
  // A residential meeting rail travels with the opening sash. Keep it
  // out of the permanent frame and the visitor visibility probe.
  return {...glass,railDepth:e*.8,meetingRail:!paint && profile==='sash'?rail:0};
}

// A later light pass runs over an already baked elevation. Split its mask
// at the same bar edges that windowFrame paints, including the fixed sash.
export function paintedLights(id:string,w:number,h:number){
  const {edge:e,sill,columns,rail}=openingGrid(id,w,h);
  const pitch=(w-2*e)/columns, height=h-e-sill;
  const split=e+height*rail;
  const lights:{x:number;y:number;w:number;h:number}[]=[];
  for(let i=0;i<columns;i++){
    const x=e+i*pitch+(i ? .46*e:0);
    const right=e+(i+1)*pitch-(i+1<columns ? .46*e:0);
    const bottom=rail ? split-.4*e : h-sill;
    lights.push({x,y:e,w:right-x,h:bottom-e});
    if(rail)lights.push({x,y:split+.4*e,w:right-x,h:h-sill-split-.4*e});
  }
  return lights;
}

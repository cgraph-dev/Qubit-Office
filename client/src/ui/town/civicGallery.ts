import { removeWindowBays } from './windows';
import { groundPitch } from '../../art/town/projection';
import { civicAvenue } from './geography';
import { roadspec } from './roadProfiles';
import { track } from './streetTrack';

const centerline = track(civicAvenue);

// The civic avenue passes behind the open stories of HQ. Reserve the full
// projected depth of both lanes between the two glazed elevator cores.
export function galleryOpening(id:string,cx:number,base:number,width:number,rise:number) {
  if (!rise || id!=='tower') return;
  const band=centerline.filter(p=>Math.abs(p.x-cx)<=width/2+1).map(p=>p.y);
  if (!band.length) return;
  const half=roadspec.avenue.width/2;
  const high=Math.ceil((base-Math.min(...band)+half+7)*groundPitch);
  const low=Math.floor((base-Math.max(...band)-half-3)*groundPitch);
  const pier=Math.round(width*.16);
  return { high,low,pier };
}

export type Opening = NonNullable<ReturnType<typeof galleryOpening>>;

// Backing glass and facade use the same void. The road and its occupants
// are already painted in depth order when the building layer arrives.
export function openColonnade(c:CanvasRenderingContext2D,w:number,h:number,
  {high,low,pier}:Opening) {
  const top=h-high, bottom=h-low;
  removeWindowBays(c,0,top,w,bottom);
  const edge='#15233d', brass='#ffcd79',ice='#9ddced';
  const fill=(x:number,y:number,width:number,height:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  };
  c.save();
  // Close the former void with a glazed curtain wall. The avenue remains
  // visible through the low-alpha panes, while the HQ elevation reads as a
  // complete building instead of a hole cut through its lobby.
  fill(pier,top-12,w-2*pier,high-low+16,edge);
  fill(pier+1,top,w-2*pier-2,high-low,'#466b8588');
  for(let x=pier+5;x<w-pier-4;x+=8){
    fill(x,top+2,1.1,high-low-4,'#10233dcc');
    fill(x+.3,top+2,.45,high-low-4,'#d7fbffcc');
  }
  for(let y=top+8;y<bottom-4;y+=10){
    fill(pier+2,y,w-2*pier-4,.8,'#d5faffaa');
  }
  for(let i=pier+1;i<w-pier-2;i+=4){
    fill(i,top-11,3,6,'#33688d');
    fill(i,top-11,3,1,ice);
    fill(i,top-10,1,5,'#528ab0');
  }
  const shade=c.createLinearGradient(0,top,0,bottom);
  shade.addColorStop(0,'#111a35c9');
  shade.addColorStop(.33,'#14223e49');
  shade.addColorStop(1,'#192b4314');
  c.fillStyle=shade;
  c.fillRect(pier,top,w-2*pier,high-low);
  for(const y of [top-5,bottom]){
    fill(0,y,w,5,edge);
    fill(1,y+1,w-2,2,'#496988');
    fill(1,y,w-2,.75,brass);
    fill(1,y+3,w-2,.6,ice);
  }
  for(const side of [-1,1]){
    c.save();
    if(side===1){ c.translate(w,0);c.scale(-1,1); }
    // A continuous brass arch with a dark soffit, supported by the shafts.
    const radius=w/2-pier;
    for(let i=0;i<radius;i++){
      const depth=Math.round(13*(1-Math.sqrt(1-((radius-i)/radius)**2)));
      const u=pier+i;
      fill(u,top,1,depth+3,edge);
      fill(u,top+depth,1,1.3,brass);
      fill(u,top+depth+2,1,1.5,'#40618b');
      if(i%4===0)fill(u,top+depth+3,1,.65,ice);
    }
    // A planted sill separates the lobby glazing from the avenue.
    for(let i=2;i<radius-1;i+=2){
      const u=pier+i;
      const leaf=i<11 ? 2+(i*7)%4 : 1;
      fill(u,bottom-leaf,2.4,leaf+1,'#153e46');
      fill(u,bottom-leaf,1.7,leaf,'#448863');
      fill(u,bottom-leaf,1.4,.8,i%3?'#98c765':brass);
    }
    fill(pier+1,bottom+1,radius-1,.8,ice);
    for(let i=2;i<radius;i+=5)fill(pier+i,bottom-3,.6,4,edge);
    fill(pier,bottom-3,radius,.65,ice);

    // Lift shafts turn the corner into the passage in continuous blue glass.
    fill(1,top-5,pier-1,high-low+10,edge);
    for(let x=3;x<pier-2;x+=3){
      fill(x,top-4,2.5,high-low+8,'#2e5779');
      fill(x,top-4,1,high-low+8,'#629dc2');
    }
    for(let y=bottom-7;y>top;y-=10){
      fill(2,y,pier-2,2,edge);
      fill(2,y,pier-2,.7,ice);
    }
    for(const x of [1,pier-2]){
      fill(x,top-5,3,high-low+10,edge);
      fill(x+.5,top-4,1.5,high-low+8,'#6392b9');
      fill(x+.5,top-4,.7,high-low+8,ice);
      for(const y of [top-4,bottom+1])fill(x,y,3,1,brass);
      // Restore real glazing on the structural lift shafts. The central
      // opening stays clear for the avenue, while these side panes carry
      // the HQ window language at every zoom.
      for(let y=top+4;y<bottom-5;y+=9){
        fill(x+.35,y,2.3,5,'#12233d');
        fill(x+.8,y+.7,1.4,3.8, y%18===0 ? '#ffd58b' : '#74c9e6');
        fill(x+.8,y+.7,.45,3.8,'#eaffff99');
      }
    }
    fill(pier+1,top+14,2,high-low-14,'#15223f99');
    c.restore();
  }
  // Final facade pass: replace the old arched void with a regular,
  // continuous HQ window wall. The building remains visually complete at
  // overview and close zoom, with the avenue now behind the windows.
  fill(pier,top-12,w-2*pier,high-low+16,edge);
  fill(pier+1,top-10,w-2*pier-2,high-low+12,'#315a7899');
  for(let x=pier+4;x<w-pier-3;x+=8){
    fill(x,top-9,1.1,high-low+10,'#14283dcc');
    fill(x+.35,top-8,.5,high-low+8,'#d7fbffcc');
  }
  for(let y=top-4;y<bottom+5;y+=10)fill(pier+2,y,w-2*pier-4,.8,'#d5faffaa');
  for(let i=pier+4;i<w-pier-3;i+=7)fill(i,top-1.6,3,.9,'#ffecb3');
  c.restore();
}

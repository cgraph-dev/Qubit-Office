import { boardwalks } from './geography';

// A landing can be partway along the other span (fishing jetty, cargo
// wharf, lighthouse). Count physical spans, not just repeated endpoints.
function spansAt(x:number,y:number) {
  return boardwalks.filter(([a,b,u,v])=>
    x>=Math.min(a,u) && x<=Math.max(a,u) && y>=Math.min(b,v) && y<=Math.max(b,v));
}

export const pierJoints = boardwalks.flatMap(([x,y,u,v])=>[[x,y],[u,v]] as const)
  .filter(([x,y],i,all)=>all.findIndex(([a,b])=>a===x && b===y)===i)
  .flatMap(([x,y])=>{
    const spans=spansAt(x,y);
    if(spans.length<2)return [];
    return [{x,y,west:spansAt(x-1,y).length>0,east:spansAt(x+1,y).length>0,
      north:spansAt(x,y-1).length>0,south:spansAt(x,y+1).length>0}];
  });

export function clearOfJoint(x:number,y:number) {
  return pierJoints.every(j=>Math.max(Math.abs(j.x-x),Math.abs(j.y-y))>10);
}

// Finish after all spans, so the end grain and dark outline of a later
// span never cross a walking lane. Only exposed sides receive a rub rail.
export function finishPiers(c:CanvasRenderingContext2D) {
  c.save();
  for(const j of pierJoints){
    c.save();
    c.translate(j.x,j.y);
    c.fillStyle='#653e32';
    c.fillRect(-6,-6,12,12);
    for(let i=-6;i<6;i+=3){
      c.fillStyle=i%2?'#bc794c':'#cf925b';
      c.fillRect(-6,i,12,2.6);
      c.fillStyle='#f2bc7d';
      c.fillRect(-6,i,12,.55);
      c.fillStyle='#995933';
      c.fillRect(i/2-2,i+1.6,4,.4);
    }
    for(const open of [j.north,j.east,j.south,j.west]){
      if(!open){
        c.fillStyle='#24283b';
        c.fillRect(-6,-6,12,1.5);
        c.fillStyle='#e2ac68';
        c.fillRect(-6,-5.7,12,.6);
      }
      c.fillStyle='#51373c';
      c.fillRect(-6,-6,2,2);
      c.fillStyle='#ffdc96';
      c.fillRect(-5.6,-5.6,1.2,1.2);
      c.rotate(Math.PI/2);
    }
    c.restore();
  }
  c.restore();
}

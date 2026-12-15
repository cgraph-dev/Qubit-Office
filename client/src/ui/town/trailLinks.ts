import { connectedWalk } from './journeys';

// Join the actual gates. A closed leg never becomes a teleport or a booking.
export const links = [
  ['garden','cemetery'], ['forest','cave'], ['farm','beach'], ['beach','forest'],
  ['marina','beach'], ['homes','farm'],
] as const;
export function linkPaths(lots: Record<string, readonly number[]>, find: Parameters<typeof connectedWalk>[0]) {
  return links.flatMap(([from,to]) => {
    const [x,y] = lots[from], [u,v] = lots[to];
    const path = connectedWalk(find,x,y,u,v);
    return path?.length ? [{from,to,x,y,path}] : [];
  });
}
export function duskTrail(c: CanvasRenderingContext2D, path: number[], night: number, clock: number) {
  if (night <= .15) return;
  c.save();
  c.globalAlpha = Math.min(.9, (night-.15)*2);
  for (let i=0; i<path.length; i+=10) {
    const x=path[i], y=path[i+1];
    const pulse = (clock*2 - i/30) % (2*Math.PI);
    c.fillStyle='#ffae4144';
    c.beginPath();
    c.arc(x,y,6+Math.cos(pulse),0,2*Math.PI);
    c.fill();
    c.fillStyle='#fff3aa';
    c.fillRect(x-2,y-2,4,4);
  }
  c.restore();
}

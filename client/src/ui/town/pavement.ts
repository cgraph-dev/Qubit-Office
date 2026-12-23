import { roads, turningBays, crossings, verticalCrossings } from './geography';
import { BLOCKED, type WalkGrid } from '../../world/path/grid';

// Rasterize the same absolute SVG commands as the road renderer, including
// corner fillets. Works in Node as well as browsers without canvas readback.
export function traceStreet(path: string, mark: (x: number, y: number) => void) {
  let x = 0, y = 0, startX = 0, startY = 0;
  for (const [, cmd, args] of path.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = args.trim().split(/[ ,]+/).map(Number);
    if (cmd === 'M') {
      [x, y] = n; startX=x; startY=y;
      continue;
    }
    if (cmd === 'Z') {
      const u=startX,v=startY,steps=Math.ceil(Math.hypot(u-x,v-y)*2)+1;
      for(let j=0;j<=steps;j++){const t=j/steps;mark(x+(u-x)*t,y+(v-y)*t);}
      x=u;y=v;continue;
    }
    if (!['H', 'V', 'L', 'Q', 'C'].includes(cmd)) throw Error('Unsupported street command ' + cmd);
    const u = cmd === 'V' ? x : cmd === 'H' ? n[0] : n[n.length - 2];
    const v = cmd === 'H' ? y : n[n.length - 1];
    const steps = Math.ceil(Math.hypot(u - x, v - y) * 2) + 1;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, s = 1 - t;
      if (cmd === 'Q') mark(s*s*x + 2*s*t*n[0] + t*t*u, s*s*y + 2*s*t*n[1] + t*t*v);
      else if (cmd === 'C') mark(
        s**3*x + 3*s*s*t*n[0] + 3*s*t*t*n[2] + t**3*u,
        s**3*y + 3*s*s*t*n[1] + 3*s*t*t*n[3] + t**3*v,
      );
      else mark(s*x + t*u, s*y + t*v);
    }
    x = u;
    y = v;
  }
}

export function excludeTraffic(grid: WalkGrid) {
  const size = 4;
  const asphalt = new Uint8Array(grid.cells.length);
  // Keep the kerb strip distinct from the vehicle core. Existing door and
  // crossing landings can use it, ordinary passing lanes must stay outside.
  const curb = new Uint8Array(grid.cells.length);
  let radius = 16;
  function mark(x: number, y: number) {
    for (let j = Math.max(0, Math.ceil((y - radius) / size)); j <= (y + radius) / size && j < grid.h; j++)
      for (let i = Math.max(0, Math.ceil((x - radius) / size)); i <= (x + radius) / size && i < grid.w; i++) {
        const d2=(i*size-x)**2+(j*size-y)**2;
        if(d2<=12**2)asphalt[j*grid.w+i]=1;
        if(d2<=radius**2)curb[j*grid.w+i]=1;
      }
  }
  for (const path of [...roads, ...turningBays]) {
    radius = path === roads[4] ? 20 : 16;
    traceStreet(path, mark);
  }
  for (let i = 0; i < asphalt.length; i++) {
    if (!asphalt[i]) continue;
    const x = (i % grid.w) * size, y = Math.floor(i / grid.w) * size;
    if (crossings.some(([a,b]) => a === x && Math.abs(y-b) <= 22)) continue;
    if (verticalCrossings.some(([a,b]) => b === y && Math.abs(x-a) <= 18)) continue;
    grid.cells[i] = BLOCKED;
  }
  return curb;
}

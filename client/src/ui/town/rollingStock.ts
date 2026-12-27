// Both bogies ride the track. Use their chord for the body so adjacent
// carriages meet through the Central bend, with vertical walls kept upright.
// All measurements are longitudinal offsets from the carriage centre.
// Riders use the same apertures in doubled map coordinates.
export const railDoors = { exit: -4, entry: 8 } as const;
export const railWindows = [-12, -8, 0, 4, 12] as const;
const doorCenters = [railDoors.exit,railDoors.entry];

type Sample = { x: number; y: number; angle: number };
type Point = [number, number];
export function couplers(path: Sample[], u: number) {
  const at = (index: number) => {
    const i = Math.max(0, Math.min(index, path.length - 1));
    const { x, y, angle } = path[i];
    return { x: x + (index - i) * Math.cos(angle), y: y + (index - i) * Math.sin(angle) };
  };
  return [at(u - 17), at(u + 17)] as const;
}

export function railCar(
  c: CanvasRenderingContext2D,
  path: Sample[],
  u: number,
  car: number,
  express: boolean,
  opening = 0,
  seats = 0,
  direction = 1,
) {
  const [a, b] = couplers(path, u);
  const dx = (b.x - a.x) / 34,
    dy = (b.y - a.y) / 34;
  const ink = '#192339',
    silver = '#c5d6e5',
    stripe = express ? '#149b99' : '#356dc0';
  const p = (x: number, y: number, z: number): Point => [
    (a.x + b.x) / 2 + x * dx - y * dy,
    (a.y + b.y) / 2 + x * dy + y * dx - z,
  ];
  function face(color: string, ...points: Point[]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(...points[0]);
    for (const pt of points.slice(1)) c.lineTo(...pt);
    c.closePath();
    c.fill();
  }
  const near = dx < 0 ? -5 : 5;
  function side(x: number, X: number, z: number, Z: number, color: string) {
    face(color, p(x, near, z), p(X, near, z), p(X, near, Z), p(x, near, Z));
  }
  function roof(x: number, X: number, y: number, Y: number, color: string) {
    face(color, p(x, y, 10), p(X, y, 10), p(X, Y, 10), p(x, Y, 10));
  }
  face('#13173377', p(-16, -5, 0), p(17, -5, 0), p(17, 7, 0), p(-16, 7, 0));
  side(-17, 17, 0, 10, ink);
  for (const x of [-12, 10]) side(x, x + 3, 0, 1.3, '#566078');
  side(-16, 16, 1.6, 9.5, silver);
  side(-16, 16, 2, 4, stripe);
  side(-16, 16, 4, 4.6, '#ffb937');
  for (const [seat, x] of railWindows.entries()) {
    side(x-1.85,x+1.85,4.9,8.9,ink);
    side(x-1.5,x+1.5,5.4,8.5,car%2 ? '#8bbed7' : '#9ed0df');
    if (seats & (1 << seat)) {
      side(x-1,x+1,5.4,6.2,'#2d3450');
      side(x-.8,x+.8,6.2,7.7,'#ffca95');
      side(x-.9,x+.9,7.7,8.3,ink);
    }
    side(x-1.4,x-1,5.6,8.3,'#d7fafd');
    side(x-1.6,x+1.6,5.1,5.35,'#69899f');
  }
  for (const x of doorCenters) {
    side(x-1.9,x+1.9,1,9.4,ink);
    side(x-1.6,x+1.6,1.4,8.45,'#ad7146');
    side(x-1.6,x+1.6,2.1,8.45,'#ffda91');
    // Sliding leaves disappear behind the jambs. Clip each moving light
    // against its own pocket so it never sweeps through a seated rider.
    const inset=opening*1.6;
    for(const dir of [-1,1]){
      const leaf=(a:number,b:number,z:number,Z:number,color:string)=>{
        if(a+inset>=1.6)return;
        side(x+dir*(a+inset),x+dir*Math.min(1.6,b+inset),z,Z,color);
      };
      leaf(0,1.6,1.4,8.5,'#526686');
      leaf(.14,1.55,1.7,8.4,silver);
      leaf(.18,1.48,2,4,stripe);
      leaf(.22,1.42,4.9,8,ink);
      leaf(.42,1.22,5.3,7.8,'#ceeff6');
    }
    side(x-1.6,x+1.6,8.6,9.1,opening>0?'#7effbb':'#72889b');
    side(x-1.7,x+1.7,1.1,1.4,'#ffcc64');
  }
  // The end nearest the viewer depends on the track, not the timetable.
  // Show headlamps only when that end is also the leading cab.
  const facing = dy > 0 ? 1 : -1;
  const cab = car === 0 ? direction : car === (express ? 4 : 1) ? -direction : 0;
  function end(y: number, Y: number, z: number, Z: number, color: string) {
    const x = facing * 16;
    face(color, p(x, y, z), p(x, Y, z), p(x, Y, Z), p(x, y, Z));
  }
  end(-5, 5, 0, 10, ink);
  end(-4.5, 4.5, 1.5, 9.5, silver);
  end(-4.5, 4.5, 2, 4, stripe);
  if (facing === cab) {
    end(-4, 4, 4.5, 9, ink);
    end(-3.5, 3.5, 5.5, 8.5, '#4882a5');
    end(-3, -2, 5.5, 8.5, '#b9edff');
    for (const y of [-4, 2.5]) end(y, y + 1.5, 2.5, 4, car === 0 ? '#fff5b4' : '#ed394b');
  } else {
    end(-2.5, 2.5, 1, 9, ink);
    end(-1.6, 1.6, 2, 8, '#465774');
  }
  roof(-16, 16, -5, 5, ink);
  roof(-15.5, 15.5, -4.6, 4.6, silver);
  roof(-15, 15, -4, -3, '#f8fffc');
  roof(-15, 15, 3, 4, '#748aa5');
  for (const x of [-10, 3]) {
    roof(x, x + 7, -2.5, 2.5, '#758ba5');
    roof(x, x + 6, -2.5, 1.8, '#e3edf6');
    for (let i = 1; i < 6; i += 1.4) roof(x + i, x + i + 0.5, -1.7, 1.3, '#869bb3');
  }
  if (!express && car === 0) {
    // Folded roof collector on the short city tram.
    face(ink, p(-3, 0, 10), p(2, 0, 13), p(-3, 0, 16), p(-1, 0, 16), p(4, 0, 13), p(-1, 0, 10));
    face(ink, p(-6, -1, 16), p(1, -1, 16), p(1, 1, 16), p(-6, 1, 16));
  }
  if (cab) {
    const d = cab;
    roof(d * 12, d * 16, -4, 4, '#263957');
    roof(d * 13, d * 14, -3, 2, '#83bdde');
    for (const y of [-4, 3]) roof(d * 15, d * 16, y, y + 1.5, car === 0 ? '#fffaac' : '#ff5142');
    side(d * 13, d * 16, 3, 5, car === 0 ? '#fff5b4' : '#e32c45');
  }
}
